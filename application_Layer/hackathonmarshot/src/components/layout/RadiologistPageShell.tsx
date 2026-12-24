import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { useAppNavigation } from "@/context/NavigationContext";
import { useLiveNotifications } from "@/lib/notifications";
import type { NavItemId, NotificationItem } from "@/types/dashboard";

interface RadiologistPageShellProps {
  activeNav: NavItemId;
  headerTitle: string;
  headerSubtitle: string;
  searchPlaceholder?: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  pendingCount: number;
  flaggedCount: number;
  children: React.ReactNode;
}

export function RadiologistPageShell({
  activeNav,
  headerTitle,
  headerSubtitle,
  searchPlaceholder = "Search Case ID, Patient, or Class...",
  searchQuery,
  onSearchChange,
  pendingCount,
  flaggedCount,
  children,
}: RadiologistPageShellProps) {
  const navigate = useNavigate();
  const nav = useAppNavigation();
  const { logout } = useAuth();
  const { notifications, markRead, markAllRead } = useLiveNotifications("admin");

  const mappedNotifications: NotificationItem[] = notifications.map((n) => ({
    id: n.id,
    title: n.title,
    description: n.message,
    timestamp: n.time,
    read: !n.unread,
    severity:
      n.tone === "danger"
        ? "critical"
        : n.tone === "warning"
          ? "warning"
          : n.tone === "success"
            ? "success"
            : "info",
  }));

  const handleSelectNav = (id: NavItemId) => {
    if (id === "logout") {
      logout();
      navigate("/login", { replace: true });
      return;
    }
    if (nav) {
      nav.handleSidebarNav(id, () => navigate(`/radiologist/${id}`));
    } else {
      navigate(`/radiologist/${id}`);
    }
  };

  return (
    <DashboardLayout
      activeNav={activeNav}
      headerTitle={headerTitle}
      headerSubtitle={headerSubtitle}
      searchPlaceholder={searchPlaceholder}
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      onSelectNav={handleSelectNav}
      notifications={mappedNotifications}
      onMarkAsRead={markRead}
      onMarkAllRead={markAllRead}
      onSelectNotification={(item) => {
        markRead(item.id);
        handleSelectNav("assigned-scans");
      }}
      onProfileAction={(action) => {
        if (action === "logout") {
          logout();
          navigate("/login", { replace: true });
        } else if (action === "preferences") {
          handleSelectNav("profile");
        } else {
          handleSelectNav(action);
        }
      }}
      pendingCount={pendingCount}
      flaggedCount={flaggedCount}
    >
      {children}
    </DashboardLayout>
  );
}
