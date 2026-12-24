import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { PLACEHOLDER_PAGES } from "@/data/adminMockData";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminPlaceholderPage from "@/pages/AdminPlaceholderPage";
import AdminProfile from "@/pages/AdminProfile";
import AiAccuracy from "@/pages/AiAccuracy";
import AiAnalytics from "@/pages/AiAnalytics";
import AiPredictionLogs from "@/pages/AiPredictionLogs";
import LabsRegistration from "@/pages/LabsRegistration";
import LoggedOutScreen from "@/pages/LoggedOutScreen";
import RadiologistRegistration from "@/pages/RadiologistRegistration";
import ReportsOverview from "@/pages/ReportsOverview";
import ScanIdManagement from "@/pages/ScanIdManagement";
import ScanManagement from "@/pages/ScanManagement";
import SystemActivityLogs from "@/pages/SystemActivityLogs";

export default function App() {
  const [globalSearch, setGlobalSearch] = useState("");
  const [loggedOut, setLoggedOut] = useState(false);

  if (loggedOut) {
    return <LoggedOutScreen onReturn={() => setLoggedOut(false)} />;
  }

  return (
    <BrowserRouter>
      <AdminLayout
        globalSearch={globalSearch}
        onGlobalSearchChange={setGlobalSearch}
        onLogout={() => setLoggedOut(true)}
      >
        <Routes>
          <Route
            path="/admin/dashboard"
            element={
              <AdminDashboard
                globalSearch={globalSearch}
                onGlobalSearchChange={setGlobalSearch}
              />
            }
          />

          <Route
            path="/admin/ai-analytics"
            element={<AiAnalytics globalSearch={globalSearch} />}
          />

          <Route
            path="/admin/ai-prediction-logs"
            element={<AiPredictionLogs globalSearch={globalSearch} />}
          />

          <Route path="/admin/ai-accuracy" element={<AiAccuracy />} />

          <Route
            path="/admin/labs-registration"
            element={<LabsRegistration globalSearch={globalSearch} />}
          />

          <Route
            path="/admin/radiologist-registration"
            element={<RadiologistRegistration globalSearch={globalSearch} />}
          />

          <Route
            path="/admin/scan-id-management"
            element={<ScanIdManagement globalSearch={globalSearch} />}
          />

          <Route
            path="/admin/scan-management"
            element={<ScanManagement globalSearch={globalSearch} />}
          />

          <Route
            path="/admin/reports-overview"
            element={<ReportsOverview globalSearch={globalSearch} />}
          />

          <Route
            path="/admin/system-activity-logs"
            element={<SystemActivityLogs globalSearch={globalSearch} />}
          />

          <Route path="/admin/profile" element={<AdminProfile />} />

          {PLACEHOLDER_PAGES.filter(
            (meta) =>
              meta.path !== "/admin/ai-analytics" &&
              meta.path !== "/admin/ai-prediction-logs" &&
              meta.path !== "/admin/ai-accuracy" &&
              meta.path !== "/admin/labs-registration" &&
              meta.path !== "/admin/radiologist-registration" &&
              meta.path !== "/admin/scan-id-management" &&
              meta.path !== "/admin/scan-management" &&
              meta.path !== "/admin/reports-overview" &&
              meta.path !== "/admin/system-activity-logs" &&
              meta.path !== "/admin/profile"
          ).map((meta) => (
            <Route
              key={meta.path}
              path={meta.path}
              element={<AdminPlaceholderPage meta={meta} />}
            />
          ))}

          <Route
            path="/"
            element={<Navigate to="/admin/dashboard" replace />}
          />
          <Route
            path="*"
            element={<Navigate to="/admin/dashboard" replace />}
          />
        </Routes>
      </AdminLayout>
    </BrowserRouter>
  );
}
