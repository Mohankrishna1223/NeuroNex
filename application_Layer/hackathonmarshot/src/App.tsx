import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import { BrainIntroOverlay } from "@/components/intro/BrainIntroOverlay";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { LabsLayout } from "@/components/layout/LabsLayout";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import {
  NavigationProvider,
  useAppNavigation,
  type ActivePage,
} from "@/context/NavigationContext";
import { INITIAL_LABS_NOTIFICATIONS } from "@/data/labsDashboardMockData";
import { INITIAL_UPLOAD_HISTORY } from "@/data/labsUploadMockData";
import { ROLE_DASHBOARD_PATHS } from "@/data/mockAuthData";

// Admin Pages
import AdminDashboard from "@/pages/AdminDashboard";
import AdminProfile from "@/pages/AdminProfile";
import AdminUserManagement from "@/pages/AdminUserManagement";
import AiAccuracy from "@/pages/AiAccuracy";
import AiAnalytics from "@/pages/AiAnalytics";
import AiPredictionLogs from "@/pages/AiPredictionLogs";
import LabsRegistration from "@/pages/LabsRegistration";
import RadiologistRegistration from "@/pages/RadiologistRegistration";
import ReportsOverview from "@/pages/ReportsOverview";
import ScanIdManagement from "@/pages/ScanIdManagement";
import ScanManagement from "@/pages/ScanManagement";
import SystemActivityLogs from "@/pages/SystemActivityLogs";

// Labs Pages
import LabsDashboard from "@/pages/LabsDashboard";
import LabsProfile from "@/pages/LabsProfile";
import ScanHistory from "@/pages/ScanHistory";
import SubmittedScans from "@/pages/SubmittedScans";
import UploadMriScans from "@/pages/UploadMriScans";

// Radiologist Pages
import AIAnalysis from "@/pages/AIAnalysis";
import AssignedScans from "@/pages/AssignedScans";
import Patients from "@/pages/Patients";
import Profile from "@/pages/Profile";
import RadiologistDashboard from "@/pages/RadiologistDashboard";
import Reports from "@/pages/Reports";
import ScanReview from "@/pages/ScanReview";

// Entry & Patient Report Access
import LoginPage from "@/pages/LoginPage";
import PatientReportAccess from "@/pages/PatientReportAccess";

import type { LabsNotificationItem } from "@/types/labsDashboard";
import type { LabUploadRecord, UploadDraft } from "@/types/labsUpload";

const INTRO_SESSION_KEY = "brain_mri_intro_seen_v1";

function shouldShowOpeningIntro(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== "1";
  } catch {
    return false;
  }
}

/* -------------------------------------------------------------------------- */
/* Route Authentication & Role Guard                                          */
/* -------------------------------------------------------------------------- */
function RequireAuth({
  allowedRoles,
  children,
}: {
  allowedRoles?: Array<"admin" | "labs" | "radiologist" | "patient">;
  children: React.ReactNode;
}) {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROLE_DASHBOARD_PATHS[user.role]} replace />;
  }
  return <>{children}</>;
}

/* -------------------------------------------------------------------------- */
/* Admin Portal Shell Wrapper                                                 */
/* -------------------------------------------------------------------------- */
function AdminPortalShell({
  globalSearch,
  onGlobalSearchChange,
  children,
}: {
  globalSearch: string;
  onGlobalSearchChange: (value: string) => void;
  children: React.ReactNode;
}) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <RequireAuth allowedRoles={["admin"]}>
      <AdminLayout
        globalSearch={globalSearch}
        onGlobalSearchChange={onGlobalSearchChange}
        onLogout={handleLogout}
      >
        {children}
      </AdminLayout>
    </RequireAuth>
  );
}

/* -------------------------------------------------------------------------- */
/* Labs Portal Shell Wrapper                                                  */
/* -------------------------------------------------------------------------- */
function LabsPortalShell({
  globalSearch,
  onGlobalSearchChange,
  notifications,
  onMarkRead,
  onMarkAllRead,
  children,
}: {
  globalSearch: string;
  onGlobalSearchChange: (value: string) => void;
  notifications: LabsNotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  children: React.ReactNode;
}) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <RequireAuth allowedRoles={["labs"]}>
      <LabsLayout
        onLogout={handleLogout}
        globalSearch={globalSearch}
        onGlobalSearchChange={onGlobalSearchChange}
        notifications={notifications}
        onMarkRead={onMarkRead}
        onMarkAllRead={onMarkAllRead}
      >
        {children}
      </LabsLayout>
    </RequireAuth>
  );
}

