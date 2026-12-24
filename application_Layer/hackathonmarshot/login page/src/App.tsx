import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { BrainIntroOverlay } from "@/components/intro/BrainIntroOverlay";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import {
  NavigationProvider,
  useAppNavigation,
} from "@/context/NavigationContext";
import { ROLE_DASHBOARD_PATHS } from "@/data/mockAuthData";
import AIAnalysis from "@/pages/AIAnalysis";
import AssignedScans from "@/pages/AssignedScans";
import LoginPage from "@/pages/LoginPage";
import PatientReportAccess from "@/pages/PatientReportAccess";
import Patients from "@/pages/Patients";
import Profile from "@/pages/Profile";
import RadiologistDashboard from "@/pages/RadiologistDashboard";
import Reports from "@/pages/Reports";
import RoleDashboardPlaceholder from "@/pages/RoleDashboardPlaceholder";
import ScanReview from "@/pages/ScanReview";

const INTRO_SESSION_KEY = "brain_mri_intro_seen_v1";

function shouldShowOpeningIntro(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== "1";
  } catch {
    return false;
  }
}

function RadiologistWorkspaceRoutes() {
  const navigation = useAppNavigation();

  if (navigation?.activePage === "assigned-scans") {
    return <AssignedScans />;
  }
  if (navigation?.activePage === "scan-review") {
    return <ScanReview />;
  }
  if (navigation?.activePage === "ai-analysis") {
    return <AIAnalysis />;
  }
  if (navigation?.activePage === "reports") {
    return <Reports />;
  }
  if (navigation?.activePage === "patients") {
    return <Patients />;
  }
  if (navigation?.activePage === "profile") {
    return <Profile />;
  }

  return <RadiologistDashboard />;
}

function RadiologistPortal() {
  return (
    <NavigationProvider>
      <RadiologistWorkspaceRoutes />
    </NavigationProvider>
  );
}

function HomeRedirect() {
  const { user, isAuthenticated } = useAuth();
  if (isAuthenticated && user) {
    return <Navigate to={ROLE_DASHBOARD_PATHS[user.role]} replace />;
  }
  return <Navigate to="/login" replace />;
}

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(() =>
    shouldShowOpeningIntro()
  );

  const handleIntroComplete = () => {
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // Ignore storage write errors
    }
    setShowIntro(false);
  };

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/labs/dashboard"
            element={
              <ProtectedRoute allowedRole="labs">
                <RoleDashboardPlaceholder role="labs" />
              </ProtectedRoute>
            }
          />

          <Route
            path="/radiologist/dashboard"
            element={
              <ProtectedRoute allowedRole="radiologist">
                <RadiologistPortal />
              </ProtectedRoute>
            }
          />

          <Route
            path="/patient-report-access"
            element={<PatientReportAccess />}
          />

          <Route
            path="/patient/dashboard"
            element={
              <ProtectedRoute allowedRole="patient">
                <PatientReportAccess />
              </ProtectedRoute>
            }
          />

          <Route path="/" element={<HomeRedirect />} />
          <Route path="*" element={<HomeRedirect />} />
        </Routes>
      </BrowserRouter>

      {showIntro && <BrainIntroOverlay onComplete={handleIntroComplete} />}
    </AuthProvider>
  );
}
