import { useCallback, useEffect, useState } from "react";
import type { AdminRoutePath } from "@/types/admin";

const API_BASE = (import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const READ_STORAGE_KEY = "neuronex_read_notifications_v1";

export type NotificationTone = "info" | "success" | "warning" | "danger";

export interface SystemNotification {
  id: string;
  eventType: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
  tone: NotificationTone;
  href: AdminRoutePath | string;
}

interface EventLogRow {
  id: number;
  event_type: string;
  actor_code: string;
  user_id?: string | null;
  status: string;
  message: string;
  created_at: string;
}

const LABS_EVENT_TYPES = new Set([
  "PREDICTION_CREATED",
  "PATIENT_UPLOAD_CREATED",
  "CASE_PDF_UPLOADED",
  "CASE_PDF_UPLOAD_FAILED",
]);

const EVENT_TITLES: Record<string, string> = {
  PREDICTION_CREATED: "MRI Scan Completed",
  PATIENT_UPLOAD_CREATED: "New MRI Case Saved",
  CASE_PDF_UPLOADED: "Marked PDF Stored",
  CASE_PDF_UPLOAD_FAILED: "PDF Upload Failed",
  JUDGE_REPORT_CREATED: "Judge AI Report Ready",
  USER_CREDENTIALS_UPDATED: "User Credentials Updated",
  USER_CREDENTIALS_UPDATE_DENIED: "Credential Verification Failed",
  APPOINTMENT_CREATED: "Appointment Scheduled",
  APPOINTMENT_UPDATED: "Appointment Updated",
  PATIENT_PROFILE_UPDATED: "Patient Profile Updated",
  PREDICTION_DELETED: "Scan Record Deleted",
};

function loadReadIds(): Set<string> {
  try {
    const raw = window.localStorage.getItem(READ_STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

function saveReadIds(ids: Set<string>) {
  try {
    window.localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(Array.from(ids).slice(-200)));
  } catch {
    // ignore storage quota errors
  }
}

function formatRelativeTime(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  const diffSec = Math.max(0, Math.floor((Date.now() - dt.getTime()) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function mapTone(status: string, eventType: string): NotificationTone {
  const s = (status || "").toUpperCase();
  if (s === "ERROR" || eventType.endsWith("_FAILED")) return "danger";
  if (s === "WARN" || eventType.endsWith("_DENIED")) return "warning";
  if (s === "SUCCESS") return "success";
  return "info";
}

function mapHref(scope: "admin" | "labs", eventType: string): string {
  if (scope === "labs") {
    if (eventType === "CASE_PDF_UPLOAD_FAILED") return "/labs/upload-scans";
    return "/labs/scan-history";
  }
  if (eventType === "JUDGE_REPORT_CREATED") return "/admin/ai-accuracy";
  if (eventType === "PREDICTION_CREATED" || eventType === "PREDICTION_DELETED") {
    return "/admin/ai-prediction-logs";
  }
  if (eventType === "PATIENT_UPLOAD_CREATED" || eventType.startsWith("CASE_PDF_")) {
    return "/admin/reports-overview";
  }
  if (eventType.startsWith("USER_CREDENTIALS_")) return "/admin/users";
  return "/admin/system-activity-logs";
}

export function useLiveNotifications(scope: "admin" | "labs", pollMs = 15000) {
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/logs?limit=30`);
      if (!res.ok) return;
      const rows = (await res.json()) as EventLogRow[];
      if (!Array.isArray(rows)) return;

      const readIds = loadReadIds();
      const filtered =
        scope === "labs"
          ? rows.filter((r) => LABS_EVENT_TYPES.has(r.event_type))
          : rows.filter((r) => r.event_type !== "SERVER_STARTED");

      setNotifications(
        filtered.slice(0, 15).map((r) => {
          const id = `evt-${r.id}`;
          return {
            id,
            eventType: r.event_type,
            title: EVENT_TITLES[r.event_type] || r.event_type.replace(/_/g, " "),
            message: r.message,
            time: formatRelativeTime(r.created_at),
            unread: !readIds.has(id),
            tone: mapTone(r.status, r.event_type),
            href: mapHref(scope, r.event_type),
          };
        })
      );
    } catch {
      // silent fallback when backend is temporarily unreachable
    }
  }, [scope]);

  useEffect(() => {
    fetchNotifications();
    const timer = window.setInterval(fetchNotifications, pollMs);
    return () => window.clearInterval(timer);
  }, [fetchNotifications, pollMs]);

  const markRead = useCallback((id: string) => {
    const readIds = loadReadIds();
    readIds.add(id);
    saveReadIds(readIds);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => {
      const readIds = loadReadIds();
      prev.forEach((n) => readIds.add(n.id));
      saveReadIds(readIds);
      return prev.map((n) => ({ ...n, unread: false }));
    });
  }, []);

  return { notifications, markRead, markAllRead, refresh: fetchNotifications };
}
