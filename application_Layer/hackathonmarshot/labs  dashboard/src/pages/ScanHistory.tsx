import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Cpu,
  Download,
  Eye,
  Image as ImageIcon,
  RefreshCw,
  ScanLine,
  Search,
  Send,
  Upload,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MriFilesPreviewDialog } from "@/components/scan-history/MriFilesPreviewDialog";
import { ScanHistoryDetailsDrawer } from "@/components/scan-history/ScanHistoryDetailsDrawer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  buildInitialHistoryItems,
  mapUploadedRecordToHistory,
  type ScanHistoryItem,
} from "@/data/scanHistoryMockData";
import { cn } from "@/lib/utils";
import type { LabUploadRecord } from "@/types/labsUpload";

interface ScanHistoryProps {
  uploadedRecords: LabUploadRecord[];
  globalSearch: string;
}

interface FilterState {
  search: string;
  aiStatus: string;
  subStatus: string;
  priority: string;
  scanType: string;
  dateRange: "All" | "7D" | "14D" | "30D";
}

const DEFAULT_FILTERS: FilterState = {
  search: "",
  aiStatus: "All",
  subStatus: "All",
  priority: "All",
  scanType: "All",
  dateRange: "All",
};

export default function ScanHistory({
  uploadedRecords,
  globalSearch,
}: ScanHistoryProps) {
  const navigate = useNavigate();

  // Merge newly uploaded records from Upload MRI Scans with the 20 baseline records
  const [seedItems, setSeedItems] = useState<ScanHistoryItem[]>(() =>
    buildInitialHistoryItems()
  );

  useEffect(() => {
    const existingIds = new Set(seedItems.map((i) => i.scanId));
    const newlyUploaded = uploadedRecords
      .filter((r) => !existingIds.has(r.scanId))
      .map(mapUploadedRecordToHistory);
    if (newlyUploaded.length > 0) {
      setSeedItems((prev) => [...newlyUploaded, ...prev]);
    }
  }, [uploadedRecords]);

  const [draftFilters, setDraftFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [pageSize, setPageSize] = useState(8);
  const [page, setPage] = useState(1);

  const [selectedItem, setSelectedItem] = useState<ScanHistoryItem | null>(null);
  const [previewItem, setPreviewItem] = useState<ScanHistoryItem | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 4000);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const kpis = useMemo(() => {
    const total = seedItems.length;
    const today = seedItems.filter((i) => i.scanDate === "2026-12-23").length;
    const processing = seedItems.filter((i) => i.aiStatus === "Processing").length;
    const completed = seedItems.filter((i) => i.aiStatus === "Completed").length;
    const failed = seedItems.filter((i) => i.aiStatus === "Failed").length;
    const submitted = seedItems.filter(
      (i) => i.submissionStatus !== "Not Submitted"
    ).length;
    return { total, today, processing, completed, failed, submitted };
  }, [seedItems]);

  const statusChartData = useMemo(() => {
    const awaiting = seedItems.filter(
      (i) => i.submissionStatus === "Awaiting Review"
    ).length;
    const reviewDone = seedItems.filter(
      (i) => i.submissionStatus === "Review Completed"
    ).length;
    const uploadedOnly = seedItems.filter((i) => i.aiStatus === "Uploaded").length;
    const subOnly = seedItems.filter(
      (i) => i.submissionStatus === "Submitted"
    ).length;

    return [
      { label: "Uploaded", count: uploadedOnly, color: "#64748B" },
      { label: "Processing", count: kpis.processing, color: "#0284C7" },
      { label: "Completed", count: kpis.completed, color: "#10B981" },
      { label: "Failed", count: kpis.failed, color: "#EF4444" },
      { label: "Submitted", count: subOnly, color: "#4F46E5" },
      { label: "Awaiting Rev.", count: awaiting, color: "#F59E0B" },
      { label: "Rev. Done", count: reviewDone, color: "#059669" },
    ];
  }, [seedItems, kpis]);

  const scanTypeOptions = useMemo(
    () => [
      "All",
      ...Array.from(new Set(seedItems.map((i) => i.scanType))).sort(),
    ],
    [seedItems]
  );

  const effectiveSearch = (appliedFilters.search || globalSearch)
    .trim()
    .toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const list = seedItems.filter((item) => {
      const mQuery =
        !effectiveSearch ||
        item.scanId.toLowerCase().includes(effectiveSearch) ||
        item.patientId.toLowerCase().includes(effectiveSearch) ||
        item.patientName.toLowerCase().includes(effectiveSearch);
      const mAi =
        appliedFilters.aiStatus === "All" ||
        item.aiStatus === appliedFilters.aiStatus;
      const mSub =
        appliedFilters.subStatus === "All" ||
        item.submissionStatus === appliedFilters.subStatus;
      const mPrio =
        appliedFilters.priority === "All" ||
        item.priority === appliedFilters.priority;
      const mType =
        appliedFilters.scanType === "All" ||
        item.scanType === appliedFilters.scanType;

      let mDate = true;
      if (appliedFilters.dateRange === "7D")
        mDate = item.scanDate >= "2026-12-17";
      else if (appliedFilters.dateRange === "14D")
        mDate = item.scanDate >= "2026-12-10";
      else if (appliedFilters.dateRange === "30D")
        mDate = item.scanDate >= "2026-11-24";

      return mQuery && mAi && mSub && mPrio && mType && mDate;
    });

    return [...list].sort((a, b) =>
      sortOrder === "newest"
        ? b.uploadDateIso.localeCompare(a.uploadDateIso)
        : a.uploadDateIso.localeCompare(b.uploadDateIso)
    );
  }, [seedItems, effectiveSearch, appliedFilters, sortOrder]);

  useEffect(() => {
    setPage(1);
  }, [filteredAndSorted.length, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize));
  const pageItems = filteredAndSorted.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const handleApplyFilters = () => {
    setAppliedFilters(draftFilters);
    setPage(1);
  };

  const handleClearFilters = () => {
    setDraftFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setPage(1);
  };

  const handleCopyId = async (scanId: string) => {
    try {
      await navigator.clipboard.writeText(scanId);
      setToastMsg(`Copied ${scanId} to clipboard.`);
    } catch {
      setToastMsg(`Scan ID: ${scanId}`);
    }
  };

  const handleRetryProcessing = (scanId: string) => {
    setSeedItems((prev) =>
      prev.map((i) =>
        i.scanId === scanId
          ? {
              ...i,
              aiStatus: "Processing",
              errorMessage: null,
              reviewStatus: "Pending AI (Retrying)",
            }
          : i
      )
    );
    setSelectedItem((prev) =>
      prev && prev.scanId === scanId
        ? { ...prev, aiStatus: "Processing", errorMessage: null }
        : prev
    );
    setToastMsg(`Simulated retry queued for ${scanId}.`);
  };

  const handleSubmitToRad = (scanId: string) => {
    const today = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
    setSeedItems((prev) =>
      prev.map((i) =>
        i.scanId === scanId
          ? {
              ...i,
              submissionStatus: "Submitted",
              submissionDate: today,
              reviewStatus: "Awaiting Assignment",
            }
          : i
      )
    );
    setSelectedItem((prev) =>
      prev && prev.scanId === scanId
        ? {
            ...prev,
            submissionStatus: "Submitted",
            submissionDate: today,
            reviewStatus: "Awaiting Assignment",
          }
        : prev
    );
    setToastMsg(`Submitted ${scanId} to radiologist queue (demo).`);
  };

  const exportCsv = (records: ScanHistoryItem[], filename: string) => {
    const header = [
      "Scan ID",
      "Patient ID",
      "Patient Name",
      "Scan Type",
      "MRI Sequence",
      "Upload Date & Time",
      "Files",
      "AI Processing Status",
      "Submission Status",
      "Priority",
    ];
    const rows = records.map((r) => [
      r.scanId,
      r.patientId,
      r.patientName,
      r.scanType,
      r.sequence,
      r.uploadDateTime,
      r.fileCount,
      r.aiStatus,
      r.submissionStatus,
      r.priority,
    ]);
    const csv = [header, ...rows]
      .map((line) =>
        line.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setToastMsg(`Exported ${records.length} records to ${filename}.`);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      setIsRefreshing(false);
      setToastMsg("Scan history refreshed from local React state.");
    }, 350);
  };

  const kpiCards = [
    { label: "Total Scans", value: kpis.total, icon: ScanLine, bg: "bg-blue-50", color: "text-[#2563EB]" },
    { label: "Uploaded Today", value: kpis.today, icon: Calendar, bg: "bg-sky-50", color: "text-sky-600" },
    { label: "AI Processing", value: kpis.processing, icon: Cpu, bg: "bg-indigo-50", color: "text-indigo-600" },
    { label: "Processing Completed", value: kpis.completed, icon: CheckCircle2, bg: "bg-emerald-50", color: "text-emerald-600" },
    { label: "Processing Failed", value: kpis.failed, icon: AlertCircle, bg: "bg-rose-50", color: "text-rose-600" },
    { label: "Submitted to Radiologists", value: kpis.submitted, icon: Send, bg: "bg-amber-50", color: "text-amber-600" },
  ];

  return (
    <div className="space-y-5">
      {toastMsg && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 shadow-sm"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {toastMsg}
          </span>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="rounded p-0.5 hover:bg-emerald-100"
            aria-label="Dismiss message"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-xs text-[#64748B]">
            <button
              type="button"
              onClick={() => navigate("/labs/dashboard")}
              className="hover:text-[#2563EB] hover:underline"
            >
              Dashboard
            </button>{" "}
            <span className="mx-1">/</span>
            <span className="font-medium text-[#172033]">Scan History</span>
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
              Scan History
            </h1>
            <Badge variant="outline" className="text-[11px]">
              Illustrative Demo Records
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Monitor and manage all MRI scans uploaded by your laboratory.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="h-9 bg-white text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportCsv(seedItems, "scan-history-all-demo.csv")}
            className="h-9 bg-white text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Export All
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              exportCsv(filteredAndSorted, "scan-history-filtered-demo.csv")
            }
            disabled={filteredAndSorted.length === 0}
            className="h-9 bg-white text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV ({filteredAndSorted.length})
          </Button>
          <Button
            size="sm"
            onClick={() => navigate("/labs/upload-scans")}
            className="h-9 text-xs"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload New Scan
          </Button>
        </div>
      </div>

      {/* KPI Cards (live computed from dataset) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        {kpiCards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-[#5B6B82]">
                    {c.label}
                  </p>
                  <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#172033]">
                    {c.value}
                  </p>
                </div>
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                    c.bg
                  )}
                >
                  <Icon className={cn("h-4 w-4", c.color)} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Status Overview Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Scan Status Overview</CardTitle>
          <CardDescription>
            Live counts calculated from the {seedItems.length} local demo scan
            records.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={statusChartData}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E5E9F2"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={{ stroke: "#E5E9F2" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(v) => [`${v ?? 0} scans`, "Count"]}
                  cursor={{ fill: "#F1F5F9" }}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #E5E9F2",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={42}>
                  {statusChartData.map((d) => (
                    <Cell key={d.label} fill={d.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Filters & Table */}
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Uploaded MRI Scans</CardTitle>
              <CardDescription>
                Showing {filteredAndSorted.length} of {seedItems.length} records
                (includes new uploads from Upload MRI Scans).
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#64748B]">Sort:</span>
              <select
                aria-label="Sort order"
                value={sortOrder}
                onChange={(e) =>
                  setSortOrder(e.target.value as "newest" | "oldest")
                }
                className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2 text-xs"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <div className="relative xl:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <Input
                type="search"
                value={draftFilters.search}
                onChange={(e) =>
                  setDraftFilters((p) => ({ ...p, search: e.target.value }))
                }
                placeholder="Scan ID, Patient ID, or Name..."
                className="h-8 pl-9 text-xs"
              />
            </div>

            <select
              aria-label="AI status filter"
              value={draftFilters.aiStatus}
              onChange={(e) =>
                setDraftFilters((p) => ({ ...p, aiStatus: e.target.value }))
              }
              className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2 text-xs"
            >
              <option value="All">All AI Status</option>
              <option value="Uploaded">Uploaded</option>
              <option value="Processing">Processing</option>
              <option value="Completed">Completed</option>
              <option value="Failed">Failed</option>
            </select>

            <select
              aria-label="Submission status filter"
              value={draftFilters.subStatus}
              onChange={(e) =>
                setDraftFilters((p) => ({ ...p, subStatus: e.target.value }))
              }
              className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2 text-xs"
            >
              <option value="All">All Submission Status</option>
              <option value="Not Submitted">Not Submitted</option>
              <option value="Submitted">Submitted</option>
              <option value="Awaiting Review">Awaiting Review</option>
              <option value="Review Completed">Review Completed</option>
            </select>

            <select
              aria-label="Priority filter"
              value={draftFilters.priority}
              onChange={(e) =>
                setDraftFilters((p) => ({ ...p, priority: e.target.value }))
              }
              className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2 text-xs"
            >
              <option value="All">All Priorities</option>
              <option value="Normal">Normal</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>

            <select
              aria-label="Date range filter"
              value={draftFilters.dateRange}
              onChange={(e) =>
                setDraftFilters((p) => ({
                  ...p,
                  dateRange: e.target.value as FilterState["dateRange"],
                }))
              }
              className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2 text-xs"
            >
              <option value="All">All Dates</option>
              <option value="7D">Last 7 Days</option>
              <option value="14D">Last 14 Days</option>
              <option value="30D">Last 30 Days</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <select
              aria-label="Scan type filter"
              value={draftFilters.scanType}
              onChange={(e) =>
                setDraftFilters((p) => ({ ...p, scanType: e.target.value }))
              }
              className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2 text-xs"
            >
              {scanTypeOptions.map((t) => (
                <option key={t} value={t}>
                  {t === "All" ? "All Scan Types" : t}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleClearFilters} className="h-8 text-xs">
                Clear Filters
              </Button>
              <Button size="sm" onClick={handleApplyFilters} className="h-8 text-xs">
                Apply Filters
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Scan ID</TableHead>
                <TableHead>Patient ID</TableHead>
                <TableHead>Patient Name</TableHead>
                <TableHead>Scan Type</TableHead>
                <TableHead>Sequence</TableHead>
                <TableHead>Upload Date &amp; Time</TableHead>
                <TableHead>Files</TableHead>
                <TableHead>AI Status</TableHead>
                <TableHead>Submission</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} className="py-10 text-center">
                    <p className="text-sm font-semibold text-[#172033]">
                      No scan records match these filters
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleClearFilters}
                      className="mt-3"
                    >
                      Clear Filters
                    </Button>
                  </TableCell>
                </TableRow>
              ) : (
                pageItems.map((item) => (
                  <TableRow key={item.scanId}>
                    <TableCell className="whitespace-nowrap font-mono text-xs font-semibold text-[#2563EB]">
                      <div className="inline-flex items-center gap-1.5">
                        {item.scanId}
                        <button
                          type="button"
                          onClick={() => handleCopyId(item.scanId)}
                          title={`Copy ${item.scanId}`}
                          className="text-[#94A3B8] hover:text-[#2563EB]"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#475569]">
                      {item.patientId}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs font-medium text-[#172033]">
                      {item.patientName}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#334155]">
                      {item.scanType}
                    </TableCell>
                    <TableCell className="text-xs text-[#475569]">
                      {item.sequence}
                    </TableCell>
                    <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                      {item.uploadDateTime}
                    </TableCell>
                    <TableCell className="tabular-nums text-xs">
                      {item.fileCount}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          item.aiStatus === "Completed"
                            ? "success"
                            : item.aiStatus === "Failed"
                              ? "danger"
                              : item.aiStatus === "Processing"
                                ? "default"
                                : "secondary"
                        }
                      >
                        {item.aiStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          item.submissionStatus === "Review Completed"
                            ? "success"
                            : item.submissionStatus === "Awaiting Review"
                              ? "warning"
                              : item.submissionStatus === "Submitted"
                                ? "default"
                                : "secondary"
                        }
                      >
                        {item.submissionStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          item.priority === "Urgent" || item.priority === "High"
                            ? "danger"
                            : "secondary"
                        }
                      >
                        {item.priority}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedItem(item)}
                          className="h-7 px-2 text-xs"
                          title="View Details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setPreviewItem(item)}
                          className="h-7 px-1.5 text-[#475569]"
                          title="View MRI Files"
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                        </Button>
                        {item.aiStatus === "Failed" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRetryProcessing(item.scanId)}
                            className="h-7 px-1.5 text-amber-700 hover:bg-amber-50"
                            title="Retry Processing"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        {item.aiStatus === "Completed" &&
                          item.submissionStatus === "Not Submitted" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleSubmitToRad(item.scanId)}
                              className="h-7 px-1.5 text-[#2563EB] hover:bg-blue-50"
                              title="Submit to Radiologist"
                            >
                              <Send className="h-3.5 w-3.5" />
                            </Button>
                          )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Pagination & Page Size */}
          <div className="flex flex-col items-center justify-between gap-2 border-t border-[#E5E9F2] px-4 py-3 text-xs text-[#64748B] sm:flex-row">
            <div className="flex items-center gap-2">
              <span>Rows per page:</span>
              <select
                aria-label="Records per page"
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="h-7 rounded border border-[#DCE2EC] bg-white px-2 text-xs text-[#172033]"
              >
                <option value={5}>5</option>
                <option value={8}>8</option>
                <option value={12}>12</option>
                <option value={20}>20</option>
              </select>
              <span>
                · Page{" "}
                <strong className="font-semibold text-[#172033]">{page}</strong>{" "}
                of{" "}
                <strong className="font-semibold text-[#172033]">
                  {totalPages}
                </strong>
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="h-7 px-2.5 text-xs"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="h-7 px-2.5 text-xs"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <ScanHistoryDetailsDrawer
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onCopyId={handleCopyId}
        onOpenPreview={(item) => setPreviewItem(item)}
        onRetry={handleRetryProcessing}
        onSubmitToRad={handleSubmitToRad}
      />

      <MriFilesPreviewDialog
        item={previewItem}
        onClose={() => setPreviewItem(null)}
      />
    </div>
  );
}
