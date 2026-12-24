import { useCallback, useEffect, useState } from "react";

export const API_BASE = (import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

export interface PatientUploadRow {
  id: number;
  user_id: string;
  uploaded_by: string;
  total_scans: number;
  flagged_count: number;
  not_flagged_count: number;
  majority_class: string;
  patient_status: string;
  unified_summary?: string | null;
  summary_source?: string | null;
  bucket_id?: string | null;
  storage_path?: string | null;
  created_at: string;
}

export interface PredictionRow {
  id: number;
  upload_id?: number | null;
  user_id: string;
  filename: string;
  predicted_class: string;
  confidence: number;
  probabilities?: Record<string, number>;
  tumor_score?: number;
  flagged?: boolean;
  summary?: string;
  summary_source?: string;
  has_heatmap?: boolean;
  explanation?: {
    title?: string;
    overview?: string;
    possible_causes?: string[];
    next_steps?: string[];
  };
  created_at: string;
}

export interface PatientRow {
  id: number;
  patient_code: string;
  full_name: string;
  age?: number | null;
  gender?: string | null;
  phone?: string | null;
  email?: string | null;
  blood_group?: string | null;
  symptoms?: string | null;
  medical_history?: string | null;
  created_at?: string;
}

export interface DoctorRow {
  id: number;
  doctor_code: string;
  full_name: string;
  specialization: string;
  license_number?: string | null;
  hospital_name?: string | null;
  phone?: string | null;
  email?: string | null;
  is_available?: boolean;
}

export interface AppointmentRow {
  id: number;
  appointment_code: string;
  patient_id?: number | null;
  user_id: string;
  appointment_type: string;
  appointment_date: string;
  appointment_time: string;
  mode: string;
  location: string;
  status: string;
  patients?: {
    patient_code?: string;
    full_name?: string;
    email?: string | null;
  } | null;
}

export function caseCode(id: number): string {
  return `CASE_${String(id).padStart(5, "0")}`;
}

export interface GroupedPatientUpload {
  user_id: string;
  latest: PatientUploadRow;
  history: PatientUploadRow[];
}

export function groupUploadsByUser(uploads: PatientUploadRow[]): GroupedPatientUpload[] {
  const byUser = new Map<string, PatientUploadRow[]>();
  for (const row of uploads) {
    const list = byUser.get(row.user_id) ?? [];
    list.push(row);
    byUser.set(row.user_id, list);
  }
  const groups: GroupedPatientUpload[] = [];
  for (const [user_id, list] of byUser.entries()) {
    const sorted = [...list].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    groups.push({ user_id, latest: sorted[0], history: sorted });
  }
  return groups.sort(
    (a, b) => new Date(b.latest.created_at).getTime() - new Date(a.latest.created_at).getTime()
  );
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function useRadiologistLiveData() {
  const [uploads, setUploads] = useState<PatientUploadRow[]>([]);
  const [predictions, setPredictions] = useState<PredictionRow[]>([]);
  const [patients, setPatients] = useState<PatientRow[]>([]);
  const [doctors, setDoctors] = useState<DoctorRow[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const [uRes, prRes, paRes, dRes, aRes] = await Promise.all([
        fetch(`${API_BASE}/admin/patient-uploads?limit=150`),
        fetch(`${API_BASE}/history?limit=150`),
        fetch(`${API_BASE}/patients`),
        fetch(`${API_BASE}/doctors`),
        fetch(`${API_BASE}/appointments?limit=100`),
      ]);
      if (uRes.ok) setUploads(await uRes.json());
      if (prRes.ok) setPredictions(await prRes.json());
      if (paRes.ok) setPatients(await paRes.json());
      if (dRes.ok) setDoctors(await dRes.json());
      if (aRes.ok) setAppointments(await aRes.json());
      if (!uRes.ok && !prRes.ok && !paRes.ok) {
        setErrorMsg(`Cannot reach backend API at ${API_BASE}.`);
      }
    } catch {
      setErrorMsg(`Cannot reach backend API at ${API_BASE}. Make sure uvicorn is running.`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    uploads,
    predictions,
    patients,
    doctors,
    appointments,
    loading,
    errorMsg,
    refresh,
  };
}
