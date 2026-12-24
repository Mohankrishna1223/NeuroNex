import { useState } from "react";
import { Eye, FileText, History, RefreshCw, X } from "lucide-react";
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

export default function AssignedScans() {
  const nav = useAppNavigation();
  const { uploads, loading, errorMsg, refresh } = useRadiologistLiveData();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [pdfCase, setPdfCase] = useState<PatientUploadRow | null>(null);
  const [historyGroup, setHistoryGroup] = useState<GroupedPatientUpload | null>(null);

  const grouped = groupUploadsByUser(uploads);
  const flaggedCount = grouped.filter((g) => g.latest.patient_status === "FLAGGED").length;
  const q = searchQuery.trim().toLowerCase();
  const filtered = grouped.filter((g) => {
    const u = g.latest;
    const matchStatus = statusFilter === "ALL" || u.patient_status === statusFilter;
    const matchQuery =
      !q ||
      caseCode(u.id).toLowerCase().includes(q) ||
      u.user_id.toLowerCase().includes(q) ||
      u.majority_class.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  return (
    <RadiologistPageShell
      activeNav="assigned-scans"
      headerTitle="Assigned Scans"
      headerSubtitle="Latest MRI case per patient. Click History to inspect older lab dates."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      pendingCount={grouped.length}
      flaggedCount={flaggedCount}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-[#172033]">Assigned MRI Scans</h1>
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-700"
            >
              Latest per Patient
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033]"
            >
              <option value="ALL">All Statuses</option>
              <option value="FLAGGED">FLAGGED</option>
              <option value="NOT FLAGGED">NOT FLAGGED</option>
            </select>
            <Button variant="outline" size="sm" onClick={refresh} disabled={loading} className="bg-white">
              {loading ? <ChasingSpinner size={14} strokeColor="#2563EB" /> : <RefreshCw className="h-3.5 w-3.5" />}
              Refresh
            </Button>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            {errorMsg}
          </div>
        )}

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-5 py-3">Latest Case</th>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Uploaded By</th>
                  <th className="px-4 py-3">Slices</th>
                  <th className="px-4 py-3">Majority Class</th>
                  <th className="px-4 py-3">AI Status</th>
                  <th className="px-4 py-3">Lab Date</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading && uploads.length === 0 ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i}><td colSpan={8} className="px-5 py-3.5"><Skeleton className="h-4 w-full" /></td></tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-[#64748B]">
                      No assigned scans match your filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((g) => {
                    const u = g.latest;
                    return (
                      <tr key={g.user_id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3 font-mono font-semibold text-[#2563EB]">{caseCode(u.id)}</td>
                        <td className="px-4 py-3 font-medium text-[#172033]">{u.user_id}</td>
                        <td className="px-4 py-3 text-[#475569]">{u.uploaded_by}</td>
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
                              Open Review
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
      </div>

      {/* Stacked History Modal */}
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
              <button type="button" onClick={() => setHistoryGroup(null)} className="rounded-lg p-1 text-slate-500 hover:bg-slate-100">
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
              <button type="button" onClick={() => setPdfCase(null)} className="rounded-lg p-1 text-slate-500 hover:bg-slate-100">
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
