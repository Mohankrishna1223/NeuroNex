import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { CheckCircle2, Eye, FileText, Search, Trash2, UploadCloud, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChasingSpinner, Skeleton } from "@/components/ui/loading";
import { useAuth } from "@/context/AuthContext";
import type { LabUploadRecord, UploadDraft } from "@/types/labsUpload";

const API_BASE = (import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

interface PatientRow {
  id: number;
  patient_code: string;
  full_name: string;
  email?: string | null;
}

interface PatientUpload {
  id: number;
  user_id: string;
  total_scans: number;
  flagged_count: number;
  majority_class: string;
  patient_status: string;
  storage_path?: string | null;
  created_at: string;
}

interface BatchResponse {
  total: number;
  flagged_count: number;
  not_flagged_count: number;
  user_id: string;
  prediction_id: number;
  storage_path?: string | null;
  upload_case?: PatientUpload;
  batch_summary?: string;
  batch_summary_source?: string;
}

interface UploadMriScansProps {
  history?: LabUploadRecord[];
  onAddRecord?: (record: LabUploadRecord) => void;
  savedDraft?: UploadDraft | null;
  onSaveDraft?: (draft: UploadDraft | null) => void;
}

export default function UploadMriScans(_props: UploadMriScansProps) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [patients, setPatients] = useState<PatientRow[]>([]);
  const [recentUploads, setRecentUploads] = useState<PatientUpload[]>([]);
  const [loadingInit, setLoadingInit] = useState(true);

  const [selectedPatientCode, setSelectedPatientCode] = useState("");
  const [patientQuery, setPatientQuery] = useState("");
  const [useOllama, setUseOllama] = useState(true);
  const [files, setFiles] = useState<File[]>([]);

  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [result, setResult] = useState<BatchResponse | null>(null);
  const [pdfCaseId, setPdfCaseId] = useState<number | null>(null);

  const loadInit = useCallback(async () => {
    setLoadingInit(true);
    try {
      const [pRes, uRes] = await Promise.all([
        fetch(`${API_BASE}/patients`),
        fetch(`${API_BASE}/admin/patient-uploads?limit=5`),
      ]);
      if (pRes.ok) {
        const pData = (await pRes.json()) as PatientRow[];
        setPatients(pData);
      }
      if (uRes.ok) setRecentUploads(await uRes.json());
    } catch {
      setErrorMsg(`Cannot reach backend API at ${API_BASE}.`);
    } finally {
      setLoadingInit(false);
    }
  }, []);

  const selectedPatient = patients.find((p) => p.patient_code === selectedPatientCode) ?? null;
  const q = patientQuery.trim().toLowerCase();
  const matchingPatients = q
    ? patients.filter(
        (p) =>
          p.patient_code.toLowerCase().includes(q) ||
          (p.email || "").toLowerCase().includes(q)
      )
    : [];

  useEffect(() => {
    loadInit();
  }, [loadInit]);

  const handleFileChange = (picked: FileList | null) => {
    if (!picked) return;
    setFiles((prev) => [...prev, ...Array.from(picked)]);
    setErrorMsg("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setResult(null);

    if (!selectedPatientCode.trim()) {
      setErrorMsg("Please search and select a patient by User ID or email.");
      return;
    }
    if (files.length === 0) {
      setErrorMsg("Please select at least one MRI image (JPG/PNG) or PDF report.");
      return;
    }

    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));

    const uploadedBy = user?.userId || "labs001";
    const url = `${API_BASE}/predict/batch?use_ollama=${useOllama ? "true" : "false"}&user_id=${encodeURIComponent(
      selectedPatientCode.trim()
    )}&uploaded_by=${encodeURIComponent(uploadedBy)}`;

    setUploading(true);
    try {
      const res = await fetch(url, { method: "POST", body: formData });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data?.detail || `Upload failed (HTTP ${res.status}).`);
        return;
      }
      setResult(data as BatchResponse);
      setFiles([]);
      loadInit();
    } catch {
      setErrorMsg(`Upload request failed. Make sure uvicorn is running at ${API_BASE}.`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs text-[#64748B]">
          <button
            type="button"
            onClick={() => navigate("/labs/dashboard")}
            className="hover:text-[#2563EB] hover:underline"
          >
            Dashboard
          </button>{" "}
          / <span className="font-medium text-[#172033]">Upload MRI Scans</span>
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
            Upload MRI Scans
          </h1>
          <Badge
            variant="outline"
            className="border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-700"
          >
            Live AI + Supabase Upload
          </Badge>
        </div>
        <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
          Uploads images or PDFs directly to <code>POST /predict/batch</code>, saves one record in Supabase, and stores the marked multi-slice PDF.
        </p>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {errorMsg}
        </div>
      )}

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
                Target Patient (search by User ID or email)
              </label>
              {loadingInit && patients.length === 0 ? (
                <Skeleton className="h-9 w-full rounded-lg" />
              ) : selectedPatient ? (
                <div className="flex h-9 items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs text-emerald-900">
                  <span className="truncate font-medium">
                    <strong>{selectedPatient.patient_code}</strong> · {selectedPatient.email || "No email"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPatientCode("");
                      setPatientQuery("");
                    }}
                    disabled={uploading}
                    className="shrink-0 rounded p-0.5 text-emerald-700 hover:bg-emerald-100"
                    aria-label="Clear selected patient"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={patientQuery}
                    onChange={(e) => setPatientQuery(e.target.value)}
                    disabled={uploading}
                    placeholder="Type user001 or patient@gmail.com..."
                    className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white pl-9 pr-3 text-xs text-[#172033] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                  {q && (
                    <div className="absolute left-0 right-0 top-10 z-20 max-h-48 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
                      {matchingPatients.length === 0 ? (
                        <p className="px-3 py-2.5 text-[11px] text-[#64748B]">
                          No matching patient for &ldquo;{patientQuery}&rdquo;
                        </p>
                      ) : (
                        matchingPatients.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setSelectedPatientCode(p.patient_code);
                              setPatientQuery("");
                              setErrorMsg("");
                            }}
                            className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-blue-50"
                          >
                            <span>
                              <strong className="text-[#172033]">{p.patient_code}</strong>{" "}
                              <span className="text-[#64748B]">· {p.full_name}</span>
                            </span>
                            <span className="truncate text-[11px] text-[#2563EB]">
                              {p.email || "No email"}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-end">
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-[#334155]">
                <input
                  type="checkbox"
                  checked={useOllama}
                  onChange={(e) => setUseOllama(e.target.checked)}
                  disabled={uploading}
                  className="h-3.5 w-3.5 accent-[#2563EB]"
                />
                Generate AI clinical summary with Ollama
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
              MRI Images or PDF Report (JPG, PNG, PDF)
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center transition hover:border-[#2563EB] hover:bg-blue-50/40">
              <UploadCloud className="h-8 w-8 text-[#2563EB]" />
              <p className="mt-2 text-xs font-semibold text-[#172033]">
                Click to select MRI slices or a multi-page PDF
              </p>
              <p className="mt-0.5 text-[11px] text-[#64748B]">
                All pages/slices are combined into one unified case and PDF in Supabase Storage.
              </p>
              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                className="hidden"
                disabled={uploading}
                onChange={(e) => handleFileChange(e.target.files)}
              />
            </label>

            {files.length > 0 && (
              <div className="mt-3 space-y-1.5">
                {files.map((f, idx) => (
                  <div
                    key={`${f.name}-${idx}`}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  >
                    <span className="flex items-center gap-2 truncate font-medium text-[#172033]">
                      <FileText className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                      {f.name}
                      <span className="text-[11px] text-[#64748B]">
                        ({(f.size / 1024).toFixed(1)} KB)
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                      disabled={uploading}
                      className="text-slate-400 hover:text-rose-600"
                      aria-label={`Remove ${f.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {uploading && (
            <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-medium text-blue-800">
              <ChasingSpinner size={18} strokeColor="#2563EB" />
              <span>
                Analyzing slices, generating Grad-CAM marked PDF, and uploading to Supabase…
              </span>
            </div>
          )}

          <div className="flex justify-end">
            <Button type="submit" disabled={uploading || files.length === 0}>
              {uploading ? (
                <ChasingSpinner size={14} trackColor="rgba(255,255,255,0.3)" strokeColor="#ffffff" />
              ) : (
                <UploadCloud className="h-4 w-4" />
              )}
              {uploading ? "Analyzing & Uploading…" : "Analyze & Upload to Supabase"}
            </Button>
          </div>
        </form>
      </Card>

      {result && (
        <Card className="border-emerald-200 bg-emerald-50/50 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600" />
              <div>
                <h3 className="text-sm font-bold text-emerald-900">
                  Uploaded &amp; Analyzed Successfully
                </h3>
                <p className="mt-0.5 text-xs text-emerald-800">
                  Patient: <strong>{result.user_id}</strong> · {result.total} slice(s) ·{" "}
                  <strong>{result.flagged_count} flagged</strong> · Status:{" "}
                  <strong>{result.upload_case?.patient_status}</strong>
                </p>
              </div>
            </div>
            {result.upload_case?.id && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPdfCaseId(result.upload_case!.id)}
                className="bg-white"
              >
                <Eye className="h-3.5 w-3.5" />
                View Stored PDF
              </Button>
            )}
          </div>
          {result.batch_summary && (
            <p className="mt-3 whitespace-pre-wrap rounded-lg border border-emerald-200/70 bg-white p-3 text-xs text-[#334155]">
              {result.batch_summary}
            </p>
          )}
        </Card>
      )}

      {/* Latest 5 real uploads */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-sm font-bold text-[#172033]">Recent Uploads (Supabase)</h3>
          <Button variant="outline" size="sm" onClick={() => navigate("/labs/scan-history")}>
            View All
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-xs">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="px-5 py-3">Case</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Slices</th>
                <th className="px-4 py-3">Majority Class</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentUploads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-6 text-center text-[#64748B]">
                    No uploads recorded yet.
                  </td>
                </tr>
              ) : (
                recentUploads.map((u) => (
                  <tr key={u.id}>
                    <td className="px-5 py-3 font-mono font-semibold text-[#2563EB]">
                      CASE_{String(u.id).padStart(5, "0")}
                    </td>
                    <td className="px-4 py-3">{u.user_id}</td>
                    <td className="px-4 py-3">{u.total_scans}</td>
                    <td className="px-4 py-3 uppercase">{u.majority_class}</td>
                    <td className="px-4 py-3 font-semibold">{u.patient_status}</td>
                    <td className="px-5 py-3 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPdfCaseId(u.id)}
                        className="h-7 px-2.5 text-xs"
                      >
                        View PDF
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {pdfCaseId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-[2px]">
          <div className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
              <span className="text-sm font-bold text-[#172033]">
                CASE_{String(pdfCaseId).padStart(5, "0")} — Stored Multi-Slice PDF
              </span>
              <button
                type="button"
                onClick={() => setPdfCaseId(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <iframe
              title={`Case ${pdfCaseId} PDF`}
              src={`${API_BASE}/admin/patient-uploads/${pdfCaseId}/pdf`}
              className="h-full w-full flex-1 bg-slate-100"
            />
          </div>
        </div>
      )}
    </div>
  );
}
