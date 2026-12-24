import {
  Activity,
  ClipboardPlus,
  FileCheck2,
  ScanEye,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ActivityItem, ActivityType } from "@/types/dashboard";

interface RecentActivityCardProps {
  activities: ActivityItem[];
  onSelectScanByCode: (scanId: string) => void;
}

const ACTIVITY_META: Record<
  ActivityType,
  {
    icon: React.ComponentType<{ className?: string }>;
    bg: string;
    color: string;
  }
> = {
  assigned: {
    icon: ClipboardPlus,
    bg: "bg-blue-50 border-blue-200",
    color: "text-[#2563EB]",
  },
  ai_completed: {
    icon: Activity,
    bg: "bg-amber-50 border-amber-200",
    color: "text-amber-600",
  },
  review_started: {
    icon: ScanEye,
    bg: "bg-slate-100 border-slate-200",
    color: "text-[#172033]",
  },
  report_finalized: {
    icon: FileCheck2,
    bg: "bg-emerald-50 border-emerald-200",
    color: "text-emerald-600",
  },
};

export function RecentActivityCard({
  activities,
  onSelectScanByCode,
}: RecentActivityCardProps) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="pb-3">
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>
          Latest assignment, triage, review, and sign-off events.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1">
        <ol className="relative space-y-4">
          {activities.map((item, idx) => {
            const meta = ACTIVITY_META[item.type];
            const Icon = meta.icon;
            const isLast = idx === activities.length - 1;

            return (
              <li key={item.id} className="relative flex gap-3">
                {!isLast && (
                  <span
                    className="absolute left-[15px] top-8 h-[calc(100%-8px)] w-px bg-[#E5E9F2]"
                    aria-hidden="true"
                  />
                )}
                <div
                  className={cn(
                    "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border",
                    meta.bg,
                    meta.color
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>

                <div className="min-w-0 flex-1 pb-1">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                    <p className="text-[13px] font-semibold text-[#172033]">
                      {item.title}
                    </p>
                    <span className="text-[11px] tabular-nums text-[#94A3B8]">
                      {item.timestamp}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#5B6B82]">
                    {item.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectScanByCode(item.scanId)}
                    className="mt-1 font-mono text-[11px] font-medium text-[#2563EB] hover:underline"
                  >
                    Open {item.scanId}
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}
