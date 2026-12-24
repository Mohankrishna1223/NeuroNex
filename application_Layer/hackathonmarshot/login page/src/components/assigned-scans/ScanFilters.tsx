import { Calendar, FilterX, Search, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type {
  ScanAiStatus,
  ScanFiltersState,
  ScanPriority,
  ScanReviewStatus,
} from "@/types/scan";

interface ScanFiltersProps {
  filters: ScanFiltersState;
  onChange: (patch: Partial<ScanFiltersState>) => void;
  onClear: () => void;
  matchingCount: number;
  totalCount: number;
}

export function ScanFilters({
  filters,
  onChange,
  onClear,
  matchingCount,
  totalCount,
}: ScanFiltersProps) {
  const activeFilterCount = [
    filters.searchQuery.trim() !== "",
    filters.reviewStatus !== "All",
    filters.aiStatus !== "All",
    filters.priority !== "All",
    filters.scanDate !== "",
  ].filter(Boolean).length;

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#2563EB]" />
          <h2 className="text-sm font-semibold text-[#172033]">
            Search &amp; Filters
          </h2>
          {activeFilterCount > 0 && (
            <Badge variant="default" className="text-[11px]">
              {activeFilterCount} active
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-3">
          <p className="text-xs text-[#64748B]">
            Showing{" "}
            <span className="font-semibold tabular-nums text-[#172033]">
              {matchingCount}
            </span>{" "}
            of{" "}
            <span className="font-semibold tabular-nums text-[#172033]">
              {totalCount}
            </span>{" "}
            scans
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClear}
            disabled={activeFilterCount === 0}
            className="h-8 gap-1.5 text-xs"
            title="Reset search and all active filters"
          >
            <FilterX className="h-3.5 w-3.5" />
            Clear Filters
          </Button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        {/* Search by Patient ID, Patient Name, or Scan ID */}
        <div className="lg:col-span-4">
          <label
            htmlFor="assigned-scans-search"
            className="mb-1.5 block text-[11px] font-medium text-[#64748B]"
          >
            Patient ID, Name, or Scan ID
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <Input
              id="assigned-scans-search"
              type="search"
              value={filters.searchQuery}
              onChange={(e) => onChange({ searchQuery: e.target.value })}
              placeholder="e.g. PT-10482, Rohan, MRI-2026-0891"
              className="h-9 bg-[#FAFBFD] pl-9 text-xs focus-visible:bg-white"
            />
          </div>
        </div>

        {/* Review / Scan Status */}
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-review-status"
            className="mb-1.5 block text-[11px] font-medium text-[#64748B]"
          >
            Scan Status
          </label>
          <select
            id="filter-review-status"
            value={filters.reviewStatus}
            onChange={(e) =>
              onChange({
                reviewStatus: e.target.value as ScanReviewStatus | "All",
              })
            }
            className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-[#FAFBFD] px-2.5 text-xs text-[#172033] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {/* AI Analysis Status */}
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-ai-status"
            className="mb-1.5 block text-[11px] font-medium text-[#64748B]"
          >
            AI Analysis Status
          </label>
          <select
            id="filter-ai-status"
            value={filters.aiStatus}
            onChange={(e) =>
              onChange({
                aiStatus: e.target.value as ScanAiStatus | "All",
              })
            }
            className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-[#FAFBFD] px-2.5 text-xs text-[#172033] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          >
            <option value="All">All AI States</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
            <option value="Flagged">Flagged</option>
          </select>
        </div>

        {/* Priority */}
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-priority"
            className="mb-1.5 block text-[11px] font-medium text-[#64748B]"
          >
            Priority
          </label>
          <select
            id="filter-priority"
            value={filters.priority}
            onChange={(e) =>
              onChange({
                priority: e.target.value as ScanPriority | "All",
              })
            }
            className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-[#FAFBFD] px-2.5 text-xs text-[#172033] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          >
            <option value="All">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        {/* Scan Date */}
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-scan-date"
            className="mb-1.5 flex items-center gap-1 text-[11px] font-medium text-[#64748B]"
          >
            <Calendar className="h-3 w-3" />
            Scan Date
          </label>
          <Input
            id="filter-scan-date"
            type="date"
            value={filters.scanDate}
            onChange={(e) => onChange({ scanDate: e.target.value })}
            className="h-9 bg-[#FAFBFD] text-xs focus-visible:bg-white"
          />
        </div>
      </div>
    </Card>
  );
}
