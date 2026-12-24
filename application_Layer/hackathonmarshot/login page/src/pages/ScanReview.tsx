import { useEffect, useMemo, useState } from "react";
import { Info, ScanSearch, X } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AIFindingsPanel } from "@/components/scan-review/AIFindingsPanel";
import { MRIViewer } from "@/components/scan-review/MRIViewer";
import { PatientInfoPanel } from "@/components/scan-review/PatientInfoPanel";
import { ReviewActions } from "@/components/scan-review/ReviewActions";
import { ScanHeader } from "@/components/scan-review/ScanHeader";
import { SliceThumbnailPanel } from "@/components/scan-review/SliceThumbnailPanel";
import { Button } from "@/components/ui/button";
import { useAppNavigation } from "@/context/NavigationContext";
import { INITIAL_MRI_SCANS, INITIAL_NOTIFICATIONS } from "@/data/mockData";
import { DEFAULT_MRI_STUDY } from "@/data/mriMockData";
import type { NavItemId, NotificationItem } from "@/types/dashboard";
import type {
  AiFlaggedRegion,
  MriReviewState,
  MriStudyRecord,
  MriViewPlane,
  ReviewDraftNote,
} from "@/types/mri";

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

export default function ScanReview() {
  const navigation = useAppNavigation();
  const requestedScanId = navigation?.navParams.scanId;

  const study = useMemo<MriStudyRecord | null>(() => {
    if (!requestedScanId) return DEFAULT_MRI_STUDY;
    const match = INITIAL_MRI_SCANS.find((s) => s.scanId === requestedScanId);
    if (!match) return DEFAULT_MRI_STUDY;
    return {
      ...DEFAULT_MRI_STUDY,
      id: `study-${match.scanId}`,
      patientId: match.patientId,
      patientName: match.patientName,
      age: match.patientAge,
      sex: match.patientSex,
      scanId: match.scanId,
      scanDate: match.scanDate,
      scanModality: `MR · ${match.scanType}`,
      scanType: "Brain MRI",
      fieldStrength: match.modalityFieldStrength,
      referringDepartment: match.referringPhysician,
      initialReviewStatus:
        match.reviewStatus === "Completed"
          ? "Reviewed"
          : match.reviewStatus === "In Review"
            ? "In Progress"
            : "Pending",
      aiAnalysisStatus:
        match.aiStatus === "Flagged"
          ? "Completed — Flagged"
          : match.aiStatus === "Processing"
            ? "Pending"
            : "Completed — No Flags",
      illustrativeConfidence:
        match.aiConfidence !== null ? Math.round(match.aiConfidence) : 0,
    };
  }, [requestedScanId]);

  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [headerSearch, setHeaderSearch] = useState("");

  const [activePlane, setActivePlane] = useState<MriViewPlane>("axial");
  const [sliceIndices, setSliceIndices] = useState<Record<MriViewPlane, number>>({
    axial: DEFAULT_MRI_STUDY.series.axial.defaultSliceIndex,
    coronal: DEFAULT_MRI_STUDY.series.coronal.defaultSliceIndex,
    sagittal: DEFAULT_MRI_STUDY.series.sagittal.defaultSliceIndex,
  });

  const [showAiOverlay, setShowAiOverlay] = useState(true);
  const [selectedRegion, setSelectedRegion] = useState<AiFlaggedRegion | null>(
    null
  );
  const [reviewStatus, setReviewStatus] = useState<MriReviewState>(
    study?.initialReviewStatus ?? DEFAULT_MRI_STUDY.initialReviewStatus
  );

  useEffect(() => {
    if (study) {
      setReviewStatus(study.initialReviewStatus);
    }
  }, [study]);
  const [draftNote, setDraftNote] = useState<ReviewDraftNote>({
    text: "",
    savedAt: null,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  // Brief simulated viewer load for skeleton UX
  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 380);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const handleSelectPlane = (plane: MriViewPlane) => {
    setActivePlane(plane);
    setSelectedRegion(null);
  };

  const handleChangeSlice = (index: number) => {
    setSliceIndices((prev) => ({ ...prev, [activePlane]: index }));
    setSelectedRegion(null);
  };

  const handleSaveDraft = (text: string) => {
    const savedAt = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    setDraftNote({ text, savedAt });
    setReviewStatus((prev) => (prev === "Pending" ? "In Progress" : prev));
    setNotice(`Review draft saved locally at ${savedAt} (demo browser state).`);
  };

  const handleMarkReviewed = () => {
    setReviewStatus("Reviewed");
    setNotice(
      `Scan ${study?.scanId ?? ""} marked as Reviewed in local demo state.`
    );
  };

  const handleProceedToReport = () => {
    setNotice(
      `Reports page is not yet implemented. Placeholder navigation triggered for ${study?.scanId ?? "selected scan"}.`
    );
  };

  const handleBackToAssignedScans = () => {
    if (navigation) {
      navigation.navigateTo("assigned-scans");
    } else {
      setNotice("Assigned Scans navigation is unavailable in standalone mode.");
    }
  };

  const handleSidebarPlaceholder = (id: NavItemId) => {
    if (id === "logout") {
      setNotice("Demo mode: Logout is a frontend-only placeholder action.");
      return;
    }
    if (id === "scan-review") return;
    setNotice(
      `${NAV_LABELS[id]} page is not yet implemented. Staying on MRI Scan Review.`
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

  const activeSeries = study ? study.series[activePlane] : null;
  const currentSliceIndex = sliceIndices[activePlane];

  return (
    <DashboardLayout
      headerTitle="MRI Scan Review"
      headerSubtitle="PACS-style grayscale slice inspection and preliminary AI review."
      searchPlaceholder="Search studies..."
      activeNav="scan-review"
      onSelectNav={handleSidebarPlaceholder}
      searchQuery={headerSearch}
      onSearchChange={setHeaderSearch}
      notifications={notifications}
      onMarkAsRead={handleMarkNotificationRead}
      onMarkAllRead={handleMarkAllNotificationsRead}
      onSelectNotification={() => {
        setNotice("Opened notification context for current review session.");
      }}
      onProfileAction={handleProfileAction}
      pendingCount={reviewStatus === "Reviewed" ? 7 : 8}
      flaggedCount={4}
    >
      <div className="space-y-4 sm:space-y-5">
        {/* Inline contextual notice */}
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

        {!study || !activeSeries ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#E5E9F2] bg-white px-6 py-20 text-center shadow-card">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5F7FA] text-[#64748B]">
              <ScanSearch className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-[#172033]">
              No MRI scan selected
            </h2>
            <p className="mt-1 max-w-sm text-xs text-[#64748B]">
              Return to Assigned MRI Scans and choose a study to open the PACS
              viewer.
            </p>
            <Button
              type="button"
              onClick={handleBackToAssignedScans}
              className="mt-5"
            >
              Back to Assigned Scans
            </Button>
          </div>
        ) : (
          <>
            {/* Top Scan Information Bar */}
            <ScanHeader
              study={study}
              reviewStatus={reviewStatus}
              onBackToAssignedScans={handleBackToAssignedScans}
            />

            {/* Main PACS Workstation Grid: Thumbnails + Dark Viewer + Clinical Panels */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              {/* Thumbnail Slice Strip (Top on mobile, Left vertical column on xl) */}
              <div className="order-2 min-w-0 xl:order-1 xl:col-span-2">
                <SliceThumbnailPanel
                  planeLabel={activeSeries.label}
                  slices={activeSeries.slices}
                  currentIndex={currentSliceIndex}
                  onSelectSlice={handleChangeSlice}
                />
              </div>

              {/* Central Dark PACS MRI Viewer */}
              <div className="order-1 min-w-0 xl:order-2 xl:col-span-7">
                <MRIViewer
                  study={study}
                  activePlane={activePlane}
                  series={activeSeries}
                  currentIndex={currentSliceIndex}
                  onSelectPlane={handleSelectPlane}
                  onChangeSlice={handleChangeSlice}
                  showAiOverlay={showAiOverlay}
                  onToggleAiOverlay={() => setShowAiOverlay((prev) => !prev)}
                  selectedRegion={selectedRegion}
                  onSelectRegion={setSelectedRegion}
                  loading={isLoading}
                />
              </div>

              {/* Right Clinical Panels */}
              <div className="order-3 min-w-0 space-y-4 xl:col-span-3">
                <AIFindingsPanel
                  study={study}
                  activeSeries={activeSeries}
                  currentSliceIndex={currentSliceIndex}
                  reviewStatus={reviewStatus}
                  onJumpToSlice={handleChangeSlice}
                />

                <PatientInfoPanel study={study} />
              </div>
            </div>

            {/* Radiologist Review Actions Bar */}
            <ReviewActions
              scanId={study.scanId}
              reviewStatus={reviewStatus}
              draftNote={draftNote}
              onUpdateDraftNote={(text) =>
                setDraftNote((prev) => ({ ...prev, text }))
              }
              onSaveDraft={handleSaveDraft}
              onMarkReviewed={handleMarkReviewed}
              onProceedToReport={handleProceedToReport}
            />
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
