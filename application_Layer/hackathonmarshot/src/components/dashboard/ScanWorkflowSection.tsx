import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { WorkflowStage } from "@/types/admin";

interface ScanWorkflowSectionProps {
  stages: WorkflowStage[];
}

export function ScanWorkflowSection({ stages }: ScanWorkflowSectionProps) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle>Scan Workflow Overview</CardTitle>
        <CardDescription>
          Distribution of 248 demo MRI studies across review stages.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between space-y-4">
        <div className="space-y-4">
          {stages.map((stage) => (
            <div key={stage.id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[#172033]">
                  {stage.label}
                </span>
                <div className="flex items-center gap-2">
                  <span className="tabular-nums text-xs font-semibold text-[#172033]">
                    {stage.count}
                  </span>
                  <Badge variant={stage.badgeTone} className="px-2 py-0 text-[10.5px]">
                    {stage.percentage.toFixed(1)}%
                  </Badge>
                </div>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF2F7]">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-300",
                    stage.barColor
                  )}
                  style={{ width: `${Math.max(stage.percentage, 2)}%` }}
                />
              </div>

              <p className="text-[11px] text-[#64748B]">{stage.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-2 rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] px-3 py-2 text-[11px] text-[#5B6B82]">
          Illustrative queue breakdown: 186 finalized + 24 under review + 16
          ready + 12 processing + 10 failed = 248 uploaded scans.
        </div>
      </CardContent>
    </Card>
  );
}
