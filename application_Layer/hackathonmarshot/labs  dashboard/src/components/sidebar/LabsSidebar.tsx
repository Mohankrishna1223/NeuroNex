import {
  Brain,
  History,
  LayoutDashboard,
  LogOut,
  Send,
  UploadCloud,
  UserCircle2,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

const LABS_NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", to: "/labs/dashboard", icon: LayoutDashboard },
  { label: "Upload MRI Scans", to: "/labs/upload-scans", icon: UploadCloud },
  { label: "Scan History", to: "/labs/scan-history", icon: History },
  { label: "Submitted Scans", to: "/labs/submitted-scans", icon: Send },
  { label: "Profile", to: "/labs/profile", icon: UserCircle2 },
];

interface LabsSidebarProps {
  expanded: boolean;
  onExpandChange: (expanded: boolean) => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
  onLogout: () => void;
}

export function LabsSidebar({
  expanded,
  onExpandChange,
  mobileOpen,
  onMobileClose,
  onLogout,
}: LabsSidebarProps) {
  return (
    <>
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
        aria-label="Labs navigation sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-[#101D35] text-slate-200 transition-[width,transform] duration-200 ease-out",
          "w-[252px]",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0",
          expanded ? "lg:w-[252px] lg:shadow-xl" : "lg:w-[72px]"
        )}
      >
        {/* Brand */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white">
              <Brain className="h-5 w-5" />
            </div>
            <div className={cn("min-w-0", !expanded && "lg:hidden")}>
              <p className="truncate text-sm font-semibold text-white">
                Brain MRI Labs
              </p>
              <p className="truncate text-[10.5px] text-slate-400">
                Scan Upload Portal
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

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {LABS_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onMobileClose}
                title={item.label}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-lg px-2.5 py-2.5 text-[13px] font-medium transition-colors",
                    isActive
                      ? "bg-[#2563EB] text-white"
                      : "text-slate-300 hover:bg-white/10 hover:text-white",
                    !expanded && "lg:justify-center lg:px-0"
                  )
                }
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span className={cn("truncate", !expanded && "lg:hidden")}>
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </nav>

        {/* Logout */}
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
