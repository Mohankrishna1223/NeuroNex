import { useState } from "react";
import { Header } from "@/components/header/Header";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { Sidebar } from "@/components/sidebar/Sidebar";
import type { NavItemId, NotificationItem } from "@/types/dashboard";

interface DashboardLayoutProps {
  headerTitle?: string;
  headerSubtitle?: string;
  searchPlaceholder?: string;
  headerExtraActions?: React.ReactNode;
  activeNav: NavItemId;
  onSelectNav: (id: NavItemId) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  notifications: NotificationItem[];
  onMarkAsRead: (id: string) => void;
  onMarkAllRead: () => void;
  onSelectNotification: (item: NotificationItem) => void;
  onProfileAction: (action: NavItemId | "preferences") => void;
  pendingCount: number;
  flaggedCount: number;
  children: React.ReactNode;
}

export function DashboardLayout({
  headerTitle,
  headerSubtitle,
  searchPlaceholder,
  headerExtraActions,
  activeNav,
  onSelectNav,
  searchQuery,
  onSearchChange,
  notifications,
  onMarkAsRead,
  onMarkAllRead,
  onSelectNotification,
  onProfileAction,
  pendingCount,
  flaggedCount,
  children,
}: DashboardLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-[100dvh] bg-[#F5F7FA] text-[#172033]">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={onSelectNav}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        pendingCount={pendingCount}
        flaggedCount={flaggedCount}
      />

      <div className="flex min-h-[100dvh] flex-col lg:pl-[72px]">
        <Header
          title={headerTitle}
          subtitle={headerSubtitle}
          searchPlaceholder={searchPlaceholder}
          extraActions={headerExtraActions}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          onOpenMobileMenu={() => setMobileOpen(true)}
          notifications={notifications}
          onMarkAsRead={onMarkAsRead}
          onMarkAllRead={onMarkAllRead}
          onSelectNotification={onSelectNotification}
          onProfileAction={onProfileAction}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-3.5 py-4 pb-24 sm:px-6 sm:py-6 lg:pb-6">
          {children}
        </main>
      </div>

      <MobileBottomNav
        activeNav={activeNav}
        onSelectNav={onSelectNav}
        pendingCount={pendingCount}
        flaggedCount={flaggedCount}
      />
    </div>
  );
}
