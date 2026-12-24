import { useEffect, useMemo, useState } from "react";
import { Info, X } from "lucide-react";
import { AiAnalysisOverview } from "@/components/dashboard/AiAnalysisOverview";
import { KpiCards } from "@/components/dashboard/KpiCards";
import { MriPreviewCard } from "@/components/dashboard/MriPreviewCard";
import { MriViewerModal } from "@/components/dashboard/MriViewerModal";
import { PendingTasksCard } from "@/components/dashboard/PendingTasksCard";
import { RecentActivityCard } from "@/components/dashboard/RecentActivityCard";
import { RecentScansTable } from "@/components/dashboard/RecentScansTable";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useAppNavigation } from "@/context/NavigationContext";
import {
  INITIAL_ACTIVITIES,
  INITIAL_MRI_SCANS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PENDING_TASKS,
} from "@/data/mockData";
import type {
  ActivityItem,
  KpiFilterKey,
  MriScanRecord,
  NavItemId,
  NotificationItem,
  PendingTaskItem,
  PriorityLevel,
  ReviewStatus,
} from "@/types/dashboard";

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

const PAGE_SIZE = 6;

export default function RadiologistDashboard() {
  const navigation = useAppNavigation();
  const [activeNav, setActiveNav] = useState<NavItemId>("dashboard");
  const [scans, setScans] = useState<MriScanRecord[]>(INITIAL_MRI_SCANS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [activities, setActivities] =
    useState<ActivityItem[]>(INITIAL_ACTIVITIES);
  const [tasks, setTasks] = useState<PendingTaskItem[]>(INITIAL_PENDING_TASKS);

  const [selectedScanId, setSelectedScanId] = useState<string>(
    INITIAL_MRI_SCANS[0].id
  );
  const [viewerScanId, setViewerScanId] = useState<string | null>(null);
  const [viewerOpen, setViewerOpen] = useState(false);

  // Filters & Pagination (Dashboard displays NOT REVIEWED patients only)
  const [searchQuery, setSearchQuery] = useState("");
  const [kpiFilter, setKpiFilter] = useState<KpiFilterKey>("all");
  const [reviewFilter, setReviewFilter] = useState<
    Exclude<ReviewStatus, "Completed"> | "All"
  >("All");
  const [priorityFilter, setPriorityFilter] = useState<PriorityLevel | "All">(
    "All"
  );
  const [currentPage, setCurrentPage] = useState(1);

  // Subtle inline notice for placeholder navigation & demo feedback
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // Derived KPI metrics from live frontend state
  const metrics = useMemo(() => {
    const totalAssigned = scans.length;
    const pendingReviews = scans.filter(
      (s) => s.reviewStatus === "Pending"
    ).length;
    const reportsCompleted = scans.filter(
      (s) => s.reviewStatus === "Completed"
    ).length;
    const aiFlaggedCases = scans.filter((s) => s.aiStatus === "Flagged").length;
    return { totalAssigned, pendingReviews, reportsCompleted, aiFlaggedCases };
  }, [scans]);

  // Keep table filter controls synced when KPI card is clicked
  const handleSelectKpiFilter = (key: KpiFilterKey) => {
    setKpiFilter(key);
    setCurrentPage(1);

    if (key === "all") {
      setReviewFilter("All");
    } else if (key === "pending") {
      setReviewFilter("Pending");
    } else if (key === "completed") {
      if (navigation) {
        navigation.navigateTo("reports");
      } else {
        setNotice("Completed reports are shown in the Reports module.");
      }
      setKpiFilter("all");
      setReviewFilter("All");
    } else if (key === "flagged") {
      setReviewFilter("All");
      setPriorityFilter("Urgent");
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleReviewFilterChange = (
    value: Exclude<ReviewStatus, "Completed"> | "All"
  ) => {
    setReviewFilter(value);
    setKpiFilter(value === "Pending" ? "pending" : "all");
    setCurrentPage(1);
  };

  const handlePriorityFilterChange = (value: PriorityLevel | "All") => {
    setPriorityFilter(value);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setKpiFilter("all");
    setReviewFilter("All");
    setPriorityFilter("All");
    setCurrentPage(1);
  };

  // Only unreviewed patients (Pending or In Review) appear on the Dashboard
  const unreviewedScans = useMemo(
    () => scans.filter((scan) => scan.reviewStatus !== "Completed"),
    [scans]
  );

  const filteredScans = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return unreviewedScans.filter((scan) => {
      if (reviewFilter !== "All" && scan.reviewStatus !== reviewFilter)
        return false;
      if (priorityFilter !== "All" && scan.priority !== priorityFilter)
        return false;

      if (!query) return true;
      return (
        scan.patientId.toLowerCase().includes(query) ||
        scan.patientName.toLowerCase().includes(query) ||
        scan.scanId.toLowerCase().includes(query) ||
        scan.scanType.toLowerCase().includes(query) ||
        scan.referringPhysician.toLowerCase().includes(query)
      );
    });
  }, [unreviewedScans, searchQuery, reviewFilter, priorityFilter]);

  const selectedScan = useMemo(
    () =>
      unreviewedScans.find((s) => s.id === selectedScanId) ??
      unreviewedScans[0] ??
      scans[0],
    [unreviewedScans, scans, selectedScanId]
  );

  const viewerScan = useMemo(
    () => scans.find((s) => s.id === viewerScanId) ?? null,
    [scans, viewerScanId]
  );

  const handleOpenScanReview = (scan: MriScanRecord) => {
    setSelectedScanId(scan.id);
    if (navigation) {
      navigation.navigateTo("scan-review", {
        scanId: scan.scanId,
        patientId: scan.patientId,
      });
    } else {
      setViewerScanId(scan.id);
      setViewerOpen(true);
    }
  };

  const handleSelectScanByCode = (scanCode: string) => {
    const found = scans.find((s) => s.scanId === scanCode);
    if (found) {
      handleOpenScanReview(found);
    }
  };

  const handleUpdateReviewStatus = (id: string, nextStatus: ReviewStatus) => {
    const target = scans.find((s) => s.id === id);
    if (!target || target.reviewStatus === nextStatus) return;

    setScans((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, reviewStatus: nextStatus } : item
      )
    );

    const timeLabel = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    const newActivity: ActivityItem =
      nextStatus === "Completed"
        ? {
            id: `act-${Date.now()}`,
            type: "report_finalized",
            title: "Report finalized",
            description: `Diagnostic report signed for ${target.scanId} (${target.patientName} · ${target.patientId}).`,
            timestamp: `Today, ${timeLabel}`,
            scanId: target.scanId,
          }
        : {
            id: `act-${Date.now()}`,
            type: "review_started",
            title: "Scan review started",
            description: `Dr. A. Mehta updated ${target.scanId} (${target.patientName}) to ${nextStatus}.`,
            timestamp: `Today, ${timeLabel}`,
            scanId: target.scanId,
          };

    setActivities((prev) => [newActivity, ...prev.slice(0, 5)]);
    setNotice(
      `Updated ${target.scanId} (${target.patientName}) status to "${nextStatus}" (local demo state).`
    );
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
    if (item.scanId) {
      handleSelectScanByCode(item.scanId);
    }
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleSelectNav = (id: NavItemId) => {
    if (id === "logout") {
      setActiveNav("dashboard");
      setNotice("Demo mode: Logout is a frontend-only placeholder action.");
      return;
    }

    setActiveNav(id);

    if (id === "dashboard") {
      setNotice(null);
    } else {
      setNotice(
        `${NAV_LABELS[id]} is a navigation placeholder. Displaying the main Radiologist Dashboard.`
      );
    }
  };

  const handleProfileAction = (action: NavItemId | "preferences") => {
    if (action === "preferences") {
      setNotice(
        "Display Preferences is a frontend-only placeholder in this demo."
      );
      return;
    }
    handleSelectNav(action);
  };

  return (
    <DashboardLayout
      activeNav={activeNav}
      onSelectNav={handleSelectNav}
      searchQuery={searchQuery}
      onSearchChange={handleSearchChange}
      notifications={notifications}
      onMarkAsRead={handleMarkNotificationRead}
      onMarkAllRead={handleMarkAllNotificationsRead}
      onSelectNotification={handleSelectNotification}
      onProfileAction={handleProfileAction}
      pendingCount={metrics.pendingReviews}
      flaggedCount={metrics.aiFlaggedCases}
    >
      <div className="space-y-5 sm:space-y-6">
        {/* Contextual Notice Banner (placeholder nav / local state confirmation) */}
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

        {/* A. KPI Summary Cards */}
        <KpiCards
          totalAssigned={metrics.totalAssigned}
          pendingReviews={metrics.pendingReviews}
          reportsCompleted={metrics.reportsCompleted}
          aiFlaggedCases={metrics.aiFlaggedCases}
          activeFilter={kpiFilter}
          onSelectFilter={handleSelectKpiFilter}
        />

        {/* B. Main Clinical Table + C. MRI Preview */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="min-w-0 xl:col-span-8">
            <RecentScansTable
              scans={filteredScans}
              selectedScanId={selectedScan.id}
              onSelectScan={(scan) => setSelectedScanId(scan.id)}
              onOpenScanReview={handleOpenScanReview}
              searchQuery={searchQuery}
              onSearchChange={handleSearchChange}
              reviewFilter={reviewFilter}
              onReviewFilterChange={handleReviewFilterChange}
              priorityFilter={priorityFilter}
              onPriorityFilterChange={handlePriorityFilterChange}
              onClearFilters={handleClearFilters}
              currentPage={currentPage}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
              totalUnreviewedCount={unreviewedScans.length}
            />
          </div>

          <div className="min-w-0 xl:col-span-4">
            <MriPreviewCard
              scan={selectedScan}
              onViewScan={handleOpenScanReview}
            />
          </div>
        </div>

        {/* D. AI Analysis Overview + E. Recent Activity + F. Pending Tasks */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-12">
          <div className="min-w-0 xl:col-span-5">
            <AiAnalysisOverview
              scans={scans}
              onSelectScanByCode={handleSelectScanByCode}
            />
          </div>

          <div className="min-w-0 xl:col-span-4">
            <RecentActivityCard
              activities={activities}
              onSelectScanByCode={handleSelectScanByCode}
            />
          </div>

          <div className="min-w-0 lg:col-span-2 xl:col-span-3">
            <PendingTasksCard
              tasks={tasks}
              onToggleTask={handleToggleTask}
              onSelectScanByCode={handleSelectScanByCode}
            />
          </div>
        </div>
      </div>

      {/* Interactive Grayscale MRI Preview Modal */}
      <MriViewerModal
        scan={viewerScan}
        open={viewerOpen}
        onOpenChange={setViewerOpen}
        onUpdateReviewStatus={handleUpdateReviewStatus}
      />
    </DashboardLayout>
  );
}
