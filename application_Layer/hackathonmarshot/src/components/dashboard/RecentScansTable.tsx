import {
  ChevronLeft,
  ChevronRight,
  Eye,
  FilterX,
  Search,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn, formatClinicalDate } from "@/lib/utils";
import type {
  MriScanRecord,
  PriorityLevel,
  ReviewStatus,
} from "@/types/dashboard";

interface RecentScansTableProps {
  scans: MriScanRecord[];
  selectedScanId: string;
  onSelectScan: (scan: MriScanRecord) => void;
  onOpenScanReview: (scan: MriScanRecord) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  reviewFilter: Exclude<ReviewStatus, "Completed"> | "All";
  onReviewFilterChange: (value: Exclude<ReviewStatus, "Completed"> | "All") => void;
  priorityFilter: PriorityLevel | "All";
  onPriorityFilterChange: (value: PriorityLevel | "All") => void;
  onClearFilters: () => void;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  totalUnreviewedCount: number;
}

const REVIEW_BADGE_VARIANT: Record<
  ReviewStatus,
  "warning" | "default" | "success"
> = {
  Pending: "warning",
  "In Review": "default",
  Completed: "success",
};

const PRIORITY_STYLE: Record<PriorityLevel, string> = {
  Urgent: "text-rose-700 bg-rose-50 border-rose-200",
  High: "text-amber-700 bg-amber-50 border-amber-200",
  Routine: "text-slate-600 bg-slate-100 border-slate-200",
};

export function RecentScansTable({
  scans,
  selectedScanId,
  onSelectScan,
  onOpenScanReview,
  searchQuery,
  onSearchChange,
  reviewFilter,
  onReviewFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  onClearFilters,
  currentPage,
  pageSize,
  onPageChange,
  totalUnreviewedCount,
}: RecentScansTableProps) {
  const totalPages = Math.max(1, Math.ceil(scans.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pageItems = scans.slice(startIndex, startIndex + pageSize);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    reviewFilter !== "All" ||
    priorityFilter !== "All";

  const showStart = scans.length === 0 ? 0 : startIndex + 1;
  const showEnd = Math.min(startIndex + pageSize, scans.length);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-[#EDF1F7] pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Patients Pending Review</CardTitle>
            <CardDescription className="mt-1">
              Showing unreviewed patients only ({" "}
              <span className="font-medium tabular-nums text-[#172033]">
                {scans.length}
              </span>{" "}
              of{" "}
              <span className="font-medium tabular-nums text-[#172033]">
                {totalUnreviewedCount}
              </span>{" "}
              not reviewed). Click any patient to open their Scan Review.
            </CardDescription>
          </div>
          {hasActiveFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={onClearFilters}
              className="self-start sm:self-auto"
            >
              <FilterX className="h-3.5 w-3.5" />
              Reset filters
            </Button>
          )}
        </div>

        {/* Table Search & Filter Controls */}
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <Input
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter by ID, name, sequence..."
              className="h-8 pl-8 text-xs"
              aria-label="Filter unreviewed MRI scans table"
            />
          </div>

          <select
            value={reviewFilter}
            onChange={(e) =>
              onReviewFilterChange(
                e.target.value as Exclude<ReviewStatus, "Completed"> | "All"
              )
            }
            aria-label="Filter by review status"
            className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          >
            <option value="All">Review Status: All Unreviewed</option>
            <option value="Pending">Review: Pending</option>
            <option value="In Review">Review: In Review</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) =>
              onPriorityFilterChange(e.target.value as PriorityLevel | "All")
            }
            aria-label="Filter by priority"
            className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          >
            <option value="All">Priority: All</option>
            <option value="Urgent">Priority: Urgent</option>
            <option value="High">Priority: High</option>
            <option value="Routine">Priority: Routine</option>
          </select>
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
              <TableHead>Scan Date</TableHead>
              <TableHead>Review Status</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {pageItems.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={8} className="py-12 text-center">
                  <p className="text-sm font-medium text-[#334155]">
                    No unreviewed patients match your current filters.
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Try adjusting your search query or clearing the status
                    filters.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onClearFilters}
                    className="mt-3"
                  >
                    Clear Filters
                  </Button>
                </TableCell>
              </TableRow>
            ) : (
              pageItems.map((scan) => {
                const isSelected = scan.id === selectedScanId;
                return (
                  <TableRow
                    key={scan.id}
                    data-state={isSelected ? "selected" : undefined}
                    onMouseEnter={() => onSelectScan(scan)}
                    onClick={() => onOpenScanReview(scan)}
                    title={`Open Scan Review for ${scan.patientName} (${scan.scanId})`}
                    className={cn(
                      "cursor-pointer",
                      isSelected && "bg-[#EFF6FF]/70 hover:bg-[#EFF6FF]"
                    )}
                  >
                    <TableCell className="whitespace-nowrap font-mono text-xs font-medium text-[#475569]">
                      {scan.patientId}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <div>
                        <p className="font-medium text-[#172033] group-hover:text-[#2563EB]">
                          {scan.patientName}
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          {scan.patientAge}y · {scan.patientSex} ·{" "}
                          {scan.modalityFieldStrength}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-mono text-xs font-medium text-[#2563EB]">
                      {scan.scanId}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-[#334155]">
                      {scan.scanType}
                    </TableCell>
                    <TableCell className="whitespace-nowrap tabular-nums text-[#475569]">
                      {formatClinicalDate(scan.scanDate)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <Badge variant={REVIEW_BADGE_VARIANT[scan.reviewStatus]}>
                        {scan.reviewStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold",
                          PRIORITY_STYLE[scan.priority]
                        )}
                      >
                        {scan.priority}
                      </span>
                    </TableCell>
                    <TableCell
                      className="whitespace-nowrap text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        variant={isSelected ? "default" : "outline"}
                        size="sm"
                        onClick={() => onOpenScanReview(scan)}
                        className="h-7 gap-1.5 px-2.5 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Review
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
              {showStart}–{showEnd}
            </span>{" "}
            of{" "}
            <span className="font-semibold tabular-nums text-[#172033]">
              {scans.length}
            </span>{" "}
            scans
          </p>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-2.5 text-xs"
              disabled={safePage <= 1}
              onClick={() => onPageChange(safePage - 1)}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </Button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                variant={page === safePage ? "default" : "outline"}
                size="sm"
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
              variant="outline"
              size="sm"
              className="h-8 px-2.5 text-xs"
              disabled={safePage >= totalPages}
              onClick={() => onPageChange(safePage + 1)}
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
