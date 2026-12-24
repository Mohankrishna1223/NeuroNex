import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  FileText,
  History,
  RefreshCw,
  Send,
  Upload,
  User,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChasingSpinner, Skeleton } from "@/components/ui/loading";
import type { LabsNotificationItem } from "@/types/labsDashboard";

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

interface LabsDashboardProps {
  globalSearch: string;
  notifications?: LabsNotificationItem[];
  onMarkRead?: (id: string) => void;
  onMarkAllRead?: () => void;
}

function formatDate(iso?: string) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function LabsDashboard({ globalSearch }: LabsDashboardProps) {
  const navigate = useNavigate();
  const [uploads, setUploads] = useState<PatientUpload[]>([]);
  const [patientsCount, setPatientsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [pdfCase, setPdfCase] = useState<PatientUpload | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const [uRes, pRes] = await Promise.all([
        fetch(`${API_BASE}/admin/patient-uploads?limit=100`),
        fetch(`${API_BASE}/patients`),
      ]);
      if (uRes.ok) setUploads(await uRes.json());
      if (pRes.ok) {
        const pData = await pRes.json();
        setPatientsCount(Array.isArray(pData) ? pData.length : 0);
      }
      if (!uRes.ok && !pRes.ok) {
        setErrorMsg(`Cannot reach backend API at ${API_BASE}.`);
      }
    } catch {
      setErrorMsg(`Cannot reach backend API at ${API_BASE}. Make sure uvicorn is running.`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const query = globalSearch.trim().toLowerCase();
  const filteredUploads = uploads.filter(
    (u) =>
      !query ||
      `case-${u.id}`.includes(query) ||
      u.user_id.toLowerCase().includes(query) ||
      u.majority_class.toLowerCase().includes(query) ||
      u.patient_status.toLowerCase().includes(query)
  );

  const flaggedCases = uploads.filter((u) => u.patient_status === "FLAGGED").length;
  const totalSlices = uploads.reduce((acc, u) => acc + (u.total_scans || 0), 0);

  const quickActions = [
    {
      title: "Upload MRI Scans",
      description: "Upload images or PDFs for real AI analysis & Supabase storage.",
      btnLabel: "Upload Scan",
      icon: Upload,
      bg: "bg-blue-50 text-[#2563EB]",
      to: "/labs/upload-scans",
    },
    {
      title: "Scan History",
      description: "Browse all uploaded MRI cases stored in Supabase.",
      btnLabel: "View History",
      icon: History,
      bg: "bg-sky-50 text-sky-600",
      to: "/labs/scan-history",
    },
    {
      title: "Submitted Scans",
      description: "Track cases routed for radiologist review.",
      btnLabel: "View Submissions",
      icon: Send,
      bg: "bg-indigo-50 text-indigo-600",
      to: "/labs/submitted-scans",
    },
    {
      title: "Lab Profile",
      description: "View authenticated laboratory account details.",
      btnLabel: "My Profile",
      icon: User,
      bg: "bg-emerald-50 text-emerald-600",
      to: "/labs/profile",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
              Labs Dashboard
            </h1>
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-700"
            >
              Live Supabase Data
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Real-time MRI upload cases, slice analysis counts, and stored PDF reports from Supabase.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={loadData}
          disabled={loading}
          className="self-start bg-white sm:self-auto"
        >
          {loading ? (
            <ChasingSpinner size={14} strokeColor="#2563EB" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5" />
          )}
          Refresh
        </Button>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Upload Cases", value: uploads.length, sub: "Rows in patient_uploads" },
          { label: "Total Analyzed Slices", value: totalSlices, sub: "Across all uploaded PDFs/images" },
          { label: "Flagged Cases", value: flaggedCases, sub: "Majority or slice flagged" },
          { label: "Registered Patients", value: patientsCount, sub: "Rows in patients table" },
        ].map((kpi) => (
          <Card key={kpi.label} className="p-4">
            <p className="text-xs font-medium text-[#5B6B82]">{kpi.label}</p>
            {loading && uploads.length === 0 ? (
              <Skeleton className="mt-2 h-7 w-16" />
            ) : (
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#172033]">{kpi.value}</p>
            )}
            <p className="mt-1 text-[11px] text-[#64748B]">{kpi.sub}</p>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {quickActions.map((qa) => {
          const Icon = qa.icon;
          return (
            <Card key={qa.title} className="flex flex-col justify-between p-4">
              <div className="flex items-start gap-3">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${qa.bg}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#172033]">{qa.title}</h2>
                  <p className="mt-0.5 text-xs text-[#64748B]">{qa.description}</p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(qa.to)}
                className="mt-4 w-full justify-between"
              >
                {qa.btnLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Card>
          );
        })}
      </div>

      {/* Recent Cases */}
      <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="text-sm font-bold text-[#172033]">Recent MRI Upload Cases (Supabase)</h3>
              <p className="mt-0.5 text-[11px] text-[#64748B]">
                Showing {filteredUploads.length} stored case record(s)
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate("/labs/scan-history")}>
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-5 py-3">Case</th>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Slices</th>
                  <th className="px-4 py-3">Majority Class</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Uploaded</th>
                  <th className="px-5 py-3 text-right">PDF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading && uploads.length === 0 ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <tr key={i}>
                      <td colSpan={7} className="px-5 py-3">
                        <Skeleton className="h-4 w-full" />
                      </td>
                    </tr>
                  ))
                ) : filteredUploads.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-8 text-center text-[#64748B]">
                      No MRI upload cases found in Supabase yet.
                    </td>
                  </tr>
                ) : (
                  filteredUploads.slice(0, 8).map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-mono font-semibold text-[#2563EB]">
                        CASE_{String(u.id).padStart(5, "0")}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#172033]">{u.user_id}</td>
                      <td className="px-4 py-3 tabular-nums text-[#334155]">
                        {u.total_scans} ({u.flagged_count} flagged)
                      </td>
                      <td className="px-4 py-3 uppercase text-[#334155]">{u.majority_class}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                            u.patient_status === "FLAGGED"
                              ? "bg-rose-100 text-rose-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {u.patient_status === "FLAGGED" ? null : <CheckCircle2 className="h-3 w-3" />}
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
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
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
                aria-label="Close PDF viewer"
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
