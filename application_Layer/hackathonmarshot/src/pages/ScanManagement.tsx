import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  RefreshCw,
  Search,
  UserPlus,
  X,
} from "lucide-react";
import { useLocation } from "react-router-dom";
import { AssignRadiologistDialog } from "@/components/scan-management/AssignRadiologistDialog";
import { ScanDetailsDrawer } from "@/components/scan-management/ScanDetailsDrawer";
import { ScanMgmtKpiGrid } from "@/components/scan-management/ScanMgmtKpiGrid";
import { ScanWorkflowChartCard } from "@/components/scan-management/ScanWorkflowChartCard";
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
  ASSIGNABLE_RADIOLOGISTS,
  INITIAL_MANAGED_SCANS,
  MGMT_KPI_BASELINE,
} from "@/data/scanManagementMockData";
import { formatClinicalDate } from "@/lib/utils";
import type {
  AssignableRadiologist,
  ManagedScanRecord,
  MgmtAiStatus,
  MgmtReportStatus,
  MgmtReviewStatus,
  MgmtSortDir,
  MgmtSortField,
  ScanPriority,
} from "@/types/scanManagement";

const PAGE_SIZE = 8;

interface ScanManagementProps {
  globalSearch: string;
}

const PRIORITY_RANK: Record<ScanPriority, number> = {
  Urgent: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

const AI_VARIANT: Record<
  MgmtAiStatus,
  "success" | "default" | "warning" | "danger"
> = {
  Completed: "success",
  Processing: "default",
  Pending: "warning",
  Failed: "danger",
};

const REVIEW_VARIANT: Record<
  MgmtReviewStatus,
  "success" | "default" | "warning"
> = {
  "Review Completed": "success",
  "Under Review": "default",
  Assigned: "default",
  "Awaiting Assignment": "warning",
};

const REPORT_VARIANT: Record<
  MgmtReportStatus,
  "success" | "warning" | "secondary"
> = {
  Finalized: "success",
  "Pending Finalization": "warning",
  Draft: "warning",
  "Not Created": "secondary",
};

export default function ScanManagement({ globalSearch }: ScanManagementProps) {
  const location = useLocation();
  const [scans, setScans] = useState<ManagedScanRecord[]>(
    INITIAL_MANAGED_SCANS
  );
  const [radiologists, setRadiologists] = useState<AssignableRadiologist[]>(
    ASSIGNABLE_RADIOLOGISTS
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<"All" | "7D" | "30D">("All");
  const [scanTypeFilter, setScanTypeFilter] = useState("All");
  const [labFilter, setLabFilter] = useState("All");
  const [radFilter, setRadFilter] = useState("All");
  const [aiFilter, setAiFilter] = useState("All");
  const [reviewFilter, setReviewFilter] = useState("All");
  const [reportFilter, setReportFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const [sortField, setSortField] = useState<MgmtSortField>("scanId");
  const [sortDir, setSortDir] = useState<MgmtSortDir>("desc");
  const [page, setPage] = useState(1);

  const [viewingScan, setViewingScan] = useState<ManagedScanRecord | null>(
    null
  );
  const [assigningScan, setAssigningScan] =
    useState<ManagedScanRecord | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Auto-open details drawer if navigated here with a Scan ID in route state
  useEffect(() => {
    const state = location.state as { scanId?: string } | null;
    if (state?.scanId) {
      const match = scans.find((s) => s.scanId === state.scanId);
      if (match) setViewingScan(match);
    }
  }, [location.state]);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 4000);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const scanTypeOptions = useMemo(
    () => ["All", ...Array.from(new Set(scans.map((s) => s.scanType))).sort()],
    [scans]
  );
  const labOptions = useMemo(
    () => [
      "All",
      ...Array.from(new Set(scans.map((s) => s.uploadingLab))).sort(),
    ],
    [scans]
  );
  const radOptions = useMemo(() => {
    const assigned = Array.from(
      new Set(
        scans
          .map((s) => s.assignedRadiologist)
          .filter((x): x is string => Boolean(x))
      )
    ).sort();
    return ["All", "Unassigned", ...assigned];
  }, [scans]);

  const effectiveSearch = (searchQuery || globalSearch).trim().toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const filtered = scans.filter((s) => {
      const matchesSearch =
        !effectiveSearch ||
        s.scanId.toLowerCase().includes(effectiveSearch) ||
        s.patientId.toLowerCase().includes(effectiveSearch) ||
        s.patientName.toLowerCase().includes(effectiveSearch);

      const matchesType =
        scanTypeFilter === "All" || s.scanType === scanTypeFilter;
      const matchesLab = labFilter === "All" || s.uploadingLab === labFilter;
      const matchesRad =
        radFilter === "All" ||
        (radFilter === "Unassigned"
          ? !s.assignedRadiologist
          : s.assignedRadiologist === radFilter);
      const matchesAi = aiFilter === "All" || s.aiStatus === aiFilter;
      const matchesReview =
        reviewFilter === "All" || s.reviewStatus === reviewFilter;
      const matchesReport =
        reportFilter === "All" || s.reportStatus === reportFilter;
      const matchesPriority =
        priorityFilter === "All" || s.priority === priorityFilter;

      let matchesDate = true;
      if (dateRange === "7D") matchesDate = s.scanDate >= "2026-12-17";
      else if (dateRange === "30D") matchesDate = s.scanDate >= "2026-11-24";

      return (
        matchesSearch &&
        matchesType &&
        matchesLab &&
        matchesRad &&
        matchesAi &&
        matchesReview &&
        matchesReport &&
        matchesPriority &&
        matchesDate
      );
    });

    return [...filtered].sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortField === "priority") {
        return (PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]) * dir;
      }
      return String(a[sortField]).localeCompare(String(b[sortField])) * dir;
    });
  }, [
    scans,
    effectiveSearch,
    scanTypeFilter,
    labFilter,
    radFilter,
    aiFilter,
    reviewFilter,
    reportFilter,
    priorityFilter,
    dateRange,
    sortField,
    sortDir,
  ]);

  useEffect(() => {
    setPage(1);
  }, [
    effectiveSearch,
    scanTypeFilter,
    labFilter,
    radFilter,
    aiFilter,
    reviewFilter,
    reportFilter,
    priorityFilter,
    dateRange,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / PAGE_SIZE)
  );
  const pageItems = filteredAndSorted.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const handleSort = (field: MgmtSortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir(
        field === "scanId" || field === "scanDate" || field === "priority"
          ? "desc"
          : "asc"
      );
    }
  };

  const renderSortIcon = (field: MgmtSortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-[#94A3B8]" />;
    }
    return sortDir === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#2563EB]" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#2563EB]" />
    );
  };

  const handleAssignRadiologist = (
    scanId: string,
    radiologist: AssignableRadiologist,
    priority: ScanPriority,
    notes: string
  ) => {
    const nowDisplay = `${new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    })} · ${new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })}`;

    setScans((prev) =>
      prev.map((s) =>
        s.scanId === scanId
          ? {
              ...s,
              assignedRadiologist: radiologist.fullName,
              radiologistId: radiologist.radiologistId,
              assignmentDate: nowDisplay,
              assignmentNotes: notes || null,
              priority,
              reviewStatus: "Assigned",
              timeline: [
                ...s.timeline,
                {
                  label: `Assigned to ${radiologist.fullName}`,
                  timestamp: nowDisplay,
                  actor: "System Admin",
                  status: "done",
                },
              ],
            }
          : s
      )
    );

    setRadiologists((prev) =>
      prev.map((r) =>
        r.radiologistId === radiologist.radiologistId
          ? { ...r, currentWorkload: r.currentWorkload + 1 }
          : r
      )
    );

    setAssigningScan(null);
    setToastMsg(
      `Assigned ${scanId} to ${radiologist.fullName} (${priority} priority).`
    );
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      setIsRefreshing(false);
      setToastMsg("Refreshed local demo MRI scan records.");
    }, 350);
  };

  const handleExportCsv = () => {
    const header = [
      "Scan ID",
      "Patient ID",
      "Patient Name",
      "Scan Type",
      "Modality",
      "Uploading Lab",
      "Assigned Radiologist",
      "Upload Date",
      "File Size",
      "AI Status",
      "Review Status",
      "Report Status",
      "Priority",
      "Note",
    ];
    const rows = filteredAndSorted.map((s) => [
      s.scanId,
      s.patientId,
      s.patientName,
      s.scanType,
      s.modality,
      s.uploadingLab,
      s.assignedRadiologist ?? "Unassigned",
      s.scanDate,
      s.fileSize,
      s.aiStatus,
      s.reviewStatus,
      s.reportStatus,
      s.priority,
      "Illustrative Demo Data Only",
    ]);
    const csv = [header, ...rows]
      .map((line) =>
        line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "scan-management-demo.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setToastMsg(`Exported ${filteredAndSorted.length} scan records to CSV.`);
  };

  const hasFilters =
    Boolean(searchQuery) ||
    dateRange !== "All" ||
    scanTypeFilter !== "All" ||
    labFilter !== "All" ||
    radFilter !== "All" ||
    aiFilter !== "All" ||
    reviewFilter !== "All" ||
    reportFilter !== "All" ||
    priorityFilter !== "All";

  const clearFilters = () => {
    setSearchQuery("");
    setDateRange("All");
    setScanTypeFilter("All");
    setLabFilter("All");
    setRadFilter("All");
    setAiFilter("All");
    setReviewFilter("All");
    setReportFilter("All");
    setPriorityFilter("All");
  };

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
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
              Scan Management
            </h2>
            <Badge variant="outline" className="text-[11px] font-medium">
              Illustrative Demo Data
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Monitor all MRI scans, AI processing, radiologist assignments, and
            review progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="h-9 px-3 text-xs"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
          <Button
            size="sm"
            onClick={handleExportCsv}
            disabled={filteredAndSorted.length === 0}
            className="h-9 px-3.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Export Scan Data ({filteredAndSorted.length})
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <ScanMgmtKpiGrid
        totalScans={MGMT_KPI_BASELINE.totalScans}
        uploadedToday={MGMT_KPI_BASELINE.uploadedToday}
        processing={MGMT_KPI_BASELINE.processing}
        awaitingAssignment={MGMT_KPI_BASELINE.awaitingAssignment}
        underReview={MGMT_KPI_BASELINE.underReview}
        reviewCompleted={MGMT_KPI_BASELINE.reviewCompleted}
        failedScans={MGMT_KPI_BASELINE.failedScans}
        reportsFinalized={MGMT_KPI_BASELINE.reportsFinalized}
      />

      {/* Visual Workflow Overview */}
      <ScanWorkflowChartCard />

      {/* MRI Scans Table */}
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>MRI Scans Directory</CardTitle>
              <CardDescription>
                Showing {filteredAndSorted.length} of {scans.length} demo scan
                records. Admins manage routing only; AI findings and finalized
                reports are read-only.
              </CardDescription>
            </div>
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="h-8 self-start px-2.5 text-xs text-[#5B6B82] sm:self-auto"
              >
                <X className="h-3.5 w-3.5" />
                Clear filters
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
            <div className="relative sm:col-span-2 lg:col-span-2 xl:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Scan ID, Patient ID, or Name..."
                aria-label="Search MRI scans"
                className="h-8 pl-9 text-xs"
              />
            </div>

            <select
              aria-label="Filter by date range"
              value={dateRange}
              onChange={(e) =>
                setDateRange(e.target.value as "All" | "7D" | "30D")
              }
              className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2 text-xs text-[#172033]"
            >
              <option value="All">All Dates</option>
              <option value="7D">Last 7 Days</option>
              <option value="30D">Last 30 Days</option>
            </select>

            <select
              aria-label="Filter by scan type"
              value={scanTypeFilter}
              onChange={(e) => setScanTypeFilter(e.target.value)}
              className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2 text-xs text-[#172033]"
            >
              {scanTypeOptions.map((t) => (
                <option key={t} value={t}>
                  {t === "All" ? "All Scan Types" : t}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by lab"
              value={labFilter}
              onChange={(e) => setLabFilter(e.target.value)}
              className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2 text-xs text-[#172033]"
            >
              {labOptions.map((l) => (
                <option key={l} value={l}>
                  {l === "All" ? "All Labs" : l}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by radiologist"
              value={radFilter}
              onChange={(e) => setRadFilter(e.target.value)}
              className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2 text-xs text-[#172033]"
            >
              {radOptions.map((r) => (
                <option key={r} value={r}>
                  {r === "All" ? "All Radiologists" : r}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by AI processing status"
              value={aiFilter}
              onChange={(e) => setAiFilter(e.target.value)}
              className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2 text-xs text-[#172033]"
            >
              <option value="All">All AI Status</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Completed">Completed</option>
              <option value="Failed">Failed</option>
            </select>

            <select
              aria-label="Filter by review status"
              value={reviewFilter}
              onChange={(e) => setReviewFilter(e.target.value)}
              className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2 text-xs text-[#172033]"
            >
              <option value="All">All Review Status</option>
              <option value="Awaiting Assignment">Awaiting Assignment</option>
              <option value="Assigned">Assigned</option>
              <option value="Under Review">Under Review</option>
              <option value="Review Completed">Review Completed</option>
            </select>

            <select
              aria-label="Filter by report status"
              value={reportFilter}
              onChange={(e) => setReportFilter(e.target.value)}
              className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2 text-xs text-[#172033]"
            >
              <option value="All">All Report Status</option>
              <option value="Not Created">Not Created</option>
              <option value="Draft">Draft</option>
              <option value="Pending Finalization">Pending Finalization</option>
              <option value="Finalized">Finalized</option>
            </select>

            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2 text-xs text-[#172033]"
            >
              <option value="All">All Priorities</option>
              <option value="Urgent">Urgent</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("scanId")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Scan ID {renderSortIcon("scanId")}
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("patientId")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Patient ID {renderSortIcon("patientId")}
                  </button>
                </TableHead>
                <TableHead>Patient Name</TableHead>
                <TableHead>Scan Type</TableHead>
                <TableHead>Modality</TableHead>
                <TableHead>Uploading Lab</TableHead>
                <TableHead>Assigned Radiologist</TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("scanDate")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Upload Date {renderSortIcon("scanDate")}
                  </button>
                </TableHead>
                <TableHead>File Size</TableHead>
                <TableHead>AI Status</TableHead>
                <TableHead>Review Status</TableHead>
                <TableHead>Report Status</TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("priority")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Priority {renderSortIcon("priority")}
                  </button>
                </TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={14} className="py-10 text-center">
                    <p className="text-sm font-semibold text-[#172033]">
                      No matching MRI scans found
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Adjust search or clear active filters.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearFilters}
                      className="mt-3"
                    >
                      Clear filters
                    </Button>
                  </TableCell>
                </TableRow>
              ) : (
                pageItems.map((s) => (
                  <TableRow key={s.scanId}>
                    <TableCell className="font-mono text-xs font-semibold text-[#2563EB]">
                      {s.scanId}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#475569]">
                      {s.patientId}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs font-medium text-[#172033]">
                      {s.patientName}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#334155]">
                      {s.scanType}
                    </TableCell>
                    <TableCell className="text-xs text-[#475569]">
                      {s.modality}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#475569]">
                      {s.uploadingLab}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#172033]">
                      {s.assignedRadiologist ?? (
                        <span className="font-medium text-amber-700">
                          Unassigned
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                      {formatClinicalDate(s.scanDate)}
                    </TableCell>
                    <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                      {s.fileSize}
                    </TableCell>
                    <TableCell>
                      <Badge variant={AI_VARIANT[s.aiStatus]}>
                        {s.aiStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={REVIEW_VARIANT[s.reviewStatus]}>
                        {s.reviewStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={REPORT_VARIANT[s.reportStatus]}>
                        {s.reportStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          s.priority === "Urgent" || s.priority === "High"
                            ? "danger"
                            : s.priority === "Medium"
                              ? "warning"
                              : "secondary"
                        }
                      >
                        {s.priority}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setViewingScan(s)}
                          className="h-7 px-2 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </Button>
                        {s.reportStatus !== "Finalized" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setAssigningScan(s)}
                            className="h-7 px-2 text-xs text-[#2563EB] hover:bg-blue-50"
                            title="Assign Radiologist"
                          >
                            <UserPlus className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <div className="flex flex-col items-center justify-between gap-2 border-t border-[#E5E9F2] px-4 py-3 text-xs text-[#64748B] sm:flex-row">
            <span>
              Page{" "}
              <strong className="font-semibold text-[#172033]">{page}</strong>{" "}
              of{" "}
              <strong className="font-semibold text-[#172033]">
                {totalPages}
              </strong>{" "}
              ({filteredAndSorted.length} records)
            </span>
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

      <ScanDetailsDrawer
        scan={viewingScan}
        onClose={() => setViewingScan(null)}
        onOpenAssign={(scan) => setAssigningScan(scan)}
      />

      <AssignRadiologistDialog
        scan={assigningScan}
        radiologists={radiologists}
        onClose={() => setAssigningScan(null)}
        onAssign={handleAssignRadiologist}
      />
    </div>
  );
}
