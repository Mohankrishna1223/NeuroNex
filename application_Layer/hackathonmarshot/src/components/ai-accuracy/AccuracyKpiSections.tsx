import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  Database,
  Hourglass,
  Percent,
  ShieldQuestion,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface AccuracyKpiSectionsProps {
  totalRequests: number;
  successful: number;
  failed: number;
  pending: number;
  successRatePct: number;
}

export function AccuracyKpiSections({
  totalRequests,
  successful,
  failed,
  pending,
  successRatePct,
}: AccuracyKpiSectionsProps) {
  const reliabilityCards = [
    {
      label: "Total Prediction Requests",
      value: totalRequests.toLocaleString(),
      sublabel: "Includes pending jobs",
      icon: Cpu,
      iconBg: "bg-blue-50",
      iconColor: "text-[#2563EB]",
      valueColor: "text-[#172033]",
    },
    {
      label: "Successfully Processed",
      value: successful.toLocaleString(),
      sublabel: "Completed without errors",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      valueColor: "text-emerald-700",
    },
    {
      label: "Failed Processing",
      value: failed.toLocaleString(),
      sublabel: "Technical pipeline errors",
      icon: AlertCircle,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-600",
      valueColor: "text-rose-700",
    },
    {
      label: "Pending Processing",
      value: pending.toLocaleString(),
      sublabel: "Excluded from rate denom.",
      icon: Hourglass,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      valueColor: "text-amber-700",
    },
    {
      label: "Processing Success Rate",
      value: `${successRatePct.toFixed(1)}%`,
      sublabel: "Successful / Completed",
      icon: Percent,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      valueColor: "text-emerald-700",
    },
  ];

  const evaluationCards = [
    { label: "Validated Model Accuracy", value: "Not Available", icon: ShieldQuestion },
    { label: "Precision", value: "Not Available", icon: ShieldQuestion },
    { label: "Recall", value: "Not Available", icon: ShieldQuestion },
    { label: "F1 Score", value: "Not Available", icon: ShieldQuestion },
    { label: "Validation Samples", value: "0", icon: Database },
  ];

  return (
    <div className="space-y-5">
      {/* Processing Reliability */}
      <section aria-label="Processing Reliability KPIs" className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold text-[#172033]">
            Processing Reliability
          </h3>
          <Badge variant="success" className="text-[10.5px]">
            Available (Demo Data)
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
          {reliabilityCards.map((c) => {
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
                    <p className="mt-1 text-[11px] text-[#64748B]">
                      {c.sublabel}
                    </p>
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

      {/* Model Evaluation */}
      <section aria-label="Model Evaluation KPIs" className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold text-[#172033]">
            Model Evaluation (Clinical Ground-Truth)
          </h3>
          <Badge variant="secondary" className="text-[10.5px]">
            Not Evaluated
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
          {evaluationCards.map((c) => {
            const Icon = c.icon;
            return (
              <Card
                key={c.label}
                className="border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-4"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#5B6B82]">
                      {c.label}
                    </p>
                    <p className="tabular-nums mt-1.5 text-lg font-bold text-[#64748B]">
                      {c.value}
                    </p>
                    <p className="mt-1 text-[11px] text-[#94A3B8]">
                      Requires verified ground truth
                    </p>
                  </div>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-200/70 text-slate-500">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
