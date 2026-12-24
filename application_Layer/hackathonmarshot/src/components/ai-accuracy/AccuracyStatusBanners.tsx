import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export function AccuracyStatusBanners() {
  const statuses = [
    {
      label: "Processing Reliability",
      status: "Available",
      variant: "success" as const,
      icon: CheckCircle2,
      iconColor: "text-emerald-600",
      detail: "Operational pipeline metrics calculated from demo records.",
    },
    {
      label: "Clinical Accuracy",
      status: "Not Evaluated",
      variant: "secondary" as const,
      icon: ShieldAlert,
      iconColor: "text-slate-500",
      detail: "No expert-verified ground-truth evaluation dataset supplied.",
    },
    {
      label: "Ground-Truth Validation",
      status: "Required",
      variant: "warning" as const,
      icon: AlertTriangle,
      iconColor: "text-amber-600",
      detail: "Reference annotations are required before reporting accuracy.",
    },
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {statuses.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="flex items-start gap-3 p-3.5">
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${item.iconColor}`} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#172033]">
                    {item.label}
                  </p>
                  <Badge variant={item.variant} className="text-[10.5px]">
                    {item.status}
                  </Badge>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-[#64748B]">
                  {item.detail}
                </p>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50/75 px-3.5 py-2.5 text-xs text-[#1E3A8A]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
        <p>
          <strong>Important Distinction:</strong> Technical{" "}
          <strong>processing success</strong> only means the prediction pipeline
          completed without runtime errors — it does <strong>not</strong> mean
          the prediction is clinically accurate or medically correct. This page
          supports administrative monitoring, not clinical diagnosis.
        </p>
      </div>
    </div>
  );
}
