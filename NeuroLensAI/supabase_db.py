import hashlib
import hmac
import os
import re
from pathlib import Path
from typing import Dict, List, Optional

from supabase import Client, create_client

BASE_DIR = Path(__file__).resolve().parent
WORKSPACE_DIR = BASE_DIR.parent
ENV_PATH = WORKSPACE_DIR / ".env"

_client: Optional[Client] = None


def _load_env_file(path: Path = ENV_PATH) -> None:
    if not path.is_file():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def get_supabase() -> Client:
    """Return a shared authenticated Supabase client configured from .env."""
    global _client
    if _client is not None:
        return _client

    _load_env_file()
    url = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
    key = (
        os.getenv("SUPABASE_SECRET_KEY")
        or os.getenv("SUPABASE_SERVICE_ROLE_KEY")
        or os.getenv("SUPABASE_KEY")
        or ""
    ).strip()
    if not url or not key:
        raise RuntimeError(
            "Missing SUPABASE_URL or SUPABASE_SECRET_KEY in .env."
        )
    _client = create_client(url, key)
    return _client


def _normalize_prediction_row(row: Dict) -> Dict:
    probs = row.get("probabilities_json") or {}
    return {
        "id": row["id"],
        "upload_id": row.get("upload_id"),
        "user_id": row.get("user_id") or "user001",
        "filename": row["filename"],
        "predicted_class": row["predicted_class"],
        "confidence": float(row["confidence"]),
        "probabilities": probs,
        "summary": row["summary"],
        "summary_source": row["summary_source"],
        "created_at": row["created_at"],
    }


def _normalize_judge_row(row: Dict) -> Dict:
    return {
        "id": row["id"],
        "predictor_name": row["predictor_name"],
        "golden_size": row["golden_size"],
        "verdict": row["verdict"],
        "accuracy": float(row["accuracy"]),
        "tumor_recall": float(row["tumor_recall"]),
        "tumor_precision": float(row["tumor_precision"]),
        "false_alerts": row["false_alerts"],
        "missed": row["missed"],
        "metrics": row.get("metrics_json") or {},
        "report_text": row["report_text"],
        "report_source": row["report_source"],
        "created_at": row["created_at"],
    }


def init_db() -> None:
    """Verify Supabase connectivity (schema is created via database/schema.sql)."""
    sb = get_supabase()
    sb.table("users").select("id").limit(1).execute()


def log_event(
    event_type: str,
    message: str,
    actor_code: str = "system",
    user_id: Optional[str] = None,
    target_table: Optional[str] = None,
    target_id: Optional[str] = None,
    status: str = "INFO",
    metadata: Optional[Dict] = None,
) -> Optional[Dict]:
    """Persist an operational/audit event in Supabase `event_logs`."""
    sb = get_supabase()
    payload = {
        "event_type": event_type,
        "actor_code": actor_code,
        "user_id": user_id,
        "target_table": target_table,
        "target_id": str(target_id) if target_id is not None else None,
        "status": status,
        "message": message,
        "metadata_json": metadata or {},
    }
    res = sb.table("event_logs").insert(payload).execute()
    return res.data[0] if res.data else None


def get_event_logs(
    limit: int = 100,
    event_type: Optional[str] = None,
    user_id: Optional[str] = None,
) -> List[Dict]:
    sb = get_supabase()
    q = sb.table("event_logs").select("*").order("id", desc=True).limit(limit)
    if event_type:
        q = q.eq("event_type", event_type)
    if user_id:
        q = q.eq("user_id", user_id)
    res = q.execute()
    return res.data or []


def get_users() -> List[Dict]:
    sb = get_supabase()
    res = sb.table("users").select("id,user_code,full_name,role,email,is_active,created_at").order("id").execute()
    return res.data or []


