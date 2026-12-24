import { CheckCircle2, Clock, FileEdit } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ReportPriority, ReportStatus } from "@/types/report";

const STATUS_META: Record<
  ReportStatus,
  {
    variant: "secondary" | "warning" | "success";
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  Draft: { variant: "secondary", icon: FileEdit },
  "Pending Review": { variant: "warning", icon: Clock },
  Finalized: { variant: "success", icon: CheckCircle2 },
};

export function ReportStatusBadge({
  status,
  className,
}: {
  status: ReportStatus;
  className?: string;
}) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;
  return (
    <Badge variant={meta.variant} className={cn("gap-1 font-medium", className)}>
      <Icon className="h-3 w-3 shrink-0" />
      {status}
    </Badge>
  );
}

const PRIORITY_STYLE: Record<ReportPriority, string> = {
  Normal: "border-slate-200 bg-slate-100 text-slate-700",
  Medium: "border-amber-200 bg-amber-50 text-amber-800",
  High: "border-rose-200 bg-rose-50 text-rose-700",
};

const PRIORITY_DOT: Record<ReportPriority, string> = {
  Normal: "bg-slate-400",
  Medium: "bg-amber-500",
  High: "bg-rose-600",
};

export function ReportPriorityBadge({
  priority,
  className,
}: {
  priority: ReportPriority;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-semibold",
        PRIORITY_STYLE[priority],
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", PRIORITY_DOT[priority])} />
      {priority}
    </span>
  );
}
