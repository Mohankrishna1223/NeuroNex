import { AlertTriangle, CheckCircle2, ClipboardList } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  ActiveAnalysisContext,
  AiObservationItem,
  AnalysisPlane,
} from "@/types/aiAnalysis";

interface AIFindingsPanelProps {
  context: ActiveAnalysisContext;
  observations: AiObservationItem[];
  onJumpToSlice: (plane: AnalysisPlane, sliceIndex: number) => void;
}

export function AIFindingsPanel({
  context,
  observations,
  onJumpToSlice,
}: AIFindingsPanelProps) {
  const pendingCount = observations.filter(
    (o) =>
      o.verificationStatus === "Pending" ||
      o.verificationStatus === "Further Review Required"
  ).length;

  const avgScore =
    observations.length > 0
      ? Math.round(
          observations.reduce((sum, o) => sum + o.confidenceScore, 0) /
            observations.length
        )
      : 0;

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="border-b border-[#EDF1F7] pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-[#2563EB]" />
              AI Findings &amp; Observations
            </CardTitle>
            <CardDescription className="mt-1">
              Demonstration observations grouped by slice. Not clinical
              diagnoses.
            </CardDescription>
          </div>
          <Badge variant="warning" className="shrink-0">
            Demo Output
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-4 pt-4 text-xs">
        {/* Analysis Summary */}
        <div className="rounded-lg border border-[#E5E9F2] bg-[#F8FAFC] p-3 leading-relaxed text-[#334155]">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Analysis Summary
          </p>
          <p>{context.analysisSummary}</p>
        </div>

        {/* Key Figures */}
        <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-lg border border-[#EDF1F7] bg-white p-2.5">
            <dt className="text-[10.5px] text-[#64748B]">Flagged Markers</dt>
            <dd className="mt-1 text-lg font-bold tabular-nums text-[#172033]">
              {observations.length}
            </dd>
          </div>
          <div className="rounded-lg border border-[#EDF1F7] bg-white p-2.5">
            <dt className="text-[10.5px] text-[#64748B]">Avg Score (Demo)</dt>
            <dd className="mt-1 text-lg font-bold tabular-nums text-[#172033]">
              {avgScore}%
            </dd>
          </div>
          <div className="rounded-lg border border-[#EDF1F7] bg-white p-2.5">
            <dt className="text-[10.5px] text-[#64748B]">Status</dt>
            <dd className="mt-1 inline-flex items-center gap-1 font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Complete
            </dd>
          </div>
          <div className="rounded-lg border border-[#EDF1F7] bg-white p-2.5">
            <dt className="text-[10.5px] text-[#64748B]">Need Verification</dt>
            <dd className="mt-1 inline-flex items-center gap-1 text-lg font-bold tabular-nums text-amber-600">
              <AlertTriangle className="h-3.5 w-3.5" />
              {pendingCount}
            </dd>
          </div>
        </dl>

        {/* Grouped Slice Observations */}
        <div className="max-h-[250px] space-y-2 overflow-y-auto pr-1">
          {observations.map((obs) => {
            const label = `${obs.plane.charAt(0).toUpperCase()}${obs.plane.slice(1)} Slice ${obs.sliceNumber}`;
            return (
              <div
                key={`finding-${obs.id}`}
                className="rounded-lg border border-[#EDF1F7] bg-[#FAFBFD] p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onJumpToSlice(obs.plane, obs.sliceNumber - 1)}
                    className="font-mono text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    {label}
                  </button>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10.5px] text-[#64748B]">
                      Est. {obs.confidenceScore}%
                    </span>
                    <Badge
                      variant={
                        obs.verificationStatus === "Accepted"
                          ? "success"
                          : obs.verificationStatus === "Rejected"
                            ? "danger"
                            : obs.verificationStatus === "Further Review Required"
                              ? "default"
                              : "warning"
                      }
                      className="px-2 py-0 text-[10px]"
                    >
                      {obs.verificationStatus === "Further Review Required"
                        ? "Further Review"
                        : obs.verificationStatus}
                    </Badge>
                  </div>
                </div>
                <p className="mt-1 text-[11px] font-medium text-[#172033]">
                  {obs.category}
                </p>
                <p className="mt-0.5 leading-relaxed text-[#475569]">
                  {obs.description}
                </p>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