_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def admin_update_user_credentials(
    user_code: str,
    admin_identifier: str,
    admin_password: str,
    new_email: Optional[str] = None,
    new_password: Optional[str] = None,
) -> Dict:
    """Update a user's email and/or password hash in Supabase after verifying admin credentials."""
    admin_ident = (admin_identifier or "").strip()
    admin_pw = admin_password or ""
    if not admin_ident or not admin_pw:
        raise PermissionError("Admin User ID/email and password are required for verification.")

    admin_session = verify_user_login(admin_ident, admin_pw)
    if admin_session is None or admin_session.get("dbRole") != "admin":
        try:
            log_event(
                event_type="USER_CREDENTIALS_UPDATE_DENIED",
                actor_code=admin_ident,
                user_id=user_code,
                target_table="users",
                status="WARN",
                message=f"Denied credential update for '{user_code}': admin verification failed",
            )
        except Exception:
            pass
        raise PermissionError("Admin verification failed. Invalid admin credentials or role.")

    sb = get_supabase()
    target_res = (
        sb.table("users")
        .select("id,user_code,full_name,role,email,is_active,created_at")
        .eq("user_code", user_code)
        .limit(1)
        .execute()
    )
    if not target_res.data:
        raise LookupError(f"User '{user_code}' not found.")
    target = target_res.data[0]

    updates: Dict = {}
    changed_fields: List[str] = []

    if new_email is not None and new_email.strip() != "":
        email_clean = new_email.strip()
        if not _EMAIL_RE.match(email_clean):
            raise ValueError("Please provide a valid email address.")
        dup_res = (
            sb.table("users")
            .select("id,user_code")
            .ilike("email", email_clean)
            .limit(1)
            .execute()
        )
        if dup_res.data and dup_res.data[0]["id"] != target["id"]:
            raise ValueError(f"Email '{email_clean}' is already in use by another account.")
        updates["email"] = email_clean
        changed_fields.append("email")

    if new_password is not None and new_password != "":
        if len(new_password) < 6:
            raise ValueError("New password must be at least 6 characters long.")
        updates["password_hash"] = hashlib.sha256(new_password.encode("utf-8")).hexdigest()
        changed_fields.append("password_hash")

    if not updates:
        raise ValueError("Provide a new email and/or a new password to update.")

    upd_res = (
        sb.table("users")
        .update(updates)
        .eq("id", target["id"])
        .execute()
    )
    updated_user = upd_res.data[0] if upd_res.data else {**target, **updates}
    sanitized = {
        "id": updated_user["id"],
        "user_code": updated_user["user_code"],
        "full_name": updated_user["full_name"],
        "role": updated_user["role"],
        "email": updated_user.get("email"),
        "is_active": updated_user.get("is_active", True),
        "created_at": updated_user.get("created_at"),
    }

    # Keep linked patient/doctor email in sync when email is updated
    if "email" in updates:
        for table_name in ("patients", "doctors"):
            try:
                sb.table(table_name).update({"email": updates["email"]}).eq("user_id", target["id"]).execute()
            except Exception:
                pass

    try:
        log_event(
            event_type="USER_CREDENTIALS_UPDATED",
            actor_code=admin_session["userId"],
            user_id=user_code,
            target_table="users",
            target_id=str(target["id"]),
            status="SUCCESS",
            message=f"Admin '{admin_session['userId']}' updated credentials ({', '.join(changed_fields)}) for '{user_code}'",
            metadata={"updated_fields": changed_fields},
        )
    except Exception:
        pass

    return {"user": sanitized, "updated_fields": changed_fields}


