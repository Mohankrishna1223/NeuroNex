import { useState } from "react";
import {
  Activity,
  AlertCircle,
  ClipboardCheck,
  Cpu,
  FlaskConical,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ACTIVITY_CATEGORY_OPTIONS,
  USER_ROLE_OPTIONS,
} from "@/data/systemLogsMockData";
import { cn } from "@/lib/utils";
import type {
  SystemActivityRecord,
  SystemUserRole,
} from "@/types/systemLogs";

interface SystemActivityTimelineCardProps {
  records: SystemActivityRecord[];
}

const ROLE_ICON: Record<
  SystemUserRole,
  {
    icon: React.ComponentType<{ className?: string }>;
    bg: string;
    color: string;
  }
> = {
  Admin: { icon: ShieldCheck, bg: "bg-slate-100", color: "text-[#101D35]" },
  Labs: { icon: FlaskConical, bg: "bg-sky-50", color: "text-sky-600" },
  Radiologist: {
    icon: Stethoscope,
    bg: "bg-emerald-50",
    color: "text-emerald-600",
  },
  "AI System": { icon: Cpu, bg: "bg-indigo-50", color: "text-indigo-600" },
};

export function SystemActivityTimelineCard({
  records,
}: SystemActivityTimelineCardProps) {
  const [roleFilter, setRoleFilter] = useState("All");
  const [catFilter, setCatFilter] = useState("All");

  const items = records
    .filter((r) => {
      const mRole = roleFilter === "All" || r.userRole === roleFilter;
      const mCat = catFilter === "All" || r.category === catFilter;
      return mRole && mCat;
    })
    .slice(0, 9);

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Activity Timeline</CardTitle>
          <CardDescription>
            Chronological snapshot of platform events filtered by role and
            category (demo).
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Timeline role filter"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033]"
          >
            {USER_ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r === "All" ? "All Roles" : r}
              </option>
            ))}
          </select>

          <select
            aria-label="Timeline category filter"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033]"
          >
            {ACTIVITY_CATEGORY_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All Categories" : c}
              </option>
            ))}
          </select>
        </div>
      </CardHeader>

      <CardContent>
        {items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#CBD5E1] py-8 text-center text-xs text-[#64748B]">
            No timeline events match the selected role or category.
          </div>
        ) : (
          <ol className="relative space-y-3.5 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-[#E5E9F2]">
            {items.map((evt) => {
              const meta = ROLE_ICON[evt.userRole];
              const Icon =
                evt.status === "Failed"
                  ? AlertCircle
                  : evt.category === "Report Finalization"
                    ? ClipboardCheck
                    : meta.icon ?? Activity;
              return (
                <li key={evt.activityId} className="relative flex items-start gap-3">
                  <div
                    className={cn(
                      "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white ring-1 ring-[#E5E9F2]",
                      evt.status === "Failed" ? "bg-rose-50" : meta.bg
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4",
                        evt.status === "Failed" ? "text-rose-600" : meta.color
                      )}
                    />
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-[13px] text-[#172033]">
                        <span className="font-semibold">{evt.userName}</span>{" "}
                        <span className="text-[#5B6B82]">— {evt.action}</span>
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
                          {evt.userRole}
                        </Badge>
                        <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                          {evt.category}
                        </Badge>
                        {evt.relatedScanId && (
                          <span className="font-mono text-[11px] font-medium text-[#2563EB]">
                            {evt.relatedScanId}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="tabular-nums shrink-0 text-[11px] text-[#64748B] sm:text-right">
                      <p>{evt.dateLabel}</p>
                      <p>{evt.timeLabel}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
