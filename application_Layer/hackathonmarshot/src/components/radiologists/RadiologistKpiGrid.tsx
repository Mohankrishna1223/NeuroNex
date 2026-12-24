import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Stethoscope,
  UserPlus,
  XCircle,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface RadiologistKpiGridProps {
  total: number;
  active: number;
  inactive: number;
  newThisMonth: number;
  pendingReviews: number;
  completedReviews: number;
}

export function RadiologistKpiGrid({
  total,
  active,
  inactive,
  newThisMonth,
  pendingReviews,
  completedReviews,
}: RadiologistKpiGridProps) {
  const cards = [
    {
      label: "Total Radiologists",
      value: total,
      sublabel: "Registered demo accounts",
      icon: Stethoscope,
      bg: "bg-blue-50",
      color: "text-[#2563EB]",
      valueColor: "text-[#172033]",
    },
    {
      label: "Active Radiologists",
      value: active,
      sublabel: "Eligible for scan routing",
      icon: CheckCircle2,
      bg: "bg-emerald-50",
      color: "text-emerald-600",
      valueColor: "text-emerald-700",
    },
    {
      label: "Inactive Radiologists",
      value: inactive,
      sublabel: "Paused from assignments",
      icon: XCircle,
      bg: "bg-slate-100",
      color: "text-slate-600",
      valueColor: "text-slate-700",
    },
    {
      label: "Newly Registered This Month",
      value: newThisMonth,
      sublabel: "Onboarded in Dec 2026",
      icon: UserPlus,
      bg: "bg-indigo-50",
      color: "text-indigo-600",
      valueColor: "text-[#172033]",
    },
    {
      label: "Pending Scan Reviews",
      value: pendingReviews,
      sublabel: "Open specialist queue",
      icon: Clock,
      bg: "bg-amber-50",
      color: "text-amber-600",
      valueColor: "text-amber-700",
    },
    {
      label: "Completed Reviews",
      value: completedReviews,
      sublabel: "Finalized reports",
      icon: ClipboardCheck,
      bg: "bg-emerald-50",
      color: "text-emerald-600",
      valueColor: "text-emerald-700",
    },
  ];

  return (
    <section aria-label="Radiologist KPI summary">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className="p-4">
              <div className="flex items-start justify-between gap-2.5">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#5B6B82]">
                    {c.label}
                  </p>
                  <p
                    className={cn(
                      "tabular-nums mt-1.5 text-2xl font-bold tracking-tight",
                      c.valueColor
                    )}
                  >
                    {c.value.toLocaleString()}
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">{c.sublabel}</p>
                </div>
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                    c.bg
                  )}
                >
                  <Icon className={cn("h-4 w-4", c.color)} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
