import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  FlaskConical,
  Stethoscope,
  UploadCloud,
  UserCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { AdminPendingTask, SystemActivityEvent } from "@/types/admin";

interface ActivityAndTasksSectionProps {
  events: SystemActivityEvent[];
  tasks: AdminPendingTask[];
}

const EVENT_ICON: Record<
  SystemActivityEvent["category"],
  {
    icon: React.ComponentType<{ className?: string }>;
    bg: string;
    color: string;
  }
> = {
  "labs-account": {
    icon: FlaskConical,
    bg: "bg-sky-50",
    color: "text-sky-600",
  },
  "radiologist-account": {
    icon: Stethoscope,
    bg: "bg-slate-100",
    color: "text-[#101D35]",
  },
  "scan-upload": {
    icon: UploadCloud,
    bg: "bg-blue-50",
    color: "text-[#2563EB]",
  },
  "scan-assigned": {
    icon: UserCheck,
    bg: "bg-indigo-50",
    color: "text-indigo-600",
  },
  "ai-completed": {
    icon: Cpu,
    bg: "bg-emerald-50",
    color: "text-emerald-600",
  },
  "report-finalized": {
    icon: ClipboardCheck,
    bg: "bg-emerald-50",
    color: "text-emerald-700",
  },
};

const PRIORITY_BADGE: Record<
  AdminPendingTask["priority"],
  "danger" | "warning" | "secondary"
> = {
  High: "danger",
  Medium: "warning",
  Low: "secondary",
};

export function ActivityAndTasksSection({
  events,
  tasks,
}: ActivityAndTasksSectionProps) {
  const navigate = useNavigate();
  const [reviewedIds, setReviewedIds] = useState<string[]>([]);

  const toggleReviewed = (id: string) => {
    setReviewedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section
      aria-label="Recent system activity and pending administrative tasks"
      className="grid grid-cols-1 gap-4 xl:grid-cols-12"
    >
      {/* System Activity Timeline */}
      <Card className="xl:col-span-7">
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle>Recent System Activity</CardTitle>
            <CardDescription>
              Chronological audit snapshot of staff, scan, and AI events (demo).
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/admin/system-activity-logs")}
          >
            View All
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </CardHeader>

        <CardContent>
          <ol className="relative space-y-4 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-[#E5E9F2]">
            {events.map((event) => {
              const meta = EVENT_ICON[event.category];
              const Icon = meta.icon;
              return (
                <li key={event.id} className="relative flex items-start gap-3.5">
                  <div
                    className={cn(
                      "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white ring-1 ring-[#E5E9F2]",
                      meta.bg
                    )}
                  >
                    <Icon className={cn("h-4 w-4", meta.color)} />
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#172033]">
                        {event.title}
                      </p>
                      <p className="text-xs text-[#5B6B82]">{event.action}</p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#64748B]">
                        Actor:{" "}
                        <span className="text-[#334155]">{event.actor}</span>
                      </p>
                    </div>
                    <div className="tabular-nums shrink-0 text-[11px] text-[#64748B] sm:text-right">
                      <p>{event.date}</p>
                      <p>{event.time}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </CardContent>
      </Card>

      {/* Pending Administrative Tasks */}
      <Card className="xl:col-span-5">
        <CardHeader>
          <CardTitle>Pending Administrative Tasks</CardTitle>
          <CardDescription>
            Operational items awaiting admin follow-up or routing.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-3">
          {tasks.map((task) => {
            const isReviewed = reviewedIds.includes(task.id);
            return (
              <div
                key={task.id}
                className={cn(
                  "rounded-xl border border-[#E5E9F2] p-3.5 transition-colors",
                  isReviewed ? "bg-[#F8FAFC] opacity-75" : "bg-white"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        className={cn(
                          "text-[13px] font-semibold text-[#172033]",
                          isReviewed && "line-through text-[#64748B]"
                        )}
                      >
                        {task.title}
                      </p>
                      <Badge
                        variant={PRIORITY_BADGE[task.priority]}
                        className="px-2 py-0 text-[10px]"
                      >
                        {task.priority}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-[#5B6B82]">
                      {task.description}
                    </p>
                  </div>

                  <span className="tabular-nums flex h-7 min-w-[28px] shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] px-2 text-xs font-bold text-[#1D4ED8]">
                    {task.count}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2.5">
                  <button
                    type="button"
                    onClick={() => toggleReviewed(task.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 text-xs font-medium transition-colors",
                      isReviewed
                        ? "text-emerald-700"
                        : "text-[#64748B] hover:text-[#172033]"
                    )}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isReviewed ? "Marked reviewed (demo)" : "Mark reviewed"}
                  </button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(task.href)}
                    className="h-7 px-2.5 text-xs"
                  >
                    {task.actionLabel}
                    <ArrowRight className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </section>
  );
}
