import base64
import json
import os
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Dict, List, Optional

import pymupdf
import torch
from fastapi import Body, FastAPI, File, Header, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

from supabase_db import (
    admin_create_doctor_user,
    admin_create_patient_user,
    admin_update_user_credentials,
    create_appointment,
    delete_prediction,
    get_appointments,
    get_doctor_availability,
    get_doctors,
    get_event_logs,
    get_judge_report,
    get_judge_reports,
    get_patient_uploads,
    get_patients,
    get_prediction,
    get_predictions,
    get_users,
    init_db,
    log_event,
    save_judge_report,
    save_patient_upload,
    save_prediction,
    set_doctor_availability,
    update_appointment,
    update_patient,
    update_patient_upload_storage,
    verify_user_login,
)
from golden_dataset import load_golden_dataset, summarize_golden_rows
from judge import evaluate_predictor_on_golden
from model import CLASS_NAMES, DEFAULT_DATASET_DIR, DEFAULT_METRICS_PATH, DEFAULT_MODEL_PATH
from predictor import BasePredictor, get_predictor
from summary import (
    generate_summary,
    generate_unified_patient_report,
    get_condition_explanation,
)
from supabase_storage import list_user_documents, upload_user_case_pdf, upload_user_document

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

_state: Dict = {
    "predictor": None,
    "class_names": list(CLASS_NAMES),
}


def _try_load_predictor() -> None:
    try:
        predictor: BasePredictor = get_predictor(device=DEVICE)
        _state["predictor"] = predictor
        _state["class_names"] = list(predictor.classes)
    except FileNotFoundError:
        _state["predictor"] = None
        _state["class_names"] = list(CLASS_NAMES)


MAX_PDF_PAGES = 20


def _is_pdf(filename: str, content_type: Optional[str], raw_bytes: bytes) -> bool:
    return (
        filename.lower().endswith(".pdf")
        or (content_type or "").lower() == "application/pdf"
        or raw_bytes[:4] == b"%PDF"
    )


def _expand_upload_to_images(
    filename: str, raw_bytes: bytes, content_type: Optional[str] = None
) -> List[tuple]:
    """Return [(display_name, image_bytes), ...], rendering PDF pages via PyMuPDF."""
    if not _is_pdf(filename, content_type, raw_bytes):
        return [(filename, raw_bytes)]

    doc = pymupdf.open(stream=raw_bytes, filetype="pdf")
    try:
        if doc.page_count == 0:
            raise ValueError(f"PDF has no pages: {filename}")
        pages: List[tuple] = []
        limit = min(doc.page_count, MAX_PDF_PAGES)
        for idx in range(limit):
            pix = doc[idx].get_pixmap(dpi=100, alpha=False)
            pages.append((f"{filename}#page-{idx + 1}", pix.tobytes("jpeg")))
        return pages
    finally:
        doc.close()


def _verify_admin_key(x_admin_key: Optional[str]) -> None:
    expected = os.getenv("ADMIN_API_KEY", "").strip()
    if expected and x_admin_key != expected:
        raise HTTPException(status_code=401, detail="Invalid or missing X-Admin-Key header.")


@asynccontextmanager
async def lifespan(app: FastAPI):
    _try_load_predictor()
    try:
        init_db()
        log_event(
            event_type="SERVER_STARTED",
            actor_code="system",
            status="INFO",
            message="NeuroLensAI FastAPI backend started with Supabase database",
            metadata={"predictor": _state["predictor"].name if _state["predictor"] else None},
        )
    except Exception:
        pass
    yield


