import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileSearch,
  FilterX,
} from "lucide-react";
import { PriorityBadge } from "@/components/assigned-scans/PriorityBadge";
import {
  AiStatusBadge,
  ReviewStatusBadge,
} from "@/components/assigned-scans/ScanStatusBadge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn, formatClinicalDate } from "@/lib/utils";
import type { AssignedScanRecord, SortDirection } from "@/types/scan";

interface ScanTableProps {
  scans: AssignedScanRecord[];
  loading: boolean;
  selectedScanId: string | null;
  sortDirection: SortDirection;
  onToggleSortDate: () => void;
  onViewDetails: (scan: AssignedScanRecord) => void;
  onClearFilters: () => void;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export function ScanTable({
  scans,
  loading,
  selectedScanId,
  sortDirection,
  onToggleSortDate,
  onViewDetails,
  onClearFilters,
  currentPage,
  pageSize,
  onPageChange,
}: ScanTableProps) {
  const totalPages = Math.max(1, Math.ceil(scans.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pageItems = scans.slice(startIndex, startIndex + pageSize);

  const showStart = scans.length === 0 ? 0 : startIndex + 1;
  const showEnd = Math.min(startIndex + pageSize, scans.length);

  const SortIcon =
    sortDirection === "desc"
      ? ArrowDown
      : sortDirection === "asc"
        ? ArrowUp
        : ArrowUpDown;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-[#EDF1F7] pb-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Assigned Scans Worklist</CardTitle>
            <CardDescription className="mt-1">
              Click <span className="font-medium text-[#172033]">View Details</span>{" "}
              on any row to inspect scan metadata and assignment information.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onToggleSortDate}
            className="h-8 gap-1.5 self-start text-xs sm:self-auto"
            title={
              sortDirection === "desc"
                ? "Sorted newest first — click for oldest first"
                : "Sorted oldest first — click for newest first"
            }
          >
            <SortIcon className="h-3.5 w-3.5 text-[#2563EB]" />
            Date: {sortDirection === "desc" ? "Newest" : "Oldest"}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-[#F8FAFC]">
              <TableHead>Patient ID</TableHead>
              <TableHead>Patient Name</TableHead>
              <TableHead>Scan ID</TableHead>
              <TableHead>Scan Type</TableHead>
              <TableHead>
                <button
                  type="button"
                  onClick={onToggleSortDate}
                  title="Toggle sort by scan date"
                  className="inline-flex items-center gap-1 uppercase tracking-wider text-[#64748B] transition-colors hover:text-[#172033]"
                >
                  Scan Date
                  <SortIcon className="h-3.5 w-3.5 text-[#2563EB]" />
                </button>
              </TableHead>
              <TableHead>AI Status</TableHead>
              <TableHead>Review Status</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              Array.from({ length: pageSize }).map((_, idx) => (
                <TableRow key={`skeleton-${idx}`} className="hover:bg-transparent">
                  <TableCell>
                    <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1.5">
                      <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
                      <div className="h-3 w-16 animate-pulse rounded bg-slate-100" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-20 animate-pulse rounded bg-slate-100" />
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
                  </TableCell>
                  <TableCell>
                    <div className="h-5 w-20 animate-pulse rounded-full bg-slate-200" />
                  </TableCell>
                  <TableCell>
                    <div className="h-5 w-20 animate-pulse rounded-full bg-slate-200" />
                  </TableCell>
                  <TableCell>
                    <div className="h-5 w-16 animate-pulse rounded-md bg-slate-200" />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="ml-auto h-7 w-24 animate-pulse rounded-md bg-slate-200" />
                  </TableCell>
                </TableRow>
              ))
            ) : pageItems.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={9} className="px-6 py-14 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E5E9F2] bg-[#F5F7FA] text-[#64748B]">
                      <FileSearch className="h-7 w-7" />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold text-[#172033]">
                      No assigned scans found
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                      No brain MRI records match your current search term or
                      filter criteria. Try broadening your filters or clearing
                      them.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={onClearFilters}
                      className="mt-4 gap-1.5"
                    >
                      <FilterX className="h-3.5 w-3.5" />
                      Clear Filters
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              pageItems.map((scan) => {
                const isSelected = scan.id === selectedScanId;
                return (
                  <TableRow
                    key={scan.id}
                    data-state={isSelected ? "selected" : undefined}
                    onClick={() => onViewDetails(scan)}
                    className={cn(
                      "cursor-pointer",
                      isSelected && "bg-[#EFF6FF]/75 hover:bg-[#EFF6FF]"
                    )}
                  >
                    <TableCell className="whitespace-nowrap font-mono text-xs font-medium text-[#475569]">
                      {scan.patientId}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <div>
                        <p className="font-medium text-[#172033]">
                          {scan.patientName}
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          {scan.patientAge}y · {scan.patientSex} ·{" "}
                          {scan.fieldStrength}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-mono text-xs font-semibold text-[#2563EB]">
                      {scan.scanId}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <p className="text-[13px] text-[#172033]">
                        {scan.scanType}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {scan.protocol}
                      </p>
                    </TableCell>
                    <TableCell className="whitespace-nowrap tabular-nums text-[#475569]">
                      {formatClinicalDate(scan.scanDate)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <AiStatusBadge status={scan.aiStatus} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <ReviewStatusBadge status={scan.reviewStatus} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <PriorityBadge priority={scan.priority} />
                    </TableCell>
                    <TableCell
                      className="whitespace-nowrap text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        type="button"
                        variant={isSelected ? "default" : "outline"}
                        size="sm"
                        onClick={() => onViewDetails(scan)}
                        className="h-7 gap-1.5 px-2.5 text-xs"
                        title={`View full details for ${scan.scanId}`}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        {/* Pagination Footer */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#EDF1F7] bg-[#FAFBFD] px-4 py-3 sm:flex-row">
          <p className="text-xs text-[#64748B]">
            Showing{" "}
            <span className="font-semibold tabular-nums text-[#172033]">
              {loading ? "—" : `${showStart}–${showEnd}`}
            </span>{" "}
            of{" "}
            <span className="font-semibold tabular-nums text-[#172033]">
              {scans.length}
            </span>{" "}
            assigned scans
          </p>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 px-2.5 text-xs"
              disabled={loading || safePage <= 1}
              onClick={() => onPageChange(safePage - 1)}
              title="Previous page"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </Button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                type="button"
                variant={page === safePage ? "default" : "outline"}
                size="sm"
                disabled={loading}
                onClick={() => onPageChange(page)}
                className={cn(
                  "h-8 w-8 p-0 text-xs tabular-nums",
                  page !== safePage && "text-[#475569]"
                )}
              >
                {page}
              </Button>
            ))}

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 px-2.5 text-xs"
              disabled={loading || safePage >= totalPages}
              onClick={() => onPageChange(safePage + 1)}
              title="Next page"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
