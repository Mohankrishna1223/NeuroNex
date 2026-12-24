import { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, Info, X } from "lucide-react";
import { AIAnalysisSummaryCards } from "@/components/ai-analysis/AIAnalysisSummaryCards";
import { AIAnalysisViewer } from "@/components/ai-analysis/AIAnalysisViewer";
import { AIFindingsPanel } from "@/components/ai-analysis/AIFindingsPanel";
import { AnalysisHistory } from "@/components/ai-analysis/AnalysisHistory";
import { ConfidenceChart } from "@/components/ai-analysis/ConfidenceChart";
import { FlaggedSlicesPanel } from "@/components/ai-analysis/FlaggedSlicesPanel";
import { ModelDetails } from "@/components/ai-analysis/ModelDetails";
import { RadiologistVerification } from "@/components/ai-analysis/RadiologistVerification";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import {
  ACTIVE_ANALYSIS_DATA,
  ANALYSIS_HISTORY_MOCK_DATA,
} from "@/data/aiAnalysisMockData";
import { INITIAL_NOTIFICATIONS } from "@/data/mockData";
import { formatClinicalDate } from "@/lib/utils";
import type { NavItemId, NotificationItem } from "@/types/dashboard";
import type {
  AiObservationItem,
  AnalysisHistoryRecord,
  AnalysisPlane,
  VerificationStatus,
} from "@/types/aiAnalysis";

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

