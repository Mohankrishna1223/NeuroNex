import {
  Activity,
  CheckCircle2,
  Clock,
  Layers,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface AIAnalysisSummaryCardsProps {
  totalAnalyzed: number;
  flaggedSlices: number;
  pendingVerification: number;
  reviewedCases: number;
  loading?: boolean;
}

export function AIAnalysisSummaryCards({
  totalAnalyzed,
  flaggedSlices,
  pendingVerification,
  reviewedCases,
  loading = false,
}: AIAnalysisSummaryCardsProps) {
  const cards = [
    {
      label: "Total Analyzed Scans",
      value: totalAnalyzed,
      support: "Processed in local mock queue",
      badge: "Demo dataset",
      icon: Activity,
      iconBg: "bg-blue-50",
      iconColor: "text-[#2563EB]",
      dotColor: "bg-[#2563EB]",
    },
    {
      label: "Flagged Slices",
      value: flaggedSlices,
      support: "Illustrative markers across queue",
      badge: "Needs review",
      icon: Layers,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-600",
      dotColor: "bg-rose-500",
    },
    {
      label: "Pending Verification",
      value: pendingVerification,
      support: "Awaiting radiologist sign-off",
      badge: "Action required",
      icon: Clock,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      dotColor: "bg-amber-500",
    },
    {
      label: "Reviewed Cases",
      value: reviewedCases,
      support: "Independently verified",
      badge: `${totalAnalyzed > 0 ? Math.round((reviewedCases / totalAnalyzed) * 100) : 0}% complete`,
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      dotColor: "bg-emerald-500",
    },
  ];

  return (
    <section
      aria-label="AI analysis summary metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.label} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-[#5B6B82]">
                  {card.label}
                </p>
                {loading ? (
                  <div className="mt-2 h-8 w-14 animate-pulse rounded-md bg-slate-200" />
                ) : (
                  <p className="mt-2 text-3xl font-bold leading-none tracking-tight tabular-nums text-[#172033]">
                    {card.value}
                  </p>
                )}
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

            <div className="mt-4 flex items-center justify-between gap-2 text-xs">
              <span className="truncate text-[#64748B]">{card.support}</span>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#F5F7FA] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                <span className={cn("h-1.5 w-1.5 rounded-full", card.dotColor)} />
                {card.badge}
              </span>
            </div>
          </Card>
        );
      })}
    </section>
  );
}
