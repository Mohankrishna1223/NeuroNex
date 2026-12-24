import {
  Activity,
  ClipboardCheck,
  Clock,
  Cpu,
  Hash,
  XCircle,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ScanIdKpiGridProps {
  totalScanIds: number;
  activeScanRecords: number;
  processing: number;
  awaitingReview: number;
  reportsFinalized: number;
  cancelledFailed: number;
}

export function ScanIdKpiGrid({
  totalScanIds,
  activeScanRecords,
  processing,
  awaitingReview,
  reportsFinalized,
  cancelledFailed,
}: ScanIdKpiGridProps) {
  const cards = [
    {
      label: "Total Scan IDs",
      value: totalScanIds,
      sublabel: "Registered MRI records",
      icon: Hash,
      bg: "bg-blue-50",
      color: "text-[#2563EB]",
      valueColor: "text-[#172033]",
    },
    {
      label: "Active Scan Records",
      value: activeScanRecords,
      sublabel: "Open or finalized studies",
      icon: Activity,
      bg: "bg-indigo-50",
      color: "text-indigo-600",
      valueColor: "text-[#172033]",
    },
    {
      label: "Processing",
      value: processing,
      sublabel: "Running AI pipeline",
      icon: Cpu,
      bg: "bg-sky-50",
      color: "text-sky-600",
      valueColor: "text-[#2563EB]",
    },
    {
      label: "Awaiting Review",
      value: awaitingReview,
      sublabel: "Pending specialist review",
      icon: Clock,
      bg: "bg-amber-50",
      color: "text-amber-600",
      valueColor: "text-amber-700",
    },
    {
      label: "Reports Finalized",
      value: reportsFinalized,
      sublabel: "Completed & signed off",
      icon: ClipboardCheck,
      bg: "bg-emerald-50",
      color: "text-emerald-600",
      valueColor: "text-emerald-700",
    },
    {
      label: "Cancelled / Failed",
      value: cancelledFailed,
      sublabel: "Requires audit check",
      icon: XCircle,
      bg: "bg-rose-50",
      color: "text-rose-600",
      valueColor: "text-rose-700",
    },
  ];

  return (
    <section aria-label="Scan ID Management KPIs">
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
