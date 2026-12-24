import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { MriPlaneSeries, MriReviewState, MriStudyRecord } from "@/types/mri";

interface AIFindingsPanelProps {
  study: MriStudyRecord;
  activeSeries: MriPlaneSeries;
  currentSliceIndex: number;
  reviewStatus: MriReviewState;
  onJumpToSlice: (index: number) => void;
}

export function AIFindingsPanel({
  study,
  activeSeries,
  currentSliceIndex,
  reviewStatus,
  onJumpToSlice,
}: AIFindingsPanelProps) {
  const flaggedSlices = activeSeries.slices
    .map((slice, index) => ({ slice, index }))
    .filter(({ slice }) => slice.isFlagged);

  const isVerified = reviewStatus === "Reviewed";

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-[#EDF1F7] pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle>AI Findings (Preliminary)</CardTitle>
            <CardDescription className="mt-1">
              Illustrative triage summary for {activeSeries.label} plane.
            </CardDescription>
          </div>
          <Badge
            variant={
              study.aiAnalysisStatus.includes("Flagged")
                ? "warning"
                : study.aiAnalysisStatus === "Pending"
                  ? "default"
                  : "success"
            }
          >
            {study.aiAnalysisStatus.includes("Flagged")
              ? "Flagged"
              : study.aiAnalysisStatus === "Pending"
                ? "Pending"
                : "No Flags"}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pt-4 text-xs">
        {/* Mandatory Preliminary Disclaimer */}
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p className="leading-relaxed font-medium">{study.disclaimer}</p>
        </div>

        {/* Metrics Grid */}
        <dl className="grid grid-cols-2 gap-2.5">
          <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] p-2.5">
            <dt className="text-[11px] text-[#64748B]">AI Analysis Status</dt>
            <dd className="mt-1 font-semibold text-[#172033]">
              {study.aiAnalysisStatus}
            </dd>
          </div>

          <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] p-2.5">
            <dt className="text-[11px] text-[#64748B]">
              Flagged Slices ({activeSeries.label})
            </dt>
            <dd className="mt-1 text-base font-bold tabular-nums text-[#172033]">
              {flaggedSlices.length}
              <span className="ml-1 text-[11px] font-normal text-[#94A3B8]">
                / {activeSeries.slices.length}
              </span>
            </dd>
          </div>

          <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] p-2.5">
            <dt className="text-[11px] text-[#64748B]">
              Confidence (Illustrative)
            </dt>
            <dd className="mt-1 flex items-baseline gap-1 font-semibold tabular-nums text-[#172033]">
              <span>{study.illustrativeConfidence}%</span>
              <span className="text-[10px] font-normal text-[#64748B]">
                non-diagnostic
              </span>
            </dd>
          </div>

          <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] p-2.5">
            <dt className="text-[11px] text-[#64748B]">Verification Status</dt>
            <dd className="mt-1 inline-flex items-center gap-1 font-semibold text-[#172033]">
              {isVerified ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Verified</span>
                </>
              ) : (
                <>
                  <Info className="h-3.5 w-3.5 text-amber-600" />
                  <span className="text-amber-700">Awaiting Review</span>
                </>
              )}
            </dd>
          </div>
        </dl>

        {/* Flagged Slice Jump Buttons */}
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Flagged Slice Numbers
          </p>
          {flaggedSlices.length === 0 ? (
            <p className="text-xs text-[#64748B]">
              No sample flagged slices on this view.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {flaggedSlices.map(({ slice, index }) => {
                const isActive = index === currentSliceIndex;
                return (
                  <button
                    key={slice.sliceNumber}
                    type="button"
                    onClick={() => onJumpToSlice(index)}
                    title={`Jump viewer to ${activeSeries.label} slice ${slice.sliceNumber}`}
                    className={cn(
                      "rounded-md border px-2.5 py-1 font-mono text-xs font-semibold tabular-nums transition-colors",
                      isActive
                        ? "border-[#2563EB] bg-[#2563EB] text-white"
                        : "border-amber-200 bg-amber-50 text-amber-800 hover:border-amber-400 hover:bg-amber-100"
                    )}
                  >
                    Slice {slice.sliceNumber}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Sample Observations */}
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Observations (Sample Text)
          </p>
          <ul className="space-y-1.5 text-xs leading-relaxed text-[#475569]">
            {study.observations.map((obs, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 rounded-lg border border-[#EDF1F7] bg-[#FAFBFD] px-2.5 py-2"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                <span>{obs}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
