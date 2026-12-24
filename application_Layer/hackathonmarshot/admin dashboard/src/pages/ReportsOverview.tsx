import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  Printer,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { ReportDetailsDrawer } from "@/components/reports-overview/ReportDetailsDrawer";
import { ReportsKpiGrid } from "@/components/reports-overview/ReportsKpiGrid";
import { ReportStatusDonutCard } from "@/components/reports-overview/ReportStatusDonutCard";
import { ReportTurnaroundChartCard } from "@/components/reports-overview/ReportTurnaroundChartCard";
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
  INITIAL_ADMIN_REPORTS,
  REPORTS_KPI_BASELINE,
  TURNAROUND_TREND_DATA,
} from "@/data/reportsOverviewMockData";
import type {
  AdminReportRecord,
  ReportDateRange,
  ReportLifecycleStatus,
  ReportSortDir,
  ReportSortField,
} from "@/types/reportsOverview";

const PAGE_SIZE = 8;

interface ReportsOverviewProps {
  globalSearch: string;
}

const STATUS_VARIANT: Record<
  ReportLifecycleStatus,
  "success" | "warning" | "default" | "secondary"
> = {
  Finalized: "success",
  "Pending Finalization": "warning",
  Draft: "default",
  "Not Created": "secondary",
};

export default function ReportsOverview({
  globalSearch,
}: ReportsOverviewProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const [reports] = useState<AdminReportRecord[]>(INITIAL_ADMIN_REPORTS);
  const [chartRange, setChartRange] = useState<ReportDateRange>("7D");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "All" | ReportLifecycleStatus
  >("All");
  const [radFilter, setRadFilter] = useState("All");
  const [scanTypeFilter, setScanTypeFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState<"All" | ReportDateRange>("All");

  const [sortField, setSortField] = useState<ReportSortField>("createdDate");
  const [sortDir, setSortDir] = useState<ReportSortDir>("desc");
  const [page, setPage] = useState(1);

  const [viewingReport, setViewingReport] =
    useState<AdminReportRecord | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    const state = location.state as { scanId?: string } | null;
    if (state?.scanId) {
      const match = reports.find((r) => r.scanId === state.scanId);
      if (match) setViewingReport(match);
    }
  }, [location.state, reports]);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3500);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const radiologistOptions = useMemo(
    () => [
      "All",
      ...Array.from(new Set(reports.map((r) => r.radiologistName))).sort(),
    ],
    [reports]
  );

  const scanTypeOptions = useMemo(
    () => [
      "All",
      ...Array.from(new Set(reports.map((r) => r.scanType))).sort(),
    ],
    [reports]
  );

  const effectiveSearch = (searchQuery || globalSearch).trim().toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const filtered = reports.filter((r) => {
      const matchesSearch =
        !effectiveSearch ||
        r.reportId.toLowerCase().includes(effectiveSearch) ||
        r.scanId.toLowerCase().includes(effectiveSearch) ||
        r.patientId.toLowerCase().includes(effectiveSearch);

      const matchesStatus =
        statusFilter === "All" || r.reportStatus === statusFilter;
      const matchesRad =
        radFilter === "All" || r.radiologistName === radFilter;
      const matchesType =
        scanTypeFilter === "All" || r.scanType === scanTypeFilter;

      let matchesDate = true;
      if (dateFilter === "7D") matchesDate = r.createdDate >= "2026-12-17";
      else if (dateFilter === "30D")
        matchesDate = r.createdDate >= "2026-11-24";
      else if (dateFilter === "90D")
        matchesDate = r.createdDate >= "2026-09-24";

      return (
        matchesSearch &&
        matchesStatus &&
        matchesRad &&
        matchesType &&
        matchesDate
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
    reports,
    effectiveSearch,
    statusFilter,
    radFilter,
    scanTypeFilter,
    dateFilter,
    sortField,
    sortDir,
  ]);

  useEffect(() => {
    setPage(1);
  }, [effectiveSearch, statusFilter, radFilter, scanTypeFilter, dateFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / PAGE_SIZE)
  );
  const pageItems = filteredAndSorted.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const handleSort = (field: ReportSortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir(field === "createdDate" ? "desc" : "asc");
    }
  };

  const renderSortIcon = (field: ReportSortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-[#94A3B8]" />;
    }
    return sortDir === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#2563EB]" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#2563EB]" />
    );
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      setIsRefreshing(false);
      setToastMsg("Refreshed local demo report records.");
    }, 350);
  };

  const handleExportCsv = () => {
    const header = [
      "Report ID",
      "Scan ID",
      "Patient ID",
      "Patient Name",
      "Scan Type",
      "Radiologist",
      "Created Date",
      "Last Updated",
      "Turnaround (hrs)",
      "Report Status",
      "Note",
    ];
    const rows = filteredAndSorted.map((r) => [
      r.reportId,
      r.scanId,
      r.patientId,
      r.patientName,
      r.scanType,
      r.radiologistName,
      r.createdDisplay,
      r.lastUpdated,
      r.turnaroundHours !== null ? r.turnaroundHours.toFixed(1) : "",
      r.reportStatus,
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
    link.setAttribute("download", "reports-overview-demo.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setToastMsg(`Exported ${filteredAndSorted.length} report records to CSV.`);
  };

  const hasFilters =
    Boolean(searchQuery) ||
    statusFilter !== "All" ||
    radFilter !== "All" ||
    scanTypeFilter !== "All" ||
    dateFilter !== "All";

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    setRadFilter("All");
    setScanTypeFilter("All");
    setDateFilter("All");
  };

  return (
    <div className="space-y-5">
      {toastMsg && (
        <div
          role="status"
          className="no-print flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 shadow-sm"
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
              Reports Overview
            </h2>
            <Badge variant="outline" className="text-[11px] font-medium">
              Illustrative Demo Data
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Monitor MRI report creation, review progress, finalization, and
            reporting performance.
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
            Export Reports ({filteredAndSorted.length})
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <ReportsKpiGrid
        totalReports={REPORTS_KPI_BASELINE.totalReports}
        draftReports={REPORTS_KPI_BASELINE.draftReports}
        pendingFinalization={REPORTS_KPI_BASELINE.pendingFinalization}
        finalizedReports={REPORTS_KPI_BASELINE.finalizedReports}
        createdToday={REPORTS_KPI_BASELINE.createdToday}
        avgTurnaroundHours={REPORTS_KPI_BASELINE.avgTurnaroundHours}
      />

      {/* Charts Row: Status Donut + Turnaround Analytics */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-4">
          <ReportStatusDonutCard />
        </div>
        <div className="xl:col-span-8">
          <ReportTurnaroundChartCard
            dateRange={chartRange}
            onDateRangeChange={setChartRange}
            data={TURNAROUND_TREND_DATA[chartRange]}
          />
        </div>
      </div>

      {/* Reports Table */}
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>MRI Reports Directory</CardTitle>
              <CardDescription>
                Showing {filteredAndSorted.length} of {reports.length}{" "}
                illustrative report records. Read-only monitoring — sample text
                is not real clinical findings.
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

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-12">
            <div className="relative xl:col-span-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Report ID, Scan ID, or Patient ID..."
                aria-label="Search reports"
                className="h-9 pl-9 text-xs"
              />
            </div>

            <select
              aria-label="Filter by date range"
              value={dateFilter}
              onChange={(e) =>
                setDateFilter(e.target.value as "All" | ReportDateRange)
              }
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] xl:col-span-2"
            >
              <option value="All">All Dates</option>
              <option value="7D">Last 7 Days</option>
              <option value="30D">Last 30 Days</option>
              <option value="90D">Last 90 Days</option>
            </select>

            <select
              aria-label="Filter by report status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as "All" | ReportLifecycleStatus
                )
              }
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] xl:col-span-2"
            >
              <option value="All">All Statuses</option>
              <option value="Not Created">Not Created</option>
              <option value="Draft">Draft</option>
              <option value="Pending Finalization">Pending Finalization</option>
              <option value="Finalized">Finalized</option>
            </select>

            <select
              aria-label="Filter by radiologist"
              value={radFilter}
              onChange={(e) => setRadFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] xl:col-span-2"
            >
              {radiologistOptions.map((rad) => (
                <option key={rad} value={rad}>
                  {rad === "All" ? "All Radiologists" : rad}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by scan type"
              value={scanTypeFilter}
              onChange={(e) => setScanTypeFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] xl:col-span-2"
            >
              {scanTypeOptions.map((t) => (
                <option key={t} value={t}>
                  {t === "All" ? "All Scan Types" : t}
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
                    onClick={() => handleSort("reportId")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Report ID {renderSortIcon("reportId")}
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
                <TableHead>Patient Name</TableHead>
                <TableHead>Scan Type</TableHead>
                <TableHead>Radiologist</TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("createdDate")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Created Date {renderSortIcon("createdDate")}
                  </button>
                </TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("turnaroundHours")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Turnaround {renderSortIcon("turnaroundHours")}
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("reportStatus")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Report Status {renderSortIcon("reportStatus")}
                  </button>
                </TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} className="py-10 text-center">
                    <p className="text-sm font-semibold text-[#172033]">
                      No matching report records
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Adjust your search query or clear active filters.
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
                  <TableRow key={r.reportId}>
                    <TableCell className="font-mono text-xs font-semibold text-[#172033]">
                      {r.reportId}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#2563EB]">
                      {r.scanId}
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
                    <TableCell className="whitespace-nowrap text-xs text-[#172033]">
                      {r.radiologistName}
                    </TableCell>
                    <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                      {r.createdDisplay}
                    </TableCell>
                    <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                      {r.lastUpdated}
                    </TableCell>
                    <TableCell className="tabular-nums whitespace-nowrap text-xs font-medium text-[#172033]">
                      {r.turnaroundHours !== null
                        ? `${r.turnaroundHours.toFixed(1)} hrs`
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={STATUS_VARIANT[r.reportStatus]}>
                        {r.reportStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setViewingReport(r)}
                          className="h-7 px-2 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            navigate("/admin/scan-management", {
                              state: { scanId: r.scanId },
                            })
                          }
                          title="View Scan"
                          className="h-7 px-1.5 text-[#2563EB] hover:bg-blue-50"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                        {r.reportStatus !== "Not Created" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setViewingReport(r);
                              window.setTimeout(() => window.print(), 200);
                            }}
                            title="Print Report"
                            className="h-7 px-1.5 text-[#475569]"
                          >
                            <Printer className="h-3.5 w-3.5" />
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

      <ReportDetailsDrawer
        report={viewingReport}
        onClose={() => setViewingReport(null)}
      />
    </div>
  );
}
