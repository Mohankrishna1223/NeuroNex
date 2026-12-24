import { ArrowLeft, Calendar, Scan } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatClinicalDate } from "@/lib/utils";
import type { MriReviewState, MriStudyRecord } from "@/types/mri";

interface ScanHeaderProps {
  study: MriStudyRecord;
  reviewStatus: MriReviewState;
  onBackToAssignedScans: () => void;
}

const STATUS_VARIANT: Record<
  MriReviewState,
  "warning" | "default" | "success"
> = {
  Pending: "warning",
  "In Progress": "default",
  Reviewed: "success",
};

export function ScanHeader({
  study,
  reviewStatus,
  onBackToAssignedScans,
}: ScanHeaderProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#E5E9F2] bg-white p-4 shadow-card sm:p-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#101D35] text-white">
            <Scan className="h-4 w-4" />
          </div>
          <h2 className="text-lg font-semibold tracking-tight text-[#172033]">
            MRI Scan Review
          </h2>
          <Badge variant={STATUS_VARIANT[reviewStatus]}>{reviewStatus}</Badge>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B]">
          <span>
            Patient:{" "}
            <strong className="font-semibold text-[#172033]">
              {study.patientName}
            </strong>{" "}
            <span className="font-mono text-[#475569]">({study.patientId})</span>
          </span>
          <span className="hidden text-[#CBD5E1] sm:inline">|</span>
          <span>
            Scan ID:{" "}
            <strong className="font-mono font-semibold text-[#2563EB]">
              {study.scanId}
            </strong>
          </span>
          <span className="hidden text-[#CBD5E1] sm:inline">|</span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-[#94A3B8]" />
            {formatClinicalDate(study.scanDate)}
          </span>
          <span className="hidden text-[#CBD5E1] sm:inline">|</span>
          <span>
            Type:{" "}
            <strong className="font-medium text-[#172033]">
              {study.scanType}
            </strong>
          </span>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onBackToAssignedScans}
        className="h-9 shrink-0 gap-1.5 self-start lg:self-auto"
        title="Return to Assigned MRI Scans queue"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Assigned Scans
      </Button>
    </div>
  );
}
