import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Bell,
  CheckCheck,
  CheckCircle2,
  Clock,
  Cpu,
  Eye,
  History,
  RefreshCw,
  Search,
  Send,
  Upload,
  User,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { LabsAnalyticsSection } from "@/components/dashboard/LabsAnalyticsSection";
import { LabsKpiGrid } from "@/components/dashboard/LabsKpiGrid";
import { LabsProcessingOverviewCard } from "@/components/dashboard/LabsProcessingOverviewCard";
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
  LABS_KPI_DATA,
  LABS_PENDING_TASKS,
  LABS_RECENT_ACTIVITIES,
  RECENT_LAB_UPLOADS,
  SUBMITTED_SCANS_OVERVIEW,
} from "@/data/labsDashboardMockData";
import { cn } from "@/lib/utils";
import type {
  LabsAiStatus,
  LabsNotificationItem,
  LabsSubmittedEntry,
  LabsUploadEntry,
} from "@/types/labsDashboard";

interface LabsDashboardProps {
  globalSearch: string;
  notifications: LabsNotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
}

const AI_BADGE: Record<
  LabsAiStatus,
  "success" | "default" | "danger" | "secondary"
> = {
  "Processing Completed": "success",
  "AI Processing": "default",
  "Processing Failed": "danger",
  Uploaded: "secondary",
};

