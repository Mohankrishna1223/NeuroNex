import base64
import json
import os
import re
from pathlib import Path
from typing import Dict, List, Optional

import pymupdf
from supabase import Client, create_client

BASE_DIR = Path(__file__).resolve().parent
WORKSPACE_DIR = BASE_DIR.parent
ENV_PATH = WORKSPACE_DIR / ".env"


def _load_env_file(path: Path = ENV_PATH) -> None:
    if not path.is_file():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def _sanitize_user_id(user_id: str) -> str:
    cleaned = user_id.strip().strip("/")
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,64}", cleaned):
        raise ValueError(
            "Invalid user_id. Use only letters, numbers, '-' or '_' (max 64 chars)."
        )
    return cleaned


def _get_config() -> Dict[str, str]:
    _load_env_file()
    url = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
    key = (
        os.getenv("SUPABASE_SECRET_KEY")
        or os.getenv("SUPABASE_SERVICE_ROLE_KEY")
        or os.getenv("SUPABASE_KEY")
        or ""
    ).strip()
    bucket = (
        os.getenv("SUPABASE_BUCKET")
        or os.getenv("SUPABASE_IMAGES_BUCKET")
        or "users document storage"
    ).strip()
    default_user = (os.getenv("SUPABASE_USER_ID") or "user001").strip().strip("/")
    return {"url": url, "key": key, "bucket": bucket, "default_user": default_user}


def _get_client_and_bucket() -> tuple[Client, str]:
    cfg = _get_config()
    if not cfg["url"] or not cfg["key"]:
        raise RuntimeError(
            "Missing SUPABASE_URL or SUPABASE_SECRET_KEY in .env."
        )
    client = create_client(cfg["url"], cfg["key"])
    bucket_name = cfg["bucket"]

    existing = [b.name for b in client.storage.list_buckets()]
    if bucket_name not in existing:
        client.storage.create_bucket(bucket_name, options={"public": False})
    return client, bucket_name


def _format_report_text(record: Dict, user_id: str) -> str:
    scan_id = f"MRI_{int(record['id']):05d}"
    status = "FLAGGED" if record.get("flagged") else "NOT FLAGGED"
    probs = record.get("probabilities") or {}
    probs_lines = "\n".join(
        f"  - {k}: {float(v) * 100:.2f}%" for k, v in probs.items()
    )
    exp = record.get("explanation") or {}
    causes = "\n".join(f"  - {c}" for c in exp.get("possible_causes", []))
    steps = "\n".join(f"  - {s}" for s in exp.get("next_steps", []))
    return (
        f"NeuroNex Individual MRI Document\n"
        f"User ID: {user_id}\n"
        f"Scan ID: {scan_id}\n"
        f"Source File: {record.get('filename', '')}\n"
        f"Date (UTC): {record.get('created_at', '')}\n"
        f"Predicted Class: {str(record.get('predicted_class', '')).upper()}\n"
        f"Confidence: {float(record.get('confidence', 0)) * 100:.2f}%\n"
        f"Tumor Score: {float(record.get('tumor_score', 0)) * 100:.2f}%\n"
        f"Status: {status}\n\n"
        f"Probabilities:\n{probs_lines}\n\n"
        f"AI Summary ({record.get('summary_source', 'template')}):\n"
        f"{record.get('summary', '')}\n\n"
        f"Possible Causes:\n{causes}\n\n"
        f"AI Recommended Next Steps:\n{steps}\n\n"
        f"Note: Educational AI prototype (NeuroLensAI) — not a medical diagnosis.\n"
    )


