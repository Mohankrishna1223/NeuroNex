import { useEffect, useState } from "react";
import { Eye, FileText, History, Maximize2, RefreshCw, X } from "lucide-react";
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
  type PatientUploadRow,
} from "@/lib/radiologistData";

interface PdfPageItem {
  page: number;
  label: string;
  image_b64: string;
}

export default function ScanReview() {
  const nav = useAppNavigation();
  const { uploads, predictions, loading, errorMsg, refresh } = useRadiologistLiveData();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUploadId, setSelectedUploadId] = useState<number | null>(null);
  const [pdfCase, setPdfCase] = useState<PatientUploadRow | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  // All rendered PDF pages (page 1 = AI Review Document, pages 2+ = all MRI/Grad-CAM slice pages)
  const [pdfPages, setPdfPages] = useState<PdfPageItem[]>([]);
  const [pagesLoading, setPagesLoading] = useState(false);
  const [pagesError, setPagesError] = useState("");
  const [fullViewPage, setFullViewPage] = useState<PdfPageItem | null>(null);

  const grouped = groupUploadsByUser(uploads);

  useEffect(() => {
    if (nav?.navParams?.scanId) {
      const parsed = Number(nav.navParams.scanId);
      if (!Number.isNaN(parsed)) setSelectedUploadId(parsed);
    } else if (selectedUploadId === null && grouped.length > 0) {
      setSelectedUploadId(grouped[0].latest.id);
    }
  }, [nav?.navParams?.scanId, grouped.length, selectedUploadId]);

  const activeCase = uploads.find((u) => u.id === selectedUploadId) ?? grouped[0]?.latest ?? null;
  const activeGroup = activeCase
    ? grouped.find((g) => g.user_id === activeCase.user_id) ?? null
    : null;
  const isHistorical =
    activeCase && activeGroup ? activeCase.id !== activeGroup.latest.id : false;

  // Fetch all pages of the active case's stored PDF
  useEffect(() => {
    if (!activeCase) {
      setPdfPages([]);
      return;
    }
    let cancelled = false;
    setPagesLoading(true);
    setPagesError("");
    fetch(`${API_BASE}/admin/patient-uploads/${activeCase.id}/pages`)
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data?.detail || `Failed to load PDF pages (${res.status})`);
        }
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setPdfPages(Array.isArray(data?.pages) ? data.pages : []);
      })
      .catch((err) => {
        if (!cancelled) {
          setPdfPages([]);
          setPagesError(err instanceof Error ? err.message : "Could not load PDF pages.");
        }
      })
      .finally(() => {
        if (!cancelled) setPagesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeCase?.id]);

  const q = searchQuery.trim().toLowerCase();
  const filteredGroups = grouped.filter(
    (g) =>
      !q ||
      g.user_id.toLowerCase().includes(q) ||
      caseCode(g.latest.id).toLowerCase().includes(q) ||
      g.latest.majority_class.toLowerCase().includes(q)
  );

  const linkedPred = activeCase
    ? predictions.find((p) => p.upload_id === activeCase.id) ?? predictions[0] ?? null
    : null;
  const probs = linkedPred?.probabilities ?? {};

  const docPage = pdfPages[0] ?? null;
  const slicePages = pdfPages.slice(1);

  return (
    <RadiologistPageShell
      activeNav="scan-review"
      headerTitle="Scan Review"
      headerSubtitle="AI review document and every MRI/Grad-CAM slice page from the stored PDF."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      pendingCount={grouped.length}
      flaggedCount={grouped.filter((g) => g.latest.patient_status === "FLAGGED").length}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-[#172033]">MRI Case Review</h1>
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-700"
            >
              Latest per Patient
            </Badge>
            {isHistorical && activeGroup && (
              <button
                type="button"
                onClick={() => setSelectedUploadId(activeGroup.latest.id)}
                className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
              >
                Viewing History · Back to Latest
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {filteredGroups.length > 0 && (
              <select
                value={activeGroup?.user_id ?? ""}
                onChange={(e) => {
                  const chosen = grouped.find((g) => g.user_id === e.target.value);
                  if (chosen) setSelectedUploadId(chosen.latest.id);
                }}
                className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033]"
              >
                {filteredGroups.map((g) => (
                  <option key={g.user_id} value={g.user_id}>
                    {g.user_id} · {caseCode(g.latest.id)} · {g.latest.patient_status}
                  </option>
                ))}
              </select>
            )}
            {activeGroup && activeGroup.history.length > 1 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowHistory(true)}
                className="border-blue-200 bg-blue-50 text-[#2563EB] hover:bg-blue-100"
              >
                <History className="h-3.5 w-3.5" />
                History ({activeGroup.history.length})
              </Button>
            )}
            {activeCase && (
              <Button variant="outline" size="sm" onClick={() => setPdfCase(activeCase)} className="bg-white">
                <Eye className="h-3.5 w-3.5" />
                Open Full PDF
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={refresh} disabled={loading} className="bg-white">
              {loading ? <ChasingSpinner size={14} strokeColor="#2563EB" /> : <RefreshCw className="h-3.5 w-3.5" />}
              Refresh
            </Button>
          </div>
        </div>

        {(errorMsg || pagesError) && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            {errorMsg || pagesError}
          </div>
        )}

        {loading && !activeCase ? (
          <Card className="p-6"><Skeleton className="h-64 w-full" /></Card>
        ) : !activeCase ? (
          <Card className="p-8 text-center text-xs text-[#64748B]">
            No MRI upload cases available in Supabase yet.
          </Card>
        ) : (
          <>
            {/* Case metadata */}
            <Card className="grid grid-cols-2 gap-4 p-5 text-xs sm:grid-cols-5">
              <div>
                <p className="text-[#64748B]">Case ID</p>
                <p className="mt-1 font-mono font-bold text-[#2563EB]">{caseCode(activeCase.id)}</p>
              </div>
              <div>
                <p className="text-[#64748B]">Patient</p>
                <p className="mt-1 font-bold text-[#172033]">{activeCase.user_id}</p>
              </div>
              <div>
                <p className="text-[#64748B]">Slices</p>
                <p className="mt-1 font-bold text-[#172033]">
                  {activeCase.total_scans} ({activeCase.flagged_count} flagged)
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Majority Class</p>
                <p className="mt-1 font-bold uppercase text-[#172033]">{activeCase.majority_class}</p>
              </div>
              <div>
                <p className="text-[#64748B]">Status</p>
                <p
                  className={`mt-1 font-bold ${
                    activeCase.patient_status === "FLAGGED" ? "text-rose-700" : "text-emerald-700"
                  }`}
                >
                  {activeCase.patient_status}
                </p>
              </div>
            </Card>

            {/* All PDF Pages: AI Review Document + Every Slice Image */}
            {pagesLoading ? (
              <Card className="p-6">
                <div className="mb-4 flex items-center gap-2 text-xs font-medium text-[#2563EB]">
                  <ChasingSpinner size={16} strokeColor="#2563EB" />
                  Rendering AI review document and all slice images from Supabase PDF…
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Skeleton className="h-72 w-full rounded-xl" />
                  <Skeleton className="h-72 w-full rounded-xl" />
                </div>
              </Card>
            ) : pdfPages.length > 0 ? (
              <div className="space-y-5">
                {/* Page 1: AI Review Document */}
                {docPage && (
                  <Card className="overflow-hidden p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-[#172033]">
                          AI Review Document (Page {docPage.page} of {pdfPages.length})
                        </h3>
                        <p className="text-[11px] text-[#64748B]">
                          Generated summary page from the stored Supabase multi-slice PDF
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setFullViewPage(docPage)}
                        className="h-8 bg-white text-xs"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                        Full Review Image
                      </Button>
                    </div>
                    <img
                      src={`data:image/jpeg;base64,${docPage.image_b64}`}
                      alt="AI Review Document"
                      className="max-h-[680px] w-full rounded-lg border border-slate-200 bg-white object-contain"
                    />
                  </Card>
                )}

                {/* Pages 2..N: All MRI & Grad-CAM Slice Images */}
                {slicePages.length > 0 && (
                  <Card className="p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#172033]">
                        All PDF Slice Images ({slicePages.length} page{slicePages.length === 1 ? "" : "s"})
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                      {slicePages.map((pg) => (
                        <div
                          key={pg.page}
                          className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3"
                        >
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#172033]">
                              {pg.label} (Page {pg.page})
                            </span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setFullViewPage(pg)}
                              className="h-7 bg-white px-2.5 text-[11px]"
                            >
                              <Maximize2 className="h-3 w-3" />
                              Full Review Image
                            </Button>
                          </div>
                          <img
                            src={`data:image/jpeg;base64,${pg.image_b64}`}
                            alt={pg.label}
                            className="w-full rounded-lg border border-slate-200 bg-white object-contain"
                          />
                        </div>
                      ))}
                    </div>
                  </Card>
                )}
              </div>
            ) : null}

            {/* Class probabilities & AI Summary */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Card className="p-5">
                <h3 className="text-sm font-bold text-[#172033]">Averaged Class Probabilities</h3>
                <div className="mt-3 space-y-2.5 text-xs">
                  {Object.keys(probs).length === 0 ? (
                    <p className="text-[#64748B]">No probability breakdown available.</p>
                  ) : (
                    Object.entries(probs).map(([cls, val]) => (
                      <div key={cls}>
                        <div className="mb-1 flex justify-between font-medium">
                          <span className="uppercase text-[#334155]">{cls}</span>
                          <span className="tabular-nums text-[#172033]">{(Number(val) * 100).toFixed(2)}%</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#2563EB]"
                            style={{ width: `${Math.min(100, Number(val) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#172033]">AI Unified Summary</h3>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-semibold uppercase text-slate-600">
                    {activeCase.summary_source || linkedPred?.summary_source || "ai"}
                  </span>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-xs leading-relaxed text-[#334155]">
                  {activeCase.unified_summary || linkedPred?.summary || "No summary recorded."}
                </p>
                <p className="mt-3 text-[11px] text-[#64748B]">
                  Lab Date: {formatDateTime(activeCase.created_at)}
                </p>
              </Card>
            </div>
          </>
        )}
      </div>

      {/* Full Review Image Lightbox Modal */}
      {fullViewPage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => setFullViewPage(null)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
              <span className="text-sm font-bold text-[#172033]">
                {fullViewPage.label} — Page {fullViewPage.page}
              </span>
              <button
                type="button"
                onClick={() => setFullViewPage(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
                aria-label="Close full view"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-auto bg-slate-100 p-4">
              <img
                src={`data:image/jpeg;base64,${fullViewPage.image_b64}`}
                alt={fullViewPage.label}
                className="mx-auto w-full max-w-4xl rounded-lg bg-white shadow"
              />
            </div>
          </div>
        </div>
      )}

      {/* Stacked History Modal for active patient */}
      {showHistory && activeGroup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-[2px]">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-bold text-[#172033]">
                  PDF History Stack — {activeGroup.user_id}
                </h3>
                <p className="text-[11px] text-[#64748B]">
                  {activeGroup.history.length} report(s) ordered newest to oldest with lab dates
                </p>
              </div>
              <button type="button" onClick={() => setShowHistory(false)} className="rounded-lg p-1 text-slate-500 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2.5 overflow-y-auto p-5">
              {activeGroup.history.map((item, idx) => (
                <div
                  key={item.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 text-xs ${
                    activeCase?.id === item.id
                      ? "border-[#2563EB]/40 bg-blue-50/50"
                      : "border-slate-200 bg-slate-50/70"
                  }`}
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
                        setSelectedUploadId(item.id);
                        setShowHistory(false);
                      }}
                      className="h-7 bg-white px-2.5 text-xs"
                    >
                      Open Review
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setShowHistory(false);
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
