import {
  CheckCircle2,
  Clock,
  Cpu,
  Send,
  TrendingUp,
  UploadCloud,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface LabsKpiGridProps {
  totalUploads: number;
  uploadedToday: number;
  pendingAiProcessing: number;
  aiProcessingCompleted: number;
  submittedToRadiologists: number;
  awaitingRadiologistReview: number;
}

export function LabsKpiGrid({
  totalUploads,
  uploadedToday,
  pendingAiProcessing,
  aiProcessingCompleted,
  submittedToRadiologists,
  awaitingRadiologistReview,
}: LabsKpiGridProps) {
  const cards = [
    {
      label: "Total MRI Uploads",
      value: totalUploads,
      sub: "Demo cumulative count",
      trend: "+14% vs prev. wk",
      tone: "info" as const,
      icon: UploadCloud,
      bg: "bg-blue-50",
      color: "text-[#2563EB]",
    },
    {
      label: "Uploaded Today",
      value: uploadedToday,
      sub: "Current shift intake",
      trend: "+3 vs yesterday",
      tone: "success" as const,
      icon: TrendingUp,
      bg: "bg-sky-50",
      color: "text-sky-600",
    },
    {
      label: "Pending AI Processing",
      value: pendingAiProcessing,
      sub: "Queued pipeline jobs",
      trend: "Active queue",
      tone: "warning" as const,
      icon: Cpu,
      bg: "bg-amber-50",
      color: "text-amber-600",
    },
    {
      label: "AI Processing Completed",
      value: aiProcessingCompleted,
      sub: "Technical completion only",
      trend: "84.7% of total",
      tone: "success" as const,
      icon: CheckCircle2,
      bg: "bg-emerald-50",
      color: "text-emerald-600",
    },
    {
      label: "Submitted to Radiologists",
      value: submittedToRadiologists,
      sub: "Routed for specialist review",
      trend: "75.0% of total",
      tone: "info" as const,
      icon: Send,
      bg: "bg-indigo-50",
      color: "text-indigo-600",
    },
    {
      label: "Awaiting Radiologist Review",
      value: awaitingRadiologistReview,
      sub: "Pending doctor open",
      trend: "In specialist queue",
      tone: "warning" as const,
      icon: Clock,
      bg: "bg-amber-50",
      color: "text-amber-600",
    },
  ];

  const trendClass = {
    info: "bg-blue-50 text-[#1D4ED8]",
    success: "bg-emerald-50 text-emerald-700",
    warning: "bg-amber-50 text-amber-700",
  };

  return (
    <section aria-label="Labs KPI statistics">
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
                  <p className="tabular-nums mt-1.5 text-2xl font-bold tracking-tight text-[#172033]">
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
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2.5">
                <span className="truncate text-[10.5px] text-[#64748B]">
                  {c.sub}
                </span>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium",
                    trendClass[c.tone]
                  )}
                >
                  {c.trend}
                </span>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