def admin_create_patient_user(
    admin_identifier: str,
    admin_password: str,
    user_code: str,
    full_name: str,
    email: str,
    password: str,
    phone: Optional[str] = None,
    age: Optional[int] = None,
    gender: Optional[str] = None,
) -> Dict:
    """Create a new patient login in `users` and linked profile in `patients` after admin verification."""
    admin_ident = (admin_identifier or "").strip()
    admin_pw = admin_password or ""
    if not admin_ident or not admin_pw:
        raise PermissionError("Admin User ID/email and password are required for verification.")

    admin_session = verify_user_login(admin_ident, admin_pw)
    if admin_session is None or admin_session.get("dbRole") != "admin":
        try:
            log_event(
                event_type="PATIENT_CREATE_DENIED",
                actor_code=admin_ident,
                target_table="users",
                status="WARN",
                message=f"Denied patient creation for '{user_code}': admin verification failed",
            )
        except Exception:
            pass
        raise PermissionError("Admin verification failed. Invalid admin credentials or role.")

    code_clean = (user_code or "").strip()
    name_clean = (full_name or "").strip()
    email_clean = (email or "").strip()
    if not code_clean:
        raise ValueError("Patient User ID (e.g. user002) is required.")
    if not name_clean:
        raise ValueError("Patient full name is required.")
    if not _EMAIL_RE.match(email_clean):
        raise ValueError("Please provide a valid email address.")
    if len(password or "") < 6:
        raise ValueError("Password must be at least 6 characters long.")

    sb = get_supabase()
    if sb.table("users").select("id").ilike("user_code", code_clean).limit(1).execute().data:
        raise ValueError(f"User ID '{code_clean}' already exists.")
    if sb.table("users").select("id").ilike("email", email_clean).limit(1).execute().data:
        raise ValueError(f"Email '{email_clean}' is already in use.")

    pw_hash = hashlib.sha256(password.encode("utf-8")).hexdigest()
    u_res = (
        sb.table("users")
        .insert(
            {
                "user_code": code_clean,
                "full_name": name_clean,
                "role": "patient",
                "email": email_clean,
                "password_hash": pw_hash,
                "is_active": True,
            }
        )
        .execute()
    )
    created_user = u_res.data[0]

    patient_payload: Dict = {
        "patient_code": code_clean,
        "user_id": created_user["id"],
        "full_name": name_clean,
        "email": email_clean,
    }
    if phone and phone.strip():
        patient_payload["phone"] = phone.strip()
    if age is not None:
        patient_payload["age"] = int(age)
    if gender and gender.strip():
        patient_payload["gender"] = gender.strip()

    p_res = sb.table("patients").insert(patient_payload).execute()
    created_patient = p_res.data[0] if p_res.data else patient_payload

    try:
        log_event(
            event_type="PATIENT_USER_CREATED",
            actor_code=admin_session["userId"],
            user_id=code_clean,
            target_table="patients",
            target_id=str(created_patient.get("id")),
            status="SUCCESS",
            message=f"Admin '{admin_session['userId']}' created patient '{code_clean}' ({email_clean})",
        )
    except Exception:
        pass

    return {
        "user": {
            "id": created_user["id"],
            "user_code": created_user["user_code"],
            "full_name": created_user["full_name"],
            "role": created_user["role"],
            "email": created_user.get("email"),
            "is_active": created_user.get("is_active", True),
            "created_at": created_user.get("created_at"),
        },
        "patient": created_patient,
    }


