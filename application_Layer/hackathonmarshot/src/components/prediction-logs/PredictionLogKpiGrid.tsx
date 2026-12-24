import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Cpu,
  Hash,
  Hourglass,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface PredictionLogKpiGridProps {
  totalLogs: number;
  successful: number;
  failed: number;
  pending: number;
  avgProcessingTimeSec: number;
  uniqueScanIds: number;
}

export function PredictionLogKpiGrid({
  totalLogs,
  successful,
  failed,
  pending,
  avgProcessingTimeSec,
  uniqueScanIds,
}: PredictionLogKpiGridProps) {
  const cards = [
    {
      label: "Total Prediction Logs",
      value: totalLogs.toLocaleString(),
      sublabel: "Illustrative audit entries",
      icon: Cpu,
      iconBg: "bg-blue-50",
      iconColor: "text-[#2563EB]",
      valueColor: "text-[#172033]",
    },
    {
      label: "Successful",
      value: successful.toLocaleString(),
      sublabel: "Pipeline completed",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      valueColor: "text-emerald-700",
    },
    {
      label: "Failed",
      value: failed.toLocaleString(),
      sublabel: "Requires log check",
      icon: AlertCircle,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-600",
      valueColor: "text-rose-700",
    },
    {
      label: "Pending",
      value: pending.toLocaleString(),
      sublabel: "Queued / awaiting run",
      icon: Hourglass,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      valueColor: "text-amber-700",
    },
    {
      label: "Average Processing Time",
      value: `${avgProcessingTimeSec.toFixed(1)}s`,
      sublabel: "Mean execution duration",
      icon: Clock,
      iconBg: "bg-slate-100",
      iconColor: "text-[#101D35]",
      valueColor: "text-[#172033]",
    },
    {
      label: "Unique Scan IDs",
      value: uniqueScanIds.toLocaleString(),
      sublabel: "Distinct MRI studies",
      icon: Hash,
      iconBg: "bg-indigo-50",
      iconColor: "text-indigo-600",
      valueColor: "text-[#172033]",
    },
  ];

  return (
    <section aria-label="AI Prediction Logs KPI summary">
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
                    {c.value}
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">{c.sublabel}</p>
                </div>
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                    c.iconBg
                  )}
                >
                  <Icon className={cn("h-4 w-4", c.iconColor)} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
