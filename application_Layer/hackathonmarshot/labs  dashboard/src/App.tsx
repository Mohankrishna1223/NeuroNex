import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { LabsLayout } from "@/components/layout/LabsLayout";
import { INITIAL_LABS_NOTIFICATIONS } from "@/data/labsDashboardMockData";
import { INITIAL_UPLOAD_HISTORY } from "@/data/labsUploadMockData";
import LabsDashboard from "@/pages/LabsDashboard";
import LabsLoggedOutScreen from "@/pages/LabsLoggedOutScreen";
import LabsPlaceholderPage from "@/pages/LabsPlaceholderPage";
import ScanHistory from "@/pages/ScanHistory";
import SubmittedScans from "@/pages/SubmittedScans";
import UploadMriScans from "@/pages/UploadMriScans";
import type { LabsNotificationItem } from "@/types/labsDashboard";
import type { LabUploadRecord, UploadDraft } from "@/types/labsUpload";

export default function App() {
  const [history, setHistory] = useState<LabUploadRecord[]>(
    INITIAL_UPLOAD_HISTORY
  );
  const [savedDraft, setSavedDraft] = useState<UploadDraft | null>(null);
  const [globalSearch, setGlobalSearch] = useState("");
  const [notifications, setNotifications] = useState<LabsNotificationItem[]>(
    INITIAL_LABS_NOTIFICATIONS
  );
  const [loggedOut, setLoggedOut] = useState(false);

  const handleMarkRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  if (loggedOut) {
    return <LabsLoggedOutScreen onReturn={() => setLoggedOut(false)} />;
  }

  return (
    <BrowserRouter>
      <LabsLayout
        onLogout={() => setLoggedOut(true)}
        globalSearch={globalSearch}
        onGlobalSearchChange={setGlobalSearch}
        notifications={notifications}
        onMarkRead={handleMarkRead}
        onMarkAllRead={handleMarkAllRead}
      >
        <Routes>
          <Route
            path="/labs/dashboard"
            element={
              <LabsDashboard
                globalSearch={globalSearch}
                notifications={notifications}
                onMarkRead={handleMarkRead}
                onMarkAllRead={handleMarkAllRead}
              />
            }
          />

          <Route
            path="/labs/upload-scans"
            element={
              <UploadMriScans
                history={history}
                onAddRecord={(rec) => setHistory((prev) => [rec, ...prev])}
                savedDraft={savedDraft}
                onSaveDraft={setSavedDraft}
              />
            }
          />

          <Route
            path="/labs/scan-history"
            element={
              <ScanHistory
                uploadedRecords={history}
                globalSearch={globalSearch}
              />
            }
          />

          <Route
            path="/labs/submitted-scans"
            element={<SubmittedScans globalSearch={globalSearch} />}
          />

          <Route
            path="/labs/profile"
            element={
              <LabsPlaceholderPage
                title="Labs Profile"
                subtitle="Laboratory account details and preferences (placeholder)."
                routePath="/labs/profile"
              />
            }
          />

          <Route
            path="/"
            element={<Navigate to="/labs/dashboard" replace />}
          />
          <Route
            path="*"
            element={<Navigate to="/labs/dashboard" replace />}
          />
        </Routes>
      </LabsLayout>
    </BrowserRouter>
  );
}