def admin_create_doctor_user(
    admin_identifier: str,
    admin_password: str,
    user_code: str,
    full_name: str,
    email: str,
    password: str,
    specialization: str = "Diagnostic Radiology",
    hospital_name: Optional[str] = None,
    license_number: Optional[str] = None,
    phone: Optional[str] = None,
) -> Dict:
    """Create a new doctor login in `users` and linked profile in `doctors` after admin verification."""
    admin_ident = (admin_identifier or "").strip()
    admin_pw = admin_password or ""
    if not admin_ident or not admin_pw:
        raise PermissionError("Admin User ID/email and password are required for verification.")

    admin_session = verify_user_login(admin_ident, admin_pw)
    if admin_session is None or admin_session.get("dbRole") != "admin":
        try:
            log_event(
                event_type="DOCTOR_CREATE_DENIED",
                actor_code=admin_ident,
                target_table="users",
                status="WARN",
                message=f"Denied doctor creation for '{user_code}': admin verification failed",
            )
        except Exception:
            pass
        raise PermissionError("Admin verification failed. Invalid admin credentials or role.")

    code_clean = (user_code or "").strip()
    name_clean = (full_name or "").strip()
    email_clean = (email or "").strip()
    spec_clean = (specialization or "Diagnostic Radiology").strip() or "Diagnostic Radiology"
    if not code_clean:
        raise ValueError("Doctor User ID (e.g. doc002) is required.")
    if not name_clean:
        raise ValueError("Doctor full name is required.")
    if not _EMAIL_RE.match(email_clean):
        raise ValueError("Please provide a valid email address.")
    if len(password or "") < 6:
        raise ValueError("Password must be at least 6 characters long.")

    sb = get_supabase()
    if sb.table("users").select("id").ilike("user_code", code_clean).limit(1).execute().data:
        raise ValueError(f"User ID '{code_clean}' already exists.")
    if sb.table("users").select("id").ilike("email", email_clean).limit(1).execute().data:
        raise ValueError(f"Email '{email_clean}' is already in use.")

    pw_hash = hashlib.sha256(password.encode("utf-8")).hexdigest()
    u_res = (
        sb.table("users")
        .insert(
            {
                "user_code": code_clean,
                "full_name": name_clean,
                "role": "doctor",
                "email": email_clean,
                "password_hash": pw_hash,
                "is_active": True,
            }
        )
        .execute()
    )
    created_user = u_res.data[0]

    doctor_payload: Dict = {
        "doctor_code": code_clean,
        "user_id": created_user["id"],
        "full_name": name_clean,
        "specialization": spec_clean,
        "email": email_clean,
        "is_available": True,
    }
    if hospital_name and hospital_name.strip():
        doctor_payload["hospital_name"] = hospital_name.strip()
    if license_number and license_number.strip():
        doctor_payload["license_number"] = license_number.strip()
    if phone and phone.strip():
        doctor_payload["phone"] = phone.strip()

    d_res = sb.table("doctors").insert(doctor_payload).execute()
    created_doctor = d_res.data[0] if d_res.data else doctor_payload

    try:
        log_event(
            event_type="DOCTOR_USER_CREATED",
            actor_code=admin_session["userId"],
            user_id=code_clean,
            target_table="doctors",
            target_id=str(created_doctor.get("id")),
            status="SUCCESS",
            message=f"Admin '{admin_session['userId']}' created doctor '{code_clean}' ({email_clean})",
        )
    except Exception:
        pass

    return {
        "user": {
            "id": created_user["id"],
            "user_code": created_user["user_code"],
            "full_name": created_user["full_name"],
            "role": created_user["role"],
            "email": created_user.get("email"),
            "is_active": created_user.get("is_active", True),
            "created_at": created_user.get("created_at"),
        },
        "doctor": created_doctor,
    }


def verify_user_login(identifier: str, password: str) -> Optional[Dict]:
    """Authenticate a user by user_code or email against Supabase `users` table."""
    ident = (identifier or "").strip()
    if not ident:
        return None
    sb = get_supabase()

    # Match by user_code or email
    res = (
        sb.table("users")
        .select("id,user_code,full_name,role,email,password_hash,is_active")
        .ilike("user_code", ident)
        .limit(1)
        .execute()
    )
    if not res.data:
        res = (
            sb.table("users")
            .select("id,user_code,full_name,role,email,password_hash,is_active")
            .ilike("email", ident)
            .limit(1)
            .execute()
        )
    if not res.data:
        try:
            log_event(
                event_type="USER_LOGIN_FAILED",
                actor_code=ident,
                target_table="users",
                status="WARN",
                message=f"Login failed: user '{ident}' not found",
            )
        except Exception:
            pass
        return None

    user = res.data[0]
    if user.get("is_active") is False:
        return None

    stored_hash = (user.get("password_hash") or "").strip()
    if stored_hash:
        pw_sha = hashlib.sha256((password or "").encode("utf-8")).hexdigest()
        matched = hmac.compare_digest(stored_hash, pw_sha) or hmac.compare_digest(stored_hash, password or "")
        if not matched:
            try:
                log_event(
                    event_type="USER_LOGIN_FAILED",
                    actor_code=user["user_code"],
                    user_id=user["user_code"],
                    target_table="users",
                    target_id=str(user["id"]),
                    status="WARN",
                    message=f"Login failed: invalid password for '{user['user_code']}'",
                )
            except Exception:
                pass
            return None

    # Map Supabase role to dashboard path in hackathonmarshot
    role_map = {
        "admin": ("admin", "/admin/dashboard", "System Administration"),
        "labs": ("labs", "/labs/dashboard", "MRI Imaging Laboratory"),
        "doctor": ("radiologist", "/radiologist/dashboard", "Diagnostic Radiology"),
        "radiologist": ("radiologist", "/radiologist/dashboard", "Diagnostic Radiology"),
        "patient": ("patient", "/patient/dashboard", "Patient Portal"),
    }
    ui_role, dash_path, dept = role_map.get(
        user.get("role", "patient"), ("patient", "/patient/dashboard", "Patient Portal")
    )

    try:
        log_event(
            event_type="USER_LOGIN_SUCCESS",
            actor_code=user["user_code"],
            user_id=user["user_code"],
            target_table="users",
            target_id=str(user["id"]),
            status="SUCCESS",
            message=f"User '{user['user_code']}' ({user['role']}) signed in",
        )
    except Exception:
        pass

    return {
        "id": str(user["id"]),
        "userId": user["user_code"],
        "role": ui_role,
        "dbRole": user["role"],
        "email": user.get("email") or f"{user['user_code']}@neuronex.local",
        "fullName": user["full_name"],
        "department": dept,
        "dashboardPath": dash_path,
    }


