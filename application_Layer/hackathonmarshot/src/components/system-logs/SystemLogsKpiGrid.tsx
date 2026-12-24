import {
  Activity,
  AlertCircle,
  Cpu,
  FlaskConical,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface SystemLogsKpiGridProps {
  totalActivities: number;
  adminActivities: number;
  labsActivities: number;
  radiologistActivities: number;
  aiSystemEvents: number;
  failedActivities: number;
}

export function SystemLogsKpiGrid({
  totalActivities,
  adminActivities,
  labsActivities,
  radiologistActivities,
  aiSystemEvents,
  failedActivities,
}: SystemLogsKpiGridProps) {
  const cards = [
    { label: "Total Activities", value: totalActivities, sub: "Logged events (demo)", icon: Activity, bg: "bg-blue-50", color: "text-[#2563EB]", val: "text-[#172033]" },
    { label: "Admin Activities", value: adminActivities, sub: "Provisioning & routing", icon: ShieldCheck, bg: "bg-slate-100", color: "text-[#101D35]", val: "text-[#172033]" },
    { label: "Labs Activities", value: labsActivities, sub: "Scan uploads & checks", icon: FlaskConical, bg: "bg-sky-50", color: "text-sky-600", val: "text-[#172033]" },
    { label: "Radiologist Activities", value: radiologistActivities, sub: "Reviews & sign-offs", icon: Stethoscope, bg: "bg-emerald-50", color: "text-emerald-600", val: "text-emerald-700" },
    { label: "AI System Events", value: aiSystemEvents, sub: "Automated pipeline runs", icon: Cpu, bg: "bg-indigo-50", color: "text-indigo-600", val: "text-[#2563EB]" },
    { label: "Failed Activities", value: failedActivities, sub: "Require review", icon: AlertCircle, bg: "bg-rose-50", color: "text-rose-600", val: "text-rose-700" },
  ];

  return (
    <section aria-label="System Activity Logs KPIs">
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
                    {c.value.toLocaleString()}
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">{c.sub}</p>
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
