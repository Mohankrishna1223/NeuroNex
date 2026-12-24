import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReportTimelineEvent } from "@/types/report";

interface ReportTimelineProps {
  events: ReportTimelineEvent[];
}

export function ReportTimeline({ events }: ReportTimelineProps) {
  return (
    <ol className="relative space-y-4">
      {events.map((event, idx) => {
        const isLast = idx === events.length - 1;
        return (
          <li key={event.id} className="relative flex gap-3">
            {!isLast && (
              <span
                className={cn(
                  "absolute left-[11px] top-6 h-[calc(100%-6px)] w-px",
                  event.completed ? "bg-emerald-300" : "bg-[#E5E9F2]"
                )}
                aria-hidden="true"
              />
            )}
            <div className="relative z-10 mt-0.5 shrink-0 bg-white">
              {event.completed ? (
                <CheckCircle2 className="h-[22px] w-[22px] text-emerald-600" />
              ) : (
                <Circle className="h-[22px] w-[22px] text-slate-300" />
              )}
            </div>

            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  className={cn(
                    "text-[13px] font-semibold",
                    event.completed ? "text-[#172033]" : "text-[#64748B]"
                  )}
                >
                  {event.label}
                </p>
                <div className="flex items-center gap-1.5">
                  <span className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[10px] font-medium text-[#64748B]">
                    {event.source === "session" ? "UI action" : "Illustrative"}
                  </span>
                  <span className="text-[11px] tabular-nums text-[#94A3B8]">
                    {event.timestamp}
                  </span>
                </div>
              </div>
              <p className="mt-0.5 text-xs text-[#64748B]">
                {event.description}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