def get_doctors() -> List[Dict]:
    sb = get_supabase()
    res = sb.table("doctors").select("*").order("id").execute()
    return res.data or []


def get_patients() -> List[Dict]:
    sb = get_supabase()
    res = sb.table("patients").select("*").order("id").execute()
    return res.data or []


def update_patient(
    patient_code: str,
    updates: Dict,
    actor_code: str = "admin001",
) -> Optional[Dict]:
    """Update editable fields for a patient profile in Supabase `patients` and log the event."""
    allowed = {
        "full_name",
        "age",
        "date_of_birth",
        "gender",
        "phone",
        "email",
        "blood_group",
        "address",
        "emergency_contact",
        "medical_history",
        "symptoms",
    }
    payload = {}
    for k, v in updates.items():
        if k not in allowed:
            continue
        if isinstance(v, str):
            v = v.strip() or None
        payload[k] = v

    if not payload:
        sb = get_supabase()
        res = sb.table("patients").select("*").eq("patient_code", patient_code).limit(1).execute()
        return res.data[0] if res.data else None

    sb = get_supabase()
    res = sb.table("patients").update(payload).eq("patient_code", patient_code).execute()
    if not res.data:
        return None
    updated = res.data[0]

    # Keep linked users row in sync for name/email when updated
    user_sync = {}
    if "full_name" in payload and payload["full_name"]:
        user_sync["full_name"] = payload["full_name"]
    if "email" in payload:
        user_sync["email"] = payload["email"]
    if user_sync and updated.get("user_id"):
        try:
            sb.table("users").update(user_sync).eq("id", updated["user_id"]).execute()
        except Exception:
            pass

    try:
        log_event(
            event_type="PATIENT_PROFILE_UPDATED",
            actor_code=actor_code,
            user_id=patient_code,
            target_table="patients",
            target_id=str(updated.get("id")),
            status="SUCCESS",
            message=f"Updated patient profile fields for {patient_code}: {', '.join(sorted(payload.keys()))}",
            metadata={"updated_fields": sorted(payload.keys())},
        )
    except Exception:
        pass
    return updated


def _ensure_user_and_patient(sb: Client, user_code: str, uploader_code: str) -> Optional[int]:
    """Ensure uploader & patient records exist and return patients.id."""
    sb.table("users").upsert(
        {
            "user_code": uploader_code,
            "full_name": "System Admin" if uploader_code == "admin001" else uploader_code,
            "role": "admin",
        },
        on_conflict="user_code",
        ignore_duplicates=True,
    ).execute()

    sb.table("users").upsert(
        {
            "user_code": user_code,
            "full_name": f"Patient ({user_code})",
            "role": "patient",
        },
        on_conflict="user_code",
        ignore_duplicates=True,
    ).execute()

    u_res = sb.table("users").select("id,full_name,email").eq("user_code", user_code).limit(1).execute()
    user_row = u_res.data[0] if u_res.data else None

    p_res = sb.table("patients").select("id").eq("patient_code", user_code).limit(1).execute()
    if p_res.data:
        return p_res.data[0]["id"]

    ins = (
        sb.table("patients")
        .insert(
            {
                "patient_code": user_code,
                "user_id": user_row["id"] if user_row else None,
                "full_name": user_row["full_name"] if user_row else f"Patient ({user_code})",
                "email": user_row.get("email") if user_row else None,
            }
        )
        .execute()
    )
    return ins.data[0]["id"] if ins.data else None