app = FastAPI(title="NeuroLensAI API", version="1.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    predictor = _state["predictor"]
    return {
        "status": "ok",
        "database": "supabase",
        "model_loaded": predictor is not None,
        "predictor_name": predictor.name if predictor is not None else None,
        "model_path": str(DEFAULT_MODEL_PATH),
        "dataset_dir": str(DEFAULT_DATASET_DIR),
        "dataset_exists": DEFAULT_DATASET_DIR.exists(),
        "device": str(DEVICE),
        "classes": _state["class_names"],
    }


@app.get("/model-info")
def model_info():
    predictor = _state["predictor"]
    metrics: Optional[Dict] = None
    if DEFAULT_METRICS_PATH.exists():
        metrics = json.loads(DEFAULT_METRICS_PATH.read_text(encoding="utf-8"))
    elif predictor is not None and hasattr(predictor, "model_dir"):
        meta_path = Path(predictor.model_dir) / "metadata.json"
        if meta_path.is_file():
            metrics = json.loads(meta_path.read_text(encoding="utf-8"))
    return {
        "model_architecture": predictor.name if predictor is not None else "none",
        "model_loaded": predictor is not None,
        "threshold": predictor.threshold if predictor is not None else None,
        "model_path": str(DEFAULT_MODEL_PATH),
        "classes": _state["class_names"],
        "device": str(DEVICE),
        "metrics": metrics,
    }


@app.post("/predict")
async def predict(
    file: UploadFile = File(...),
    use_ollama: bool = Query(default=True),
    user_id: str = Query(default="user001"),
    uploaded_by: str = Query(default="admin"),
):
    if _state["predictor"] is None:
        _try_load_predictor()
    predictor = _state["predictor"]
    if predictor is None:
        raise HTTPException(
            status_code=503,
            detail="No trained model checkpoint found. Run NeuroLens_Local.ipynb first.",
        )

    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    try:
        items = _expand_upload_to_images(
            file.filename or "upload.jpg", raw_bytes, file.content_type
        )
        display_name, image_bytes = items[0]
        result = predictor.predict(image_bytes)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    try:
        summary_text, summary_source = generate_summary(
            predicted_class=result["predicted_class"],
            confidence=result["confidence"],
            probabilities=result["probabilities"],
            use_ollama=use_ollama,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    saved = save_prediction(
        filename=display_name,
        predicted_class=result["predicted_class"],
        confidence=result["confidence"],
        probabilities=result["probabilities"],
        summary=summary_text,
        summary_source=summary_source,
        user_id=user_id,
    )
    saved["tumor_score"] = result["tumor_score"]
    saved["flagged"] = result["flagged"]
    saved["threshold"] = result["threshold"]
    saved["predictor_name"] = result["predictor_name"]
    saved["heatmap_image_b64"] = predictor.explain_image(image_bytes, result)
    saved["explanation"] = get_condition_explanation(result["predicted_class"])
    saved["uploaded_by"] = uploaded_by
    return saved


@app.post("/predict/batch")
async def predict_batch(
    files: List[UploadFile] = File(...),
    use_ollama: bool = Query(default=True),
    user_id: str = Query(default="user001"),
    uploaded_by: str = Query(default="admin"),
):
    if not files:
        raise HTTPException(status_code=400, detail="No image files uploaded.")
    if _state["predictor"] is None:
        _try_load_predictor()
    predictor = _state["predictor"]
    if predictor is None:
        raise HTTPException(
            status_code=503,
            detail="No trained model checkpoint found. Run NeuroLens_Local.ipynb first.",
        )

    # Analyze every slice/page in memory first (do NOT insert one DB row per PDF page)
    results: List[Dict] = []
    original_bytes_list: List[Optional[bytes]] = []
    source_filenames: List[str] = []
    for file in files:
        fname = file.filename or "upload.jpg"
        source_filenames.append(fname)
        raw_bytes = await file.read()
        if not raw_bytes:
            raise HTTPException(
                status_code=400, detail=f"Uploaded file is empty: {fname}"
            )
        try:
            expanded_items = _expand_upload_to_images(
                fname, raw_bytes, file.content_type
            )
        except Exception as exc:
            raise HTTPException(
                status_code=400,
                detail=f"Failed to read {fname}: {exc}",
            ) from exc

        for display_name, image_bytes in expanded_items:
            try:
                pred = predictor.predict(image_bytes)
            except Exception as exc:
                raise HTTPException(
                    status_code=400,
                    detail=f"Failed to process {display_name}: {exc}",
                ) from exc

            slice_item = {
                "filename": display_name,
                "predicted_class": pred["predicted_class"],
                "confidence": pred["confidence"],
                "probabilities": pred["probabilities"],
                "tumor_score": pred["tumor_score"],
                "flagged": pred["flagged"],
                "threshold": pred["threshold"],
                "predictor_name": pred["predictor_name"],
                "heatmap_image_b64": predictor.explain_image(image_bytes, pred),
                "explanation": get_condition_explanation(pred["predicted_class"]),
            }
            results.append(slice_item)
            original_bytes_list.append(image_bytes)

    # Compute ONE unified patient report across all slices/pages
    try:
        patient_report = generate_unified_patient_report(results, use_ollama=use_ollama)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    # Compute averaged probabilities across all slices for the single DB prediction record
    avg_probs: Dict[str, float] = {}
    for cls in _state["class_names"]:
        vals = [float(r["probabilities"].get(cls, 0.0)) for r in results]
        avg_probs[cls] = round(sum(vals) / max(1, len(vals)), 6)
    majority_cls = patient_report["majority_class"]
    case_confidence = avg_probs.get(majority_cls, max(avg_probs.values(), default=0.0))
    record_name = source_filenames[0] if len(source_filenames) == 1 else f"{len(source_filenames)}_files_batch ({len(results)}_slices)"

    # Save ONE single prediction row representing the entire PDF / batch upload
    single_pred = save_prediction(
        filename=record_name,
        predicted_class=majority_cls,
        confidence=case_confidence,
        probabilities=avg_probs,
        summary=patient_report["summary"],
        summary_source=patient_report["summary_source"],
        user_id=user_id,
    )

    upload_case = save_patient_upload(
        user_id=user_id,
        uploaded_by=uploaded_by,
        patient_report=patient_report,
        prediction_ids=[single_pred["id"]],
    )

    # Upload ONE overall marked multi-slice PDF into the user's Supabase bucket folder
    storage_pdf = None
    try:
        storage_pdf = upload_user_case_pdf(
            user_id=user_id,
            upload_case=upload_case,
            patient_report=patient_report,
            results=results,
            original_bytes_list=original_bytes_list,
        )
        # Store bucket_id and storage_path on the single patient_uploads record
        try:
            updated_case = update_patient_upload_storage(
                upload_id=upload_case["id"],
                bucket_id=storage_pdf["bucket"],
                storage_path=storage_pdf["pdf_path"],
            )
            if updated_case:
                upload_case = updated_case
        except Exception:
            upload_case["bucket_id"] = storage_pdf["bucket"]
            upload_case["storage_path"] = storage_pdf["pdf_path"]

        log_event(
            event_type="CASE_PDF_UPLOADED",
            actor_code=uploaded_by,
            user_id=user_id,
            target_table="storage",
            target_id=storage_pdf["pdf_path"],
            status="SUCCESS",
            message=f"Uploaded overall marked multi-slice PDF ({len(results)} slice(s), {storage_pdf['pdf_bytes']} bytes)",
            metadata={"bucket_id": storage_pdf["bucket"], "storage_path": storage_pdf["pdf_path"], "case_id": storage_pdf["case_id"]},
        )
    except Exception as exc:
        try:
            log_event(
                event_type="CASE_PDF_UPLOAD_FAILED",
                actor_code=uploaded_by,
                user_id=user_id,
                target_table="storage",
                status="ERROR",
                message=str(exc),
            )
        except Exception:
            pass

    # Attach single record ID to results so UI tables stay compatible
    for r in results:
        r["id"] = single_pred["id"]
        r["summary"] = patient_report["summary"]
        r["summary_source"] = patient_report["summary_source"]

    flagged_count = sum(1 for r in results if r["flagged"])
    return {
        "total": len(results),
        "flagged_count": flagged_count,
        "not_flagged_count": len(results) - flagged_count,
        "user_id": user_id,
        "uploaded_by": uploaded_by,
        "prediction_id": single_pred["id"],
        "bucket_id": storage_pdf["bucket"] if storage_pdf else None,
        "storage_path": storage_pdf["pdf_path"] if storage_pdf else None,
        "upload_case": upload_case,
        "storage_pdf": storage_pdf,
        "patient_report": patient_report,
        "batch_summary": patient_report["summary"],
        "batch_summary_source": patient_report["summary_source"],
        "results": results,
    }


@app.post("/auth/login")
def auth_login(payload: Dict = Body(...)):
    """Authenticate a user against Supabase `users` table (user_code or email + password)."""
    identifier = str(payload.get("identifier") or "").strip()
    password = str(payload.get("password") or "")
    if not identifier:
        raise HTTPException(status_code=400, detail="User ID or email is required.")
    session = verify_user_login(identifier, password)
    if session is None:
        raise HTTPException(status_code=401, detail="Invalid User ID/email or password.")
    return session


@app.get("/users", response_model=List[Dict])
def list_users():
    return get_users()


@app.put("/admin/users/{user_code}/credentials")
def admin_edit_user_credentials(
    user_code: str,
    payload: Dict = Body(...),
    x_admin_key: Optional[str] = Header(default=None),
):
    """Update a user's email and/or password after verifying admin credentials."""
    _verify_admin_key(x_admin_key)

    admin_identifier = str(payload.get("admin_identifier") or "").strip()
    admin_password = str(payload.get("admin_password") or "")
    new_email = payload.get("new_email")
    new_password = payload.get("new_password")
    confirm_password = payload.get("confirm_password")

    if new_password is not None and str(new_password) != "":
        if confirm_password is not None and str(new_password) != str(confirm_password):
            raise HTTPException(status_code=400, detail="New password and confirmation do not match.")

    try:
        result = admin_update_user_credentials(
            user_code=user_code,
            admin_identifier=admin_identifier,
            admin_password=admin_password,
            new_email=str(new_email) if new_email is not None else None,
            new_password=str(new_password) if new_password is not None else None,
        )
    except PermissionError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to update user credentials: {exc}") from exc

    return {"updated": True, **result}


@app.post("/admin/patients")
def admin_add_patient(
    payload: Dict = Body(...),
    x_admin_key: Optional[str] = Header(default=None),
):
    """Create a new patient user + profile in Supabase after verifying admin credentials."""
    _verify_admin_key(x_admin_key)

    password = str(payload.get("password") or "")
    confirm_password = payload.get("confirm_password")
    if confirm_password is not None and password != str(confirm_password):
        raise HTTPException(status_code=400, detail="Password and confirmation do not match.")

    raw_age = payload.get("age")
    age_val = None
    if raw_age not in (None, ""):
        try:
            age_val = int(raw_age)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail="Age must be a valid number.") from exc

    try:
        result = admin_create_patient_user(
            admin_identifier=str(payload.get("admin_identifier") or "").strip(),
            admin_password=str(payload.get("admin_password") or ""),
            user_code=str(payload.get("user_code") or "").strip(),
            full_name=str(payload.get("full_name") or "").strip(),
            email=str(payload.get("email") or "").strip(),
            password=password,
            phone=str(payload.get("phone")) if payload.get("phone") is not None else None,
            age=age_val,
            gender=str(payload.get("gender")) if payload.get("gender") is not None else None,
        )
    except PermissionError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to create patient: {exc}") from exc

    return {"created": True, **result}


@app.post("/admin/doctors")
def admin_add_doctor(
    payload: Dict = Body(...),
    x_admin_key: Optional[str] = Header(default=None),
):
    """Create a new doctor user + profile in Supabase after verifying admin credentials."""
    _verify_admin_key(x_admin_key)

    password = str(payload.get("password") or "")
    confirm_password = payload.get("confirm_password")
    if confirm_password is not None and password != str(confirm_password):
        raise HTTPException(status_code=400, detail="Password and confirmation do not match.")

    try:
        result = admin_create_doctor_user(
            admin_identifier=str(payload.get("admin_identifier") or "").strip(),
            admin_password=str(payload.get("admin_password") or ""),
            user_code=str(payload.get("user_code") or "").strip(),
            full_name=str(payload.get("full_name") or "").strip(),
            email=str(payload.get("email") or "").strip(),
            password=password,
            specialization=str(payload.get("specialization") or "Diagnostic Radiology").strip(),
            hospital_name=str(payload.get("hospital_name")) if payload.get("hospital_name") is not None else None,
            license_number=str(payload.get("license_number")) if payload.get("license_number") is not None else None,
            phone=str(payload.get("phone")) if payload.get("phone") is not None else None,
        )
    except PermissionError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to create doctor: {exc}") from exc

    return {"created": True, **result}


@app.get("/doctors", response_model=List[Dict])
def list_doctors():
    return get_doctors()


@app.get("/doctor-availability", response_model=List[Dict])
def list_doctor_availability(doctor_code: Optional[str] = Query(default=None)):
    """Return doctor-marked available dates from Supabase `doctor_availability`."""
    try:
        return get_doctor_availability(doctor_code=doctor_code)
    except Exception as exc:
        msg = str(exc)
        if "PGRST205" in msg or "doctor_availability" in msg:
            return []
        raise HTTPException(status_code=500, detail=f"Failed to load doctor availability: {msg}") from exc


@app.put("/doctor-availability")
def update_doctor_availability(payload: Dict = Body(...)):
    """Mark or unmark a specific date as available for a doctor."""
    doctor_code = str(payload.get("doctor_code") or "doc001").strip()
    available_date = str(payload.get("available_date") or "").strip()
    is_available = bool(payload.get("is_available", True))
    notes = payload.get("notes")
    try:
        return set_doctor_availability(
            doctor_code=doctor_code,
            available_date=available_date,
            is_available=is_available,
            notes=str(notes) if notes is not None else None,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        msg = str(exc)
        if "PGRST205" in msg or "doctor_availability" in msg:
            raise HTTPException(
                status_code=503,
                detail="Table 'doctor_availability' is not created in Supabase yet. Run the SQL from database/schema.sql in Supabase SQL Editor.",
            ) from exc
        raise HTTPException(status_code=500, detail=f"Failed to save doctor availability: {msg}") from exc


@app.get("/patients", response_model=List[Dict])
def list_patients():
    return get_patients()


@app.put("/patients/{patient_code}")
def edit_patient(patient_code: str, payload: Dict = Body(...)):
    """Update a patient's profile fields directly in Supabase."""
    try:
        updated = update_patient(patient_code, payload)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Failed to update patient: {exc}") from exc
    if updated is None:
        raise HTTPException(status_code=404, detail=f"Patient '{patient_code}' not found.")
    return updated


@app.get("/appointments", response_model=List[Dict])
def list_appointments(
    user_id: Optional[str] = Query(default=None),
    limit: int = Query(default=100, ge=1, le=200),
):
    """List appointments joined with their linked patient and doctor records."""
    return get_appointments(user_id=user_id, limit=limit)


@app.post("/appointments")
def add_appointment(payload: Dict = Body(...)):
    """Create a new appointment linked to an existing patient in Supabase."""
    try:
        return create_appointment(payload)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Failed to create appointment: {exc}") from exc


@app.put("/appointments/{appointment_id}")
def edit_appointment(appointment_id: int, payload: Dict = Body(...)):
    """Update/reschedule/cancel an appointment in Supabase."""
    try:
        updated = update_appointment(appointment_id, payload)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Failed to update appointment: {exc}") from exc
    if updated is None:
        raise HTTPException(status_code=404, detail="Appointment not found.")
    return updated


@app.get("/admin/logs", response_model=List[Dict])
def admin_logs(
    limit: int = Query(default=100, ge=1, le=500),
    event_type: Optional[str] = Query(default=None),
    user_id: Optional[str] = Query(default=None),
    x_admin_key: Optional[str] = Header(default=None),
):
    _verify_admin_key(x_admin_key)
    return get_event_logs(limit=limit, event_type=event_type, user_id=user_id)


@app.get("/admin/patient-uploads", response_model=List[Dict])
def admin_patient_uploads(
    user_id: Optional[str] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    x_admin_key: Optional[str] = Header(default=None),
):
    """List unified patient upload cases created by admin/Streamlit mapped to a user."""
    _verify_admin_key(x_admin_key)
    return get_patient_uploads(user_id=user_id, limit=limit)


@app.get("/admin/patient-uploads/{upload_id}/pdf")
def admin_patient_upload_pdf(upload_id: int):
    """Stream the stored full_marked_report.pdf for a patient upload directly from Supabase Storage."""
    from supabase_storage import _get_client_and_bucket

    uploads = get_patient_uploads(limit=200)
    case = next((u for u in uploads if int(u["id"]) == int(upload_id)), None)
    if case is None:
        raise HTTPException(status_code=404, detail="Patient upload case not found.")

    client, default_bucket = _get_client_and_bucket()
    bucket_name = case.get("bucket_id") or default_bucket
    user_id = case.get("user_id") or "user001"
    storage_path = case.get("storage_path") or f"{user_id}/documents/CASE_{int(upload_id):05d}/full_marked_report.pdf"

    try:
        pdf_bytes = client.storage.from_(bucket_name).download(storage_path)
    except Exception as exc:
        raise HTTPException(
            status_code=404,
            detail=f"PDF not found in Supabase storage ({bucket_name}/{storage_path}): {exc}",
        ) from exc

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'inline; filename="CASE_{int(upload_id):05d}_full_marked_report.pdf"'
        },
    )


