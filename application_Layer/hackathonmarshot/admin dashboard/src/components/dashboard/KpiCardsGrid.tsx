import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Cpu,
  FlaskConical,
  ScanLine,
  Stethoscope,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { KpiStat } from "@/types/admin";

interface KpiCardsGridProps {
  stats: KpiStat[];
}

const ICON_MAP: Record<
  KpiStat["iconKey"],
  { icon: React.ComponentType<{ className?: string }>; bg: string; color: string }
> = {
  scans: {
    icon: ScanLine,
    bg: "bg-blue-50",
    color: "text-[#2563EB]",
  },
  predictions: {
    icon: Cpu,
    bg: "bg-indigo-50",
    color: "text-indigo-600",
  },
  "success-rate": {
    icon: CheckCircle2,
    bg: "bg-emerald-50",
    color: "text-emerald-600",
  },
  labs: {
    icon: FlaskConical,
    bg: "bg-sky-50",
    color: "text-sky-600",
  },
  radiologists: {
    icon: Stethoscope,
    bg: "bg-slate-100",
    color: "text-[#101D35]",
  },
  "pending-assignments": {
    icon: Clock,
    bg: "bg-amber-50",
    color: "text-amber-600",
  },
  "under-review": {
    icon: Users,
    bg: "bg-blue-50",
    color: "text-[#2563EB]",
  },
  finalized: {
    icon: ClipboardCheck,
    bg: "bg-emerald-50",
    color: "text-emerald-600",
  },
};

const TREND_BADGE: Record<KpiStat["trendTone"], string> = {
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-700",
  info: "bg-blue-50 text-[#1D4ED8]",
  neutral: "bg-slate-100 text-slate-700",
};

export function KpiCardsGrid({ stats }: KpiCardsGridProps) {
  const navigate = useNavigate();

  return (
    <section aria-label="Key dashboard metrics">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const iconMeta = ICON_MAP[stat.iconKey];
          const Icon = iconMeta.icon;
          return (
            <Card
              key={stat.id}
              onClick={() => navigate(stat.href)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  navigate(stat.href);
                }
              }}
              className="group cursor-pointer p-4 transition-colors hover:border-[#2563EB]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/30"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#5B6B82]">
                    {stat.label}
                  </p>
                  <p className="tabular-nums mt-1.5 text-2xl font-bold tracking-tight text-[#172033]">
                    {stat.value}
                  </p>
                </div>
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                    iconMeta.bg
                  )}
                >
                  <Icon className={cn("h-5 w-5", iconMeta.color)} />
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2.5">
                <span className="truncate text-[11px] text-[#64748B]">
                  {stat.sublabel}
                </span>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-medium",
                    TREND_BADGE[stat.trendTone]
                  )}
                >
                  {stat.trendLabel}
                </span>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