def save_prediction(
    filename: str,
    predicted_class: str,
    confidence: float,
    probabilities: Dict[str, float],
    summary: str,
    summary_source: str,
    user_id: str = "user001",
    upload_id: Optional[int] = None,
    actor_code: str = "admin001",
) -> Dict:
    sb = get_supabase()
    res = (
        sb.table("predictions")
        .insert(
            {
                "upload_id": upload_id,
                "user_id": user_id,
                "filename": filename,
                "predicted_class": predicted_class,
                "confidence": confidence,
                "probabilities_json": probabilities,
                "summary": summary,
                "summary_source": summary_source,
            }
        )
        .execute()
    )
    row = res.data[0]
    normalized = _normalize_prediction_row(row)
    log_event(
        event_type="PREDICTION_CREATED",
        actor_code=actor_code,
        user_id=user_id,
        target_table="predictions",
        target_id=str(normalized["id"]),
        status="SUCCESS",
        message=f"Analyzed {filename}: {predicted_class} ({confidence * 100:.1f}%)",
        metadata={"predicted_class": predicted_class, "confidence": confidence, "summary_source": summary_source},
    )
    return normalized


def get_predictions(limit: int = 50, user_id: Optional[str] = None) -> List[Dict]:
    sb = get_supabase()
    q = sb.table("predictions").select("*").order("id", desc=True).limit(limit)
    if user_id:
        q = q.eq("user_id", user_id)
    res = q.execute()
    return [_normalize_prediction_row(r) for r in (res.data or [])]


def get_prediction(prediction_id: int) -> Optional[Dict]:
    sb = get_supabase()
    res = sb.table("predictions").select("*").eq("id", prediction_id).limit(1).execute()
    return _normalize_prediction_row(res.data[0]) if res.data else None


def delete_prediction(prediction_id: int, actor_code: str = "admin001") -> bool:
    sb = get_supabase()
    existing = get_prediction(prediction_id)
    if existing is None:
        return False
    sb.table("predictions").delete().eq("id", prediction_id).execute()
    log_event(
        event_type="PREDICTION_DELETED",
        actor_code=actor_code,
        user_id=existing.get("user_id"),
        target_table="predictions",
        target_id=str(prediction_id),
        status="INFO",
        message=f"Deleted prediction #{prediction_id} ({existing.get('filename')})",
    )
    return True


def save_patient_upload(
    user_id: str,
    uploaded_by: str,
    patient_report: Dict,
    prediction_ids: List[int],
) -> Dict:
    sb = get_supabase()
    uploader_code = "admin001" if uploaded_by in ("admin", "", None) else uploaded_by
    patient_id = _ensure_user_and_patient(sb, user_id, uploader_code)
    storage_prefix = f"{user_id}/documents"

    res = (
        sb.table("patient_uploads")
        .insert(
            {
                "patient_id": patient_id,
                "user_id": user_id,
                "uploaded_by": uploader_code,
                "total_scans": patient_report["total_scans"],
                "flagged_count": patient_report["flagged_count"],
                "not_flagged_count": patient_report["not_flagged_count"],
                "majority_class": patient_report["majority_class"],
                "patient_status": patient_report["patient_status"],
                "unified_summary": patient_report["summary"],
                "summary_source": patient_report["summary_source"],
                "storage_prefix": storage_prefix,
            }
        )
        .execute()
    )
    case = res.data[0]
    upload_id = case["id"]

    if prediction_ids:
        sb.table("predictions").update({"upload_id": upload_id, "user_id": user_id}).in_("id", prediction_ids).execute()

    log_event(
        event_type="PATIENT_UPLOAD_CREATED",
        actor_code=uploader_code,
        user_id=user_id,
        target_table="patient_uploads",
        target_id=str(upload_id),
        status="SUCCESS",
        message=(
            f"Grouped {patient_report['total_scans']} scan(s) for {user_id}: "
            f"{patient_report['patient_status']} (majority={patient_report['majority_class']})"
        ),
        metadata={
            "prediction_ids": prediction_ids,
            "flagged_count": patient_report["flagged_count"],
            "majority_class": patient_report["majority_class"],
        },
    )
    return case


