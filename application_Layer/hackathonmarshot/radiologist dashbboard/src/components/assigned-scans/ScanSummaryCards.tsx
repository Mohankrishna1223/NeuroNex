import {
  CheckCircle2,
  ClipboardList,
  Clock,
  ScanSearch,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ScanReviewStatus } from "@/types/scan";

interface ScanSummaryCardsProps {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  activeStatus: ScanReviewStatus | "All";
  onSelectStatus: (status: ScanReviewStatus | "All") => void;
  loading?: boolean;
}

export function ScanSummaryCards({
  total,
  pending,
  inProgress,
  completed,
  activeStatus,
  onSelectStatus,
  loading = false,
}: ScanSummaryCardsProps) {
  const cards: Array<{
    key: ScanReviewStatus | "All";
    label: string;
    value: number;
    description: string;
    statusLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    iconBg: string;
    iconColor: string;
    dotColor: string;
    activeClass: string;
  }> = [
    {
      key: "All",
      label: "Total Assigned Scans",
      value: total,
      description: "Active brain MRI caseload",
      statusLabel: "All records",
      icon: ClipboardList,
      iconBg: "bg-blue-50",
      iconColor: "text-[#2563EB]",
      dotColor: "bg-[#2563EB]",
      activeClass: "border-[#2563EB] ring-2 ring-[#2563EB]/20",
    },
    {
      key: "Pending",
      label: "Pending Review",
      value: pending,
      description: "Awaiting initial assessment",
      statusLabel: "Action needed",
      icon: Clock,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      dotColor: "bg-amber-500",
      activeClass: "border-amber-500 ring-2 ring-amber-500/20",
    },
    {
      key: "In Progress",
      label: "In Progress",
      value: inProgress,
      description: "Currently under review",
      statusLabel: "Active reads",
      icon: ScanSearch,
      iconBg: "bg-blue-50",
      iconColor: "text-[#2563EB]",
      dotColor: "bg-[#2563EB]",
      activeClass: "border-[#2563EB] ring-2 ring-[#2563EB]/20",
    },
    {
      key: "Completed",
      label: "Completed",
      value: completed,
      description: "Reviewed and finalized",
      statusLabel: `${total > 0 ? Math.round((completed / total) * 100) : 0}% done`,
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      dotColor: "bg-emerald-500",
      activeClass: "border-emerald-500 ring-2 ring-emerald-500/20",
    },
  ];

  return (
    <section
      aria-label="Assigned scans summary"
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
              isActive && card.activeClass
            )}
          >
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
              <span className="truncate text-[#64748B]">{card.description}</span>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#F5F7FA] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                <span className={cn("h-1.5 w-1.5 rounded-full", card.dotColor)} />
                {card.statusLabel}
              </span>
            </div>
          </Card>
        );
      })}
    </section>
  );
}
