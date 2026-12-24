import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Cpu,
  Gauge,
  Hourglass,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { AnalyticsKpiCardData } from "@/types/aiAnalytics";

interface AnalyticsKpiGridProps {
  items: AnalyticsKpiCardData[];
}

const ICON_CONFIG: Record<
  AnalyticsKpiCardData["iconKey"],
  {
    icon: React.ComponentType<{ className?: string }>;
    bg: string;
    color: string;
  }
> = {
  total: { icon: Cpu, bg: "bg-blue-50", color: "text-[#2563EB]" },
  success: {
    icon: CheckCircle2,
    bg: "bg-emerald-50",
    color: "text-emerald-600",
  },
  failed: { icon: AlertCircle, bg: "bg-rose-50", color: "text-rose-600" },
  pending: { icon: Hourglass, bg: "bg-amber-50", color: "text-amber-600" },
  time: { icon: Clock, bg: "bg-slate-100", color: "text-[#101D35]" },
  confidence: { icon: Gauge, bg: "bg-indigo-50", color: "text-indigo-600" },
};

const TONE_BADGE: Record<AnalyticsKpiCardData["trendTone"], string> = {
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-rose-50 text-rose-700",
  info: "bg-blue-50 text-[#1D4ED8]",
};

export function AnalyticsKpiGrid({ items }: AnalyticsKpiGridProps) {
  return (
    <section aria-label="AI Analytics KPI summary">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        {items.map((item) => {
          const cfg = ICON_CONFIG[item.iconKey];
          const Icon = cfg.icon;
          const TrendIcon =
            item.trend === "down" ? TrendingDown : TrendingUp;

          return (
            <Card key={item.id} className="p-4">
              <div className="flex items-start justify-between gap-2.5">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#5B6B82]">
                    {item.label}
                  </p>
                  <p className="tabular-nums mt-1.5 text-2xl font-bold tracking-tight text-[#172033]">
                    {item.value}
                  </p>
                </div>
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                    cfg.bg
                  )}
                >
                  <Icon className={cn("h-4 w-4", cfg.color)} />
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2.5">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium",
                    TONE_BADGE[item.trendTone]
                  )}
                >
                  <TrendIcon className="h-3 w-3" />
                  {item.comparison}
                </span>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