def update_patient_upload_storage(
    upload_id: int,
    bucket_id: str,
    storage_path: str,
) -> Optional[Dict]:
    """Attach Supabase bucket_id and full PDF storage_path to the single patient_uploads record."""
    sb = get_supabase()
    res = (
        sb.table("patient_uploads")
        .update({"bucket_id": bucket_id, "storage_path": storage_path})
        .eq("id", upload_id)
        .execute()
    )
    return res.data[0] if res.data else None


def get_patient_uploads(user_id: Optional[str] = None, limit: int = 50) -> List[Dict]:
    sb = get_supabase()
    q = sb.table("patient_uploads").select("*").order("id", desc=True).limit(limit)
    if user_id:
        q = q.eq("user_id", user_id)
    res = q.execute()
    return res.data or []


def save_judge_report(report: Dict, actor_code: str = "admin001") -> Dict:
    sb = get_supabase()
    res = (
        sb.table("judge_reports")
        .insert(
            {
                "predictor_name": report["predictor_name"],
                "golden_size": report["golden_size"],
                "verdict": report["verdict"],
                "accuracy": report["accuracy"],
                "tumor_recall": report["tumor_recall"],
                "tumor_precision": report["tumor_precision"],
                "false_alerts": report["false_alerts"],
                "missed": report["missed"],
                "metrics_json": report["metrics"],
                "report_text": report["report_text"],
                "report_source": report["report_source"],
            }
        )
        .execute()
    )
    saved = _normalize_judge_row(res.data[0])
    log_event(
        event_type="JUDGE_REPORT_CREATED",
        actor_code=actor_code,
        target_table="judge_reports",
        target_id=str(saved["id"]),
        status="SUCCESS" if saved["verdict"] == "PASS" else "WARN",
        message=(
            f"Judge AI report #{saved['id']}: {saved['verdict']} "
            f"(acc={saved['accuracy'] * 100:.1f}%, recall={saved['tumor_recall'] * 100:.1f}%)"
        ),
        metadata={"predictor_name": saved["predictor_name"], "golden_size": saved["golden_size"]},
    )
    return saved


def get_judge_reports(limit: int = 50) -> List[Dict]:
    sb = get_supabase()
    res = sb.table("judge_reports").select("*").order("id", desc=True).limit(limit).execute()
    return [_normalize_judge_row(r) for r in (res.data or [])]


def get_judge_report(report_id: int) -> Optional[Dict]:
    sb = get_supabase()
    res = sb.table("judge_reports").select("*").eq("id", report_id).limit(1).execute()
    return _normalize_judge_row(res.data[0]) if res.data else None


def get_appointments(user_id: Optional[str] = None, limit: int = 100) -> List[Dict]:
    """Fetch appointments joined with patient and doctor info from Supabase."""
    sb = get_supabase()
    q = (
        sb.table("appointments")
        .select("*, patients(patient_code, full_name, email, phone), doctors(doctor_code, full_name, specialization)")
        .order("appointment_date", desc=False)
        .limit(limit)
    )
    if user_id:
        q = q.eq("user_id", user_id)
    res = q.execute()
    return res.data or []