export default function AIAnalysis() {
  const viewerSectionRef = useRef<HTMLDivElement | null>(null);

  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [headerSearch, setHeaderSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [activePlane, setActivePlane] = useState<AnalysisPlane>("axial");
  const [sliceIndices, setSliceIndices] = useState<
    Record<AnalysisPlane, number>
  >({
    axial: ACTIVE_ANALYSIS_DATA.planes.axial.defaultIndex,
    coronal: ACTIVE_ANALYSIS_DATA.planes.coronal.defaultIndex,
    sagittal: ACTIVE_ANALYSIS_DATA.planes.sagittal.defaultIndex,
  });
  const [showOverlay, setShowOverlay] = useState(true);

  const [observations, setObservations] = useState<AiObservationItem[]>(
    ACTIVE_ANALYSIS_DATA.initialObservations
  );
  const [historyRecords] = useState<AnalysisHistoryRecord[]>(
    ANALYSIS_HISTORY_MOCK_DATA
  );
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 380);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // Summary card counts directly derived from the 24 mock history records:
  // Total: 24 | Flagged Slices: 18 | Pending Verification: 6 | Reviewed Cases: 18
  const summary = useMemo(() => {
    const totalAnalyzed = historyRecords.length;
    const flaggedSlices = historyRecords.reduce(
      (sum, rec) => sum + rec.flaggedSlices,
      0
    );
    const pendingVerification = historyRecords.filter(
      (rec) => rec.verificationState === "Pending"
    ).length;
    const reviewedCases = historyRecords.filter(
      (rec) => rec.verificationState === "Reviewed"
    ).length;
    return { totalAnalyzed, flaggedSlices, pendingVerification, reviewedCases };
  }, [historyRecords]);

  const activePlaneData = ACTIVE_ANALYSIS_DATA.planes[activePlane];
  const currentSliceIndex = sliceIndices[activePlane];
  const currentSliceNumber = currentSliceIndex + 1;

  const handleJumpToSlice = (plane: AnalysisPlane, sliceIndex: number) => {
    setActivePlane(plane);
    setSliceIndices((prev) => ({ ...prev, [plane]: sliceIndex }));
    viewerSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  };

  const handleUpdateObservationStatus = (
    id: string,
    status: VerificationStatus
  ) => {
    const updatedAt = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    setObservations((prev) =>
      prev.map((obs) =>
        obs.id === id
          ? { ...obs, verificationStatus: status, updatedAt }
          : obs
      )
    );
    setNotice(
      `Updated observation status to "${status}" in local demo state.`
    );
  };

  const handleSaveObservationNote = (id: string, note: string) => {
    const updatedAt = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    setObservations((prev) =>
      prev.map((obs) =>
        obs.id === id ? { ...obs, radiologistNote: note, updatedAt } : obs
      )
    );
    setNotice(`Radiologist note saved locally at ${updatedAt}.`);
  };

  const handleInspectHistoryRecord = (record: AnalysisHistoryRecord) => {
    setNotice(
      `Viewing demonstration analysis context for ${ACTIVE_ANALYSIS_DATA.scanId} (selected history item: ${record.scanId} · ${record.patientId}).`
    );
    viewerSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleSidebarPlaceholder = (id: NavItemId) => {
    if (id === "logout") {
      setNotice("Demo mode: Logout is a frontend-only placeholder action.");
      return;
    }
    if (id === "ai-analysis") return;
    setNotice(
      `${NAV_LABELS[id]} page is not yet implemented. Staying on AI Analysis.`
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

  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <DashboardLayout
      headerTitle="AI Analysis"
      headerSubtitle="Review AI-generated MRI observations, flagged slices and preliminary analysis results."
      searchPlaceholder="Search scan or patient..."
      activeNav="ai-analysis"
      onSelectNav={handleSidebarPlaceholder}
      searchQuery={headerSearch}
      onSearchChange={setHeaderSearch}
      notifications={notifications}
      onMarkAsRead={handleMarkNotificationRead}
      onMarkAllRead={handleMarkAllNotificationsRead}
      onSelectNotification={() => {
        setNotice("Opened notification context for AI Analysis demo.");
      }}
      onProfileAction={handleProfileAction}
      pendingCount={summary.pendingVerification}
      flaggedCount={4}
    >
      <div className="space-y-5 sm:space-y-6">
        {/* Contextual Notice */}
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
              aria-label="Dismiss notice"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Active Study Context Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E9F2] bg-white px-5 py-3.5 shadow-card">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B]">
            <span>
              Patient ID:{" "}
              <strong className="font-mono font-semibold text-[#172033]">
                {ACTIVE_ANALYSIS_DATA.patientId}
              </strong>
            </span>
            <span>
              Patient:{" "}
              <strong className="font-semibold text-[#172033]">
                {ACTIVE_ANALYSIS_DATA.patientName}
              </strong>
            </span>
            <span>
              Scan ID:{" "}
              <strong className="font-mono font-semibold text-[#2563EB]">
                {ACTIVE_ANALYSIS_DATA.scanId}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-[#94A3B8]" />
              {formatClinicalDate(ACTIVE_ANALYSIS_DATA.scanDate)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="warning">
              {ACTIVE_ANALYSIS_DATA.analysisStatus}
            </Badge>
            <Badge variant="outline" className="text-[10px]">
              Illustrative Demo Data
            </Badge>
          </div>
        </div>

        {/* Summary Cards */}
        <AIAnalysisSummaryCards
          totalAnalyzed={summary.totalAnalyzed}
          flaggedSlices={summary.flaggedSlices}
          pendingVerification={summary.pendingVerification}
          reviewedCases={summary.reviewedCases}
          loading={loading}
        />

        {/* Viewer + Flagged Slices Panel */}
        <div
          ref={viewerSectionRef}
          className="grid grid-cols-1 gap-5 xl:grid-cols-12"
        >
          <div className="min-w-0 xl:col-span-8">
            <AIAnalysisViewer
              patientId={ACTIVE_ANALYSIS_DATA.patientId}
              scanId={ACTIVE_ANALYSIS_DATA.scanId}
              activePlane={activePlane}
              planeData={activePlaneData}
              currentIndex={currentSliceIndex}
              onSelectPlane={setActivePlane}
              onChangeSlice={(idx) =>
                setSliceIndices((prev) => ({ ...prev, [activePlane]: idx }))
              }
              showOverlay={showOverlay}
              onToggleOverlay={() => setShowOverlay((prev) => !prev)}
              loading={loading}
            />
          </div>

          <div className="min-w-0 xl:col-span-4">
            <FlaggedSlicesPanel
              context={ACTIVE_ANALYSIS_DATA}
              observations={observations}
              activePlane={activePlane}
              currentSliceNumber={currentSliceNumber}
              onViewSlice={handleJumpToSlice}
            />
          </div>
        </div>

        {/* Confidence Score Visualization (Recharts) */}
        <ConfidenceChart planeData={activePlaneData} />

        {/* AI Findings + Model Details */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="min-w-0 xl:col-span-8">
            <AIFindingsPanel
              context={ACTIVE_ANALYSIS_DATA}
              observations={observations}
              onJumpToSlice={handleJumpToSlice}
            />
          </div>

          <div className="min-w-0 xl:col-span-4">
            <ModelDetails model={ACTIVE_ANALYSIS_DATA.model} />
          </div>
        </div>

        {/* Radiologist Verification Section */}
        <RadiologistVerification
          observations={observations}
          onUpdateStatus={handleUpdateObservationStatus}
          onSaveNote={handleSaveObservationNote}
          onInspectSlice={handleJumpToSlice}
        />

        {/* Analysis History Table */}
        <AnalysisHistory
          records={historyRecords}
          onInspectHistoryRecord={handleInspectHistoryRecord}
        />
      </div>
    </DashboardLayout>
  );
}
