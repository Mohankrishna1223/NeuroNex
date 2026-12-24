import { useCallback, useEffect, useState } from "react";
import { Download, Eye, FileBarChart2, History, RefreshCw, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  caseCode,
  groupUploadsByUser,
  type GroupedPatientUpload,
  type PatientUploadRow,
} from "@/lib/radiologistData";

const API_BASE = (import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

interface ReportsOverviewProps {
  globalSearch?: string;
}

interface PatientUpload {
  id: number;
  user_id: string;
  uploaded_by: string;
  total_scans: number;
  flagged_count: number;
  not_flagged_count: number;
  majority_class: string;
  patient_status: string;
  unified_summary: string;
  summary_source: string;
  bucket_id?: string | null;
  storage_path?: string | null;
  created_at: string;
}

interface PatientRow {
  patient_code: string;
  full_name: string;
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

export default function ReportsOverview({ globalSearch = "" }: ReportsOverviewProps) {
  const [uploads, setUploads] = useState<PatientUpload[]>([]);
  const [patientNames, setPatientNames] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "FLAGGED" | "NOT FLAGGED">("ALL");
  const [pdfModal, setPdfModal] = useState<PatientUploadRow | null>(null);
  const [historyGroup, setHistoryGroup] = useState<GroupedPatientUpload | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const loadReports = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const [upRes, pRes] = await Promise.all([
        fetch(`${API_BASE}/admin/patient-uploads?limit=100`),
        fetch(`${API_BASE}/patients`),
      ]);
      if (!upRes.ok) throw new Error(`Failed to load reports (${upRes.status})`);
      setUploads((await upRes.json()) as PatientUpload[]);
      if (pRes.ok) {
        const patients = (await pRes.json()) as PatientRow[];
        const map: Record<string, string> = {};
        for (const p of patients) {
          map[p.patient_code] = p.full_name;
        }
        setPatientNames(map);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : `Cannot reach backend at ${API_BASE}`
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const effectiveQuery = (query || globalSearch).trim().toLowerCase();
  const grouped = groupUploadsByUser(uploads as PatientUploadRow[]);
  const flaggedTotal = grouped.filter((g) => g.latest.patient_status === "FLAGGED").length;
  const notFlaggedTotal = grouped.length - flaggedTotal;

  const filtered = grouped.filter((g) => {
    const u = g.latest;
    const pName = patientNames[u.user_id] ?? "";
    const matchesStatus = statusFilter === "ALL" || u.patient_status === statusFilter;
    const matchesSearch =
      !effectiveQuery ||
      `${caseCode(u.id)} ${u.user_id} ${pName} ${u.majority_class} ${u.storage_path ?? ""}`
        .toLowerCase()
        .includes(effectiveQuery);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
              Reports Overview
            </h2>
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-700"
            >
              Live Supabase Data
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            All finalized multi-slice marked PDF reports stored in Supabase Storage.
          </p>
        </div>

        <button
          type="button"
          onClick={loadReports}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#172033] hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs font-medium text-[#5B6B82]">Patients with Reports</p>
          <p className="mt-1.5 text-2xl font-bold text-[#172033]">
            {loading ? "…" : grouped.length}
          </p>
          <p className="mt-0.5 text-[10.5px] text-[#64748B]">{uploads.length} total PDFs stored</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#5B6B82]">Flagged Cases</p>
          <p className="mt-1.5 text-2xl font-bold text-amber-700">
            {loading ? "…" : flaggedTotal}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#5B6B82]">Not Flagged Cases</p>
          <p className="mt-1.5 text-2xl font-bold text-emerald-700">
            {loading ? "…" : notFlaggedTotal}
          </p>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by Case ID, patient name/code, finding, or storage path..."
              className="h-9 bg-white pl-9 pr-8 text-xs"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {(["ALL", "FLAGGED", "NOT FLAGGED"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === st
                    ? "bg-[#2563EB] text-white"
                    : "border border-slate-200 bg-white text-[#475569] hover:bg-slate-50"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Real Reports Table */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <FileBarChart2 className="h-4 w-4 text-[#2563EB]" />
            <h3 className="text-sm font-bold text-[#172033]">Stored Reports</h3>
          </div>
          <span className="text-xs text-[#64748B]">{filtered.length} report(s)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="px-5 py-3">Case ID</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Majority Finding</th>
                <th className="px-4 py-3">Slices</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">AI Summary</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length ? (
                filtered.map((g) => {
                  const u = g.latest;
                  const pdfUrl = `${API_BASE}/admin/patient-uploads/${u.id}/pdf`;
                  return (
                    <tr key={g.user_id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-semibold text-[#172033]">
                        {caseCode(u.id)}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#172033]">
                          {patientNames[u.user_id] || u.user_id}
                        </p>
                        <p className="text-[10.5px] text-[#64748B]">{u.user_id}</p>
                      </td>
                      <td className="px-4 py-3 font-semibold uppercase text-[#172033]">
                        {u.majority_class}
                      </td>
                      <td className="px-4 py-3 text-[#475569]">
                        {u.flagged_count}/{u.total_scans} flagged
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                            u.patient_status === "FLAGGED"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {u.patient_status}
                        </span>
                      </td>
                      <td className="px-4 py-3 uppercase text-[#64748B]">
                        {u.summary_source}
                      </td>
                      <td className="px-4 py-3 text-[#64748B]">{formatDate(u.created_at)}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPdfModal(u)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-[#172033] hover:bg-slate-50"
                          >
                            <Eye className="h-3 w-3" /> View
                          </button>
                          <a
                            href={pdfUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-md bg-[#2563EB] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#1D4ED8]"
                          >
                            <Download className="h-3 w-3" /> PDF
                          </a>
                          {g.history.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setHistoryGroup(g)}
                              className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#2563EB] hover:bg-blue-100"
                            >
                              <History className="h-3 w-3" /> History ({g.history.length})
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-[#64748B]">
                    {loading ? "Loading reports from Supabase…" : "No stored reports found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Stacked PDF History Modal */}
      {historyGroup && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-900/55 p-4 backdrop-blur-sm"
          onMouseDown={(e) => e.target === e.currentTarget && setHistoryGroup(null)}
        >
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-bold text-[#172033]">
                  Report History — {patientNames[historyGroup.user_id] || historyGroup.user_id} ({historyGroup.user_id})
                </h3>
                <p className="text-[11px] text-[#64748B]">
                  {historyGroup.history.length} report(s) ordered newest to oldest
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryGroup(null)}
                className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2.5 overflow-y-auto p-5">
              {historyGroup.history.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#2563EB]">{caseCode(item.id)}</span>
                      {idx === 0 && (
                        <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                          LATEST
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          item.patient_status === "FLAGGED"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {item.patient_status}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#475569]">
                      Date: <strong>{formatDate(item.created_at)}</strong> · {item.flagged_count}/{item.total_scans} flagged ·{" "}
                      <span className="uppercase">{item.majority_class}</span> · {item.summary_source}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setHistoryGroup(null);
                      setPdfModal(item);
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#172033] hover:bg-slate-100"
                  >
                    <Eye className="h-3 w-3" /> View PDF
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Inline PDF Viewer Modal */}
      {pdfModal && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => e.target === e.currentTarget && setPdfModal(null)}
        >
          <div className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
              <div>
                <h3 className="text-sm font-bold text-[#172033]">
                  CASE_{String(pdfModal.id).padStart(5, "0")} — Stored Multi-Slice PDF
                </h3>
                <p className="text-[11px] text-[#64748B]">
                  {pdfModal.storage_path || `${pdfModal.user_id}/documents/CASE_${String(pdfModal.id).padStart(5, "0")}/full_marked_report.pdf`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`${API_BASE}/admin/patient-uploads/${pdfModal.id}/pdf`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#2563EB]"
                >
                  Open in New Tab
                </a>
                <button
                  type="button"
                  onClick={() => setPdfModal(null)}
                  className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <iframe
              title={`CASE_${pdfModal.id} PDF Report`}
              src={`${API_BASE}/admin/patient-uploads/${pdfModal.id}/pdf`}
              className="h-full w-full flex-1 border-0"
            />
          </div>
        </div>
      )}
    </div>
  );
}
