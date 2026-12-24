import {
  FileClock,
  Scan,
  UserCheck,
  Users,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { PATIENTS_DEMO_KPIS } from "@/data/patientsMockData";
import { cn } from "@/lib/utils";

export function PatientSummaryCards() {
  const cards = [
    {
      label: "Total Patients",
      value: PATIENTS_DEMO_KPIS.totalPatients,
      support: "Registered demo directory",
      icon: Users,
      iconBg: "bg-blue-50",
      iconColor: "text-[#2563EB]",
      dotColor: "bg-[#2563EB]",
    },
    {
      label: "Active Patients",
      value: PATIENTS_DEMO_KPIS.activePatients,
      support: "Current open care episodes",
      icon: UserCheck,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      dotColor: "bg-emerald-500",
    },
    {
      label: "Patients with MRI Scans",
      value: PATIENTS_DEMO_KPIS.patientsWithMriScans,
      support: "Linked brain MRI records",
      icon: Scan,
      iconBg: "bg-slate-100",
      iconColor: "text-[#172033]",
      dotColor: "bg-[#172033]",
    },
    {
      label: "Reports Pending",
      value: PATIENTS_DEMO_KPIS.reportsPending,
      support: "Awaiting final sign-off",
      icon: FileClock,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      dotColor: "bg-amber-500",
    },
  ];

  return (
    <section
      aria-label="Patient statistics overview (demonstration data)"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.label} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-[#5B6B82]">
                  {card.label}
                </p>
                <p className="mt-2 text-3xl font-bold leading-none tracking-tight tabular-nums text-[#172033]">
                  {card.value}
                </p>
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
            <div className="mt-4 flex items-center justify-between gap-2 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1.5 truncate">
                <span className={cn("h-1.5 w-1.5 rounded-full", card.dotColor)} />
                {card.support}
              </span>
              <span className="shrink-0 rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[10px] font-medium text-[#64748B]">
                Demo
              </span>
            </div>
          </Card>
        );
      })}
    </section>
  );
}
