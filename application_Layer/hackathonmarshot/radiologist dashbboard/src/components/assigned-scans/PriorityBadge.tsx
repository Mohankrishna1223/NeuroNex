import { cn } from "@/lib/utils";
import type { ScanPriority } from "@/types/scan";

interface PriorityBadgeProps {
  priority: ScanPriority;
  className?: string;
}

const PRIORITY_META: Record<
  ScanPriority,
  { badge: string; dot: string; tooltip: string }
> = {
  Low: {
    badge: "border-slate-200 bg-slate-100 text-slate-700",
    dot: "bg-slate-400",
    tooltip: "Routine priority — standard turnaround.",
  },
  Medium: {
    badge: "border-blue-200 bg-blue-50 text-blue-700",
    dot: "bg-[#2563EB]",
    tooltip: "Medium priority — review during current shift.",
  },
  High: {
    badge: "border-amber-200 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
    tooltip: "High priority — expedite review.",
  },
  Critical: {
    badge: "border-rose-200 bg-rose-50 text-rose-700",
    dot: "bg-rose-600",
    tooltip: "Critical priority — immediate radiologist attention.",
  },
};

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const meta = PRIORITY_META[priority];

  return (
    <span
      title={meta.tooltip}
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-semibold",
        meta.badge,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
      {priority}
    </span>
  );
}
