import { Calendar, FilterX, Search, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type {
  PatientAgeGroup,
  PatientFiltersState,
  PatientGender,
  PatientReportStatus,
  PatientScanStatus,
} from "@/types/patient";

interface PatientFiltersProps {
  filters: PatientFiltersState;
  onChange: (patch: Partial<PatientFiltersState>) => void;
  onClear: () => void;
  matchingCount: number;
  totalCount: number;
}

export function PatientFilters({
  filters,
  onChange,
  onClear,
  matchingCount,
  totalCount,
}: PatientFiltersProps) {
  const activeCount = [
    filters.searchQuery.trim() !== "",
    filters.gender !== "All",
    filters.ageGroup !== "All",
    filters.scanStatus !== "All",
    filters.reportStatus !== "All",
    filters.registrationDate !== "",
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
            sample profiles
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
            htmlFor="patients-search"
            className="mb-1.5 block text-[11px] font-medium text-[#64748B]"
          >
            Patient ID, Name, Phone or Scan ID
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <Input
              id="patients-search"
              type="search"
              value={filters.searchQuery}
              onChange={(e) => onChange({ searchQuery: e.target.value })}
              placeholder="PT-10482, Rohan, MRI-2026..."
              className="h-9 bg-[#FAFBFD] pl-9 text-xs focus-visible:bg-white"
            />
          </div>
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="filter-gender"
            className="mb-1.5 block text-[11px] font-medium text-[#64748B]"
          >
            Gender
          </label>
          <select
            id="filter-gender"
            value={filters.gender}
            onChange={(e) =>
              onChange({ gender: e.target.value as PatientGender | "All" })
            }
            className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-[#FAFBFD] px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          >
            <option value="All">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="filter-age-group"
            className="mb-1.5 block text-[11px] font-medium text-[#64748B]"
          >
            Age Group
          </label>
          <select
            id="filter-age-group"
            value={filters.ageGroup}
            onChange={(e) =>
              onChange({ ageGroup: e.target.value as PatientAgeGroup })
            }
            className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-[#FAFBFD] px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          >
            <option value="All">All Ages</option>
            <option value="Under 18">Under 18</option>
            <option value="18–40">18–40</option>
            <option value="41–60">41–60</option>
            <option value="Above 60">Above 60</option>
          </select>
        </div>

        <div className="lg:col-span-1">
          <label
            htmlFor="filter-scan-status"
            className="mb-1.5 block text-[11px] font-medium text-[#64748B]"
          >
            Scan
          </label>
          <select
            id="filter-scan-status"
            value={filters.scanStatus}
            onChange={(e) =>
              onChange({
                scanStatus: e.target.value as PatientScanStatus | "All",
              })
            }
            className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-[#FAFBFD] px-2 text-xs text-[#172033] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          >
            <option value="All">All</option>
            <option value="Uploaded">Uploaded</option>
            <option value="Under Review">Under Review</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="filter-report-status"
            className="mb-1.5 block text-[11px] font-medium text-[#64748B]"
          >
            Report Status
          </label>
          <select
            id="filter-report-status"
            value={filters.reportStatus}
            onChange={(e) =>
              onChange({
                reportStatus: e.target.value as PatientReportStatus | "All",
              })
            }
            className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-[#FAFBFD] px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          >
            <option value="All">All Statuses</option>
            <option value="Not Started">Not Started</option>
            <option value="Draft">Draft</option>
            <option value="Pending Review">Pending Review</option>
            <option value="Finalized">Finalized</option>
          </select>
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="filter-reg-date"
            className="mb-1.5 flex items-center gap-1 text-[11px] font-medium text-[#64748B]"
          >
            <Calendar className="h-3 w-3" />
            Reg. Date
          </label>
          <Input
            id="filter-reg-date"
            type="date"
            value={filters.registrationDate}
            onChange={(e) => onChange({ registrationDate: e.target.value })}
            className="h-9 bg-[#FAFBFD] text-xs focus-visible:bg-white"
          />
        </div>
      </div>
    </Card>
  );
}
