import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AdminHeader } from "@/components/header/AdminHeader";
import { AdminSidebar } from "@/components/sidebar/AdminSidebar";
import { INITIAL_NOTIFICATIONS } from "@/data/adminMockData";
import type { AdminNotification } from "@/types/admin";

interface AdminLayoutProps {
  children: React.ReactNode;
  globalSearch: string;
  onGlobalSearchChange: (value: string) => void;
  onLogout: () => void;
}

export function AdminLayout({
  children,
  globalSearch,
  onGlobalSearchChange,
  onLogout,
}: AdminLayoutProps) {
  const navigate = useNavigate();
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<AdminNotification[]>(
    INITIAL_NOTIFICATIONS
  );

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  const handleNotificationClick = (item: AdminNotification) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
    );
    navigate(item.href);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#172033]">
      <AdminSidebar
        expanded={sidebarExpanded}
        onExpandChange={setSidebarExpanded}
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
        onLogout={onLogout}
      />

      <div className="flex min-h-screen flex-col lg:pl-[72px]">
        <AdminHeader
          globalSearch={globalSearch}
          onGlobalSearchChange={onGlobalSearchChange}
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
          onNotificationClick={handleNotificationClick}
          onMobileMenuToggle={() => setMobileMenuOpen((prev) => !prev)}
          onLogout={onLogout}
        />

        <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-5 sm:px-6 sm:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
