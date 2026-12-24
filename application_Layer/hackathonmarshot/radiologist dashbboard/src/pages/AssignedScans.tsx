import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Clock,
  Info,
  RefreshCw,
  X,
} from "lucide-react";
import { PriorityBadge } from "@/components/assigned-scans/PriorityBadge";
import { ScanDetailsDrawer } from "@/components/assigned-scans/ScanDetailsDrawer";
import { ScanFilters } from "@/components/assigned-scans/ScanFilters";
import {
  AiStatusBadge,
  ReviewStatusBadge,
} from "@/components/assigned-scans/ScanStatusBadge";
import { ScanSummaryCards } from "@/components/assigned-scans/ScanSummaryCards";
import { ScanTable } from "@/components/assigned-scans/ScanTable";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ASSIGNED_SCANS_MOCK_DATA } from "@/data/assignedScansMockData";
import { INITIAL_NOTIFICATIONS } from "@/data/mockData";
import { cn, formatClinicalDate } from "@/lib/utils";
import type { NavItemId, NotificationItem } from "@/types/dashboard";
import type {
  AssignedScanRecord,
  ScanFiltersState,
  ScanReviewStatus,
  SortDirection,
} from "@/types/scan";

const INITIAL_FILTERS: ScanFiltersState = {
  searchQuery: "",
  reviewStatus: "All",
  aiStatus: "All",
  priority: "All",
  scanDate: "",
};

const NAV_LABELS: Record<NavItemId, string> = {
  dashboard: "Dashboard",
  "assigned-scans": "Assigned Scans",
  "scan-review": "Scan Review",
  "ai-analysis": "AI Analysis",
  reports: "Reports",
  patients: "Patients",
  profile: "Profile",
  logout: "Logout",
};

const PAGE_SIZE = 8;

