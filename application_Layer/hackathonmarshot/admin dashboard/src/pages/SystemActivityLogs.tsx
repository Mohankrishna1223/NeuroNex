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
  X,
} from "lucide-react";
import { ActivityCategoryChartCard } from "@/components/system-logs/ActivityCategoryChartCard";
import { ActivityDetailsDrawer } from "@/components/system-logs/ActivityDetailsDrawer";
import { SystemActivityTimelineCard } from "@/components/system-logs/SystemActivityTimelineCard";
import { SystemLogsKpiGrid } from "@/components/system-logs/SystemLogsKpiGrid";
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
  ACTIVITY_CATEGORY_OPTIONS,
  ACTIVITY_STATUS_OPTIONS,
  INITIAL_SYSTEM_LOGS,
  SYSTEM_LOGS_KPI_BASELINE,
  USER_ROLE_OPTIONS,
} from "@/data/systemLogsMockData";
import type {
  ActivityStatus,
  SysLogSortDir,
  SysLogSortField,
  SystemActivityRecord,
} from "@/types/systemLogs";

const PAGE_SIZE = 8;

interface SystemActivityLogsProps {
  globalSearch: string;
}

const STATUS_VARIANT: Record<
  ActivityStatus,
  "success" | "danger" | "warning"
> = {
  Success: "success",
  Failed: "danger",
  Pending: "warning",
  Warning: "warning",
};

