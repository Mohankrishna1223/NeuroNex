import { CheckCircle2, Clock, FileEdit, FileText } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ReportStatus } from "@/types/report";

interface ReportSummaryCardsProps {
  total: number;
  drafts: number;
  pending: number;
  finalized: number;
  activeStatus: ReportStatus | "All";
  onSelectStatus: (status: ReportStatus | "All") => void;
}

export function ReportSummaryCards({
  total,
  drafts,
  pending,
  finalized,
  activeStatus,
  onSelectStatus,
}: ReportSummaryCardsProps) {
  const completionPct = total > 0 ? Math.round((finalized / total) * 100) : 0;

  const cards: Array<{
    key: ReportStatus | "All";
    label: string;
    value: number;
    support: string;
    icon: React.ComponentType<{ className?: string }>;
    iconBg: string;
    iconColor: string;
    dotColor: string;
    activeRing: string;
  }> = [
    {
      key: "All",
      label: "Total Reports",
      value: total,
      support: "Demo reporting archive",
      icon: FileText,
      iconBg: "bg-blue-50",
      iconColor: "text-[#2563EB]",
      dotColor: "bg-[#2563EB]",
      activeRing: "border-[#2563EB] ring-2 ring-[#2563EB]/20",
    },
    {
      key: "Draft",
      label: "Draft Reports",
      value: drafts,
      support: "Editable in-progress drafts",
      icon: FileEdit,
      iconBg: "bg-slate-100",
      iconColor: "text-slate-600",
      dotColor: "bg-slate-400",
      activeRing: "border-slate-500 ring-2 ring-slate-400/20",
    },
    {
      key: "Pending Review",
      label: "Pending Finalization",
      value: pending,
      support: "Awaiting final sign-off",
      icon: Clock,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      dotColor: "bg-amber-500",
      activeRing: "border-amber-500 ring-2 ring-amber-500/20",
    },
    {
      key: "Finalized",
      label: "Finalized Reports",
      value: finalized,
      support: `${completionPct}% completed (demo)`,
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      dotColor: "bg-emerald-500",
      activeRing: "border-emerald-500 ring-2 ring-emerald-500/20",
    },
  ];

  return (
    <section
      aria-label="Reports KPI overview"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeStatus === card.key && card.key !== "All";
        return (
          <Card
            key={card.key}
            role="button"
            tabIndex={0}
            aria-pressed={activeStatus === card.key}
            onClick={() =>
              onSelectStatus(activeStatus === card.key ? "All" : card.key)
            }
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectStatus(activeStatus === card.key ? "All" : card.key);
              }
            }}
            className={cn(
              "cursor-pointer select-none p-5 transition-all hover:border-[#CBD5E1] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40",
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
            <div className="mt-4 flex items-center gap-1.5 text-xs text-[#64748B]">
              <span className={cn("h-1.5 w-1.5 rounded-full", card.dotColor)} />
              <span className="truncate">{card.support}</span>
            </div>
          </Card>
        );
      })}
    </section>
  );
}