export default function AssignedScans() {
  const [scans] = useState<AssignedScanRecord[]>(ASSIGNED_SCANS_MOCK_DATA);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [filters, setFilters] = useState<ScanFiltersState>(INITIAL_FILTERS);
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedScan, setSelectedScan] = useState<AssignedScanRecord | null>(
    null
  );
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<string>("Just now");
  const [notice, setNotice] = useState<string | null>(null);
  const refreshTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // Summary metrics derived directly from mock records
  const summary = useMemo(() => {
    const total = scans.length;
    const pending = scans.filter((s) => s.reviewStatus === "Pending").length;
    const inProgress = scans.filter(
      (s) => s.reviewStatus === "In Progress"
    ).length;
    const completed = scans.filter(
      (s) => s.reviewStatus === "Completed"
    ).length;
    const flagged = scans.filter((s) => s.aiStatus === "Flagged").length;
    return { total, pending, inProgress, completed, flagged };
  }, [scans]);

  // Filtered and date-sorted records
  const filteredAndSortedScans = useMemo(() => {
    const query = filters.searchQuery.trim().toLowerCase();

    const filtered = scans.filter((scan) => {
      if (
        filters.reviewStatus !== "All" &&
        scan.reviewStatus !== filters.reviewStatus
      ) {
        return false;
      }
      if (filters.aiStatus !== "All" && scan.aiStatus !== filters.aiStatus) {
        return false;
      }
      if (filters.priority !== "All" && scan.priority !== filters.priority) {
        return false;
      }
      if (filters.scanDate !== "" && scan.scanDate !== filters.scanDate) {
        return false;
      }
      if (!query) return true;

      return (
        scan.patientId.toLowerCase().includes(query) ||
        scan.patientName.toLowerCase().includes(query) ||
        scan.scanId.toLowerCase().includes(query)
      );
    });

    return [...filtered].sort((a, b) => {
      const dateCompare = a.scanDate.localeCompare(b.scanDate);
      if (dateCompare !== 0) {
        return sortDirection === "desc" ? -dateCompare : dateCompare;
      }
      // Stable tie-breaker by scanId descending so newest scan appears first
      return sortDirection === "desc"
        ? b.scanId.localeCompare(a.scanId)
        : a.scanId.localeCompare(b.scanId);
    });
  }, [scans, filters, sortDirection]);

  // Recent assignments list (latest 4 records)
  const recentAssignments = useMemo(() => {
    return [...scans]
      .sort((a, b) => {
        const cmp = b.assignedDate.localeCompare(a.assignedDate);
        return cmp !== 0 ? cmp : b.scanId.localeCompare(a.scanId);
      })
      .slice(0, 4);
  }, [scans]);

  const handleFilterChange = (patch: Partial<ScanFiltersState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS);
    setCurrentPage(1);
  };

  const handleSummaryCardSelect = (status: ScanReviewStatus | "All") => {
    handleFilterChange({ reviewStatus: status });
  };

  const handleToggleSortDate = () => {
    setSortDirection((prev) => (prev === "desc" ? "asc" : "desc"));
  };

  const handleOpenDetails = (scan: AssignedScanRecord) => {
    setSelectedScan(scan);
    setDrawerOpen(true);
  };

  const handleViewMriScan = (scan: AssignedScanRecord) => {
    setDrawerOpen(false);
    setNotice(
      `Scan Review page is not yet implemented. Placeholder navigation triggered for ${scan.scanId} (${scan.patientName}).`
    );
  };

  const handleRefresh = () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    refreshTimerRef.current = window.setTimeout(() => {
      setIsRefreshing(false);
      const timeLabel = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      setLastRefreshed(timeLabel);
      setNotice(
        `Assigned scans refreshed using local mock data (${scans.length} records loaded).`
      );
    }, 650);
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleSelectNotification = (item: NotificationItem) => {
    if (!item.scanId) return;
    const match = scans.find((s) => s.scanId === item.scanId);
    if (match) handleOpenDetails(match);
  };

  const handleSidebarPlaceholder = (id: NavItemId) => {
    if (id === "logout") {
      setNotice("Demo mode: Logout is a frontend-only placeholder action.");
      return;
    }
    if (id === "assigned-scans") return;
    setNotice(
      `${NAV_LABELS[id]} page is not yet implemented. Showing Assigned MRI Scans.`
    );
  };

  const handleProfileAction = (action: NavItemId | "preferences") => {
    if (action === "preferences") {
      setNotice(
        "Display Preferences is a frontend-only placeholder in this demo."
      );
      return;
    }
    handleSidebarPlaceholder(action);
  };

  const refreshButton = (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleRefresh}
      disabled={isRefreshing}
      title={`Refresh mock scan list (last updated: ${lastRefreshed})`}
      className="h-9 shrink-0 gap-1.5 px-3 text-xs"
    >
      <RefreshCw
        className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")}
      />
      <span className="hidden sm:inline">Refresh</span>
    </Button>
  );

  return (
    <DashboardLayout
      headerTitle="Assigned MRI Scans"
      headerSubtitle="Manage and review brain MRI scans assigned to you."
      searchPlaceholder="Search Patient ID, Name, Scan ID..."
      headerExtraActions={refreshButton}
      activeNav="assigned-scans"
      onSelectNav={handleSidebarPlaceholder}
      searchQuery={filters.searchQuery}
      onSearchChange={(value) => handleFilterChange({ searchQuery: value })}
      notifications={notifications}
      onMarkAsRead={handleMarkNotificationRead}
      onMarkAllRead={handleMarkAllNotificationsRead}
      onSelectNotification={handleSelectNotification}
      onProfileAction={handleProfileAction}
      pendingCount={summary.pending}
      flaggedCount={summary.flagged}
    >
      <div className="space-y-5 sm:space-y-6">
        {/* Contextual placeholder / refresh feedback banner */}
        {notice && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-medium text-[#1E3A8A]"
          >
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 shrink-0 text-[#2563EB]" />
              <span>{notice}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="rounded p-0.5 text-blue-600 hover:bg-blue-100"
              aria-label="Dismiss notification banner"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Summary Cards */}
        <ScanSummaryCards
          total={summary.total}
          pending={summary.pending}
          inProgress={summary.inProgress}
          completed={summary.completed}
          activeStatus={filters.reviewStatus}
          onSelectStatus={handleSummaryCardSelect}
          loading={isRefreshing}
        />

        {/* Advanced Search & Filters */}
        <ScanFilters
          filters={filters}
          onChange={handleFilterChange}
          onClear={handleClearFilters}
          matchingCount={filteredAndSortedScans.length}
          totalCount={scans.length}
        />

        {/* Assigned Scans Data Table */}
        <ScanTable
          scans={filteredAndSortedScans}
          loading={isRefreshing}
          selectedScanId={drawerOpen ? (selectedScan?.id ?? null) : null}
          sortDirection={sortDirection}
          onToggleSortDate={handleToggleSortDate}
          onViewDetails={handleOpenDetails}
          onClearFilters={handleClearFilters}
          currentPage={currentPage}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />

        {/* Bottom Supporting Sections: Recent Assignments & Status Legend */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Recent Assignments */}
          <Card className="lg:col-span-7">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle>Recent Assignments</CardTitle>
                  <CardDescription className="mt-1">
                    Most recently routed brain MRI studies in your queue.
                  </CardDescription>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F7FA] px-2.5 py-1 text-[11px] font-medium text-[#64748B]">
                  <Clock className="h-3 w-3" />
                  Synced: {lastRefreshed}
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {recentAssignments.map((scan) => (
                <div
                  key={`recent-${scan.id}`}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-[#EDF1F7] bg-[#FAFBFD] p-3 transition-colors hover:border-[#CBD5E1] hover:bg-white sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#2563EB]">
                        {scan.scanId}
                      </span>
                      <PriorityBadge priority={scan.priority} />
                      <AiStatusBadge status={scan.aiStatus} />
                    </div>
                    <p className="mt-1 truncate text-xs text-[#334155]">
                      <span className="font-medium text-[#172033]">
                        {scan.patientName}
                      </span>{" "}
                      ({scan.patientId}) · Assigned{" "}
                      {formatClinicalDate(scan.assignedDate)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenDetails(scan)}
                    className="h-7 shrink-0 gap-1 self-start text-xs sm:self-auto"
                    title={`Open details for ${scan.scanId}`}
                  >
                    Details
                    <ArrowRight className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Scan Status Legend */}
          <Card className="lg:col-span-5">
            <CardHeader className="pb-3">
              <CardTitle>Scan Status Legend</CardTitle>
              <CardDescription className="mt-1">
                Quick reference for AI triage, review workflow, and priority
                indicators.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  AI Analysis Status
                </p>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <AiStatusBadge status="Pending" />
                    <span className="text-[#64748B]">
                      Queued or running screening
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <AiStatusBadge status="Completed" />
                    <span className="text-[#64748B]">
                      Analysis complete, no urgent flag
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <AiStatusBadge status="Flagged" />
                    <span className="text-[#64748B]">
                      Abnormal slice(s) flagged for review
                    </span>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#EDF1F7] pt-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Review Status
                </p>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <ReviewStatusBadge status="Pending" />
                    <span className="text-[#64748B]">Not yet opened</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <ReviewStatusBadge status="In Progress" />
                    <span className="text-[#64748B]">Active reading session</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <ReviewStatusBadge status="Completed" />
                    <span className="text-[#64748B]">Report finalized</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#EDF1F7] pt-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Priority Levels
                </p>
                <div className="flex flex-wrap gap-2">
                  <PriorityBadge priority="Critical" />
                  <PriorityBadge priority="High" />
                  <PriorityBadge priority="Medium" />
                  <PriorityBadge priority="Low" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Right-Side Scan Details Drawer */}
      <ScanDetailsDrawer
        scan={selectedScan}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onViewMriScan={handleViewMriScan}
      />
    </DashboardLayout>
  );
}
