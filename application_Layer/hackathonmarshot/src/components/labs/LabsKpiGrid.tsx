import {
  CheckCircle2,
  FlaskConical,
  UploadCloud,
  UserPlus,
  XCircle,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface LabsKpiGridProps {
  total: number;
  active: number;
  inactive: number;
  newThisMonth: number;
  totalUploads: number;
}

export function LabsKpiGrid({
  total,
  active,
  inactive,
  newThisMonth,
  totalUploads,
}: LabsKpiGridProps) {
  const cards = [
    {
      label: "Total Labs Accounts",
      value: total.toLocaleString(),
      sublabel: "Authorized laboratory units",
      icon: FlaskConical,
      bg: "bg-blue-50",
      color: "text-[#2563EB]",
      valueColor: "text-[#172033]",
    },
    {
      label: "Active Accounts",
      value: active.toLocaleString(),
      sublabel: "Enabled for MRI uploads",
      icon: CheckCircle2,
      bg: "bg-emerald-50",
      color: "text-emerald-600",
      valueColor: "text-emerald-700",
    },
    {
      label: "Inactive Accounts",
      value: inactive.toLocaleString(),
      sublabel: "Paused / attention required",
      icon: XCircle,
      bg: "bg-amber-50",
      color: "text-amber-600",
      valueColor: "text-amber-700",
    },
    {
      label: "Newly Registered This Month",
      value: newThisMonth.toLocaleString(),
      sublabel: "Onboarded in Dec 2026",
      icon: UserPlus,
      bg: "bg-indigo-50",
      color: "text-indigo-600",
      valueColor: "text-[#172033]",
    },
    {
      label: "Total MRI Uploads",
      value: totalUploads.toLocaleString(),
      sublabel: "Across registered labs",
      icon: UploadCloud,
      bg: "bg-sky-50",
      color: "text-sky-600",
      valueColor: "text-[#2563EB]",
    },
  ];

  return (
    <section aria-label="Labs registration KPIs">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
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
