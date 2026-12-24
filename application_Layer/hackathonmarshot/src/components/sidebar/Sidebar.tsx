import { useState } from "react";
import {
  Brain,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  ScanEye,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useAppNavigation } from "@/context/NavigationContext";
import { cn } from "@/lib/utils";
import type { NavItemId } from "@/types/dashboard";

interface SidebarProps {
  activeNav: NavItemId;
  onSelectNav: (id: NavItemId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  pendingCount: number;
  flaggedCount: number;
}

interface NavDefinition {
  id: NavItemId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: "pending" | "flagged";
}

const PRIMARY_NAV_ITEMS: NavDefinition[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  {
    id: "assigned-scans",
    label: "Assigned Scans",
    icon: ClipboardList,
    badge: "pending",
  },
  { id: "scan-review", label: "Scan Review", icon: ScanEye },
  { id: "reports", label: "Availability", icon: CalendarDays },
  { id: "patients", label: "Patients", icon: Users },
];

const ACCOUNT_NAV_ITEMS: NavDefinition[] = [
  { id: "profile", label: "Profile", icon: UserCircle },
  { id: "logout", label: "Logout", icon: LogOut },
];

export function Sidebar({
  activeNav,
  onSelectNav,
  mobileOpen,
  onCloseMobile,
  pendingCount,
  flaggedCount,
}: SidebarProps) {
  const navigation = useAppNavigation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const docName = user?.fullName || "Radiologist";
  const docCode = user?.userId || "doc001";
  const docDept = user?.department || "Diagnostic Radiology";
  const docInitials =
    docName
      .replace(/^Dr\.?\s*/i, "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("") || "DR";
  const [isHovered, setIsHovered] = useState(false);

  const handleSelect = (id: NavItemId) => {
    if (id === "logout") {
      logout();
      onCloseMobile();
      navigate("/login", { replace: true });
      return;
    }
    if (navigation) {
      navigation.handleSidebarNav(id, onSelectNav);
    } else {
      onSelectNav(id);
    }
    onCloseMobile();
  };

  const renderBadge = (type: "pending" | "flagged" | undefined, collapsed: boolean) => {
    if (type === "pending" && pendingCount > 0) {
      return collapsed ? (
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-amber-400 ring-2 ring-[#101D35]" />
      ) : (
        <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium tabular-nums text-slate-200">
          {pendingCount}
        </span>
      );
    }
    if (type === "flagged" && flaggedCount > 0) {
      return collapsed ? (
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-400 ring-2 ring-[#101D35]" />
      ) : (
        <span className="ml-auto rounded-full bg-rose-500/20 px-2 py-0.5 text-[11px] font-medium tabular-nums text-rose-200">
          {flaggedCount}
        </span>
      );
    }
    return null;
  };

  const renderSidebarContent = (collapsed: boolean) => (
    <div className="flex h-full flex-col overflow-hidden bg-[#101D35] text-slate-200">
      {/* Brand header */}
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-white/10",
          collapsed ? "justify-center px-3" : "justify-between px-5"
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-sm">
            <Brain className="h-5 w-5" />
          </div>
          {!collapsed && (
            <div className="min-w-0 leading-tight">
              <p className="truncate whitespace-nowrap text-[13.5px] font-semibold text-white">
                NeuroNex
              </p>
              <p className="truncate whitespace-nowrap text-[11px] font-medium text-slate-400">
                Clinical Assistant
              </p>
            </div>
          )}
        </div>
        {!collapsed && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Radiologist Profile Summary */}
      <div className={cn("border-b border-white/10 py-4", collapsed ? "px-3" : "px-4")}>
        <div
          title={collapsed ? `${docName} — ${docDept}` : undefined}
          className={cn(
            "flex items-center rounded-lg bg-white/[0.05] ring-1 ring-white/[0.06]",
            collapsed ? "justify-center p-2" : "gap-3 px-3 py-2.5"
          )}
        >
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-xs font-semibold text-white">
            {docInitials}
            {collapsed && (
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#101D35]" />
            )}
          </div>
          {!collapsed && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate whitespace-nowrap text-[13px] font-semibold text-white">
                  {docName}
                </p>
                <p className="truncate whitespace-nowrap text-[11px] text-slate-400">
                  {docDept}
                </p>
              </div>
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-emerald-400"
                title="Active"
              />
            </>
          )}
        </div>
      </div>

      {/* Primary Navigation */}
      <nav
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
        aria-label="Main navigation"
      >
        {!collapsed && (
          <p className="mb-2 whitespace-nowrap px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400/80">
            Clinical Workspace
          </p>
        )}
        {PRIMARY_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? "page" : undefined}
              title={collapsed ? item.label : undefined}
              className={cn(
                "relative flex w-full items-center rounded-lg py-2.5 text-[13px] font-medium transition-colors",
                collapsed ? "justify-center px-2" : "gap-3 px-3",
                isActive
                  ? "bg-[#2563EB] text-white shadow-sm"
                  : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "h-[18px] w-[18px] shrink-0",
                  isActive ? "text-white" : "text-slate-400"
                )}
              />
              {!collapsed && (
                <span className="truncate whitespace-nowrap">{item.label}</span>
              )}
              {renderBadge(item.badge, collapsed)}
            </button>
          );
        })}

        <div className="my-4 border-t border-white/10" />

        {!collapsed && (
          <p className="mb-2 whitespace-nowrap px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400/80">
            Account
          </p>
        )}
        {ACCOUNT_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeNav === item.id;
          const isLogout = item.id === "logout";
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex w-full items-center rounded-lg py-2.5 text-[13px] font-medium transition-colors",
                collapsed ? "justify-center px-2" : "gap-3 px-3",
                isActive && !isLogout
                  ? "bg-[#2563EB] text-white shadow-sm"
                  : isLogout
                    ? "text-slate-300 hover:bg-rose-500/15 hover:text-rose-200"
                    : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "h-[18px] w-[18px] shrink-0",
                  isActive && !isLogout ? "text-white" : "text-slate-400"
                )}
              />
              {!collapsed && (
                <span className="truncate whitespace-nowrap">{item.label}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Metadata */}
      <div
        className={cn(
          "shrink-0 border-t border-white/10 py-3.5",
          collapsed ? "px-2 text-center" : "px-5"
        )}
      >
        {collapsed ? (
          <p
            className="font-mono text-[10px] font-semibold text-emerald-400"
            title={`${docDept} · ID: ${docCode}`}
          >
            LIVE
          </p>
        ) : (
          <>
            <p className="truncate whitespace-nowrap text-[11px] font-medium text-slate-400">
              {docDept}
            </p>
            <p className="mt-0.5 truncate whitespace-nowrap text-[10px] text-slate-500">
              ID: {docCode} · Connected to Supabase
            </p>
          </>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Hover-to-Expand Sidebar (minimized when mouse leaves) */}
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setIsHovered(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsHovered(false);
          }
        }}
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden transition-[width,box-shadow] duration-200 ease-out lg:block",
          isHovered ? "w-[260px] shadow-2xl" : "w-[72px]"
        )}
        aria-label="Desktop navigation sidebar"
      >
        {renderSidebarContent(!isHovered)}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#101D35]/60 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Mobile Slide-Over Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[264px] transform transition-transform duration-200 ease-out lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
        aria-label="Mobile sidebar"
      >
        {renderSidebarContent(false)}
      </aside>
    </>
  );
}