def create_appointment(payload: Dict, actor_code: str = "admin001") -> Dict:
    """Create an appointment strictly linked to a row in `patients` (and optionally `doctors`)."""
    sb = get_supabase()
    user_code = (payload.get("user_id") or "user001").strip()
    p_res = sb.table("patients").select("id,patient_code").eq("patient_code", user_code).limit(1).execute()
    if not p_res.data:
        raise ValueError(f"Patient '{user_code}' not found in patients table.")
    patient_id = p_res.data[0]["id"]

    doctor_id = payload.get("doctor_id")
    if not doctor_id:
        doctor_code = (payload.get("doctor_code") or "doc001").strip()
        d_res = sb.table("doctors").select("id").eq("doctor_code", doctor_code).limit(1).execute()
        doctor_id = d_res.data[0]["id"] if d_res.data else None

    existing = sb.table("appointments").select("id").order("id", desc=True).limit(1).execute().data or []
    next_num = (existing[0]["id"] + 1) if existing else 1
    code = payload.get("appointment_code") or f"APT_{next_num:03d}"

    row = {
        "appointment_code": code,
        "patient_id": patient_id,
        "user_id": user_code,
        "doctor_id": doctor_id,
        "upload_id": payload.get("upload_id"),
        "appointment_type": payload.get("appointment_type") or "MRI Review Consultation",
        "appointment_date": payload["appointment_date"],
        "appointment_time": payload.get("appointment_time") or "10:30 AM",
        "mode": payload.get("mode") or "In-person Consultation",
        "location": payload.get("location") or "NeuroNex Medical Review Centre",
        "status": payload.get("status") or "Confirmed",
        "notes": payload.get("notes"),
    }
    res = sb.table("appointments").insert(row).execute()
    saved = res.data[0]
    try:
        log_event(
            event_type="APPOINTMENT_CREATED",
            actor_code=actor_code,
            user_id=user_code,
            target_table="appointments",
            target_id=str(saved["id"]),
            status="SUCCESS",
            message=f"Scheduled {code} ({saved['appointment_type']}) for {user_code} on {saved['appointment_date']} at {saved['appointment_time']}",
        )
    except Exception:
        pass
    return saved


def update_appointment(appointment_id: int, updates: Dict, actor_code: str = "admin001") -> Optional[Dict]:
    allowed = {"appointment_type", "appointment_date", "appointment_time", "mode", "location", "status", "notes", "doctor_id"}
    payload = {k: v for k, v in updates.items() if k in allowed}
    if not payload:
        return None
    sb = get_supabase()
    res = sb.table("appointments").update(payload).eq("id", appointment_id).execute()
    if not res.data:
        return None
    updated = res.data[0]
    try:
        log_event(
            event_type="APPOINTMENT_UPDATED",
            actor_code=actor_code,
            user_id=updated.get("user_id"),
            target_table="appointments",
            target_id=str(appointment_id),
            status="INFO",
            message=f"Updated appointment #{appointment_id}: {', '.join(sorted(payload.keys()))}",
        )
    except Exception:
        pass
    return updated


def get_doctor_availability(doctor_code: Optional[str] = None) -> List[Dict]:
    """Return dates marked available by doctors from Supabase `doctor_availability`."""
    sb = get_supabase()
    q = sb.table("doctor_availability").select("*").eq("is_available", True).order("available_date")
    if doctor_code:
        q = q.eq("doctor_code", doctor_code)
    res = q.execute()
    return res.data or []


def set_doctor_availability(
    doctor_code: str,
    available_date: str,
    is_available: bool = True,
    notes: Optional[str] = None,
) -> Dict:
    """Mark or unmark a date as available for a doctor in Supabase `doctor_availability`."""
    sb = get_supabase()
    code = (doctor_code or "doc001").strip()
    date_str = (available_date or "").strip()
    if not date_str:
        raise ValueError("available_date (YYYY-MM-DD) is required.")

    if not is_available:
        sb.table("doctor_availability").delete().eq("doctor_code", code).eq("available_date", date_str).execute()
        try:
            log_event(
                event_type="DOCTOR_AVAILABILITY_UPDATED",
                actor_code=code,
                target_table="doctor_availability",
                target_id=f"{code}:{date_str}",
                status="INFO",
                message=f"Doctor '{code}' unmarked availability on {date_str}",
            )
        except Exception:
            pass
        return {"doctor_code": code, "available_date": date_str, "is_available": False}

    d_res = sb.table("doctors").select("id").eq("doctor_code", code).limit(1).execute()
    doctor_id = d_res.data[0]["id"] if d_res.data else None

    row = {
        "doctor_id": doctor_id,
        "doctor_code": code,
        "available_date": date_str,
        "is_available": True,
        "notes": (notes or "").strip() or None,
    }
    res = sb.table("doctor_availability").upsert(row, on_conflict="doctor_code,available_date").execute()
    saved = res.data[0] if res.data else row
    try:
        log_event(
            event_type="DOCTOR_AVAILABILITY_UPDATED",
            actor_code=code,
            target_table="doctor_availability",
            target_id=f"{code}:{date_str}",
            status="SUCCESS",
            message=f"Doctor '{code}' marked {date_str} as available",
        )
    except Exception:
        pass
    return saved
