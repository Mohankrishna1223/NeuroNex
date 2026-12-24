import {
  Activity,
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
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import type { AdminNotification } from "@/types/admin";

interface AdminHeaderProps {
  globalSearch: string;
  onGlobalSearchChange: (value: string) => void;
  notifications: AdminNotification[];
  onMarkAllRead: () => void;
  onNotificationClick: (notification: AdminNotification) => void;
  onMobileMenuToggle: () => void;
  onLogout: () => void;
}

const TONE_DOT: Record<AdminNotification["tone"], string> = {
  info: "bg-[#2563EB]",
  warning: "bg-amber-500",
  success: "bg-emerald-500",
  danger: "bg-rose-500",
};

export function AdminHeader({
  globalSearch,
  onGlobalSearchChange,
  notifications,
  onMarkAllRead,
  onNotificationClick,
  onMobileMenuToggle,
  onLogout,
}: AdminHeaderProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const adminName = user?.fullName || "System Admin";
  const adminCode = user?.userId || "admin001";
  const adminEmail = user?.email || "admin@neuronex.local";
  const adminInitials = adminName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "AD";
  const unreadCount = notifications.filter((n) => n.unread).length;

  const formattedDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#E5E9F2] bg-white px-4 sm:px-6">
      {/* Left: Mobile toggle + Greeting */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMobileMenuToggle}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5E9F2] text-[#172033] hover:bg-[#F5F7FA] lg:hidden"
          aria-label="Toggle navigation sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-[15px] font-semibold tracking-tight text-[#172033] sm:text-base">
            Welcome back, {adminName}
          </h1>
          <p className="hidden items-center gap-1.5 text-xs text-[#64748B] sm:flex">
            <Calendar className="h-3.5 w-3.5" />
            <span>{formattedDate}</span>
          </p>
        </div>
      </div>

      {/* Right: Global Search + Notifications + Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="relative hidden w-64 md:block xl:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <Input
            type="search"
            value={globalSearch}
            onChange={(e) => onGlobalSearchChange(e.target.value)}
            placeholder="Search Scan ID, Prediction ID..."
            aria-label="Global dashboard search"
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

        {/* Notifications Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E9F2] bg-white text-[#475569] transition-colors hover:bg-[#F5F7FA] hover:text-[#172033]"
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
                onClick={onMarkAllRead}
                disabled={unreadCount === 0}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2563EB] hover:underline disabled:opacity-40"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto py-1">
              {notifications.map((item) => (
                <DropdownMenuItem
                  key={item.id}
                  onClick={() => onNotificationClick(item)}
                  className={cn(
                    "flex cursor-pointer flex-col items-start gap-1 rounded-none border-b border-[#F1F5F9] px-3.5 py-2.5 last:border-0",
                    item.unread && "bg-[#EFF6FF]/55"
                  )}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#172033]">
                      <span
                        className={cn(
                          "h-2 w-2 shrink-0 rounded-full",
                          TONE_DOT[item.tone]
                        )}
                      />
                      {item.title}
                    </span>
                    <span className="shrink-0 text-[10px] text-[#64748B]">
                      {item.time}
                    </span>
                  </div>
                  <p className="pl-4 text-[11px] leading-snug text-[#5B6B82]">
                    {item.message}
                  </p>
                </DropdownMenuItem>
              ))}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Admin Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2 rounded-lg border border-[#E5E9F2] bg-white px-2 py-1 text-left transition-colors hover:bg-[#F5F7FA]"
            >
              <Avatar className="h-7 w-7">
                <AvatarFallback className="bg-[#101D35] text-[11px] font-semibold text-white">
                  {adminInitials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden leading-tight sm:block">
                <p className="text-xs font-semibold text-[#172033]">
                  {adminName}
                </p>
                <p className="text-[10px] text-[#64748B]">{adminCode}</p>
              </div>
              <ChevronDown className="hidden h-3.5 w-3.5 text-[#64748B] sm:block" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel className="text-xs">
              <p className="font-semibold text-[#172033]">{adminName}</p>
              <p className="font-normal text-[#64748B]">{adminEmail}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => navigate("/admin/profile")}
              className="cursor-pointer gap-2 text-xs"
            >
              <UserCircle2 className="h-4 w-4 text-[#64748B]" />
              Profile & Settings
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => navigate("/admin/system-activity-logs")}
              className="cursor-pointer gap-2 text-xs"
            >
              <Activity className="h-4 w-4 text-[#64748B]" />
              System Activity Logs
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
  );
}