export default function SystemActivityLogs({
  globalSearch,
}: SystemActivityLogsProps) {
  const [logs] = useState<SystemActivityRecord[]>(INITIAL_SYSTEM_LOGS);

  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<"All" | "Today" | "7D" | "30D" | "90D">("All");
  const [roleFilter, setRoleFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [sortField, setSortField] = useState<SysLogSortField>("timestampIso");
  const [sortDir, setSortDir] = useState<SysLogSortDir>("desc");
  const [page, setPage] = useState(1);

  const [selectedLog, setSelectedLog] = useState<SystemActivityRecord | null>(
    null
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3500);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const effectiveSearch = (searchQuery || globalSearch).trim().toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const filtered = logs.filter((r) => {
      const matchesSearch =
        !effectiveSearch ||
        r.activityId.toLowerCase().includes(effectiveSearch) ||
        r.userId.toLowerCase().includes(effectiveSearch) ||
        r.userName.toLowerCase().includes(effectiveSearch) ||
        (r.relatedScanId?.toLowerCase().includes(effectiveSearch) ?? false) ||
        r.action.toLowerCase().includes(effectiveSearch);

      const matchesRole = roleFilter === "All" || r.userRole === roleFilter;
      const matchesCat =
        categoryFilter === "All" || r.category === categoryFilter;
      const matchesStatus = statusFilter === "All" || r.status === statusFilter;
      const matchesDate =
        dateRange === "All" || r.rangeBuckets.includes(dateRange);

      return (
        matchesSearch &&
        matchesRole &&
        matchesCat &&
        matchesStatus &&
        matchesDate
      );
    });

    return [...filtered].sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      return String(a[sortField]).localeCompare(String(b[sortField])) * dir;
    });
  }, [
    logs,
    effectiveSearch,
    roleFilter,
    categoryFilter,
    statusFilter,
    dateRange,
    sortField,
    sortDir,
  ]);

  useEffect(() => {
    setPage(1);
  }, [effectiveSearch, roleFilter, categoryFilter, statusFilter, dateRange]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / PAGE_SIZE)
  );
  const pageItems = filteredAndSorted.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const handleSort = (field: SysLogSortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir(field === "timestampIso" ? "desc" : "asc");
    }
  };

  const renderSortIcon = (field: SysLogSortField) => {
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
      setToastMsg("Refreshed local demo system activity logs.");
    }, 350);
  };

  const handleExportCsv = () => {
    const header = [
      "Activity ID",
      "Timestamp",
      "User Name",
      "User ID",
      "User Role",
      "Activity Category",
      "Action",
      "Related Scan ID",
      "IP Address (Demo)",
      "Status",
      "Note",
    ];
    const rows = filteredAndSorted.map((r) => [
      r.activityId,
      r.timestampDisplay,
      r.userName,
      r.userId,
      r.userRole,
      r.category,
      r.action,
      r.relatedScanId ?? "",
      r.ipAddress,
      r.status,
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
    link.setAttribute("download", "system-activity-logs-demo.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setToastMsg(
      `Exported ${filteredAndSorted.length} activity log entries to CSV.`
    );
  };

  const hasFilters =
    Boolean(searchQuery) ||
    dateRange !== "All" ||
    roleFilter !== "All" ||
    categoryFilter !== "All" ||
    statusFilter !== "All";

  const clearFilters = () => {
    setSearchQuery("");
    setDateRange("All");
    setRoleFilter("All");
    setCategoryFilter("All");
    setStatusFilter("All");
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
              System Activity Logs
            </h2>
            <Badge variant="outline" className="text-[11px] font-medium">
              Illustrative Demo Audit Trail
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Monitor administrative actions, staff activities, MRI scan events,
            AI processing, and report workflow history.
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

      {/* KPI Summary Cards */}
      <SystemLogsKpiGrid
        totalActivities={SYSTEM_LOGS_KPI_BASELINE.totalActivities}
        adminActivities={SYSTEM_LOGS_KPI_BASELINE.adminActivities}
        labsActivities={SYSTEM_LOGS_KPI_BASELINE.labsActivities}
        radiologistActivities={SYSTEM_LOGS_KPI_BASELINE.radiologistActivities}
        aiSystemEvents={SYSTEM_LOGS_KPI_BASELINE.aiSystemEvents}
        failedActivities={SYSTEM_LOGS_KPI_BASELINE.failedActivities}
      />

      {/* Category Overview Bar Chart */}
      <ActivityCategoryChartCard
        records={filteredAndSorted}
        activeRole={roleFilter}
      />

      {/* Activity Logs Table */}
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>System Audit Records</CardTitle>
              <CardDescription>
                Showing {filteredAndSorted.length} of {logs.length}{" "}
                interconnected demo records. IP addresses use RFC 5737
                documentation ranges.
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
                placeholder="Search Activity ID, User, Scan ID, action..."
                aria-label="Search system activity logs"
                className="h-9 pl-9 text-xs"
              />
            </div>

            <select
              aria-label="Filter by date range"
              value={dateRange}
              onChange={(e) =>
                setDateRange(
                  e.target.value as "All" | "Today" | "7D" | "30D" | "90D"
                )
              }
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] xl:col-span-2"
            >
              <option value="All">All Dates</option>
              <option value="Today">Today</option>
              <option value="7D">Last 7 Days</option>
              <option value="30D">Last 30 Days</option>
              <option value="90D">Last 90 Days</option>
            </select>

            <select
              aria-label="Filter by user role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] xl:col-span-2"
            >
              {USER_ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r === "All" ? "All Roles" : r}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by activity category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] xl:col-span-2"
            >
              {ACTIVITY_CATEGORY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c === "All" ? "All Categories" : c}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by activity status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] xl:col-span-2"
            >
              {ACTIVITY_STATUS_OPTIONS.map((s) => (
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
                    onClick={() => handleSort("activityId")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Activity ID {renderSortIcon("activityId")}
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("timestampIso")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Timestamp {renderSortIcon("timestampIso")}
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("userName")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    User Name {renderSortIcon("userName")}
                  </button>
                </TableHead>
                <TableHead>User ID</TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("userRole")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Role {renderSortIcon("userRole")}
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("category")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Category {renderSortIcon("category")}
                  </button>
                </TableHead>
                <TableHead>Action Description</TableHead>
                <TableHead>Scan ID</TableHead>
                <TableHead>IP (Demo)</TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("status")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Status {renderSortIcon("status")}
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
                      No matching activity logs found
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Try broadening your search or clearing active filters.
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
                  <TableRow key={r.activityId}>
                    <TableCell className="font-mono text-xs font-semibold text-[#172033]">
                      {r.activityId}
                    </TableCell>
                    <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                      {r.timestampDisplay}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs font-medium text-[#172033]">
                      {r.userName}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#475569]">
                      {r.userId}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[11px]">
                        {r.userRole}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#334155]">
                      {r.category}
                    </TableCell>
                    <TableCell className="max-w-[260px] truncate text-xs text-[#475569]">
                      {r.action}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#2563EB]">
                      {r.relatedScanId ?? "—"}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#64748B]">
                      {r.ipAddress}
                    </TableCell>
                    <TableCell>
                      <Badge variant={STATUS_VARIANT[r.status]}>
                        {r.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedLog(r)}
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

      {/* Chronological Activity Timeline */}
      <SystemActivityTimelineCard records={logs} />

      <ActivityDetailsDrawer
        record={selectedLog}
        onClose={() => setSelectedLog(null)}
      />
    </div>
  );
}