@app.get("/admin/patient-uploads/{upload_id}/pages")
def admin_patient_upload_pages(upload_id: int):
    """Render every page (AI review document + all MRI/Grad-CAM slice pages) of a stored Supabase PDF as base64 JPEGs."""
    from supabase_storage import _get_client_and_bucket

    uploads = get_patient_uploads(limit=200)
    case = next((u for u in uploads if int(u["id"]) == int(upload_id)), None)
    if case is None:
        raise HTTPException(status_code=404, detail="Patient upload case not found.")

    client, default_bucket = _get_client_and_bucket()
    bucket_name = case.get("bucket_id") or default_bucket
    user_id = case.get("user_id") or "user001"
    storage_path = case.get("storage_path") or f"{user_id}/documents/CASE_{int(upload_id):05d}/full_marked_report.pdf"

    try:
        pdf_bytes = client.storage.from_(bucket_name).download(storage_path)
    except Exception as exc:
        raise HTTPException(
            status_code=404,
            detail=f"PDF not found in Supabase storage ({bucket_name}/{storage_path}): {exc}",
        ) from exc

    doc = pymupdf.open(stream=pdf_bytes, filetype="pdf")
    try:
        pages: List[Dict] = []
        for idx in range(doc.page_count):
            pix = doc[idx].get_pixmap(dpi=110, alpha=False)
            img_bytes = pix.tobytes("jpeg")
            pages.append({
                "page": idx + 1,
                "label": "AI Review Document" if idx == 0 else f"Slice Page {idx}",
                "image_b64": base64.b64encode(img_bytes).decode("ascii"),
            })
        return {
            "upload_id": int(upload_id),
            "page_count": len(pages),
            "bucket_id": bucket_name,
            "storage_path": storage_path,
            "pages": pages,
        }
    finally:
        doc.close()


