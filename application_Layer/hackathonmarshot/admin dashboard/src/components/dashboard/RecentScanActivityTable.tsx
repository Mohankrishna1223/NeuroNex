import { useState } from "react";
import { Eye, Filter, Search, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatClinicalDate } from "@/lib/utils";
import type {
  ProcessingStatus,
  ReviewStatus,
  ScanActivityRecord,
} from "@/types/admin";

interface RecentScanActivityTableProps {
  records: ScanActivityRecord[];
  globalSearch: string;
}

const PROC_BADGE: Record<
  ProcessingStatus,
  "success" | "default" | "warning" | "danger"
> = {
  Successful: "success",
  Processing: "default",
  Pending: "warning",
  Failed: "danger",
};

const REVIEW_BADGE: Record<
  ReviewStatus,
  "success" | "default" | "warning" | "danger" | "secondary"
> = {
  "Report Finalized": "success",
  "Under Review": "default",
  "Ready for Review": "warning",
  "Awaiting AI": "secondary",
  Failed: "danger",
};

export function RecentScanActivityTable({
  records,
  globalSearch,
}: RecentScanActivityTableProps) {
  const navigate = useNavigate();
  const [localSearch, setLocalSearch] = useState("");
  const [processingFilter, setProcessingFilter] = useState<string>("All");
  const [reviewFilter, setReviewFilter] = useState<string>("All");
  const [selectedScan, setSelectedScan] = useState<ScanActivityRecord | null>(
    null
  );

  const combinedQuery = (localSearch || globalSearch).trim().toLowerCase();

  const filtered = records.filter((row) => {
    const matchesSearch =
      !combinedQuery ||
      row.scanId.toLowerCase().includes(combinedQuery) ||
      row.patientId.toLowerCase().includes(combinedQuery) ||
      row.scanType.toLowerCase().includes(combinedQuery) ||
      row.uploadedBy.toLowerCase().includes(combinedQuery) ||
      (row.assignedRadiologist?.toLowerCase().includes(combinedQuery) ?? false);

    const matchesProc =
      processingFilter === "All" || row.processingStatus === processingFilter;
    const matchesReview =
      reviewFilter === "All" || row.reviewStatus === reviewFilter;

    return matchesSearch && matchesProc && matchesReview;
  });

  const hasFilters =
    Boolean(localSearch) ||
    processingFilter !== "All" ||
    reviewFilter !== "All";

  const clearFilters = () => {
    setLocalSearch("");
    setProcessingFilter("All");
    setReviewFilter("All");
  };

  return (
    <>
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Recent Scan Activity</CardTitle>
              <CardDescription>
                MRI study ingestion, AI processing, and radiologist assignment
                status (demo data).
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/admin/scan-management")}
            >
              Manage All Scans
            </Button>
          </div>

          {/* Search & Filters Bar */}
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <Input
                type="search"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Filter by Scan ID, Patient ID, lab..."
                className="h-8 pl-9 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B]">
                <Filter className="h-3.5 w-3.5" />
                Filters:
              </span>

              <select
                aria-label="Filter by processing status"
                value={processingFilter}
                onChange={(e) => setProcessingFilter(e.target.value)}
                className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              >
                <option value="All">All Processing</option>
                <option value="Successful">Successful</option>
                <option value="Processing">Processing</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>

              <select
                aria-label="Filter by review status"
                value={reviewFilter}
                onChange={(e) => setReviewFilter(e.target.value)}
                className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              >
                <option value="All">All Review Stages</option>
                <option value="Ready for Review">Ready for Review</option>
                <option value="Under Review">Under Review</option>
                <option value="Report Finalized">Report Finalized</option>
                <option value="Awaiting AI">Awaiting AI</option>
                <option value="Failed">Failed</option>
              </select>

              {hasFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="h-8 px-2 text-xs text-[#5B6B82]"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Scan ID</TableHead>
                <TableHead>Patient ID</TableHead>
                <TableHead>Scan Type</TableHead>
                <TableHead>Uploaded By</TableHead>
                <TableHead>Assigned Radiologist</TableHead>
                <TableHead>Upload Date</TableHead>
                <TableHead>Processing Status</TableHead>
                <TableHead>Review Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="py-8 text-center text-xs text-[#64748B]"
                  >
                    No MRI scans match the active search or filters.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((row) => (
                  <TableRow key={row.scanId}>
                    <TableCell className="font-mono text-xs font-semibold text-[#2563EB]">
                      {row.scanId}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#475569]">
                      {row.patientId}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#172033]">
                      {row.scanType}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#475569]">
                      {row.uploadedBy}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#172033]">
                      {row.assignedRadiologist ?? (
                        <span className="font-medium text-amber-700">
                          Unassigned
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                      {formatClinicalDate(row.uploadDate)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={PROC_BADGE[row.processingStatus]}>
                        {row.processingStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={REVIEW_BADGE[row.reviewStatus]}>
                        {row.reviewStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedScan(row)}
                        className="h-7 px-2.5 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Inspect
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Scan Record Quick Preview Modal */}
      <Dialog
        open={Boolean(selectedScan)}
        onOpenChange={(open) => {
          if (!open) setSelectedScan(null);
        }}
      >
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Scan Record Summary</DialogTitle>
            <DialogDescription>
              Administrative overview for demonstration study{" "}
              <span className="font-mono font-semibold text-[#172033]">
                {selectedScan?.scanId}
              </span>
              .
            </DialogDescription>
          </DialogHeader>

          {selectedScan && (
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-[#EDF1F7] p-2.5">
                <p className="text-[11px] text-[#64748B]">Patient ID</p>
                <p className="mt-0.5 font-mono font-semibold text-[#172033]">
                  {selectedScan.patientId}
                </p>
              </div>
              <div className="rounded-lg border border-[#EDF1F7] p-2.5">
                <p className="text-[11px] text-[#64748B]">Facility</p>
                <p className="mt-0.5 font-semibold text-[#172033]">
                  {selectedScan.facility}
                </p>
              </div>
              <div className="rounded-lg border border-[#EDF1F7] p-2.5">
                <p className="text-[11px] text-[#64748B]">Modality</p>
                <p className="mt-0.5 font-semibold text-[#172033]">
                  {selectedScan.scanType}
                </p>
              </div>
              <div className="rounded-lg border border-[#EDF1F7] p-2.5">
                <p className="text-[11px] text-[#64748B]">Slice Count</p>
                <p className="mt-0.5 tabular-nums font-semibold text-[#172033]">
                  {selectedScan.sliceCount} slices
                </p>
              </div>
              <div className="rounded-lg border border-[#EDF1F7] p-2.5">
                <p className="text-[11px] text-[#64748B]">Uploaded By</p>
                <p className="mt-0.5 font-semibold text-[#172033]">
                  {selectedScan.uploadedBy}
                </p>
              </div>
              <div className="rounded-lg border border-[#EDF1F7] p-2.5">
                <p className="text-[11px] text-[#64748B]">
                  Assigned Radiologist
                </p>
                <p className="mt-0.5 font-semibold text-[#172033]">
                  {selectedScan.assignedRadiologist ?? "Unassigned"}
                </p>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setSelectedScan(null);
                navigate("/admin/scan-id-management");
              }}
            >
              Open Assignment Queue
            </Button>
            <Button onClick={() => setSelectedScan(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
