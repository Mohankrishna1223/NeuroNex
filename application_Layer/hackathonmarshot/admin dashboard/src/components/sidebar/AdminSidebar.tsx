import {
  Activity,
  BarChart3,
  Brain,
  Cpu,
  FileBarChart2,
  FlaskConical,
  Hash,
  LayoutDashboard,
  LogOut,
  ScanLine,
  ShieldCheck,
  Stethoscope,
  UserCircle2,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import type { AdminRoutePath } from "@/types/admin";

interface NavItem {
  label: string;
  to: AdminRoutePath;
  icon: React.ComponentType<{ className?: string }>;
}

const ADMIN_NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", to: "/admin/dashboard", icon: LayoutDashboard },
  { label: "AI Analytics", to: "/admin/ai-analytics", icon: BarChart3 },
  { label: "AI Prediction Logs", to: "/admin/ai-prediction-logs", icon: Cpu },
  {
    label: "AI Accuracy & Success Rate",
    to: "/admin/ai-accuracy",
    icon: ShieldCheck,
  },
  {
    label: "Labs Registration",
    to: "/admin/labs-registration",
    icon: FlaskConical,
  },
  {
    label: "Radiologist Registration",
    to: "/admin/radiologist-registration",
    icon: Stethoscope,
  },
  {
    label: "Scan ID Management",
    to: "/admin/scan-id-management",
    icon: Hash,
  },
  { label: "Scan Management", to: "/admin/scan-management", icon: ScanLine },
  {
    label: "Reports Overview",
    to: "/admin/reports-overview",
    icon: FileBarChart2,
  },
  {
    label: "System Activity Logs",
    to: "/admin/system-activity-logs",
    icon: Activity,
  },
  { label: "Profile", to: "/admin/profile", icon: UserCircle2 },
];

interface AdminSidebarProps {
  expanded: boolean;
  onExpandChange: (expanded: boolean) => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
  onLogout: () => void;
}

export function AdminSidebar({
  expanded,
  onExpandChange,
  mobileOpen,
  onMobileClose,
  onLogout,
}: AdminSidebarProps) {
  return (
    <>
      {/* Mobile / Tablet Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0B1528]/55 lg:hidden"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      <aside
        onMouseEnter={() => onExpandChange(true)}
        onMouseLeave={() => onExpandChange(false)}
        aria-label="Admin navigation sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-[#101D35] text-slate-200 transition-[width,transform] duration-200 ease-out",
          // Mobile drawer
          "w-[260px]",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          // Desktop hover-to-expand
          "lg:translate-x-0",
          expanded ? "lg:w-[260px] lg:shadow-xl" : "lg:w-[72px]"
        )}
      >
        {/* Brand Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white">
              <Brain className="h-5 w-5" />
            </div>
            <div
              className={cn(
                "min-w-0 transition-opacity duration-150",
                expanded ? "lg:opacity-100" : "lg:hidden lg:opacity-0"
              )}
            >
              <p className="truncate text-sm font-semibold text-white">
                Brain MRI Admin
              </p>
              <p className="truncate text-[10.5px] text-slate-400">
                Review Assistant
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onMobileClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onMobileClose}
                title={item.label}
                className={({ isActive }) =>
                  cn(
                    "group flex items-center gap-3 rounded-lg px-2.5 py-2.5 text-[13px] font-medium transition-colors",
                    isActive
                      ? "bg-[#2563EB] text-white"
                      : "text-slate-300 hover:bg-white/10 hover:text-white",
                    !expanded && "lg:justify-center lg:px-0"
                  )
                }
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span
                  className={cn(
                    "truncate whitespace-nowrap",
                    !expanded && "lg:hidden"
                  )}
                >
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </nav>

        {/* Logout Action */}
        <div className="shrink-0 border-t border-white/10 p-3">
          <button
            type="button"
            onClick={() => {
              onMobileClose();
              onLogout();
            }}
            title="Logout"
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-[13px] font-medium text-slate-300 transition-colors hover:bg-rose-500/15 hover:text-rose-200",
              !expanded && "lg:justify-center lg:px-0"
            )}
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            <span className={cn("truncate", !expanded && "lg:hidden")}>
              Logout
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
