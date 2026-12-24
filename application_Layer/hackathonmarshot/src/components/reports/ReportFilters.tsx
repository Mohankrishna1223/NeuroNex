import { Calendar, FilterX, Search, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type {
  ReportFiltersState,
  ReportPriority,
  ReportScanType,
  ReportStatus,
} from "@/types/report";

interface ReportFiltersProps {
  filters: ReportFiltersState;
  onChange: (patch: Partial<ReportFiltersState>) => void;
  onClear: () => void;
  matchingCount: number;
  totalCount: number;
}

export function ReportFilters({
  filters,
  onChange,
  onClear,
  matchingCount,
  totalCount,
}: ReportFiltersProps) {
  const activeCount = [
    filters.searchQuery.trim() !== "",
    filters.status !== "All",
    filters.scanType !== "All",
    filters.priority !== "All",
    filters.dateFrom !== "",
    filters.dateTo !== "",
  ].filter(Boolean).length;

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#2563EB]" />
          <h2 className="text-sm font-semibold text-[#172033]">
            Search &amp; Filters
          </h2>
          {activeCount > 0 && (
            <Badge variant="default" className="text-[11px]">
              {activeCount} active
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
            reports
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClear}
            disabled={activeCount === 0}
            className="h-8 gap-1.5 text-xs"
          >
            <FilterX className="h-3.5 w-3.5" />
            Clear Filters
          </Button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <label
            htmlFor="report-search"
            className="mb-1.5 block text-[11px] font-medium text-[#64748B]"
          >
            Patient ID, Name, Scan or Report ID
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <Input
              id="report-search"
              type="search"
              value={filters.searchQuery}
              onChange={(e) => onChange({ searchQuery: e.target.value })}
              placeholder="RPT-2026-1048, PT-10482..."
              className="h-9 bg-[#FAFBFD] pl-9 text-xs focus-visible:bg-white"
            />
          </div>
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="report-status-filter"
            className="mb-1.5 block text-[11px] font-medium text-[#64748B]"
          >
            Report Status
          </label>
          <select
            id="report-status-filter"
            value={filters.status}
            onChange={(e) =>
              onChange({ status: e.target.value as ReportStatus | "All" })
            }
            className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-[#FAFBFD] px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          >
            <option value="All">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Pending Review">Pending Review</option>
            <option value="Finalized">Finalized</option>
          </select>
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="report-scantype-filter"
            className="mb-1.5 block text-[11px] font-medium text-[#64748B]"
          >
            Scan Type
          </label>
          <select
            id="report-scantype-filter"
            value={filters.scanType}
            onChange={(e) =>
              onChange({ scanType: e.target.value as ReportScanType | "All" })
            }
            className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-[#FAFBFD] px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          >
            <option value="All">All Types</option>
            <option value="Brain MRI">Brain MRI</option>
            <option value="Contrast MRI">Contrast MRI</option>
            <option value="Functional MRI">Functional MRI</option>
          </select>
        </div>

        <div className="lg:col-span-1">
          <label
            htmlFor="report-priority-filter"
            className="mb-1.5 block text-[11px] font-medium text-[#64748B]"
          >
            Priority
          </label>
          <select
            id="report-priority-filter"
            value={filters.priority}
            onChange={(e) =>
              onChange({ priority: e.target.value as ReportPriority | "All" })
            }
            className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-[#FAFBFD] px-2 text-xs text-[#172033] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          >
            <option value="All">All</option>
            <option value="Normal">Normal</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="report-date-from"
            className="mb-1.5 flex items-center gap-1 text-[11px] font-medium text-[#64748B]"
          >
            <Calendar className="h-3 w-3" />
            From Date
          </label>
          <Input
            id="report-date-from"
            type="date"
            value={filters.dateFrom}
            onChange={(e) => onChange({ dateFrom: e.target.value })}
            className="h-9 bg-[#FAFBFD] text-xs focus-visible:bg-white"
          />
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="report-date-to"
            className="mb-1.5 flex items-center gap-1 text-[11px] font-medium text-[#64748B]"
          >
            <Calendar className="h-3 w-3" />
            To Date
          </label>
          <Input
            id="report-date-to"
            type="date"
            value={filters.dateTo}
            onChange={(e) => onChange({ dateTo: e.target.value })}
            className="h-9 bg-[#FAFBFD] text-xs focus-visible:bg-white"
          />
        </div>
      </div>
    </Card>
  );
}
