import { useMemo, useState } from "react";
import { AlertTriangle, Eye, FilterX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type {
  ActiveAnalysisContext,
  AiObservationItem,
  AnalysisPlane,
  FlagPriority,
  VerificationStatus,
} from "@/types/aiAnalysis";

interface FlaggedSlicesPanelProps {
  context: ActiveAnalysisContext;
  observations: AiObservationItem[];
  activePlane: AnalysisPlane;
  currentSliceNumber: number;
  onViewSlice: (plane: AnalysisPlane, sliceIndex: number) => void;
}

const PRIORITY_BADGE: Record<FlagPriority, string> = {
  High: "border-rose-200 bg-rose-50 text-rose-700",
  Medium: "border-amber-200 bg-amber-50 text-amber-800",
  Low: "border-slate-200 bg-slate-100 text-slate-700",
};

const STATUS_BADGE: Record<
  VerificationStatus,
  "warning" | "success" | "danger" | "default"
> = {
  Pending: "warning",
  Accepted: "success",
  Rejected: "danger",
  "Further Review Required": "default",
};

export function FlaggedSlicesPanel({
  context,
  observations,
  activePlane,
  currentSliceNumber,
  onViewSlice,
}: FlaggedSlicesPanelProps) {
  const [priorityFilter, setPriorityFilter] = useState<FlagPriority | "All">(
    "All"
  );
  const [statusFilter, setStatusFilter] = useState<VerificationStatus | "All">(
    "All"
  );

  const filteredItems = useMemo(() => {
    return observations.filter((obs) => {
      if (priorityFilter !== "All" && obs.priority !== priorityFilter) {
        return false;
      }
      if (statusFilter !== "All" && obs.verificationStatus !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [observations, priorityFilter, statusFilter]);

  const hasFilters = priorityFilter !== "All" || statusFilter !== "All";

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <CardHeader className="border-b border-[#EDF1F7] pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Flagged Slices
            </CardTitle>
            <CardDescription className="mt-1">
              Sample flagged slices ({filteredItems.length} shown). Click View
              Slice to load in the viewer.
            </CardDescription>
          </div>
          {hasFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setPriorityFilter("All");
                setStatusFilter("All");
              }}
              className="h-7 gap-1 px-2 text-xs"
            >
              <FilterX className="h-3 w-3" />
              Clear
            </Button>
          )}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <select
            value={priorityFilter}
            onChange={(e) =>
              setPriorityFilter(e.target.value as FlagPriority | "All")
            }
            aria-label="Filter flagged slices by priority"
            className="h-8 rounded-lg border border-[#DCE2EC] bg-[#FAFBFD] px-2 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none"
          >
            <option value="All">Priority: All</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as VerificationStatus | "All")
            }
            aria-label="Filter flagged slices by verification status"
            className="h-8 rounded-lg border border-[#DCE2EC] bg-[#FAFBFD] px-2 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none"
          >
            <option value="All">Status: All</option>
            <option value="Pending">Pending</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
            <option value="Further Review Required">Further Review</option>
          </select>
        </div>
      </CardHeader>

      <CardContent className="max-h-[430px] flex-1 space-y-2.5 overflow-y-auto p-3.5">
        {filteredItems.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#64748B]">
            <p className="font-medium text-[#334155]">
              No flagged slices match these filters.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => {
                setPriorityFilter("All");
                setStatusFilter("All");
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          filteredItems.map((obs) => {
            const planeData = context.planes[obs.plane];
            const sliceObj = planeData.slices[obs.sliceNumber - 1];
            const isActive =
              activePlane === obs.plane &&
              currentSliceNumber === obs.sliceNumber;

            return (
              <div
                key={obs.id}
                className={cn(
                  "flex items-center gap-3 rounded-lg border p-2.5 transition-colors",
                  isActive
                    ? "border-[#2563EB] bg-[#EFF6FF]/60"
                    : "border-[#E5E9F2] bg-white hover:border-[#CBD5E1]"
                )}
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-md border border-[#CBD5E1] bg-black">
                  <img
                    src={sliceObj.thumbnailUrl}
                    alt={`${planeData.label} slice ${obs.sliceNumber} thumbnail`}
                    className="h-full w-full object-contain grayscale"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-xs font-semibold text-[#172033]">
                      {planeData.label} #{obs.sliceNumber}
                    </span>
                    <span
                      className={cn(
                        "rounded border px-1.5 py-0.5 text-[10px] font-semibold",
                        PRIORITY_BADGE[obs.priority]
                      )}
                    >
                      {obs.priority}
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-[#475569]">
                    {obs.category}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge
                      variant={STATUS_BADGE[obs.verificationStatus]}
                      className="px-2 py-0 text-[10px]"
                    >
                      {obs.verificationStatus === "Further Review Required"
                        ? "Further Review"
                        : obs.verificationStatus}
                    </Badge>
                    <span className="font-mono text-[10px] text-[#64748B]">
                      Score: {obs.confidenceScore}% (demo)
                    </span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant={isActive ? "default" : "outline"}
                  size="sm"
                  onClick={() => onViewSlice(obs.plane, obs.sliceNumber - 1)}
                  className="h-7 shrink-0 gap-1 px-2.5 text-[11px]"
                >
                  <Eye className="h-3 w-3" />
                  View Slice
                </Button>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
