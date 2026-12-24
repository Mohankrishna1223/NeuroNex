import { useCallback, useEffect, useState } from "react";
import { Eye, FileText, RefreshCw, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChasingSpinner, Skeleton } from "@/components/ui/loading";

const API_BASE = (import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

interface PatientUpload {
  id: number;
  user_id: string;
  uploaded_by: string;
  total_scans: number;
  flagged_count: number;
  majority_class: string;
  patient_status: string;
  bucket_id?: string | null;
  storage_path?: string | null;
  summary_source?: string | null;
  created_at: string;
}

interface DoctorRow {
  id: number;
  doctor_code: string;
  full_name: string;
  specialization: string;
}

interface SubmittedScansProps {
  globalSearch: string;
}

function formatDate(iso?: string) {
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

export default function SubmittedScans({ globalSearch }: SubmittedScansProps) {
  const [uploads, setUploads] = useState<PatientUpload[]>([]);
  const [doctors, setDoctors] = useState<DoctorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [pdfCase, setPdfCase] = useState<PatientUpload | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const [uRes, dRes] = await Promise.all([
        fetch(`${API_BASE}/admin/patient-uploads?limit=150`),
        fetch(`${API_BASE}/doctors`),
      ]);
      if (uRes.ok) setUploads(await uRes.json());
      if (dRes.ok) setDoctors(await dRes.json());
    } catch {
      setErrorMsg(`Cannot reach backend API at ${API_BASE}.`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const query = globalSearch.trim().toLowerCase();
  const filtered = uploads.filter(
    (u) =>
      !query ||
      `case_${u.id}`.includes(query) ||
      u.user_id.toLowerCase().includes(query) ||
      u.majority_class.toLowerCase().includes(query)
  );

  const primaryDoctor = doctors[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
              Submitted Scans
            </h1>
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-700"
            >
              Live Supabase Data
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Read-only overview of analyzed MRI cases stored in Supabase and routed to reviewing doctors.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={loadData} disabled={loading} className="bg-white">
          {loading ? <ChasingSpinner size={14} strokeColor="#2563EB" /> : <RefreshCw className="h-3.5 w-3.5" />}
          Refresh
        </Button>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs font-medium text-[#5B6B82]">Total Submitted Cases</p>
          <p className="mt-1.5 text-2xl font-bold text-[#172033]">{loading ? "…" : uploads.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#5B6B82]">Flagged for Priority Review</p>
          <p className="mt-1.5 text-2xl font-bold text-rose-700">
            {loading ? "…" : uploads.filter((u) => u.patient_status === "FLAGGED").length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#5B6B82]">Registered Reviewing Doctors</p>
          <p className="mt-1.5 text-2xl font-bold text-[#172033]">{loading ? "…" : doctors.length}</p>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="text-sm font-bold text-[#172033]">
            Submitted Cases Directory ({filtered.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="px-5 py-3">Case ID</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Reviewing Doctor</th>
                <th className="px-4 py-3">Slices</th>
                <th className="px-4 py-3">AI Status</th>
                <th className="px-4 py-3">Summary Source</th>
                <th className="px-4 py-3">Submitted At</th>
                <th className="px-5 py-3 text-right">PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && uploads.length === 0 ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={8} className="px-5 py-3.5">
                      <Skeleton className="h-4 w-full" />
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-[#64748B]">
                    No submitted cases found in Supabase.
                  </td>
                </tr>
              ) : (
                filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-mono font-semibold text-[#2563EB]">
                      CASE_{String(u.id).padStart(5, "0")}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#172033]">{u.user_id}</td>
                    <td className="px-4 py-3 text-[#334155]">
                      {primaryDoctor
                        ? `${primaryDoctor.full_name} (${primaryDoctor.specialization})`
                        : "Unassigned"}
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      {u.total_scans} ({u.flagged_count} flagged)
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                          u.patient_status === "FLAGGED"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {u.patient_status}
                      </span>
                    </td>
                    <td className="px-4 py-3 uppercase text-[#64748B]">{u.summary_source || "-"}</td>
                    <td className="px-4 py-3 text-[#64748B]">{formatDate(u.created_at)}</td>
                    <td className="px-5 py-3 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPdfCase(u)}
                        className="h-7 px-2.5 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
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

      {pdfCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-[2px]">
          <div className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#172033]">
                <FileText className="h-4 w-4 text-[#2563EB]" />
                CASE_{String(pdfCase.id).padStart(5, "0")} — {pdfCase.user_id}
              </div>
              <button
                type="button"
                onClick={() => setPdfCase(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <iframe
              title={`Case ${pdfCase.id} PDF`}
              src={`${API_BASE}/admin/patient-uploads/${pdfCase.id}/pdf`}
              className="h-full w-full flex-1 bg-slate-100"
            />
          </div>
        </div>
      )}
    </div>
  );
}
