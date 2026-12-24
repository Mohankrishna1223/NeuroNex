import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  Eye,
  Hash,
  Plus,
  RefreshCw,
  Search,
  UploadCloud,
  UserCheck,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { GenerateScanIdDialog } from "@/components/scan-id/GenerateScanIdDialog";
import {
  getWorkflowBadgeVariant,
  ScanIdDetailsDrawer,
} from "@/components/scan-id/ScanIdDetailsDrawer";
import { ScanIdKpiGrid } from "@/components/scan-id/ScanIdKpiGrid";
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
  INITIAL_SCAN_ID_ACTIVITY,
  INITIAL_SCAN_ID_RECORDS,
  LAB_CHOICES,
  SCAN_KPI_BASELINE,
  SCAN_TYPES,
  WORKFLOW_STATUS_OPTIONS,
} from "@/data/scanIdMockData";
import { cn, formatClinicalDate } from "@/lib/utils";
import type {
  ScanIdActivityItem,
  ScanIdRecord,
  ScanSortDir,
  ScanSortField,
} from "@/types/scanId";

const PAGE_SIZE = 8;

interface ScanIdManagementProps {
  globalSearch: string;
}

const ACT_ICON: Record<
  ScanIdActivityItem["category"],
  {
    icon: React.ComponentType<{ className?: string }>;
    bg: string;
    color: string;
  }
> = {
  generated: { icon: Hash, bg: "bg-blue-50", color: "text-[#2563EB]" },
  uploaded: { icon: UploadCloud, bg: "bg-sky-50", color: "text-sky-600" },
  ai: { icon: Cpu, bg: "bg-indigo-50", color: "text-indigo-600" },
  assigned: { icon: UserCheck, bg: "bg-amber-50", color: "text-amber-600" },
  reviewed: {
    icon: CheckCircle2,
    bg: "bg-emerald-50",
    color: "text-emerald-600",
  },
  finalized: {
    icon: ClipboardCheck,
    bg: "bg-emerald-50",
    color: "text-emerald-700",
  },
};

