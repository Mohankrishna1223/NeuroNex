import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List, Optional

DB_PATH = Path(__file__).resolve().parent / "neurolens.db"


def _connect(db_path: Path = DB_PATH) -> sqlite3.Connection:
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    return conn


def init_db(db_path: Path = DB_PATH) -> None:
    with _connect(db_path) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_code TEXT NOT NULL UNIQUE,
                full_name TEXT NOT NULL,
                role TEXT NOT NULL CHECK (role IN ('admin', 'patient')),
                email TEXT,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS patient_uploads (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                uploaded_by TEXT NOT NULL DEFAULT 'admin',
                total_scans INTEGER NOT NULL,
                flagged_count INTEGER NOT NULL,
                not_flagged_count INTEGER NOT NULL,
                majority_class TEXT NOT NULL,
                patient_status TEXT NOT NULL,
                unified_summary TEXT NOT NULL,
                summary_source TEXT NOT NULL,
                storage_prefix TEXT,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS predictions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                filename TEXT NOT NULL,
                predicted_class TEXT NOT NULL,
                confidence REAL NOT NULL,
                probabilities_json TEXT NOT NULL,
                summary TEXT NOT NULL,
                summary_source TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        # Safely ensure mapping columns exist on older local SQLite files
        existing_cols = {
            row["name"] for row in conn.execute("PRAGMA table_info(predictions)").fetchall()
        }
        if "upload_id" not in existing_cols:
            conn.execute("ALTER TABLE predictions ADD COLUMN upload_id INTEGER")
        if "user_id" not in existing_cols:
            conn.execute("ALTER TABLE predictions ADD COLUMN user_id TEXT DEFAULT 'user001'")
        conn.execute(
            """
            INSERT OR IGNORE INTO users (user_code, full_name, role, email, created_at)
            VALUES ('user001', 'Admin Patient (Ravi Teja)', 'admin', 'admin@neuronex.local', ?)
            """,
            (datetime.now(timezone.utc).isoformat(),),
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS judge_reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                predictor_name TEXT NOT NULL,
                golden_size INTEGER NOT NULL,
                verdict TEXT NOT NULL,
                accuracy REAL NOT NULL,
                tumor_recall REAL NOT NULL,
                tumor_precision REAL NOT NULL,
                false_alerts INTEGER NOT NULL,
                missed INTEGER NOT NULL,
                metrics_json TEXT NOT NULL,
                report_text TEXT NOT NULL,
                report_source TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


def save_prediction(
    filename: str,
    predicted_class: str,
    confidence: float,
    probabilities: Dict[str, float],
    summary: str,
    summary_source: str,
    user_id: str = "user001",
    upload_id: Optional[int] = None,
    db_path: Path = DB_PATH,
) -> Dict:
    created_at = datetime.now(timezone.utc).isoformat()
    with _connect(db_path) as conn:
        cursor = conn.execute(
            """
            INSERT INTO predictions (
                upload_id, user_id, filename, predicted_class, confidence,
                probabilities_json, summary, summary_source, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (upload_id, user_id, filename, predicted_class, confidence, json.dumps(probabilities), summary, summary_source, created_at),
        )
        conn.commit()
        record_id = cursor.lastrowid
    return {
        "id": record_id,
        "upload_id": upload_id,
        "user_id": user_id,
        "filename": filename,
        "predicted_class": predicted_class,
        "confidence": confidence,
        "probabilities": probabilities,
        "summary": summary,
        "summary_source": summary_source,
        "created_at": created_at,
    }


def _row_to_dict(row: sqlite3.Row) -> Dict:
    keys = row.keys()
    return {
        "id": row["id"],
        "upload_id": row["upload_id"] if "upload_id" in keys else None,
        "user_id": row["user_id"] if "user_id" in keys and row["user_id"] else "user001",
        "filename": row["filename"],
        "predicted_class": row["predicted_class"],
        "confidence": row["confidence"],
        "probabilities": json.loads(row["probabilities_json"]),
        "summary": row["summary"],
        "summary_source": row["summary_source"],
        "created_at": row["created_at"],
    }


def save_patient_upload(
    user_id: str,
    uploaded_by: str,
    patient_report: Dict,
    prediction_ids: List[int],
    db_path: Path = DB_PATH,
) -> Dict:
    """Group all slices/pages from one Streamlit upload under a single admin/patient case."""
    created_at = datetime.now(timezone.utc).isoformat()
    storage_prefix = f"{user_id}/documents"
    with _connect(db_path) as conn:
        conn.execute(
            """
            INSERT OR IGNORE INTO users (user_code, full_name, role, email, created_at)
            VALUES (?, ?, 'admin', ?, ?)
            """,
            (user_id, f"Patient ({user_id})", f"{user_id}@neuronex.local", created_at),
        )
        cursor = conn.execute(
            """
            INSERT INTO patient_uploads (
                user_id, uploaded_by, total_scans, flagged_count, not_flagged_count,
                majority_class, patient_status, unified_summary, summary_source,
                storage_prefix, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id,
                uploaded_by,
                patient_report["total_scans"],
                patient_report["flagged_count"],
                patient_report["not_flagged_count"],
                patient_report["majority_class"],
                patient_report["patient_status"],
                patient_report["summary"],
                patient_report["summary_source"],
                storage_prefix,
                created_at,
            ),
        )
        upload_id = cursor.lastrowid
        if prediction_ids:
            placeholders = ",".join("?" for _ in prediction_ids)
            conn.execute(
                f"UPDATE predictions SET upload_id = ?, user_id = ? WHERE id IN ({placeholders})",
                [upload_id, user_id, *prediction_ids],
            )
        conn.commit()
    return {
        "id": upload_id,
        "user_id": user_id,
        "uploaded_by": uploaded_by,
        "total_scans": patient_report["total_scans"],
        "flagged_count": patient_report["flagged_count"],
        "not_flagged_count": patient_report["not_flagged_count"],
        "majority_class": patient_report["majority_class"],
        "patient_status": patient_report["patient_status"],
        "unified_summary": patient_report["summary"],
        "summary_source": patient_report["summary_source"],
        "storage_prefix": storage_prefix,
        "created_at": created_at,
    }


def get_patient_uploads(
    user_id: Optional[str] = None,
    limit: int = 50,
    db_path: Path = DB_PATH,
) -> List[Dict]:
    with _connect(db_path) as conn:
        if user_id:
            rows = conn.execute(
                "SELECT * FROM patient_uploads WHERE user_id = ? ORDER BY id DESC LIMIT ?",
                (user_id, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM patient_uploads ORDER BY id DESC LIMIT ?",
                (limit,),
            ).fetchall()
    return [dict(r) for r in rows]


def get_predictions(limit: int = 50, db_path: Path = DB_PATH) -> List[Dict]:
    with _connect(db_path) as conn:
        rows = conn.execute("SELECT * FROM predictions ORDER BY id DESC LIMIT ?", (limit,)).fetchall()
    return [_row_to_dict(r) for r in rows]


def get_prediction(prediction_id: int, db_path: Path = DB_PATH) -> Optional[Dict]:
    with _connect(db_path) as conn:
        row = conn.execute("SELECT * FROM predictions WHERE id = ?", (prediction_id,)).fetchone()
    return _row_to_dict(row) if row else None


def delete_prediction(prediction_id: int, db_path: Path = DB_PATH) -> bool:
    with _connect(db_path) as conn:
        cursor = conn.execute("DELETE FROM predictions WHERE id = ?", (prediction_id,))
        conn.commit()
        return cursor.rowcount > 0


def save_judge_report(report: Dict, db_path: Path = DB_PATH) -> Dict:
    created_at = datetime.now(timezone.utc).isoformat()
    with _connect(db_path) as conn:
        cursor = conn.execute(
            """
            INSERT INTO judge_reports (
                predictor_name, golden_size, verdict, accuracy, tumor_recall,
                tumor_precision, false_alerts, missed, metrics_json,
                report_text, report_source, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                report["predictor_name"],
                report["golden_size"],
                report["verdict"],
                report["accuracy"],
                report["tumor_recall"],
                report["tumor_precision"],
                report["false_alerts"],
                report["missed"],
                json.dumps(report["metrics"]),
                report["report_text"],
                report["report_source"],
                created_at,
            ),
        )
        conn.commit()
        record_id = cursor.lastrowid
    return {
        "id": record_id,
        "predictor_name": report["predictor_name"],
        "golden_size": report["golden_size"],
        "verdict": report["verdict"],
        "accuracy": report["accuracy"],
        "tumor_recall": report["tumor_recall"],
        "tumor_precision": report["tumor_precision"],
        "false_alerts": report["false_alerts"],
        "missed": report["missed"],
        "metrics": report["metrics"],
        "report_text": report["report_text"],
        "report_source": report["report_source"],
        "created_at": created_at,
    }


def _judge_row_to_dict(row: sqlite3.Row) -> Dict:
    return {
        "id": row["id"],
        "predictor_name": row["predictor_name"],
        "golden_size": row["golden_size"],
        "verdict": row["verdict"],
        "accuracy": row["accuracy"],
        "tumor_recall": row["tumor_recall"],
        "tumor_precision": row["tumor_precision"],
        "false_alerts": row["false_alerts"],
        "missed": row["missed"],
        "metrics": json.loads(row["metrics_json"]),
        "report_text": row["report_text"],
        "report_source": row["report_source"],
        "created_at": row["created_at"],
    }


def get_judge_reports(limit: int = 50, db_path: Path = DB_PATH) -> List[Dict]:
    with _connect(db_path) as conn:
        rows = conn.execute("SELECT * FROM judge_reports ORDER BY id DESC LIMIT ?", (limit,)).fetchall()
    return [_judge_row_to_dict(r) for r in rows]


def get_judge_report(report_id: int, db_path: Path = DB_PATH) -> Optional[Dict]:
    with _connect(db_path) as conn:
        row = conn.execute("SELECT * FROM judge_reports WHERE id = ?", (report_id,)).fetchone()
    return _judge_row_to_dict(row) if row else None
