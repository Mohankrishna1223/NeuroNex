import { useState } from "react";
import { ArrowRight, Calendar, Eye, FileText, History, RefreshCw, X } from "lucide-react";
import { RadiologistPageShell } from "@/components/layout/RadiologistPageShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChasingSpinner, Skeleton } from "@/components/ui/loading";
import { useAppNavigation } from "@/context/NavigationContext";
import {
  API_BASE,
  caseCode,
  formatDateTime,
  groupUploadsByUser,
  useRadiologistLiveData,
  type GroupedPatientUpload,
  type PatientUploadRow,
} from "@/lib/radiologistData";

export default function RadiologistDashboard() {
  const nav = useAppNavigation();
  const { uploads, patients, appointments, loading, errorMsg, refresh } = useRadiologistLiveData();
  const [searchQuery, setSearchQuery] = useState("");
  const [pdfCase, setPdfCase] = useState<PatientUploadRow | null>(null);
  const [historyGroup, setHistoryGroup] = useState<GroupedPatientUpload | null>(null);

  const grouped = groupUploadsByUser(uploads);
  const flaggedGroups = grouped.filter((g) => g.latest.patient_status === "FLAGGED");
  const totalSlices = uploads.reduce((sum, u) => sum + (u.total_scans || 0), 0);

  const q = searchQuery.trim().toLowerCase();
  const filteredGroups = grouped.filter(
    (g) =>
      !q ||
      caseCode(g.latest.id).toLowerCase().includes(q) ||
      g.user_id.toLowerCase().includes(q) ||
      g.latest.majority_class.toLowerCase().includes(q)
  );

  return (
    <RadiologistPageShell
      activeNav="dashboard"
      headerTitle="Radiologist Dashboard"
      headerSubtitle="Live clinical review workspace connected to Supabase."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      pendingCount={grouped.length}
      flaggedCount={flaggedGroups.length}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-[#172033] sm:text-2xl">
                Diagnostic Review Overview
              </h1>
              <Badge
                variant="outline"
                className="border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-700"
              >
                Live Supabase Data
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-[#5B6B82]">
              Showing only the latest PDF report per patient. Click History to view older lab dates.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={refresh} disabled={loading} className="bg-white">
            {loading ? <ChasingSpinner size={14} strokeColor="#2563EB" /> : <RefreshCw className="h-3.5 w-3.5" />}
            Refresh
          </Button>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            {errorMsg}
          </div>
        )}

        {/* KPIs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Patients with Scans", value: grouped.length, sub: `${uploads.length} total PDFs stored` },
            { label: "Latest Flagged", value: flaggedGroups.length, sub: "Priority review required" },
            { label: "Analyzed Slices", value: totalSlices, sub: "Across all uploaded cases" },
            { label: "Patients / Appointments", value: `${patients.length} / ${appointments.length}`, sub: "Linked Supabase records" },
          ].map((k) => (
            <Card key={k.label} className="p-4">
              <p className="text-xs font-medium text-[#5B6B82]">{k.label}</p>
              {loading && uploads.length === 0 ? (
                <Skeleton className="mt-2 h-7 w-16" />
              ) : (
                <p className="mt-1.5 text-2xl font-bold text-[#172033]">{k.value}</p>
              )}
              <p className="mt-1 text-[11px] text-[#64748B]">{k.sub}</p>
            </Card>
          ))}
        </div>

        {/* Latest MRI Case per Patient */}
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-bold text-[#172033]">
              Latest Patient MRI Cases ({filteredGroups.length})
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => nav?.navigateTo("assigned-scans")}
            >
              View Assigned Scans
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-xs">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-5 py-3">Latest Case</th>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Slices</th>
                  <th className="px-4 py-3">Majority Class</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Lab Date</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading && uploads.length === 0 ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <tr key={i}>
                      <td colSpan={7} className="px-5 py-3.5"><Skeleton className="h-4 w-full" /></td>
                    </tr>
                  ))
                ) : filteredGroups.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-8 text-center text-[#64748B]">
                      No MRI cases found in Supabase.
                    </td>
                  </tr>
                ) : (
                  filteredGroups.map((g) => {
                    const u = g.latest;
                    return (
                      <tr key={g.user_id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3 font-mono font-semibold text-[#2563EB]">{caseCode(u.id)}</td>
                        <td className="px-4 py-3 font-medium text-[#172033]">{u.user_id}</td>
                        <td className="px-4 py-3 tabular-nums">{u.total_scans} ({u.flagged_count} flagged)</td>
                        <td className="px-4 py-3 uppercase">{u.majority_class}</td>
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
                        <td className="px-4 py-3 text-[#64748B]">{formatDateTime(u.created_at)}</td>
                        <td className="px-5 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => nav?.navigateTo("scan-review", { scanId: String(u.id) })}
                              className="h-7 px-2.5 text-xs"
                            >
                              Review
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setPdfCase(u)}
                              className="h-7 px-2.5 text-xs"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              PDF
                            </Button>
                            {g.history.length > 1 && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setHistoryGroup(g)}
                                className="h-7 border-blue-200 bg-blue-50 px-2.5 text-xs text-[#2563EB] hover:bg-blue-100"
                              >
                                <History className="h-3.5 w-3.5" />
                                History ({g.history.length})
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Upcoming Appointments */}
        <Card className="overflow-hidden">
          <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
            <Calendar className="h-4 w-4 text-[#2563EB]" />
            <h3 className="text-sm font-bold text-[#172033]">
              Scheduled Appointments ({appointments.length})
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {appointments.length === 0 ? (
              <p className="px-5 py-6 text-center text-xs text-[#64748B]">
                No appointments scheduled in Supabase.
              </p>
            ) : (
              appointments.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#172033]">
                      {a.appointment_code} · {a.patients?.full_name || a.user_id} — {a.appointment_type}
                    </p>
                    <p className="mt-0.5 text-[#64748B]">
                      {a.appointment_date} at {a.appointment_time} · {a.mode} · {a.location}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                    {a.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Stacked PDF History Modal */}
      {historyGroup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-[2px]">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-bold text-[#172033]">
                  PDF History Stack — {historyGroup.user_id}
                </h3>
                <p className="text-[11px] text-[#64748B]">
                  {historyGroup.history.length} report(s) ordered newest to oldest with lab dates
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryGroup(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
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
                            ? "bg-rose-100 text-rose-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {item.patient_status}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#475569]">
                      Lab Date: <strong>{formatDateTime(item.created_at)}</strong> · {item.total_scans} slice(s) ({item.flagged_count} flagged) ·{" "}
                      <span className="uppercase">{item.majority_class}</span>
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setHistoryGroup(null);
                        nav?.navigateTo("scan-review", { scanId: String(item.id) });
                      }}
                      className="h-7 bg-white px-2.5 text-xs"
                    >
                      Review
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setHistoryGroup(null);
                        setPdfCase(item);
                      }}
                      className="h-7 bg-white px-2.5 text-xs"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View PDF
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Inline PDF Modal */}
      {pdfCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-[2px]">
          <div className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-[#172033]">
                <FileText className="h-4 w-4 text-[#2563EB]" />
                {caseCode(pdfCase.id)} — {pdfCase.user_id} ({formatDateTime(pdfCase.created_at)})
              </span>
              <button
                type="button"
                onClick={() => setPdfCase(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <iframe
              title={`${caseCode(pdfCase.id)} PDF`}
              src={`${API_BASE}/admin/patient-uploads/${pdfCase.id}/pdf`}
              className="h-full w-full flex-1 bg-slate-100"
            />
          </div>
        </div>
      )}
    </RadiologistPageShell>
  );
}