export default function LabsDashboard({
  globalSearch,
  notifications,
  onMarkRead,
  onMarkAllRead,
}: LabsDashboardProps) {
  const navigate = useNavigate();

  const [uploadSearch, setUploadSearch] = useState("");
  const [uploadStatusFilter, setUploadStatusFilter] = useState("All");
  const [uploadSort, setUploadSort] = useState<"newest" | "oldest">("newest");

  const [submittedSearch, setSubmittedSearch] = useState("");

  const [selectedUpload, setSelectedUpload] = useState<LabsUploadEntry | null>(
    null
  );
  const [selectedSubmitted, setSelectedSubmitted] =
    useState<LabsSubmittedEntry | null>(null);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3500);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const effectiveUploadSearch = (uploadSearch || globalSearch)
    .trim()
    .toLowerCase();

  const filteredUploads = useMemo(() => {
    const list = RECENT_LAB_UPLOADS.filter((u) => {
      const mQuery =
        !effectiveUploadSearch ||
        u.scanId.toLowerCase().includes(effectiveUploadSearch) ||
        u.patientId.toLowerCase().includes(effectiveUploadSearch) ||
        u.patientName.toLowerCase().includes(effectiveUploadSearch);
      const mStatus =
        uploadStatusFilter === "All" || u.aiStatus === uploadStatusFilter;
      return mQuery && mStatus;
    });
    return [...list].sort((a, b) =>
      uploadSort === "newest"
        ? b.uploadDateIso.localeCompare(a.uploadDateIso)
        : a.uploadDateIso.localeCompare(b.uploadDateIso)
    );
  }, [effectiveUploadSearch, uploadStatusFilter, uploadSort]);

  const effectiveSubSearch = (submittedSearch || globalSearch)
    .trim()
    .toLowerCase();

  const filteredSubmitted = useMemo(() => {
    return SUBMITTED_SCANS_OVERVIEW.filter(
      (s) =>
        !effectiveSubSearch ||
        s.scanId.toLowerCase().includes(effectiveSubSearch) ||
        s.patientId.toLowerCase().includes(effectiveSubSearch) ||
        s.assignedRadiologist.toLowerCase().includes(effectiveSubSearch)
    );
  }, [effectiveSubSearch]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      setIsRefreshing(false);
      setToastMsg("Labs dashboard refreshed with local demo data.");
    }, 350);
  };

  const openScanById = (scanId: string) => {
    const found = RECENT_LAB_UPLOADS.find((u) => u.scanId === scanId);
    if (found) setSelectedUpload(found);
  };

  const quickActions = [
    {
      title: "Upload New MRI Scan",
      description: "Upload a new brain MRI scan.",
      btnLabel: "Upload Scan",
      icon: Upload,
      bg: "bg-blue-50",
      color: "text-[#2563EB]",
      to: "/labs/upload-scans",
    },
    {
      title: "View Scan History",
      description: "Monitor all previously uploaded MRI scans.",
      btnLabel: "View History",
      icon: History,
      bg: "bg-sky-50",
      color: "text-sky-600",
      to: "/labs/scan-history",
    },
    {
      title: "Submitted Scans",
      description: "Track scans submitted to Radiologists.",
      btnLabel: "View Submissions",
      icon: Send,
      bg: "bg-indigo-50",
      color: "text-indigo-600",
      to: "/labs/submitted-scans",
    },
    {
      title: "View Profile",
      description: "Manage Lab Staff profile information.",
      btnLabel: "My Profile",
      icon: User,
      bg: "bg-emerald-50",
      color: "text-emerald-600",
      to: "/labs/profile",
    },
  ];

  const unreadCount = notifications.filter((n) => n.unread).length;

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

      {/* Title Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
              Labs Dashboard
            </h1>
            <Badge variant="outline" className="text-[11px]">
              Illustrative Demo Data
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Central laboratory workspace to track MRI uploads, AI processing,
            and radiologist review submissions.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="self-start bg-white sm:self-auto"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {/* KPI Cards */}
      <LabsKpiGrid
        totalUploads={LABS_KPI_DATA.totalUploads}
        uploadedToday={LABS_KPI_DATA.uploadedToday}
        pendingAiProcessing={LABS_KPI_DATA.pendingAiProcessing}
        aiProcessingCompleted={LABS_KPI_DATA.aiProcessingCompleted}
        submittedToRadiologists={LABS_KPI_DATA.submittedToRadiologists}
        awaitingRadiologistReview={LABS_KPI_DATA.awaitingRadiologistReview}
      />

      {/* Quick Actions */}
      <section aria-label="Quick actions">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((qa) => {
            const Icon = qa.icon;
            return (
              <Card key={qa.title} className="flex flex-col justify-between p-4">
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                      qa.bg
                    )}
                  >
                    <Icon className={cn("h-5 w-5", qa.color)} />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-[#172033]">
                      {qa.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      {qa.description}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(qa.to)}
                  className="mt-4 w-full justify-between"
                >
                  {qa.btnLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Card>
            );
          })}
        </div>
      </section>

      {/* MRI Processing Overview */}
      <LabsProcessingOverviewCard />

      {/* Recent MRI Uploads Table */}
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Recent MRI Uploads</CardTitle>
              <CardDescription>
                Showing {filteredUploads.length} of {RECENT_LAB_UPLOADS.length}{" "}
                demo upload records.
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/labs/scan-history")}
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <Input
                type="search"
                value={uploadSearch}
                onChange={(e) => setUploadSearch(e.target.value)}
                placeholder="Search Scan ID, Patient ID, or Name..."
                className="h-8 pl-9 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by AI status"
                value={uploadStatusFilter}
                onChange={(e) => setUploadStatusFilter(e.target.value)}
                className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033]"
              >
                <option value="All">All AI Status</option>
                <option value="Uploaded">Uploaded</option>
                <option value="AI Processing">AI Processing</option>
                <option value="Processing Completed">
                  Processing Completed
                </option>
                <option value="Processing Failed">Processing Failed</option>
              </select>

              <select
                aria-label="Sort uploads"
                value={uploadSort}
                onChange={(e) =>
                  setUploadSort(e.target.value as "newest" | "oldest")
                }
                className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033]"
              >
                <option value="newest">Sort: Newest First</option>
                <option value="oldest">Sort: Oldest First</option>
              </select>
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
                <TableHead>Upload Date &amp; Time</TableHead>
                <TableHead>Files</TableHead>
                <TableHead>AI Processing Status</TableHead>
                <TableHead>Submission Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUploads.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="py-8 text-center text-xs text-[#64748B]"
                  >
                    No MRI uploads match your search or filter.
                  </TableCell>
                </TableRow>
              ) : (
                filteredUploads.map((row) => (
                  <TableRow key={row.scanId}>
                    <TableCell className="font-mono text-xs font-semibold text-[#2563EB]">
                      {row.scanId}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#475569]">
                      {row.patientId}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs font-medium text-[#172033]">
                      {row.patientName}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#334155]">
                      {row.scanType}
                    </TableCell>
                    <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                      {row.uploadDateTime}
                    </TableCell>
                    <TableCell className="tabular-nums text-xs">
                      {row.fileCount}
                    </TableCell>
                    <TableCell>
                      <Badge variant={AI_BADGE[row.aiStatus]}>
                        {row.aiStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          row.submissionStatus === "Review Completed"
                            ? "success"
                            : row.submissionStatus === "Under Review" ||
                                row.submissionStatus === "Submitted"
                              ? "default"
                              : row.submissionStatus === "Awaiting Review"
                                ? "warning"
                                : "secondary"
                        }
                      >
                        {row.submissionStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedUpload(row)}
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
        </CardContent>
      </Card>

      {/* Submitted Scans Overview + Pending Tasks */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader className="space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Submitted Scans Overview</CardTitle>
                <CardDescription>
                  Read-only monitoring of scans routed to Radiologists. Labs
                  cannot modify findings or finalize reports.
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/labs/submitted-scans")}
              >
                View All
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>

            <div className="relative max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <Input
                type="search"
                value={submittedSearch}
                onChange={(e) => setSubmittedSearch(e.target.value)}
                placeholder="Search Scan ID or Radiologist..."
                className="h-8 pl-9 text-xs"
              />
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Scan ID</TableHead>
                  <TableHead>Patient ID</TableHead>
                  <TableHead>Assigned Radiologist</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead>Review Status</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubmitted.map((s) => (
                  <TableRow key={s.scanId}>
                    <TableCell className="font-mono text-xs font-semibold text-[#2563EB]">
                      {s.scanId}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#475569]">
                      {s.patientId}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs font-medium text-[#172033]">
                      {s.assignedRadiologist}
                    </TableCell>
                    <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                      {s.submissionDate}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          s.reviewStatus === "Review Completed"
                            ? "success"
                            : s.reviewStatus === "Under Review"
                              ? "default"
                              : "warning"
                        }
                      >
                        {s.reviewStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          s.priority === "Urgent" || s.priority === "High"
                            ? "danger"
                            : "secondary"
                        }
                      >
                        {s.priority}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedSubmitted(s)}
                        className="h-7 px-2 text-xs"
                      >
                        Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Pending Tasks & Alerts */}
        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle>Pending Tasks &amp; Alerts</CardTitle>
            <CardDescription>
              Follow-up items requiring laboratory staff attention (demo).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {LABS_PENDING_TASKS.map((task) => (
              <div
                key={task.id}
                className="rounded-xl border border-[#E5E9F2] bg-[#F8FAFC] p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#172033]">
                      {task.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#5B6B82]">
                      {task.description}
                    </p>
                  </div>
                  <Badge
                    variant={
                      task.priority === "High"
                        ? "danger"
                        : task.priority === "Medium"
                          ? "warning"
                          : "secondary"
                    }
                    className="text-[10px]"
                  >
                    {task.priority}
                  </Badge>
                </div>
                <div className="mt-2.5 flex items-center justify-between border-t border-[#E5E9F2] pt-2">
                  <span className="font-mono text-[11px] font-medium text-[#2563EB]">
                    {task.scanId}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (task.target === "upload-details")
                        openScanById(task.scanId);
                      else if (task.target === "navigate-upload")
                        navigate("/labs/upload-scans");
                      else navigate("/labs/submitted-scans");
                    }}
                    className="h-7 bg-white px-2.5 text-xs"
                  >
                    {task.actionLabel}
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Upload Analytics */}
      <LabsAnalyticsSection />

      {/* Recent Activity Timeline + Notifications Panel */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader>
            <CardTitle>Recent Activity Timeline</CardTitle>
            <CardDescription>
              Latest 8 laboratory upload, AI pipeline, and submission events
              (demo).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="relative space-y-3.5 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-[#E5E9F2]">
              {LABS_RECENT_ACTIVITIES.map((act) => (
                <li key={act.id} className="relative flex items-start gap-3">
                  <div
                    className={cn(
                      "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white ring-1 ring-[#E5E9F2]",
                      act.status === "Failed"
                        ? "bg-rose-50 text-rose-600"
                        : act.status === "Pending"
                          ? "bg-amber-50 text-amber-600"
                          : act.status === "Info"
                            ? "bg-blue-50 text-[#2563EB]"
                            : "bg-emerald-50 text-emerald-600"
                    )}
                  >
                    {act.type === "ai-fail" ? (
                      <AlertCircle className="h-4 w-4" />
                    ) : act.type === "ai-start" || act.type === "ai-done" ? (
                      <Cpu className="h-4 w-4" />
                    ) : act.type === "notification" ? (
                      <Bell className="h-4 w-4" />
                    ) : act.type === "submitted" ? (
                      <Send className="h-4 w-4" />
                    ) : (
                      <Clock className="h-4 w-4" />
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#172033]">
                        {act.description}
                      </p>
                      <span className="font-mono text-[11px] font-medium text-[#2563EB]">
                        {act.scanId}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end sm:gap-1">
                      <span className="tabular-nums text-[11px] text-[#64748B]">
                        {act.dateTime}
                      </span>
                      <Badge
                        variant={
                          act.status === "Success"
                            ? "success"
                            : act.status === "Failed"
                              ? "danger"
                              : act.status === "Pending"
                                ? "warning"
                                : "default"
                        }
                        className="px-1.5 py-0 text-[10px]"
                      >
                        {act.status}
                      </Badge>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        {/* Notifications Panel */}
        <Card className="xl:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Notifications Panel</CardTitle>
              <CardDescription>
                {unreadCount} unread alert{unreadCount === 1 ? "" : "s"} (local
                state).
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onMarkAllRead}
              disabled={unreadCount === 0}
              className="h-7 text-xs"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </Button>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={cn(
                  "rounded-xl border p-3 transition-colors",
                  n.unread
                    ? "border-blue-200 bg-blue-50/55"
                    : "border-[#EDF1F7] bg-white"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-[#172033]">
                    {n.title}
                  </p>
                  <span className="shrink-0 text-[10.5px] text-[#64748B]">
                    {n.time}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#5B6B82]">{n.message}</p>
                <div className="mt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => openScanById(n.scanId)}
                    className="font-mono text-[11px] font-medium text-[#2563EB] hover:underline"
                  >
                    Inspect {n.scanId}
                  </button>
                  {n.unread && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(n.id)}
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

      {/* Upload Details Slide-Over Drawer */}
      {selectedUpload && (
        <DrawerShell
          title={selectedUpload.scanId}
          subtitle={`MRI Upload Details · ${selectedUpload.patientName} (${selectedUpload.patientId})`}
          onClose={() => setSelectedUpload(null)}
        >
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <Tile label="Patient ID" value={selectedUpload.patientId} mono />
            <Tile label="Patient Name" value={selectedUpload.patientName} />
            <Tile label="Scan Type" value={selectedUpload.scanType} />
            <Tile label="Sequence" value={selectedUpload.sequence} />
            <Tile label="Uploaded" value={selectedUpload.uploadDateTime} />
            <Tile
              label="Files / Size"
              value={`${selectedUpload.fileCount} (${selectedUpload.fileSize})`}
            />
            <Tile label="AI Status" value={selectedUpload.aiStatus} />
            <Tile
              label="Submission Status"
              value={selectedUpload.submissionStatus}
            />
          </div>
          <div className="mt-3 rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] p-3 text-xs text-[#334155]">
            <p className="text-[11px] font-semibold text-[#64748B]">Notes</p>
            <p className="mt-1">{selectedUpload.notes}</p>
          </div>
        </DrawerShell>
      )}

      {/* Submitted Scan Details Drawer */}
      {selectedSubmitted && (
        <DrawerShell
          title={selectedSubmitted.scanId}
          subtitle="Submitted Scan Status (Read-Only for Labs)"
          onClose={() => setSelectedSubmitted(null)}
        >
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <Tile label="Patient ID" value={selectedSubmitted.patientId} mono />
            <Tile label="Patient Name" value={selectedSubmitted.patientName} />
            <Tile
              label="Assigned Radiologist"
              value={selectedSubmitted.assignedRadiologist}
            />
            <Tile
              label="Submission Date"
              value={selectedSubmitted.submissionDate}
            />
            <Tile label="Review Status" value={selectedSubmitted.reviewStatus} />
            <Tile label="Priority" value={selectedSubmitted.priority} />
          </div>
          <div className="mt-3 rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] p-3 text-xs text-[#334155]">
            <p className="text-[11px] font-semibold text-[#64748B]">
              Workflow Note
            </p>
            <p className="mt-1">{selectedSubmitted.notes}</p>
          </div>
        </DrawerShell>
      )}
    </div>
  );
}

function DrawerShell({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-[#101D35]/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#E5E9F2] px-5 py-4">
          <div>
            <h3 className="font-mono text-base font-bold text-[#172033]">
              {title}
            </h3>
            <p className="text-xs text-[#64748B]">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        <div className="flex justify-end border-t border-[#E5E9F2] bg-[#F8FAFC] px-5 py-3">
          <Button size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

function Tile({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] px-3 py-2">
      <p className="text-[11px] text-[#64748B]">{label}</p>
      <p
        className={cn(
          "mt-0.5 font-semibold text-[#172033]",
          mono && "font-mono"
        )}
      >
        {value}
      </p>
    </div>
  );
}
