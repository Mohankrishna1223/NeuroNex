import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { RadiologistRecord, WorkloadLevel } from "@/types/radiologists";

interface WorkloadMonitorSectionProps {
  radiologists: RadiologistRecord[];
}

function getWorkloadLevel(pendingReviews: number): WorkloadLevel {
  if (pendingReviews >= 4) return "High";
  if (pendingReviews >= 2) return "Moderate";
  return "Low";
}

const WORKLOAD_BADGE: Record<
  WorkloadLevel,
  "danger" | "warning" | "success"
> = {
  High: "warning",
  Moderate: "default" as never,
  Low: "success",
};

const WORKLOAD_BAR: Record<WorkloadLevel, string> = {
  High: "bg-amber-500",
  Moderate: "bg-[#2563EB]",
  Low: "bg-emerald-500",
};

export function WorkloadMonitorSection({
  radiologists,
}: WorkloadMonitorSectionProps) {
  const maxPending = Math.max(
    5,
    ...radiologists.map((r) => r.pendingReviews)
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Workload Monitoring</CardTitle>
        <CardDescription>
          Illustrative specialist queue balance. Assignments are not altered
          automatically; inactive accounts cannot receive new scans.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
          {radiologists.map((rad) => {
            const level = getWorkloadLevel(rad.pendingReviews);
            const isInactive = rad.accountStatus === "Inactive";
            const pct = Math.min(100, (rad.pendingReviews / maxPending) * 100);

            return (
              <div
                key={rad.radiologistId}
                className={cn(
                  "rounded-xl border border-[#E5E9F2] p-3.5",
                  isInactive ? "bg-slate-50 opacity-80" : "bg-white"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-[#172033]">
                      {rad.fullName}
                    </p>
                    <p className="font-mono text-[10.5px] text-[#64748B]">
                      {rad.radiologistId}
                    </p>
                  </div>
                  {isInactive ? (
                    <Badge variant="secondary" className="text-[10px]">
                      Inactive
                    </Badge>
                  ) : (
                    <Badge
                      variant={
                        level === "High"
                          ? "warning"
                          : level === "Moderate"
                            ? "default"
                            : WORKLOAD_BADGE[level]
                      }
                      className="text-[10px]"
                    >
                      {level}
                    </Badge>
                  )}
                </div>

                <div className="mt-3 space-y-1.5 text-[11.5px]">
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Assigned</span>
                    <span className="tabular-nums font-semibold text-[#172033]">
                      {rad.assignedScans}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Pending</span>
                    <span className="tabular-nums font-semibold text-amber-700">
                      {rad.pendingReviews}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Completed</span>
                    <span className="tabular-nums font-semibold text-emerald-700">
                      {rad.completedReports}
                    </span>
                  </div>
                </div>

                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EEF2F7]">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      isInactive ? "bg-slate-400" : WORKLOAD_BAR[level]
                    )}
                    style={{ width: `${Math.max(pct, isInactive ? 0 : 8)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