def _find_local_scan_path(filename: str) -> Optional[Path]:
    """Locate an analyzed scan image inside split_data/testing or split_data/training."""
    base_name = filename.split("#")[0]
    workspace = DEFAULT_DATASET_DIR.parent.parent
    for split in ("testing", "training"):
        split_dir = workspace / "split_data" / split
        if not split_dir.is_dir():
            continue
        for cls in CLASS_NAMES:
            candidate = split_dir / cls / base_name
            if candidate.is_file():
                return candidate
    return None


def _extract_image_from_case_pdf(upload_id: int, kind: str = "heatmap") -> Optional[bytes]:
    """Extract the Original MRI or Grad-CAM Marked Spot image from the stored Supabase PDF."""
    from supabase_storage import _get_client_and_bucket

    uploads = get_patient_uploads(limit=200)
    case = next((u for u in uploads if int(u["id"]) == int(upload_id)), None)
    if case is None:
        return None
    client, default_bucket = _get_client_and_bucket()
    bucket_name = case.get("bucket_id") or default_bucket
    user_id = case.get("user_id") or "user001"
    storage_path = case.get("storage_path") or f"{user_id}/documents/CASE_{int(upload_id):05d}/full_marked_report.pdf"
    try:
        pdf_bytes = client.storage.from_(bucket_name).download(storage_path)
    except Exception:
        return None

    doc = pymupdf.open(stream=pdf_bytes, filetype="pdf")
    try:
        if doc.page_count < 2:
            return None
        page = doc[1]  # First marked slice page (page 1 is summary)
        imgs = page.get_images(full=True)
        if not imgs:
            # Fallback: render the first slice card region
            pix = page.get_pixmap(dpi=120, clip=pymupdf.Rect(34, 58, 561, 408))
            return pix.tobytes("png")
        idx = 0 if kind == "image" else min(1, len(imgs) - 1)
        xref = imgs[idx][0]
        extracted = doc.extract_image(xref)
        return extracted.get("image")
    finally:
        doc.close()


