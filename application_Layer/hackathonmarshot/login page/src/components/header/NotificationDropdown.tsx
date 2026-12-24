import { AlertTriangle, Bell, CheckCheck, FileCheck2, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { NotificationItem } from "@/types/dashboard";

interface NotificationDropdownProps {
  notifications: NotificationItem[];
  onMarkAsRead: (id: string) => void;
  onMarkAllRead: () => void;
  onSelectNotification: (item: NotificationItem) => void;
}

const SEVERITY_STYLES: Record<
  NotificationItem["severity"],
  { icon: React.ComponentType<{ className?: string }>; bg: string; fg: string }
> = {
  critical: {
    icon: AlertTriangle,
    bg: "bg-rose-50",
    fg: "text-rose-600",
  },
  warning: {
    icon: AlertTriangle,
    bg: "bg-amber-50",
    fg: "text-amber-600",
  },
  info: {
    icon: Info,
    bg: "bg-blue-50",
    fg: "text-blue-600",
  },
  success: {
    icon: FileCheck2,
    bg: "bg-emerald-50",
    fg: "text-emerald-600",
  },
};

export function NotificationDropdown({
  notifications,
  onMarkAsRead,
  onMarkAllRead,
  onSelectNotification,
}: NotificationDropdownProps) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative h-9 w-9 border-[#E5E9F2] bg-white text-[#475569] hover:text-[#172033]"
          aria-label={`Notifications (${unreadCount} unread)`}
        >
          <Bell className="h-[18px] w-[18px]" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold tabular-nums text-white ring-2 ring-white">
              {unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-[340px] p-0 sm:w-[370px]">
        <div className="flex items-center justify-between px-4 py-3">
          <DropdownMenuLabel className="p-0 text-sm font-semibold text-[#172033]">
            Notifications
            {unreadCount > 0 && (
              <span className="ml-2 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium tabular-nums text-blue-700">
                {unreadCount} new
              </span>
            )}
          </DropdownMenuLabel>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8]"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </button>
          )}
        </div>
        <DropdownMenuSeparator className="m-0" />

        <div className="max-h-[340px] divide-y divide-[#F1F5F9] overflow-y-auto">
          {notifications.map((item) => {
            const style = SEVERITY_STYLES[item.severity];
            const Icon = style.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onMarkAsRead(item.id);
                  onSelectNotification(item);
                }}
                className={cn(
                  "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[#F8FAFC]",
                  !item.read && "bg-[#EFF6FF]/45"
                )}
              >
                <div
                  className={cn(
                    "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                    style.bg,
                    style.fg
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className={cn(
                        "truncate text-[13px]",
                        item.read
                          ? "font-medium text-[#334155]"
                          : "font-semibold text-[#172033]"
                      )}
                    >
                      {item.title}
                    </p>
                    {!item.read && (
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#2563EB]" />
                    )}
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                    {item.description}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-[#94A3B8]">
                    {item.timestamp}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
