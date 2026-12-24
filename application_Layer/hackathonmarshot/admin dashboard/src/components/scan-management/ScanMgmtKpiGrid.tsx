import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Cpu,
  ScanLine,
  UploadCloud,
  Users,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ScanMgmtKpiGridProps {
  totalScans: number;
  uploadedToday: number;
  processing: number;
  awaitingAssignment: number;
  underReview: number;
  reviewCompleted: number;
  failedScans: number;
  reportsFinalized: number;
}

export function ScanMgmtKpiGrid({
  totalScans,
  uploadedToday,
  processing,
  awaitingAssignment,
  underReview,
  reviewCompleted,
  failedScans,
  reportsFinalized,
}: ScanMgmtKpiGridProps) {
  const cards = [
    { label: "Total MRI Scans", value: totalScans, icon: ScanLine, bg: "bg-blue-50", color: "text-[#2563EB]", val: "text-[#172033]" },
    { label: "Newly Uploaded Today", value: uploadedToday, icon: UploadCloud, bg: "bg-sky-50", color: "text-sky-600", val: "text-[#172033]" },
    { label: "Processing", value: processing, icon: Cpu, bg: "bg-indigo-50", color: "text-indigo-600", val: "text-[#2563EB]" },
    { label: "Awaiting Assignment", value: awaitingAssignment, icon: Clock, bg: "bg-amber-50", color: "text-amber-600", val: "text-amber-700" },
    { label: "Under Radiologist Review", value: underReview, icon: Users, bg: "bg-blue-50", color: "text-[#2563EB]", val: "text-[#172033]" },
    { label: "Review Completed", value: reviewCompleted, icon: CheckCircle2, bg: "bg-emerald-50", color: "text-emerald-600", val: "text-emerald-700" },
    { label: "Failed Scans", value: failedScans, icon: AlertCircle, bg: "bg-rose-50", color: "text-rose-600", val: "text-rose-700" },
    { label: "Reports Finalized", value: reportsFinalized, icon: ClipboardCheck, bg: "bg-emerald-50", color: "text-emerald-600", val: "text-emerald-700" },
  ];

  return (
    <section aria-label="Scan Management KPI summary">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                    {c.value.toLocaleString()}
                  </p>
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