def _enrich_history_record(record: Dict) -> Dict:
    probs = record.get("probabilities") or {}
    notumor_prob = float(probs.get("notumor", 0.0))
    tumor_score = round(1.0 - notumor_prob, 6)
    flagged = bool(tumor_score >= 0.5)
    record["tumor_score"] = tumor_score
    record["flagged"] = flagged
    record["threshold"] = 0.5
    record["explanation"] = get_condition_explanation(record.get("predicted_class", ""))
    has_local = _find_local_scan_path(record.get("filename", "")) is not None
    record["has_heatmap"] = has_local or bool(record.get("upload_id"))
    return record


@app.get("/history", response_model=List[Dict])
def history(
    limit: int = Query(default=50, ge=1, le=200),
    user_id: Optional[str] = Query(default=None),
):
    return [_enrich_history_record(r) for r in get_predictions(limit=limit, user_id=user_id)]


@app.get("/history/{prediction_id}")
def history_item(prediction_id: int):
    record = get_prediction(prediction_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Prediction not found.")
    return _enrich_history_record(record)


@app.get("/history/{prediction_id}/image")
def history_original_image(prediction_id: int):
    """Return the original MRI image bytes for side-by-side comparison with the heatmap."""
    record = get_prediction(prediction_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Prediction not found.")

    img_path = _find_local_scan_path(record.get("filename", ""))
    if img_path is not None:
        media_type = "image/png" if img_path.suffix.lower() == ".png" else "image/jpeg"
        return Response(content=img_path.read_bytes(), media_type=media_type)

    if record.get("upload_id"):
        extracted = _extract_image_from_case_pdf(int(record["upload_id"]), kind="image")
        if extracted:
            media_type = "image/png" if extracted[:4] == b"\x89PNG" else "image/jpeg"
            return Response(content=extracted, media_type=media_type)

    raise HTTPException(status_code=404, detail="Original scan image not found.")


@app.get("/history/{prediction_id}/heatmap")
def history_heatmap(prediction_id: int):
    """Return a PNG Grad-CAM heatmap overlay highlighting the flagged region for a scan."""
    record = get_prediction(prediction_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Prediction not found.")

    img_path = _find_local_scan_path(record.get("filename", ""))
    if img_path is not None:
        if _state["predictor"] is None:
            _try_load_predictor()
        predictor = _state["predictor"]
        if predictor is None:
            raise HTTPException(status_code=503, detail="No trained predictor available.")
        enriched = _enrich_history_record(dict(record))
        heatmap_b64 = predictor.explain_image(img_path.read_bytes(), enriched)
        if not heatmap_b64:
            raise HTTPException(status_code=404, detail="Heatmap not available for this predictor.")
        return Response(content=base64.b64decode(heatmap_b64), media_type="image/png")

    if record.get("upload_id"):
        extracted = _extract_image_from_case_pdf(int(record["upload_id"]), kind="heatmap")
        if extracted:
            media_type = "image/png" if extracted[:4] == b"\x89PNG" else "image/jpeg"
            return Response(content=extracted, media_type=media_type)

    raise HTTPException(status_code=404, detail="Heatmap image not found.")


@app.delete("/history/{prediction_id}")
def remove_history_item(prediction_id: int):
    deleted = delete_prediction(prediction_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Prediction not found.")
    return {"deleted": True, "id": prediction_id}


@app.get("/admin/golden-dataset")
def admin_golden_dataset(
    limit_per_class: int = Query(default=0, ge=0, le=1000),
    x_admin_key: Optional[str] = Header(default=None),
):
    _verify_admin_key(x_admin_key)
    rows = load_golden_dataset(limit_per_class=limit_per_class or None, auto_build=True)
    return summarize_golden_rows(rows)


@app.post("/admin/judge/run")
def admin_run_judge(
    limit_per_class: int = Query(default=0, ge=0, le=1000),
    use_ollama: bool = Query(default=False),
    x_admin_key: Optional[str] = Header(default=None),
):
    _verify_admin_key(x_admin_key)
    if _state["predictor"] is None:
        _try_load_predictor()
    predictor = _state["predictor"]
    if predictor is None:
        raise HTTPException(status_code=503, detail="No trained predictor available to evaluate.")

    evaluation = evaluate_predictor_on_golden(
        predictor=predictor,
        limit_per_class=limit_per_class or None,
        use_ollama=use_ollama,
    )
    return save_judge_report(evaluation)


@app.get("/admin/reports", response_model=List[Dict])
def admin_list_reports(
    limit: int = Query(default=50, ge=1, le=200),
    x_admin_key: Optional[str] = Header(default=None),
):
    _verify_admin_key(x_admin_key)
    return get_judge_reports(limit=limit)


@app.get("/admin/reports/{report_id}")
def admin_get_report(
    report_id: int,
    x_admin_key: Optional[str] = Header(default=None),
):
    _verify_admin_key(x_admin_key)
    report = get_judge_report(report_id)
    if report is None:
        raise HTTPException(status_code=404, detail="Judge report not found.")
    return report


@app.post("/users/{user_id}/documents/sync")
def sync_user_documents(
    user_id: str,
    limit: int = Query(default=10, ge=1, le=200),
    include_images: bool = Query(default=True),
):
    """Upload individual MRI document folders (report.json, report.txt, original, heatmap.png) for a user."""
    records = [_enrich_history_record(r) for r in get_predictions(limit=limit)]
    if not records:
        raise HTTPException(status_code=404, detail="No prediction records found to upload.")

    if include_images and _state["predictor"] is None:
        _try_load_predictor()
    predictor = _state["predictor"]

    results: List[Dict] = []
    for rec in records:
        orig_bytes = None
        orig_ext = ".jpg"
        heat_bytes = None
        if include_images:
            img_path = _find_local_scan_path(rec.get("filename", ""))
            if img_path is not None:
                orig_bytes = img_path.read_bytes()
                orig_ext = img_path.suffix or ".jpg"
                if predictor is not None:
                    b64 = predictor.explain_image(orig_bytes, rec)
                    if b64:
                        heat_bytes = base64.b64decode(b64)
        try:
            res = upload_user_document(
                user_id=user_id,
                record=rec,
                original_bytes=orig_bytes,
                original_ext=orig_ext,
                heatmap_bytes=heat_bytes,
            )
            results.append(res)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        except Exception as exc:
            raise HTTPException(status_code=502, detail=f"Supabase upload failed: {exc}") from exc

    try:
        log_event(
            event_type="DOCUMENTS_SYNCED",
            actor_code="admin001",
            user_id=user_id,
            target_table="storage",
            target_id=f"{user_id}/documents",
            status="SUCCESS",
            message=f"Uploaded {len(results)} individual document folder(s) to Supabase storage for {user_id}",
            metadata={"count": len(results)},
        )
    except Exception:
        pass

    return {
        "user_id": user_id,
        "uploaded_documents": len(results),
        "documents": results,
    }


@app.get("/users/{user_id}/documents")
def get_user_documents(user_id: str):
    """List individual document folders stored in Supabase for a specific user."""
    try:
        return list_user_documents(user_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Supabase list failed: {exc}") from exc
