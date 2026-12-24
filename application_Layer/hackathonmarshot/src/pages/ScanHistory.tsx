import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Eye, FileText, RefreshCw, Search, Upload, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ChasingSpinner, Skeleton } from "@/components/ui/loading";
import type { LabUploadRecord } from "@/types/labsUpload";

const API_BASE = (import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

interface PatientUpload {
  id: number;
  user_id: string;
  uploaded_by: string;
  total_scans: number;
  flagged_count: number;
  not_flagged_count: number;
  majority_class: string;
  patient_status: string;
  bucket_id?: string | null;
  storage_path?: string | null;
  summary_source?: string | null;
  created_at: string;
}

interface ScanHistoryProps {
  uploadedRecords?: LabUploadRecord[];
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

export default function ScanHistory({ globalSearch }: ScanHistoryProps) {
  const navigate = useNavigate();
  const [uploads, setUploads] = useState<PatientUpload[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [pdfCase, setPdfCase] = useState<PatientUpload | null>(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(`${API_BASE}/admin/patient-uploads?limit=150`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setUploads(await res.json());
    } catch {
      setErrorMsg(`Cannot load scan history from ${API_BASE}.`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const effectiveSearch = (search || globalSearch).trim().toLowerCase();
  const filtered = useMemo(() => {
    return uploads.filter((u) => {
      const matchesStatus = statusFilter === "ALL" || u.patient_status === statusFilter;
      const matchesQuery =
        !effectiveSearch ||
        `case_${u.id}`.includes(effectiveSearch) ||
        u.user_id.toLowerCase().includes(effectiveSearch) ||
        u.majority_class.toLowerCase().includes(effectiveSearch);
      return matchesStatus && matchesQuery;
    });
  }, [uploads, statusFilter, effectiveSearch]);

  const exportCsv = () => {
    const header = [
      "Case ID",
      "Patient",
      "Uploaded By",
      "Total Slices",
      "Flagged",
      "Not Flagged",
      "Majority Class",
      "Patient Status",
      "Storage Path",
      "Created At",
    ];
    const rows = filtered.map((u) => [
      `CASE_${String(u.id).padStart(5, "0")}`,
      u.user_id,
      u.uploaded_by,
      u.total_scans,
      u.flagged_count,
      u.not_flagged_count,
      u.majority_class,
      u.patient_status,
      u.storage_path || "",
      u.created_at,
    ]);
    const csv = [header, ...rows]
      .map((line) => line.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "labs-scan-history.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
              Scan History
            </h1>
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-700"
            >
              Live Supabase Records
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            All MRI upload cases recorded in Supabase <code>patient_uploads</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadHistory} disabled={loading} className="bg-white">
            {loading ? <ChasingSpinner size={14} strokeColor="#2563EB" /> : <RefreshCw className="h-3.5 w-3.5" />}
            Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={exportCsv} disabled={filtered.length === 0} className="bg-white">
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
          <Button size="sm" onClick={() => navigate("/labs/upload-scans")}>
            <Upload className="h-3.5 w-3.5" />
            Upload New Scan
          </Button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {errorMsg}
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search case, patient, or class..."
              className="h-8 pl-9 text-xs"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033]"
          >
            <option value="ALL">All Statuses</option>
            <option value="FLAGGED">FLAGGED</option>
            <option value="NOT FLAGGED">NOT FLAGGED</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="px-5 py-3">Case ID</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Uploaded By</th>
                <th className="px-4 py-3">Slices</th>
                <th className="px-4 py-3">Majority Class</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Created At</th>
                <th className="px-5 py-3 text-right">Report PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && uploads.length === 0 ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={8} className="px-5 py-3.5">
                      <Skeleton className="h-4 w-full" />
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-[#64748B]">
                    No scan history records match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-mono font-semibold text-[#2563EB]">
                      CASE_{String(u.id).padStart(5, "0")}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#172033]">{u.user_id}</td>
                    <td className="px-4 py-3 text-[#475569]">{u.uploaded_by}</td>
                    <td className="px-4 py-3 tabular-nums">
                      {u.total_scans} ({u.flagged_count} flagged)
                    </td>
                    <td className="px-4 py-3 uppercase text-[#334155]">{u.majority_class}</td>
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
