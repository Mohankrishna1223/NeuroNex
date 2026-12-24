import { useState } from "react";
import {
  Bell,
  Calendar,
  CheckCheck,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  UserCircle2,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { LabsSidebar } from "@/components/sidebar/LabsSidebar";
import { useAuth } from "@/context/AuthContext";
import { useLiveNotifications } from "@/lib/notifications";
import { cn } from "@/lib/utils";
import type { LabsNotificationItem } from "@/types/labsDashboard";

interface LabsLayoutProps {
  children: React.ReactNode;
  onLogout: () => void;
  globalSearch?: string;
  onGlobalSearchChange?: (value: string) => void;
  notifications?: LabsNotificationItem[];
  onMarkRead?: (id: string) => void;
  onMarkAllRead?: () => void;
}

const TONE_DOT: Record<LabsNotificationItem["tone"], string> = {
  info: "bg-[#2563EB]",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-rose-500",
};

export function LabsLayout({
  children,
  onLogout,
  globalSearch = "",
  onGlobalSearchChange,
}: LabsLayoutProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const labName = user?.fullName || "MRI Imaging Lab";
  const labCode = user?.userId || "labs001";
  const labEmail = user?.email || "";
  const labInitials = labName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "LB";
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { notifications, markRead, markAllRead } = useLiveNotifications("labs");
  const unreadCount = notifications.filter((n) => n.unread).length;

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#172033]">
      <LabsSidebar
        expanded={sidebarExpanded}
        onExpandChange={setSidebarExpanded}
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
        onLogout={onLogout}
      />

      <div className="flex min-h-screen flex-col lg:pl-[72px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#E5E9F2] bg-white px-4 sm:px-6">
          {/* Left: Greeting + Lab info */}
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((p) => !p)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5E9F2] text-[#172033] hover:bg-[#F5F7FA] lg:hidden"
              aria-label="Toggle sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#172033] sm:text-[15px]">
                Welcome Back, {labName}
              </p>
              <p className="hidden items-center gap-1.5 text-[11px] text-[#64748B] sm:flex">
                <span className="font-medium text-[#334155]">{labCode}</span>
                {labEmail && (
                  <>
                    <span>•</span>
                    <span>{labEmail}</span>
                  </>
                )}
                <span>•</span>
                <Calendar className="h-3 w-3" />
                <span>{currentDate}</span>
              </p>
            </div>
          </div>

          {/* Right: Search + Notifications + Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            {onGlobalSearchChange && (
              <div className="relative hidden w-56 md:block xl:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <Input
                  type="search"
                  value={globalSearch}
                  onChange={(e) => onGlobalSearchChange(e.target.value)}
                  placeholder="Search Scan ID or Patient ID..."
                  aria-label="Global Labs search"
                  className="h-9 bg-[#F5F7FA] pl-9 pr-8 text-xs focus-visible:bg-white"
                />
                {globalSearch && (
                  <button
                    type="button"
                    onClick={() => onGlobalSearchChange("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#172033]"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}

            {/* Notification Bell Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label={`Notifications (${unreadCount} unread)`}
                  className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E9F2] bg-white text-[#475569] hover:bg-[#F5F7FA]"
                >
                  <Bell className="h-[18px] w-[18px]" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 p-0">
                <div className="flex items-center justify-between border-b border-[#E5E9F2] px-3.5 py-2.5">
                  <DropdownMenuLabel className="p-0 text-xs font-semibold text-[#172033]">
                    Notifications ({unreadCount} unread)
                  </DropdownMenuLabel>
                  <button
                    type="button"
                    onClick={markAllRead}
                    disabled={unreadCount === 0}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2563EB] hover:underline disabled:opacity-40"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto py-1">
                  {notifications.length === 0 ? (
                    <p className="px-3.5 py-5 text-center text-[11px] text-[#64748B]">
                      No scan notifications yet.
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <DropdownMenuItem
                        key={n.id}
                        onClick={() => {
                          markRead(n.id);
                          navigate(n.href);
                        }}
                        className={cn(
                          "flex cursor-pointer flex-col items-start gap-1 rounded-none border-b border-[#F1F5F9] px-3.5 py-2.5 last:border-0",
                          n.unread && "bg-[#EFF6FF]/55"
                        )}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#172033]">
                            <span
                              className={cn(
                                "h-2 w-2 rounded-full",
                                TONE_DOT[n.tone]
                              )}
                            />
                            {n.title}
                          </span>
                          <span className="text-[10px] text-[#64748B]">
                            {n.time}
                          </span>
                        </div>
                        <p className="pl-4 text-[11px] text-[#5B6B82]">
                          {n.message}
                        </p>
                      </DropdownMenuItem>
                    ))
                  )}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-lg border border-[#E5E9F2] bg-white px-2 py-1 hover:bg-[#F5F7FA]"
                >
                  <Avatar className="h-7 w-7">
                    <AvatarFallback className="bg-[#101D35] text-[11px] font-semibold text-white">
                      {labInitials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden text-left leading-tight sm:block">
                    <p className="text-xs font-semibold text-[#172033]">
                      {labName}
                    </p>
                    <p className="text-[10px] text-[#64748B]">{labCode}</p>
                  </div>
                  <ChevronDown className="hidden h-3.5 w-3.5 text-[#64748B] sm:block" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="text-xs">
                  <p className="font-semibold text-[#172033]">{labName}</p>
                  <p className="font-normal text-[#64748B]">
                    {labEmail || labCode}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => navigate("/labs/profile")}
                  className="cursor-pointer gap-2 text-xs"
                >
                  <UserCircle2 className="h-4 w-4 text-[#64748B]" />
                  My Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={onLogout}
                  className="cursor-pointer gap-2 text-xs text-rose-600 focus:bg-rose-50 focus:text-rose-700"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6 sm:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
