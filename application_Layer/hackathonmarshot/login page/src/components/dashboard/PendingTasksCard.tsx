import { ArrowUpRight, Check, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { PendingTaskItem, PriorityLevel } from "@/types/dashboard";

interface PendingTasksCardProps {
  tasks: PendingTaskItem[];
  onToggleTask: (id: string) => void;
  onSelectScanByCode: (scanId: string) => void;
}

const PRIORITY_DOT: Record<PriorityLevel, string> = {
  Urgent: "bg-rose-500",
  High: "bg-amber-500",
  Routine: "bg-slate-400",
};

export function PendingTasksCard({
  tasks,
  onToggleTask,
  onSelectScanByCode,
}: PendingTasksCardProps) {
  const remainingCount = tasks.filter((t) => !t.completed).length;

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle>Pending Tasks</CardTitle>
            <CardDescription className="mt-1">
              Reviews and reports awaiting your finalization.
            </CardDescription>
          </div>
          <Badge variant={remainingCount > 0 ? "warning" : "success"}>
            {remainingCount} open
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1">
        <ul className="space-y-2.5">
          {tasks.map((task) => (
            <li
              key={task.id}
              className={cn(
                "flex items-start gap-3 rounded-lg border p-3 transition-colors",
                task.completed
                  ? "border-[#EDF1F7] bg-[#F8FAFC] opacity-75"
                  : "border-[#E5E9F2] bg-white hover:border-[#CBD5E1]"
              )}
            >
              <button
                type="button"
                role="checkbox"
                aria-checked={task.completed}
                aria-label={`Mark "${task.title}" as ${task.completed ? "incomplete" : "complete"}`}
                onClick={() => onToggleTask(task.id)}
                className={cn(
                  "mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/30",
                  task.completed
                    ? "border-[#16A34A] bg-[#16A34A] text-white"
                    : "border-[#CBD5E1] bg-white hover:border-[#2563EB]"
                )}
              >
                {task.completed && <Check className="h-3 w-3 stroke-[2.5]" />}
              </button>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p
                    className={cn(
                      "text-[13px] font-medium leading-snug",
                      task.completed
                        ? "text-[#64748B] line-through"
                        : "text-[#172033]"
                    )}
                  >
                    {task.title}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectScanByCode(task.scanId)}
                    className="shrink-0 rounded p-0.5 text-[#94A3B8] transition-colors hover:bg-[#F1F5F9] hover:text-[#2563EB]"
                    title={`Open ${task.scanId}`}
                    aria-label={`Open ${task.scanId}`}
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[#64748B]">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        PRIORITY_DOT[task.priority]
                      )}
                    />
                    {task.priority}
                  </span>
                  <span className="font-mono text-[#2563EB]">
                    {task.scanId}
                  </span>
                  <span className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[10px] font-medium text-[#475569]">
                    {task.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#94A3B8]">
                    <Clock className="h-3 w-3" />
                    {task.dueLabel}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
