import {
  Activity,
  ClipboardList,
  FileText,
  LayoutDashboard,
  ScanEye,
} from "lucide-react";
import { useAppNavigation } from "@/context/NavigationContext";
import { cn } from "@/lib/utils";
import type { NavItemId } from "@/types/dashboard";

interface MobileBottomNavProps {
  activeNav: NavItemId;
  onSelectNav: (id: NavItemId) => void;
  pendingCount: number;
  flaggedCount: number;
}

const MOBILE_TABS: Array<{
  id: NavItemId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  dot?: "pending" | "flagged";
}> = [
  { id: "dashboard", label: "Home", icon: LayoutDashboard },
  {
    id: "assigned-scans",
    label: "Scans",
    icon: ClipboardList,
    dot: "pending",
  },
  { id: "scan-review", label: "Review", icon: ScanEye },
  { id: "ai-analysis", label: "AI", icon: Activity, dot: "flagged" },
  { id: "reports", label: "Reports", icon: FileText },
];

export function MobileBottomNav({
  activeNav,
  onSelectNav,
  pendingCount,
  flaggedCount,
}: MobileBottomNavProps) {
  const navigation = useAppNavigation();

  const handleTap = (id: NavItemId) => {
    if (navigation) {
      navigation.handleSidebarNav(id, onSelectNav);
    } else {
      onSelectNav(id);
    }
  };

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="mobile-bottom-nav safe-pb fixed inset-x-0 bottom-0 z-30 border-t border-[#E2E8F0] bg-white/95 shadow-[0_-4px_16px_rgba(16,29,53,0.06)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeNav === tab.id;
          const showDot =
            (tab.dot === "pending" && pendingCount > 0) ||
            (tab.dot === "flagged" && flaggedCount > 0);

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTap(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className="relative flex flex-col items-center justify-center gap-0.5 transition-transform active:scale-95"
            >
              <span
                className={cn(
                  "relative flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                  isActive
                    ? "bg-[#2563EB]/12 text-[#2563EB]"
                    : "text-[#64748B]"
                )}
              >
                <Icon className="h-[19px] w-[19px]" />
                {showDot && (
                  <span
                    className={cn(
                      "absolute right-2.5 top-0.5 h-2 w-2 rounded-full ring-2 ring-white",
                      tab.dot === "flagged" ? "bg-rose-500" : "bg-amber-500"
                    )}
                  />
                )}
              </span>
              <span
                className={cn(
                  "text-[10.5px] leading-none",
                  isActive
                    ? "font-semibold text-[#2563EB]"
                    : "font-medium text-[#64748B]"
                )}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