def upload_user_document(
    user_id: str,
    record: Dict,
    original_bytes: Optional[bytes] = None,
    original_ext: str = ".jpg",
    heatmap_bytes: Optional[bytes] = None,
) -> Dict:
    """Create/upsert an individual document folder inside Supabase bucket for one user."""
    uid = _sanitize_user_id(user_id)
    client, bucket_name = _get_client_and_bucket()
    storage = client.storage.from_(bucket_name)

    scan_id = f"MRI_{int(record['id']):05d}"
    folder = f"{uid}/documents/{scan_id}"
    uploaded: List[str] = []

    report_payload = {
        "user_id": uid,
        "scan_id": scan_id,
        **record,
    }
    json_path = f"{folder}/report.json"
    storage.upload(
        json_path,
        json.dumps(report_payload, indent=2).encode("utf-8"),
        {"content-type": "application/json", "upsert": "true"},
    )
    uploaded.append(json_path)

    txt_path = f"{folder}/report.txt"
    storage.upload(
        txt_path,
        _format_report_text(record, uid).encode("utf-8"),
        {"content-type": "text/plain; charset=utf-8", "upsert": "true"},
    )
    uploaded.append(txt_path)

    if original_bytes:
        ext = original_ext.lower() if original_ext.startswith(".") else f".{original_ext.lower()}"
        mime = "image/png" if ext == ".png" else "image/jpeg"
        orig_path = f"{folder}/original{ext}"
        storage.upload(
            orig_path,
            original_bytes,
            {"content-type": mime, "upsert": "true"},
        )
        uploaded.append(orig_path)

    if heatmap_bytes:
        heat_path = f"{folder}/heatmap.png"
        storage.upload(
            heat_path,
            heatmap_bytes,
            {"content-type": "image/png", "upsert": "true"},
        )
        uploaded.append(heat_path)

    return {
        "bucket": bucket_name,
        "user_id": uid,
        "scan_id": scan_id,
        "folder": folder,
        "files_uploaded": uploaded,
    }


def _compact_jpeg_for_pdf(img_bytes: bytes, max_side: int = 360) -> bytes:
    """Resize and JPEG-compress an image so multi-slice PDFs stay small and upload quickly."""
    try:
        pix = pymupdf.Pixmap(img_bytes)
        if pix.alpha or pix.colorspace is None or pix.colorspace.n != 3:
            pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
        if max(pix.width, pix.height) > max_side:
            scale = max_side / float(max(pix.width, pix.height))
            new_w = max(1, int(pix.width * scale))
            new_h = max(1, int(pix.height * scale))
            from PIL import Image
            import io
            im = Image.open(io.BytesIO(img_bytes)).convert("RGB")
            im.thumbnail((new_w, new_h), Image.BILINEAR)
            buf = io.BytesIO()
            im.save(buf, format="JPEG", quality=78)
            return buf.getvalue()
        return pix.tobytes("jpeg")
    except Exception:
        return img_bytes