export default function ScanIdManagement({
  globalSearch,
}: ScanIdManagementProps) {
  const navigate = useNavigate();
  const [records, setRecords] = useState<ScanIdRecord[]>(
    INITIAL_SCAN_ID_RECORDS
  );
  const [activities, setActivities] = useState<ScanIdActivityItem[]>(
    INITIAL_SCAN_ID_ACTIVITY
  );
  const [generatedCount, setGeneratedCount] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [scanTypeFilter, setScanTypeFilter] = useState("All");
  const [labFilter, setLabFilter] = useState("All");
  const [radiologistFilter, setRadiologistFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState<"All" | "7D" | "30D">("All");

  const [sortField, setSortField] = useState<ScanSortField>("scanId");
  const [sortDir, setSortDir] = useState<ScanSortDir>("desc");
  const [page, setPage] = useState(1);

  const [generateOpen, setGenerateOpen] = useState(false);
  const [viewingRecord, setViewingRecord] = useState<ScanIdRecord | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3500);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const radiologistOptions = useMemo(() => {
    const names = Array.from(
      new Set(
        records
          .map((r) => r.assignedRadiologist)
          .filter((x): x is string => Boolean(x))
      )
    ).sort();
    return ["All", "Unassigned", ...names];
  }, [records]);

  const effectiveSearch = (searchQuery || globalSearch).trim().toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const filtered = records.filter((r) => {
      const matchesQuery =
        !effectiveSearch ||
        r.scanId.toLowerCase().includes(effectiveSearch) ||
        r.patientId.toLowerCase().includes(effectiveSearch) ||
        r.patientName.toLowerCase().includes(effectiveSearch) ||
        r.uploadingLab.toLowerCase().includes(effectiveSearch) ||
        (r.assignedRadiologist?.toLowerCase().includes(effectiveSearch) ??
          false);

      const matchesStatus =
        statusFilter === "All" || r.workflowStatus === statusFilter;
      const matchesType =
        scanTypeFilter === "All" || r.scanType === scanTypeFilter;
      const matchesLab = labFilter === "All" || r.uploadingLab === labFilter;
      const matchesRad =
        radiologistFilter === "All" ||
        (radiologistFilter === "Unassigned"
          ? !r.assignedRadiologist
          : r.assignedRadiologist === radiologistFilter);

      let matchesDate = true;
      if (dateFilter === "7D") matchesDate = r.scanDate >= "2026-12-17";
      else if (dateFilter === "30D") matchesDate = r.scanDate >= "2026-11-24";

      return (
        matchesQuery &&
        matchesStatus &&
        matchesType &&
        matchesLab &&
        matchesRad &&
        matchesDate
      );
    });

    return [...filtered].sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      return String(a[sortField]).localeCompare(String(b[sortField])) * dir;
    });
  }, [
    records,
    effectiveSearch,
    statusFilter,
    scanTypeFilter,
    labFilter,
    radiologistFilter,
    dateFilter,
    sortField,
    sortDir,
  ]);

  useEffect(() => {
    setPage(1);
  }, [
    effectiveSearch,
    statusFilter,
    scanTypeFilter,
    labFilter,
    radiologistFilter,
    dateFilter,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / PAGE_SIZE)
  );
  const pageItems = filteredAndSorted.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const handleSort = (field: ScanSortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir(field === "scanId" || field === "scanDate" ? "desc" : "asc");
    }
  };

  const renderSortIcon = (field: ScanSortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-[#94A3B8]" />;
    }
    return sortDir === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#2563EB]" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#2563EB]" />
    );
  };

  const handleGenerate = (newRec: ScanIdRecord) => {
    setRecords((prev) => [newRec, ...prev]);
    setGeneratedCount((c) => c + 1);
    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const nowDate = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
    setActivities((prev) => [
      {
        id: `sia-${Date.now()}`,
        actor: "System Admin",
        scanId: newRec.scanId,
        action: `Generated new demo Scan ID linked to ${newRec.patientId}`,
        date: nowDate,
        time: nowTime,
        category: "generated",
      },
      ...prev,
    ]);
    setGenerateOpen(false);
    setToastMsg(`Generated unique demo Scan ID ${newRec.scanId}.`);
  };

  const handleCopyId = async (scanId: string) => {
    try {
      await navigator.clipboard.writeText(scanId);
      setToastMsg(`Copied ${scanId} to clipboard.`);
    } catch {
      setToastMsg(`Scan ID: ${scanId}`);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      setIsRefreshing(false);
      setToastMsg("Refreshed local demo Scan ID records.");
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
      "Scan Date",
      "AI Processing Status",
      "Review Status",
      "Report Status",
      "Workflow Status",
      "Note",
    ];
    const rows = filteredAndSorted.map((r) => [
      r.scanId,
      r.patientId,
      r.patientName,
      r.scanType,
      r.modality,
      r.uploadingLab,
      r.assignedRadiologist ?? "Unassigned",
      r.scanDate,
      r.aiStatus,
      r.reviewStatus,
      r.reportStatus,
      r.workflowStatus,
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
    link.setAttribute("download", "scan-id-records-demo.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setToastMsg(`Exported ${filteredAndSorted.length} scan records to CSV.`);
  };

  const hasFilters =
    Boolean(searchQuery) ||
    statusFilter !== "All" ||
    scanTypeFilter !== "All" ||
    labFilter !== "All" ||
    radiologistFilter !== "All" ||
    dateFilter !== "All";

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    setScanTypeFilter("All");
    setLabFilter("All");
    setRadiologistFilter("All");
    setDateFilter("All");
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
            aria-label="Dismiss message"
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
              Scan ID Management
            </h2>
            <Badge variant="outline" className="text-[11px] font-medium">
              Illustrative Demo Records
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Generate, track, search, and manage unique identifiers for MRI scan
            records.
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
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={filteredAndSorted.length === 0}
            className="h-9 px-3 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Export Scan Records ({filteredAndSorted.length})
          </Button>
          <Button
            size="sm"
            onClick={() => setGenerateOpen(true)}
            className="h-9 px-3.5 text-xs"
          >
            <Plus className="h-4 w-4" />
            Generate New Scan ID
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <ScanIdKpiGrid
        totalScanIds={SCAN_KPI_BASELINE.totalScanIds + generatedCount}
        activeScanRecords={SCAN_KPI_BASELINE.activeScanRecords + generatedCount}
        processing={SCAN_KPI_BASELINE.processing}
        awaitingReview={SCAN_KPI_BASELINE.awaitingReview}
        reportsFinalized={SCAN_KPI_BASELINE.reportsFinalized}
        cancelledFailed={SCAN_KPI_BASELINE.cancelledFailed}
      />

      {/* Scan ID Records Table */}
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Scan ID Records</CardTitle>
              <CardDescription>
                Showing {filteredAndSorted.length} of {records.length}{" "}
                interconnected demo records. Read-only monitoring — clinical
                findings and finalized reports cannot be altered here.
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

          {/* Search & Filters */}
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-12">
            <div className="relative xl:col-span-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Scan ID, Patient ID, Name, Lab..."
                aria-label="Search scan records"
                className="h-9 pl-9 text-xs"
              />
            </div>

            <select
              aria-label="Filter by workflow status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 xl:col-span-2"
            >
              {WORKFLOW_STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s === "All" ? "All Statuses" : s}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by scan type"
              value={scanTypeFilter}
              onChange={(e) => setScanTypeFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 xl:col-span-2"
            >
              <option value="All">All Scan Types</option>
              {SCAN_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by uploading lab"
              value={labFilter}
              onChange={(e) => setLabFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 xl:col-span-2"
            >
              <option value="All">All Labs</option>
              {LAB_CHOICES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by radiologist"
              value={radiologistFilter}
              onChange={(e) => setRadiologistFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 xl:col-span-2"
            >
              {radiologistOptions.map((rad) => (
                <option key={rad} value={rad}>
                  {rad === "All" ? "All Radiologists" : rad}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by date range"
              value={dateFilter}
              onChange={(e) =>
                setDateFilter(e.target.value as "All" | "7D" | "30D")
              }
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 xl:col-span-1"
            >
              <option value="All">All</option>
              <option value="7D">7D</option>
              <option value="30D">30D</option>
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
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("patientName")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Patient Name {renderSortIcon("patientName")}
                  </button>
                </TableHead>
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
                    Scan Date {renderSortIcon("scanDate")}
                  </button>
                </TableHead>
                <TableHead>AI Status</TableHead>
                <TableHead>Review Status</TableHead>
                <TableHead>Report Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={12} className="py-10 text-center">
                    <p className="text-sm font-semibold text-[#172033]">
                      No matching Scan ID records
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
                pageItems.map((r) => (
                  <TableRow key={r.scanId}>
                    <TableCell className="whitespace-nowrap font-mono text-xs font-semibold text-[#2563EB]">
                      <div className="inline-flex items-center gap-1.5">
                        {r.scanId}
                        <button
                          type="button"
                          onClick={() => handleCopyId(r.scanId)}
                          title={`Copy ${r.scanId}`}
                          className="text-[#94A3B8] hover:text-[#2563EB]"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#475569]">
                      {r.patientId}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs font-medium text-[#172033]">
                      {r.patientName}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#334155]">
                      {r.scanType}
                    </TableCell>
                    <TableCell className="text-xs text-[#475569]">
                      {r.modality}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#475569]">
                      {r.uploadingLab}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#172033]">
                      {r.assignedRadiologist ?? (
                        <span className="font-medium text-amber-700">
                          Unassigned
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                      {formatClinicalDate(r.scanDate)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          r.aiStatus === "Successful"
                            ? "success"
                            : r.aiStatus === "Failed"
                              ? "danger"
                              : r.aiStatus === "Pending"
                                ? "warning"
                                : r.aiStatus === "Processing"
                                  ? "default"
                                  : "secondary"
                        }
                      >
                        {r.aiStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={getWorkflowBadgeVariant(r.workflowStatus)}
                      >
                        {r.reviewStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          r.reportStatus === "Finalized"
                            ? "success"
                            : r.reportStatus === "Draft"
                              ? "warning"
                              : "secondary"
                        }
                      >
                        {r.reportStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setViewingRecord(r)}
                          className="h-7 px-2 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </Button>
                        {r.predictionId && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              navigate("/admin/ai-prediction-logs")
                            }
                            title="View AI Prediction Logs"
                            className="h-7 px-1.5 text-[#2563EB] hover:bg-blue-50"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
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

      {/* Scan ID Activity History */}
      <Card>
        <CardHeader>
          <CardTitle>Scan ID Activity History</CardTitle>
          <CardDescription>
            Recent Scan ID generation, upload, AI processing, assignment, and
            report events (demo).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="relative space-y-3.5 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-[#E5E9F2]">
            {activities.slice(0, 7).map((evt) => {
              const meta = ACT_ICON[evt.category];
              const Icon = meta.icon;
              return (
                <li key={evt.id} className="relative flex items-start gap-3">
                  <div
                    className={cn(
                      "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white ring-1 ring-[#E5E9F2]",
                      meta.bg
                    )}
                  >
                    <Icon className={cn("h-4 w-4", meta.color)} />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-0.5 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <p className="text-[13px] text-[#172033]">
                        <span className="font-semibold">{evt.actor}</span>{" "}
                        <span className="text-[#5B6B82]">— {evt.action}</span>
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] font-medium text-[#2563EB]">
                        {evt.scanId}
                      </p>
                    </div>
                    <div className="tabular-nums shrink-0 text-[11px] text-[#64748B] sm:text-right">
                      <p>{evt.date}</p>
                      <p>{evt.time}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </CardContent>
      </Card>

      <GenerateScanIdDialog
        open={generateOpen}
        existingRecords={records}
        onClose={() => setGenerateOpen(false)}
        onGenerate={handleGenerate}
      />

      <ScanIdDetailsDrawer
        record={viewingRecord}
        onClose={() => setViewingRecord(null)}
        onCopyId={handleCopyId}
      />
    </div>
  );
}
