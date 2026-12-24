import { Menu, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { NotificationDropdown } from "@/components/header/NotificationDropdown";
import { ProfileDropdown } from "@/components/header/ProfileDropdown";
import type { NavItemId, NotificationItem } from "@/types/dashboard";

interface HeaderProps {
  title?: string;
  subtitle?: string;
  searchPlaceholder?: string;
  extraActions?: React.ReactNode;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenMobileMenu: () => void;
  notifications: NotificationItem[];
  onMarkAsRead: (id: string) => void;
  onMarkAllRead: () => void;
  onSelectNotification: (item: NotificationItem) => void;
  onProfileAction: (action: NavItemId | "preferences") => void;
}

export function Header({
  title = "Radiologist Dashboard",
  subtitle = "Brain MRI review queue, AI triage summaries, and reporting status.",
  searchPlaceholder = "Search patient, ID, or scan...",
  extraActions,
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
  notifications,
  onMarkAsRead,
  onMarkAllRead,
  onSelectNotification,
  onProfileAction,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex h-auto min-h-16 flex-wrap items-center justify-between gap-3 border-b border-[#E5E9F2] bg-white/95 px-4 py-3 backdrop-blur-sm sm:px-6 lg:flex-nowrap lg:py-0">
      {/* Left: Mobile toggle + Heading */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5E9F2] bg-white text-[#475569] transition-colors hover:bg-[#F5F7FA] hover:text-[#172033] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold tracking-tight text-[#172033] sm:text-[19px]">
            {title}
          </h1>
          <p className="truncate text-xs text-[#64748B]">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Right: Search + Notifications + Profile */}
      <div className="flex w-full items-center justify-end gap-2.5 sm:gap-3 lg:w-auto">
        <div className="relative flex-1 sm:max-w-[280px] lg:w-[270px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-9 bg-[#F8FAFC] pl-9 pr-8 text-[13px] focus-visible:bg-white"
            aria-label="Search MRI records"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#94A3B8] hover:text-[#475569]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {extraActions}

        <NotificationDropdown
          notifications={notifications}
          onMarkAsRead={onMarkAsRead}
          onMarkAllRead={onMarkAllRead}
          onSelectNotification={onSelectNotification}
        />

        <div className="hidden h-6 w-px bg-[#E5E9F2] sm:block" />

        <ProfileDropdown onAction={onProfileAction} />
      </div>
    </header>
  );
}
