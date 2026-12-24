import {
  CheckCircle2,
  Clock,
  FileCheck2,
  FileClock,
  FileEdit,
  FileText,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ReportsKpiGridProps {
  totalReports: number;
  draftReports: number;
  pendingFinalization: number;
  finalizedReports: number;
  createdToday: number;
  avgTurnaroundHours: number;
}

export function ReportsKpiGrid({
  totalReports,
  draftReports,
  pendingFinalization,
  finalizedReports,
  createdToday,
  avgTurnaroundHours,
}: ReportsKpiGridProps) {
  const cards = [
    {
      label: "Total Reports",
      value: totalReports.toLocaleString(),
      sublabel: "Linked MRI studies",
      icon: FileText,
      bg: "bg-blue-50",
      color: "text-[#2563EB]",
      val: "text-[#172033]",
    },
    {
      label: "Draft Reports",
      value: draftReports.toLocaleString(),
      sublabel: "In progress by specialists",
      icon: FileEdit,
      bg: "bg-sky-50",
      color: "text-sky-600",
      val: "text-[#2563EB]",
    },
    {
      label: "Pending Finalization",
      value: pendingFinalization.toLocaleString(),
      sublabel: "Awaiting sign-off",
      icon: FileClock,
      bg: "bg-amber-50",
      color: "text-amber-600",
      val: "text-amber-700",
    },
    {
      label: "Finalized Reports",
      value: finalizedReports.toLocaleString(),
      sublabel: "Signed off & archived",
      icon: FileCheck2,
      bg: "bg-emerald-50",
      color: "text-emerald-600",
      val: "text-emerald-700",
    },
    {
      label: "Reports Created Today",
      value: createdToday.toLocaleString(),
      sublabel: "Drafted today (demo)",
      icon: CheckCircle2,
      bg: "bg-indigo-50",
      color: "text-indigo-600",
      val: "text-[#172033]",
    },
    {
      label: "Average Turnaround",
      value: `${avgTurnaroundHours.toFixed(1)} hrs`,
      sublabel: "Upload to finalization",
      icon: Clock,
      bg: "bg-slate-100",
      color: "text-[#101D35]",
      val: "text-[#172033]",
    },
  ];

  return (
    <section aria-label="Reports Overview KPIs">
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
                      c.val
                    )}
                  >
                    {c.value}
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