def build_overall_marked_pdf(
    user_id: str,
    upload_case: Dict,
    patient_report: Dict,
    results: List[Dict],
    original_bytes_list: List[Optional[bytes]],
) -> bytes:
    """Build ONE PDF containing overall patient evaluation plus every slice's Original + Grad-CAM marked image."""
    doc = pymupdf.open()

    # Page 1: Executive Case Summary
    page = doc.new_page(width=595, height=842)  # A4 portrait
    page.draw_rect(pymupdf.Rect(0, 0, 595, 76), fill=(7 / 255, 55 / 255, 47 / 255), color=None)
    page.insert_text((36, 36), "NeuroNex — Full Multi-Slice Marked MRI Report", fontsize=17, color=(1, 1, 1))
    page.insert_text(
        (36, 56),
        f"User: {user_id}  |  Uploaded by: {upload_case.get('uploaded_by', 'admin001')}  |  Case #{upload_case.get('id', '-')}",
        fontsize=9.5,
        color=(0.82, 0.94, 0.89),
    )

    y = 104
    status = patient_report.get("patient_status", "NOT FLAGGED")
    majority = str(patient_report.get("majority_class", "notumor")).upper()
    total = patient_report.get("total_scans", len(results))
    flagged = patient_report.get("flagged_count", 0)
    not_flagged = patient_report.get("not_flagged_count", 0)

    page.insert_text((36, y), f"Patient Status: {status}", fontsize=13, color=(0.75, 0.12, 0.12) if status == "FLAGGED" else (0.09, 0.50, 0.37))
    y += 20
    page.insert_text((36, y), f"Majority Finding: {majority} ({patient_report.get('majority_count', 0)}/{total} slice(s))", fontsize=11, color=(0.1, 0.2, 0.18))
    y += 18
    page.insert_text((36, y), f"Total Slices: {total}   |   Flagged: {flagged}   |   Not Flagged: {not_flagged}", fontsize=10, color=(0.25, 0.35, 0.32))
    y += 24

    counts = patient_report.get("class_counts") or {}
    if counts:
        page.insert_text((36, y), "Class Distribution:", fontsize=10.5, color=(0.1, 0.2, 0.18))
        y += 15
        for cls, cnt in sorted(counts.items(), key=lambda i: i[1], reverse=True):
            pct = (cnt / total * 100.0) if total else 0.0
            page.insert_text((48, y), f"- {cls.upper()}: {cnt} slice(s) ({pct:.1f}%)", fontsize=9.5, color=(0.25, 0.35, 0.32))
            y += 14
        y += 10

    exp = patient_report.get("explanation") or {}
    page.insert_textbox(
        pymupdf.Rect(36, y, 559, y + 80),
        f"{exp.get('title', 'Overview')}\n{exp.get('overview', '')}",
        fontsize=9.5,
        color=(0.15, 0.25, 0.22),
    )
    y += 88

    causes = exp.get("possible_causes") or []
    if causes:
        page.insert_text((36, y), "Possible Causes / Risk Factors:", fontsize=10.5, color=(0.1, 0.2, 0.18))
        y += 14
        cause_block = "\n".join(f"- {c}" for c in causes)
        page.insert_textbox(pymupdf.Rect(40, y, 559, y + 90), cause_block, fontsize=9, color=(0.25, 0.35, 0.32))
        y += 96

    steps = exp.get("next_steps") or []
    if steps:
        page.insert_text((36, y), "AI Recommended Next Steps:", fontsize=10.5, color=(0.1, 0.2, 0.18))
        y += 14
        steps_block = "\n".join(f"- {s}" for s in steps)
        page.insert_textbox(pymupdf.Rect(40, y, 559, y + 70), steps_block, fontsize=9, color=(0.25, 0.35, 0.32))
        y += 76

    summary_text = patient_report.get("summary", "")
    if summary_text:
        page.insert_text((36, y), f"Unified AI Summary ({patient_report.get('summary_source', 'template')}):", fontsize=10.5, color=(0.1, 0.2, 0.18))
        y += 14
        page.insert_textbox(pymupdf.Rect(36, y, 559, 790), summary_text, fontsize=8.8, color=(0.2, 0.3, 0.27))

    page.insert_text(
        (36, 816),
        "Educational AI prototype (NeuroLensAI) — not a medical diagnosis. Always consult a qualified radiologist.",
        fontsize=8,
        color=(0.72, 0.2, 0.2),
    )

    # Subsequent pages: 2 slices per page, Original MRI + Marked Grad-CAM side by side
    for idx, r in enumerate(results):
        if idx % 2 == 0:
            sp = doc.new_page(width=595, height=842)
            sp.insert_text((36, 36), f"Marked Multi-Slice Evaluation — Case #{upload_case.get('id', '-')} ({user_id})", fontsize=12, color=(0.07, 0.24, 0.20))
            base_y = 58
        else:
            base_y = 438

        flagged_slice = bool(r.get("flagged"))
        border_col = (0.85, 0.22, 0.25) if flagged_slice else (0.12, 0.55, 0.38)
        sp.draw_rect(pymupdf.Rect(34, base_y, 561, base_y + 350), color=border_col, width=1.2)
        slice_status = "FLAGGED" if flagged_slice else "NOT FLAGGED"
        sp.insert_text(
            (46, base_y + 20),
            f"Slice {idx + 1}/{total}: {r.get('filename', '')}  |  {str(r.get('predicted_class', '')).upper()} "
            f"({float(r.get('confidence', 0)) * 100:.1f}%)  |  Tumor Score: {float(r.get('tumor_score', 0)) * 100:.1f}%  |  {slice_status}",
            fontsize=8.8,
            color=border_col,
        )

        orig_b = original_bytes_list[idx] if idx < len(original_bytes_list) else None
        if orig_b:
            sp.insert_image(pymupdf.Rect(46, base_y + 34, 286, base_y + 274), stream=_compact_jpeg_for_pdf(orig_b))
            sp.insert_text((130, base_y + 290), "Original MRI", fontsize=9, color=(0.25, 0.35, 0.32))

        heat_b64 = r.get("heatmap_image_b64")
        if heat_b64:
            heat_b = base64.b64decode(heat_b64)
            sp.insert_image(pymupdf.Rect(308, base_y + 34, 548, base_y + 274), stream=_compact_jpeg_for_pdf(heat_b))
            sp.insert_text((362, base_y + 290), "Grad-CAM Marked Spot", fontsize=9, color=(0.25, 0.35, 0.32))

        probs = r.get("probabilities") or {}
        probs_line = "   |   ".join(f"{k}: {float(v) * 100:.1f}%" for k, v in probs.items())
        sp.insert_text((46, base_y + 318), f"Probabilities: {probs_line}", fontsize=8.3, color=(0.2, 0.3, 0.27))

    pdf_bytes = doc.tobytes()
    doc.close()
    return pdf_bytes