/* -------------------------------------------------------------------------- */
/* Radiologist Portal Synced with URL Routes                                  */
/* -------------------------------------------------------------------------- */
function RadiologistWorkspaceView({ page }: { page: ActivePage }) {
  const navigation = useAppNavigation();

  useEffect(() => {
    if (navigation && navigation.activePage !== page) {
      navigation.navigateTo(page);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const current = navigation?.activePage ?? page;
  if (current === "assigned-scans") return <AssignedScans />;
  if (current === "scan-review") return <ScanReview />;
  if (current === "ai-analysis") return <AIAnalysis />;
  if (current === "reports") return <Reports />;
  if (current === "patients") return <Patients />;
  if (current === "profile") return <Profile />;
  return <RadiologistDashboard />;
}

function RadiologistPortalRoute({ page }: { page: ActivePage }) {
  return (
    <RequireAuth allowedRoles={["radiologist"]}>
      <NavigationProvider initialPage={page}>
        <RadiologistWorkspaceView page={page} />
      </NavigationProvider>
    </RequireAuth>
  );
}

function RootEntry() {
  const { user, isAuthenticated } = useAuth();
  if (isAuthenticated && user) {
    return <Navigate to={ROLE_DASHBOARD_PATHS[user.role]} replace />;
  }
  return <Navigate to="/login" replace />;
}

function PatientDashboardRedirect() {
  const { user, isAuthenticated } = useAuth();
  const baseUrl = (import.meta.env.VITE_PATIENT_DASHBOARD_URL || "http://localhost:5173").replace(/\/$/, "");
  const target = user?.userId ? `${baseUrl}/?patient=${encodeURIComponent(user.userId)}` : baseUrl;
  useEffect(() => {
    if (isAuthenticated && user?.role === "patient") {
      window.location.replace(target);
    }
  }, [isAuthenticated, user, target]);
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== "patient") {
    return <Navigate to={ROLE_DASHBOARD_PATHS[user.role]} replace />;
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F7FA] p-6 text-center text-sm text-[#172033]">
      Redirecting to Patient Dashboard… <a href={target} className="ml-2 font-semibold text-[#16815F] underline">Open now</a>
    </div>
  );
}

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(() =>
    shouldShowOpeningIntro()
  );

  // Shared Admin state
  const [adminSearch, setAdminSearch] = useState("");

  // Shared Labs state (Upload MRI Scans <-> Scan History <-> Dashboard)
  const [labsHistory, setLabsHistory] = useState<LabUploadRecord[]>(
    INITIAL_UPLOAD_HISTORY
  );
  const [labsDraft, setLabsDraft] = useState<UploadDraft | null>(null);
  const [labsSearch, setLabsSearch] = useState("");
  const [labsNotifications, setLabsNotifications] = useState<
    LabsNotificationItem[]
  >(INITIAL_LABS_NOTIFICATIONS);

  const handleMarkLabRead = (id: string) => {
    setLabsNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  };

  const handleMarkAllLabsRead = () => {
    setLabsNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleIntroComplete = () => {
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // ignore storage errors
    }
    setShowIntro(false);
  };

  const adminWrap = (node: React.ReactNode) => (
    <AdminPortalShell
      globalSearch={adminSearch}
      onGlobalSearchChange={setAdminSearch}
    >
      {node}
    </AdminPortalShell>
  );

  const labsWrap = (node: React.ReactNode) => (
    <LabsPortalShell
      globalSearch={labsSearch}
      onGlobalSearchChange={setLabsSearch}
      notifications={labsNotifications}
      onMarkRead={handleMarkLabRead}
      onMarkAllRead={handleMarkAllLabsRead}
    >
      {node}
    </LabsPortalShell>
  );

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Entry & Login */}
          <Route path="/" element={<RootEntry />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Admin Portal (canonical + legacy aliases) */}
          <Route
            path="/admin/dashboard"
            element={adminWrap(
              <AdminDashboard
                globalSearch={adminSearch}
                onGlobalSearchChange={setAdminSearch}
              />
            )}
          />
          <Route
            path="/admin/analytics"
            element={adminWrap(<AiAnalytics globalSearch={adminSearch} />)}
          />
          <Route
            path="/admin/ai-analytics"
            element={adminWrap(<AiAnalytics globalSearch={adminSearch} />)}
          />
          <Route
            path="/admin/prediction-logs"
            element={adminWrap(
              <AiPredictionLogs globalSearch={adminSearch} />
            )}
          />
          <Route
            path="/admin/ai-prediction-logs"
            element={adminWrap(
              <AiPredictionLogs globalSearch={adminSearch} />
            )}
          />
          <Route path="/admin/accuracy" element={adminWrap(<AiAccuracy />)} />
          <Route
            path="/admin/ai-accuracy"
            element={adminWrap(<AiAccuracy />)}
          />
          <Route
            path="/admin/labs"
            element={adminWrap(
              <LabsRegistration globalSearch={adminSearch} />
            )}
          />
          <Route
            path="/admin/labs-registration"
            element={adminWrap(
              <LabsRegistration globalSearch={adminSearch} />
            )}
          />
          <Route
            path="/admin/radiologists"
            element={adminWrap(
              <RadiologistRegistration globalSearch={adminSearch} />
            )}
          />
          <Route
            path="/admin/radiologist-registration"
            element={adminWrap(
              <RadiologistRegistration globalSearch={adminSearch} />
            )}
          />
          <Route
            path="/admin/scan-ids"
            element={adminWrap(
              <ScanIdManagement globalSearch={adminSearch} />
            )}
          />
          <Route
            path="/admin/scan-id-management"
            element={adminWrap(
              <ScanIdManagement globalSearch={adminSearch} />
            )}
          />
          <Route
            path="/admin/scans"
            element={adminWrap(<ScanManagement globalSearch={adminSearch} />)}
          />
          <Route
            path="/admin/scan-management"
            element={adminWrap(<ScanManagement globalSearch={adminSearch} />)}
          />
          <Route
            path="/admin/reports"
            element={adminWrap(
              <ReportsOverview globalSearch={adminSearch} />
            )}
          />
          <Route
            path="/admin/reports-overview"
            element={adminWrap(
              <ReportsOverview globalSearch={adminSearch} />
            )}
          />
          <Route
            path="/admin/activity-logs"
            element={adminWrap(
              <SystemActivityLogs globalSearch={adminSearch} />
            )}
          />
          <Route
            path="/admin/system-activity-logs"
            element={adminWrap(
              <SystemActivityLogs globalSearch={adminSearch} />
            )}
          />
          <Route
            path="/admin/users"
            element={adminWrap(<AdminUserManagement />)}
          />
          <Route
            path="/admin/user-management"
            element={adminWrap(<AdminUserManagement />)}
          />
          <Route path="/admin/profile" element={adminWrap(<AdminProfile />)} />

          {/* Labs Portal (canonical + alias) */}
          <Route
            path="/labs/dashboard"
            element={labsWrap(
              <LabsDashboard
                globalSearch={labsSearch}
                notifications={labsNotifications}
                onMarkRead={handleMarkLabRead}
                onMarkAllRead={handleMarkAllLabsRead}
              />
            )}
          />
          <Route
            path="/labs/upload"
            element={labsWrap(
              <UploadMriScans
                history={labsHistory}
                onAddRecord={(rec) =>
                  setLabsHistory((prev) => [rec, ...prev])
                }
                savedDraft={labsDraft}
                onSaveDraft={setLabsDraft}
              />
            )}
          />
          <Route
            path="/labs/upload-scans"
            element={labsWrap(
              <UploadMriScans
                history={labsHistory}
                onAddRecord={(rec) =>
                  setLabsHistory((prev) => [rec, ...prev])
                }
                savedDraft={labsDraft}
                onSaveDraft={setLabsDraft}
              />
            )}
          />
          <Route
            path="/labs/scan-history"
            element={labsWrap(
              <ScanHistory
                uploadedRecords={labsHistory}
                globalSearch={labsSearch}
              />
            )}
          />
          <Route
            path="/labs/submitted-scans"
            element={labsWrap(<SubmittedScans globalSearch={labsSearch} />)}
          />
          <Route
            path="/labs/profile"
            element={labsWrap(<LabsProfile />)}
          />

          {/* Radiologist Portal */}
          <Route
            path="/radiologist/dashboard"
            element={<RadiologistPortalRoute page="dashboard" />}
          />
          <Route
            path="/radiologist/assigned-scans"
            element={<RadiologistPortalRoute page="assigned-scans" />}
          />
          <Route
            path="/radiologist/scan-review"
            element={<RadiologistPortalRoute page="scan-review" />}
          />
          <Route
            path="/radiologist/ai-analysis"
            element={<RadiologistPortalRoute page="ai-analysis" />}
          />
          <Route
            path="/radiologist/reports"
            element={<RadiologistPortalRoute page="reports" />}
          />
          <Route
            path="/radiologist/patients"
            element={<RadiologistPortalRoute page="patients" />}
          />
          <Route
            path="/radiologist/profile"
            element={<RadiologistPortalRoute page="profile" />}
          />

          {/* Patient Report Access (standalone layout) */}
          <Route
            path="/patient/report-access"
            element={<PatientReportAccess />}
          />
          <Route
            path="/patient-report-access"
            element={<PatientReportAccess />}
          />
          <Route
            path="/patient/dashboard"
            element={<PatientDashboardRedirect />}
          />

          {/* Fallback */}
          <Route path="*" element={<RootEntry />} />
        </Routes>
      </BrowserRouter>

      {showIntro && <BrainIntroOverlay onComplete={handleIntroComplete} />}
    </AuthProvider>
  );
}
