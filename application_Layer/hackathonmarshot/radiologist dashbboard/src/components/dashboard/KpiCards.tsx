import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FolderKanban,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { KpiFilterKey } from "@/types/dashboard";

interface KpiCardsProps {
  totalAssigned: number;
  pendingReviews: number;
  reportsCompleted: number;
  aiFlaggedCases: number;
  activeFilter: KpiFilterKey;
  onSelectFilter: (key: KpiFilterKey) => void;
}

interface KpiDefinition {
  key: KpiFilterKey;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
  accentBar: string;
  activeRing: string;
  indicatorText: string;
  indicatorClass: string;
}

export function KpiCards({
  totalAssigned,
  pendingReviews,
  reportsCompleted,
  aiFlaggedCases,
  activeFilter,
  onSelectFilter,
}: KpiCardsProps) {
  const completionPct =
    totalAssigned > 0 ? Math.round((reportsCompleted / totalAssigned) * 100) : 0;

  const cards: Array<KpiDefinition & { value: number }> = [
    {
      key: "all",
      label: "Assigned Scans",
      value: totalAssigned,
      subtitle: "Current active worklist",
      icon: FolderKanban,
      iconBg: "bg-blue-50",
      iconColor: "text-[#2563EB]",
      accentBar: "bg-[#2563EB]",
      activeRing: "ring-2 ring-[#2563EB]/30 border-[#2563EB]",
      indicatorText: "100% synced",
      indicatorClass: "text-[#2563EB] bg-blue-50",
    },
    {
      key: "pending",
      label: "Pending Reviews",
      value: pendingReviews,
      subtitle: "Awaiting initial read",
      icon: Clock,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      accentBar: "bg-amber-500",
      activeRing: "ring-2 ring-amber-500/30 border-amber-500",
      indicatorText: "Action needed",
      indicatorClass: "text-amber-700 bg-amber-50",
    },
    {
      key: "completed",
      label: "Reports Completed",
      value: reportsCompleted,
      subtitle: "Signed & delivered",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      accentBar: "bg-emerald-500",
      activeRing: "ring-2 ring-emerald-500/30 border-emerald-500",
      indicatorText: `${completionPct}% of queue`,
      indicatorClass: "text-emerald-700 bg-emerald-50",
    },
    {
      key: "flagged",
      label: "AI Flagged Cases",
      value: aiFlaggedCases,
      subtitle: "Priority verification",
      icon: AlertTriangle,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-600",
      accentBar: "bg-rose-500",
      activeRing: "ring-2 ring-rose-500/30 border-rose-500",
      indicatorText: "Review first",
      indicatorClass: "text-rose-700 bg-rose-50",
    },
  ];

  return (
    <section
      aria-label="Key clinical metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeFilter === card.key && card.key !== "all";
        const isAllSelected = activeFilter === "all" && card.key === "all";
        const pct =
          totalAssigned > 0
            ? Math.min(100, Math.round((card.value / totalAssigned) * 100))
            : 0;

        return (
          <Card
            key={card.key}
            role="button"
            tabIndex={0}
            aria-pressed={isActive || isAllSelected}
            onClick={() =>
              onSelectFilter(activeFilter === card.key ? "all" : card.key)
            }
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectFilter(activeFilter === card.key ? "all" : card.key);
              }
            }}
            className={cn(
              "group cursor-pointer select-none p-5 transition-all hover:border-[#CBD5E1] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40",
              isActive && card.activeRing
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[13px] font-medium text-[#5B6B82]">
                  {card.label}
                </p>
                <p className="mt-2 text-3xl font-bold leading-none tracking-tight tabular-nums text-[#172033]">
                  {card.value}
                </p>
              </div>
              <div
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                  card.iconBg,
                  card.iconColor
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <span className="truncate text-xs text-[#64748B]">
                {card.subtitle}
              </span>
              <span
                className={cn(
                  "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums",
                  card.indicatorClass
                )}
              >
                {card.indicatorText}
              </span>
            </div>

            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#EEF2F7]">
              <div
                className={cn("h-full rounded-full transition-all", card.accentBar)}
                style={{ width: `${card.key === "all" ? 100 : pct}%` }}
              />
            </div>
          </Card>
        );
      })}
    </section>
  );
}