def upload_user_case_pdf(
    user_id: str,
    upload_case: Dict,
    patient_report: Dict,
    results: List[Dict],
    original_bytes_list: List[Optional[bytes]],
) -> Dict:
    """Upload ONE overall marked multi-slice PDF + case JSON into the user's Supabase bucket folder."""
    uid = _sanitize_user_id(user_id)
    client, bucket_name = _get_client_and_bucket()
    storage = client.storage.from_(bucket_name)

    case_id = f"CASE_{int(upload_case['id']):05d}"
    folder = f"{uid}/documents/{case_id}"
    pdf_bytes = build_overall_marked_pdf(uid, upload_case, patient_report, results, original_bytes_list)

    pdf_path = f"{folder}/full_marked_report.pdf"
    storage.upload(
        pdf_path,
        pdf_bytes,
        {"content-type": "application/pdf", "upsert": "true"},
    )

    json_path = f"{folder}/report.json"
    safe_results = [{k: v for k, v in r.items() if k != "heatmap_image_b64"} for r in results]
    case_payload = {
        "user_id": uid,
        "case_id": case_id,
        "upload_case": upload_case,
        "patient_report": patient_report,
        "slices": safe_results,
    }
    storage.upload(
        json_path,
        json.dumps(case_payload, indent=2).encode("utf-8"),
        {"content-type": "application/json", "upsert": "true"},
    )

    return {
        "bucket": bucket_name,
        "user_id": uid,
        "case_id": case_id,
        "folder": folder,
        "pdf_path": pdf_path,
        "pdf_bytes": len(pdf_bytes),
        "json_path": json_path,
    }


def list_user_documents(user_id: str) -> Dict:
    """List all individual document folders stored for a specific user in Supabase."""
    uid = _sanitize_user_id(user_id)
    client, bucket_name = _get_client_and_bucket()
    storage = client.storage.from_(bucket_name)

    base_folder = f"{uid}/documents"
    entries = storage.list(base_folder, {"limit": 200, "offset": 0, "sortBy": {"column": "name", "order": "asc"}})
    documents = [item["name"] for item in entries if item.get("name")]
    return {
        "bucket": bucket_name,
        "user_id": uid,
        "prefix": base_folder,
        "count": len(documents),
        "documents": documents,
    }
