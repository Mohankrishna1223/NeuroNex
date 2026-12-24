import { useEffect, useMemo, useState } from "react";
import {
  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Eye,
  FileCheck2,
  RefreshCw,
  Search,
  Send,
  UserCheck,
  Users,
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
import { SubmissionDetailsDrawer } from "@/components/submitted-scans/SubmissionDetailsDrawer";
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
  buildSubmittedScans,
  INITIAL_SUBMISSION_NOTIFICATIONS,
  type SubmissionNotification,
  type SubmittedScanRecord,
} from "@/data/submittedScansMockData";
import { cn } from "@/lib/utils";

interface SubmittedScansProps {
  globalSearch: string;
}

interface FilterState {
  search: string;
  radiologist: string;
  reviewStatus: string;
  reportStatus: string;
  priority: string;
  dateRange: "All" | "7D" | "14D" | "30D";
}

const DEFAULT_FILTERS: FilterState = {
  search: "",
  radiologist: "All",
  reviewStatus: "All",
  reportStatus: "All",
  priority: "All",
  dateRange: "All",
};

export default function SubmittedScans({ globalSearch }: SubmittedScansProps) {
  const navigate = useNavigate();

  const [records] = useState<SubmittedScanRecord[]>(() => buildSubmittedScans());
  const [notifications, setNotifications] = useState<SubmissionNotification[]>(
    INITIAL_SUBMISSION_NOTIFICATIONS
  );

  const [draftFilters, setDraftFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [pageSize, setPageSize] = useState(8);
  const [page, setPage] = useState(1);

  const [selectedRecord, setSelectedRecord] =
    useState<SubmittedScanRecord | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3800);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const kpis = useMemo(() => {
    const total = records.length;
    const awaiting = records.filter(
      (r) => r.reviewStatus === "Awaiting Assignment"
    ).length;
    const assigned = records.filter((r) => r.reviewStatus === "Assigned").length;
    const underReview = records.filter(
      (r) => r.reviewStatus === "Under Review"
    ).length;
    const reviewCompleted = records.filter(
      (r) => r.reviewStatus === "Review Completed"
    ).length;
    const reportsFinalized = records.filter(
      (r) => r.reportStatus === "Finalized"
    ).length;
    return {
      total,
      awaiting,
      assigned,
      underReview,
      reviewCompleted,
      reportsFinalized,
    };
  }, [records]);

  const overviewChartData = useMemo(
    () => [
      { stage: "Submitted", count: kpis.total, color: "#2563EB" },
      { stage: "Awaiting Assign.", count: kpis.awaiting, color: "#F59E0B" },
      { stage: "Assigned", count: kpis.assigned, color: "#6366F1" },
      { stage: "Under Review", count: kpis.underReview, color: "#0284C7" },
      { stage: "Review Done", count: kpis.reviewCompleted, color: "#10B981" },
      { stage: "Finalized", count: kpis.reportsFinalized, color: "#059669" },
    ],
    [kpis]
  );

  const radiologistOptions = useMemo(() => {
    const names = Array.from(
      new Set(
        records
          .map((r) => r.assignedRadiologist)
          .filter((x): x is string => Boolean(x))
      )
    ).sort();
    return ["All", "Awaiting Assignment", ...names];
  }, [records]);

  const effectiveSearch = (appliedFilters.search || globalSearch)
    .trim()
    .toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const list = records.filter((r) => {
      const mQuery =
        !effectiveSearch ||
        r.submissionId.toLowerCase().includes(effectiveSearch) ||
        r.scanId.toLowerCase().includes(effectiveSearch) ||
        r.patientId.toLowerCase().includes(effectiveSearch) ||
        r.patientName.toLowerCase().includes(effectiveSearch);

      const mRad =
        appliedFilters.radiologist === "All" ||
        (appliedFilters.radiologist === "Awaiting Assignment"
          ? !r.assignedRadiologist
          : r.assignedRadiologist === appliedFilters.radiologist);

      const mRev =
        appliedFilters.reviewStatus === "All" ||
        r.reviewStatus === appliedFilters.reviewStatus;
      const mRep =
        appliedFilters.reportStatus === "All" ||
        r.reportStatus === appliedFilters.reportStatus;
      const mPrio =
        appliedFilters.priority === "All" ||
        r.priority === appliedFilters.priority;

      let mDate = true;
      if (appliedFilters.dateRange === "7D") mDate = r.scanDate >= "2026-12-17";
      else if (appliedFilters.dateRange === "14D")
        mDate = r.scanDate >= "2026-12-10";
      else if (appliedFilters.dateRange === "30D")
        mDate = r.scanDate >= "2026-11-24";

      return mQuery && mRad && mRev && mRep && mPrio && mDate;
    });

    return [...list].sort((a, b) =>
      sortOrder === "newest"
        ? b.submissionDateIso.localeCompare(a.submissionDateIso)
        : a.submissionDateIso.localeCompare(b.submissionDateIso)
    );
  }, [records, effectiveSearch, appliedFilters, sortOrder]);

  useEffect(() => {
    setPage(1);
  }, [filteredAndSorted.length, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize));
  const pageItems = filteredAndSorted.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const handleCopyScanId = async (scanId: string) => {
    try {
      await navigator.clipboard.writeText(scanId);
      setToastMsg(`Copied ${scanId} to clipboard.`);
    } catch {
      setToastMsg(`Scan ID: ${scanId}`);
    }
  };

  const exportCsv = (rows: SubmittedScanRecord[], filename: string) => {
    const header = [
      "Submission ID",
      "Scan ID",
      "Patient ID",
      "Patient Name",
      "Scan Type",
      "Submission Date & Time",
      "Assigned Radiologist",
      "Review Status",
      "Report Status",
      "Priority",
    ];
    const body = rows.map((r) => [
      r.submissionId,
      r.scanId,
      r.patientId,
      r.patientName,
      r.scanType,
      r.submissionDateTime,
      r.assignedRadiologist ?? "Awaiting Assignment",
      r.reviewStatus,
      r.reportStatus,
      r.priority,
    ]);
    const csv = [header, ...body]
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
    setToastMsg(`Exported ${rows.length} submitted scan records.`);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      setIsRefreshing(false);
      setToastMsg("Refreshed local demo submitted scans.");
    }, 350);
  };

  const unreadCount = notifications.filter((n) => n.unread).length;

  const kpiCards = [
    { label: "Total Submitted Scans", value: kpis.total, icon: Send, bg: "bg-blue-50", color: "text-[#2563EB]" },
    { label: "Awaiting Assignment", value: kpis.awaiting, icon: Clock, bg: "bg-amber-50", color: "text-amber-600" },
    { label: "Assigned to Radiologists", value: kpis.assigned, icon: UserCheck, bg: "bg-indigo-50", color: "text-indigo-600" },
    { label: "Under Review", value: kpis.underReview, icon: Users, bg: "bg-sky-50", color: "text-sky-600" },
    { label: "Review Completed", value: kpis.reviewCompleted, icon: CheckCircle2, bg: "bg-emerald-50", color: "text-emerald-600" },
    { label: "Reports Finalized", value: kpis.reportsFinalized, icon: FileCheck2, bg: "bg-emerald-50", color: "text-emerald-700" },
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
            aria-label="Dismiss notification"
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
            <span className="font-medium text-[#172033]">Submitted Scans</span>
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
              Submitted Scans
            </h1>
            <Badge variant="outline" className="text-[11px]">
              Illustrative Demo Data
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Track MRI scans submitted for Radiologist review.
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
            onClick={() => exportCsv(records, "submitted-scans-all-demo.csv")}
            className="h-9 bg-white text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Export All
          </Button>
          <Button
            size="sm"
            onClick={() =>
              exportCsv(filteredAndSorted, "submitted-scans-filtered-demo.csv")
            }
            disabled={filteredAndSorted.length === 0}
            className="h-9 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV ({filteredAndSorted.length})
          </Button>
        </div>
      </div>

      {/* KPI Cards (mutually exclusive review stages) */}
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

      {/* Status Overview + Notifications */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader>
            <CardTitle>Submission Status Overview</CardTitle>
            <CardDescription>
              Clearly separates submission, radiologist review, and report
              finalization counts across {records.length} demo records.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={overviewChartData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E5E9F2"
                  />
                  <XAxis
                    dataKey="stage"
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
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={38}>
                    {overviewChartData.map((d) => (
                      <Cell key={d.stage} fill={d.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Submission Notifications */}
        <Card className="xl:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Submission Notifications</CardTitle>
              <CardDescription>{unreadCount} unread (demo)</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={unreadCount === 0}
              onClick={() =>
                setNotifications((prev) =>
                  prev.map((n) => ({ ...n, unread: false }))
                )
              }
              className="h-7 text-xs"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </Button>
          </CardHeader>
          <CardContent className="max-h-[270px] space-y-2 overflow-y-auto">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={cn(
                  "rounded-lg border p-2.5 text-xs",
                  n.unread
                    ? "border-blue-200 bg-blue-50/60"
                    : "border-[#EDF1F7] bg-white"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-[#172033]">{n.title}</p>
                  <span className="shrink-0 text-[10.5px] text-[#64748B]">
                    {n.time}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#5B6B82]">{n.message}</p>
                <div className="mt-1.5 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      const found = records.find((r) => r.scanId === n.scanId);
                      if (found) setSelectedRecord(found);
                    }}
                    className="font-mono text-[11px] font-medium text-[#2563EB] hover:underline"
                  >
                    View {n.scanId}
                  </button>
                  {n.unread && (
                    <button
                      type="button"
                      onClick={() =>
                        setNotifications((prev) =>
                          prev.map((x) =>
                            x.id === n.id ? { ...x, unread: false } : x
                          )
                        )
                      }
                      className="text-[11px] font-medium text-[#1D4ED8] hover:underline"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Table Card */}
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Submitted Scans Directory</CardTitle>
              <CardDescription>
                Showing {filteredAndSorted.length} of {records.length} demo
                records. Read-only monitoring for laboratory staff.
              </CardDescription>
            </div>
            <select
              aria-label="Sort order"
              value={sortOrder}
              onChange={(e) =>
                setSortOrder(e.target.value as "newest" | "oldest")
              }
              className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2 text-xs"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
            </select>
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
                placeholder="Submission ID, Scan ID, Patient..."
                className="h-8 pl-9 text-xs"
              />
            </div>

            <select
              aria-label="Radiologist filter"
              value={draftFilters.radiologist}
              onChange={(e) =>
                setDraftFilters((p) => ({ ...p, radiologist: e.target.value }))
              }
              className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2 text-xs"
            >
              {radiologistOptions.map((r) => (
                <option key={r} value={r}>
                  {r === "All" ? "All Radiologists" : r}
                </option>
              ))}
            </select>

            <select
              aria-label="Review status filter"
              value={draftFilters.reviewStatus}
              onChange={(e) =>
                setDraftFilters((p) => ({ ...p, reviewStatus: e.target.value }))
              }
              className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2 text-xs"
            >
              <option value="All">All Review Status</option>
              <option value="Awaiting Assignment">Awaiting Assignment</option>
              <option value="Assigned">Assigned</option>
              <option value="Under Review">Under Review</option>
              <option value="Review Completed">Review Completed</option>
            </select>

            <select
              aria-label="Report status filter"
              value={draftFilters.reportStatus}
              onChange={(e) =>
                setDraftFilters((p) => ({ ...p, reportStatus: e.target.value }))
              }
              className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2 text-xs"
            >
              <option value="All">All Report Status</option>
              <option value="Not Created">Not Created</option>
              <option value="Draft">Draft</option>
              <option value="Pending Finalization">Pending Finalization</option>
              <option value="Finalized">Finalized</option>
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
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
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
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setDraftFilters(DEFAULT_FILTERS);
                  setAppliedFilters(DEFAULT_FILTERS);
                }}
                className="h-8 text-xs"
              >
                Clear Filters
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setAppliedFilters(draftFilters);
                  setPage(1);
                }}
                className="h-8 text-xs"
              >
                Apply Filters
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Submission ID</TableHead>
                <TableHead>Scan ID</TableHead>
                <TableHead>Patient ID</TableHead>
                <TableHead>Patient Name</TableHead>
                <TableHead>Scan Type</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Assigned Radiologist</TableHead>
                <TableHead>Review Status</TableHead>
                <TableHead>Report Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} className="py-10 text-center text-xs text-[#64748B]">
                    No submitted scans match the active filters.
                  </TableCell>
                </TableRow>
              ) : (
                pageItems.map((r) => (
                  <TableRow key={r.submissionId}>
                    <TableCell className="font-mono text-xs font-semibold text-[#172033]">
                      {r.submissionId}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-mono text-xs text-[#2563EB]">
                      <div className="inline-flex items-center gap-1.5">
                        {r.scanId}
                        <button
                          type="button"
                          onClick={() => handleCopyScanId(r.scanId)}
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
                    <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                      {r.submissionDateTime}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#172033]">
                      {r.assignedRadiologist ?? (
                        <span className="font-medium text-amber-700">
                          Awaiting Assignment
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          r.reviewStatus === "Review Completed"
                            ? "success"
                            : r.reviewStatus === "Awaiting Assignment"
                              ? "warning"
                              : "default"
                        }
                      >
                        {r.reviewStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          r.reportStatus === "Finalized"
                            ? "success"
                            : r.reportStatus === "Pending Finalization" ||
                                r.reportStatus === "Draft"
                              ? "warning"
                              : "secondary"
                        }
                      >
                        {r.reportStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          r.priority === "Urgent" || r.priority === "High"
                            ? "danger"
                            : "secondary"
                        }
                      >
                        {r.priority}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedRecord(r)}
                        className="h-7 px-2.5 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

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

      <SubmissionDetailsDrawer
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
        onCopyScanId={handleCopyScanId}
      />
    </div>
  );
}
