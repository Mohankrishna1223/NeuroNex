import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Info,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { PredictionDetailsDrawer } from "@/components/prediction-logs/PredictionDetailsDrawer";
import { PredictionLogKpiGrid } from "@/components/prediction-logs/PredictionLogKpiGrid";
import { ScanDetailsDrawer } from "@/components/prediction-logs/ScanDetailsDrawer";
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
  LOG_DATE_RANGE_OPTIONS,
  LOG_KPI_BASELINE,
  LOG_MODEL_OPTIONS,
  LOG_SCAN_TYPE_OPTIONS,
  LOG_STATUS_OPTIONS,
  PREDICTION_LOG_RECORDS,
} from "@/data/predictionLogsMockData";
import type {
  LogDateRange,
  LogProcessingStatus,
  PredictionLogRecord,
  SortDirection,
  SortField,
} from "@/types/predictionLogs";

interface AiPredictionLogsProps {
  globalSearch: string;
}

const PAGE_SIZE = 8;

const STATUS_VARIANT: Record<
  LogProcessingStatus,
  "success" | "danger" | "warning" | "default"
> = {
  Successful: "success",
  Failed: "danger",
  Pending: "warning",
  Processing: "default",
};

export default function AiPredictionLogs({
  globalSearch,
}: AiPredictionLogsProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<LogDateRange>("All");
  const [modelFilter, setModelFilter] = useState<string>("All");
  const [scanTypeFilter, setScanTypeFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const [sortField, setSortField] = useState<SortField>("predictionDateIso");
  const [sortDir, setSortDir] = useState<SortDirection>("desc");
  const [page, setPage] = useState(1);

  const [selectedPrediction, setSelectedPrediction] =
    useState<PredictionLogRecord | null>(null);
  const [selectedScanId, setSelectedScanId] = useState<string | null>(null);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<string>(() =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  );

  const effectiveSearch = (searchQuery || globalSearch).trim().toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const filtered = PREDICTION_LOG_RECORDS.filter((row) => {
      const matchesQuery =
        !effectiveSearch ||
        row.predictionId.toLowerCase().includes(effectiveSearch) ||
        row.scanId.toLowerCase().includes(effectiveSearch) ||
        row.patientId.toLowerCase().includes(effectiveSearch);
      const matchesRange =
        dateRange === "All" || row.rangeBuckets.includes(dateRange);
      const matchesModel =
        modelFilter === "All" || row.modelVersion === modelFilter;
      const matchesScanType =
        scanTypeFilter === "All" || row.scanType === scanTypeFilter;
      const matchesStatus =
        statusFilter === "All" || row.processingStatus === statusFilter;

      return (
        matchesQuery &&
        matchesRange &&
        matchesModel &&
        matchesScanType &&
        matchesStatus
      );
    });

    return [...filtered].sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      const av = a[sortField];
      const bv = b[sortField];

      if (av === null && bv === null) return 0;
      if (av === null) return 1;
      if (bv === null) return -1;

      if (typeof av === "number" && typeof bv === "number") {
        return (av - bv) * dir;
      }
      return String(av).localeCompare(String(bv)) * dir;
    });
  }, [
    effectiveSearch,
    dateRange,
    modelFilter,
    scanTypeFilter,
    statusFilter,
    sortField,
    sortDir,
  ]);

  useEffect(() => {
    setPage(1);
  }, [effectiveSearch, dateRange, modelFilter, scanTypeFilter, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / PAGE_SIZE)
  );
  const pageItems = filteredAndSorted.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir(field === "predictionDateIso" ? "desc" : "asc");
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-[#94A3B8]" />;
    }
    return sortDir === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#2563EB]" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#2563EB]" />
    );
  };

  const hasFilters =
    Boolean(searchQuery) ||
    dateRange !== "All" ||
    modelFilter !== "All" ||
    scanTypeFilter !== "All" ||
    statusFilter !== "All";

  const clearFilters = () => {
    setSearchQuery("");
    setDateRange("All");
    setModelFilter("All");
    setScanTypeFilter("All");
    setStatusFilter("All");
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      setLastRefreshed(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
      setIsRefreshing(false);
    }, 350);
  };

  const handleExportCsv = () => {
    const header = [
      "Prediction ID",
      "Scan ID",
      "Patient ID",
      "Model Name",
      "Model Version",
      "Scan Type",
      "Prediction Date & Time",
      "Processing Duration (s)",
      "Confidence Score (%)",
      "Processing Status",
      "Failure Reason",
      "Data Notice",
    ];

    const rows = filteredAndSorted.map((r) => [
      r.predictionId,
      r.scanId,
      r.patientId,
      r.modelName,
      r.modelVersion,
      r.scanType,
      r.predictionDateDisplay,
      r.processingDurationSec !== null ? r.processingDurationSec.toFixed(1) : "",
      r.confidenceScore !== null ? r.confidenceScore.toFixed(1) : "",
      r.processingStatus,
      r.failureReason ?? "",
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
    link.setAttribute("download", `ai-prediction-logs-filtered-demo.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
              AI Prediction Logs
            </h2>
            <Badge variant="outline" className="text-[11px] font-medium">
              Illustrative Demo Data
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Monitor and inspect AI prediction records, processing events, and
            scan-wise analysis history.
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
            Export Logs ({filteredAndSorted.length})
          </Button>
        </div>
      </div>

      {/* Data Integrity Banner */}
      <div className="flex flex-col gap-1 rounded-xl border border-blue-200 bg-blue-50/75 px-3.5 py-2.5 text-xs text-[#1E3A8A] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2 sm:items-center">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB] sm:mt-0" />
          <span>
            <strong>Monitoring Only (Demo):</strong> Successful processing does
            not confirm clinical correctness, and confidence scores are model
            estimates — not verified accuracy. Admins cannot finalize clinical
            interpretations.
          </span>
        </div>
        <span className="shrink-0 pl-6 text-[11px] font-medium text-[#1D4ED8] sm:pl-0">
          Refreshed {lastRefreshed}
        </span>
      </div>

      {/* KPI Summary Cards */}
      <PredictionLogKpiGrid
        totalLogs={LOG_KPI_BASELINE.totalLogs}
        successful={LOG_KPI_BASELINE.successful}
        failed={LOG_KPI_BASELINE.failed}
        pending={LOG_KPI_BASELINE.pending}
        avgProcessingTimeSec={LOG_KPI_BASELINE.avgProcessingTimeSec}
        uniqueScanIds={LOG_KPI_BASELINE.uniqueScanIds}
      />

      {/* Logs Table Card */}
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Prediction Execution Log Records</CardTitle>
              <CardDescription>
                Showing {filteredAndSorted.length} of{" "}
                {PREDICTION_LOG_RECORDS.length} interconnected demo records.
                Click any Scan ID to inspect scan history.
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

          {/* Search & Filter Toolbar */}
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-12">
            <div className="relative xl:col-span-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Prediction ID, Scan ID, or Patient ID..."
                aria-label="Search prediction logs"
                className="h-9 pl-9 text-xs"
              />
            </div>

            <select
              aria-label="Filter by date range"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as LogDateRange)}
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 xl:col-span-2"
            >
              {LOG_DATE_RANGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by model version"
              value={modelFilter}
              onChange={(e) => setModelFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 xl:col-span-2"
            >
              {LOG_MODEL_OPTIONS.map((m) => (
                <option key={m} value={m}>
                  {m === "All" ? "All Models" : m}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by scan type"
              value={scanTypeFilter}
              onChange={(e) => setScanTypeFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 xl:col-span-2"
            >
              {LOG_SCAN_TYPE_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t === "All" ? "All Scan Types" : t}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by processing status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 xl:col-span-2"
            >
              {LOG_STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s === "All" ? "All Statuses" : s}
                </option>
              ))}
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
                    onClick={() => handleSort("predictionId")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Prediction ID {renderSortIcon("predictionId")}
                  </button>
                </TableHead>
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
                <TableHead>Model Name</TableHead>
                <TableHead>Model Version</TableHead>
                <TableHead>Scan Type</TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("predictionDateIso")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Prediction Date &amp; Time{" "}
                    {renderSortIcon("predictionDateIso")}
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("processingDurationSec")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Duration {renderSortIcon("processingDurationSec")}
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("confidenceScore")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Confidence {renderSortIcon("confidenceScore")}
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("processingStatus")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Status {renderSortIcon("processingStatus")}
                  </button>
                </TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} className="py-12 text-center">
                    <p className="text-sm font-semibold text-[#172033]">
                      No matching prediction logs found
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Try broadening your search query or clearing active
                      filters.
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
                pageItems.map((row) => (
                  <TableRow key={row.predictionId}>
                    <TableCell className="font-mono text-xs font-semibold text-[#172033]">
                      {row.predictionId}
                    </TableCell>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => setSelectedScanId(row.scanId)}
                        className="font-mono text-xs font-medium text-[#2563EB] hover:underline"
                      >
                        {row.scanId}
                      </button>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#475569]">
                      {row.patientId}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#172033]">
                      {row.modelName}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#475569]">
                      {row.modelVersion}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#172033]">
                      {row.scanType}
                    </TableCell>
                    <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                      {row.predictionDateDisplay}
                    </TableCell>
                    <TableCell className="tabular-nums text-xs text-[#475569]">
                      {row.processingDurationSec !== null
                        ? `${row.processingDurationSec.toFixed(1)}s`
                        : "—"}
                    </TableCell>
                    <TableCell className="tabular-nums text-xs font-medium text-[#172033]">
                      {row.confidenceScore !== null
                        ? `${row.confidenceScore.toFixed(1)}%`
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col items-start gap-1">
                        <Badge variant={STATUS_VARIANT[row.processingStatus]}>
                          {row.processingStatus}
                        </Badge>
                        {row.processingStatus === "Failed" && (
                          <button
                            type="button"
                            onClick={() => setSelectedPrediction(row)}
                            className="inline-flex items-center gap-1 text-[10.5px] font-medium text-rose-700 hover:underline"
                          >
                            <AlertTriangle className="h-3 w-3" />
                            View reason
                          </button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedPrediction(row)}
                        className="h-7 px-2.5 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Pagination Footer */}
          <div className="flex flex-col items-center justify-between gap-2 border-t border-[#E5E9F2] px-4 py-3 text-xs text-[#64748B] sm:flex-row">
            <span>
              Page{" "}
              <strong className="font-semibold text-[#172033]">{page}</strong>{" "}
              of{" "}
              <strong className="font-semibold text-[#172033]">
                {totalPages}
              </strong>{" "}
              ({filteredAndSorted.length} filtered record
              {filteredAndSorted.length === 1 ? "" : "s"})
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

      {/* Prediction Details Side Drawer */}
      <PredictionDetailsDrawer
        record={selectedPrediction}
        onClose={() => setSelectedPrediction(null)}
        onOpenScan={(scanId) => {
          setSelectedPrediction(null);
          setSelectedScanId(scanId);
        }}
      />

      {/* Local Scan Details Side Drawer */}
      <ScanDetailsDrawer
        scanId={selectedScanId}
        allRecords={PREDICTION_LOG_RECORDS}
        onClose={() => setSelectedScanId(null)}
        onSelectPrediction={(rec) => setSelectedPrediction(rec)}
      />
    </div>
  );
}
