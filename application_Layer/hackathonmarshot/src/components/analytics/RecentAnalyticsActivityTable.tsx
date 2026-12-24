import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Filter,
  Info,
  Search,
  X,
} from "lucide-react";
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
import { SCAN_TYPE_OPTIONS } from "@/data/aiAnalyticsMockData";
import type {
  AiAnalyticsRecord,
  AnalyticsStatus,
} from "@/types/aiAnalytics";

interface RecentAnalyticsActivityTableProps {
  records: AiAnalyticsRecord[];
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  scanTypeFilter: string;
  onScanTypeFilterChange: (v: string) => void;
  statusFilter: string;
  onStatusFilterChange: (v: string) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

const PAGE_SIZE = 6;

const STATUS_BADGE: Record<
  AnalyticsStatus,
  "success" | "danger" | "warning"
> = {
  "Successfully Processed": "success",
  Failed: "danger",
  Pending: "warning",
};

export function RecentAnalyticsActivityTable({
  records,
  searchQuery,
  onSearchQueryChange,
  scanTypeFilter,
  onScanTypeFilterChange,
  statusFilter,
  onStatusFilterChange,
  onClearFilters,
  hasActiveFilters,
}: RecentAnalyticsActivityTableProps) {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AiAnalyticsRecord | null>(null);

  const totalPages = Math.max(1, Math.ceil(records.length / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [records.length, searchQuery, scanTypeFilter, statusFilter]);

  const startIdx = (page - 1) * PAGE_SIZE;
  const pageItems = records.slice(startIdx, startIdx + PAGE_SIZE);

  return (
    <>
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle>Recent AI Analytics Activity</CardTitle>
                <Badge variant="warning" className="text-[10.5px]">
                  Demo Records
                </Badge>
              </div>
              <CardDescription>
                Operational log entries for administrative monitoring only — not
                clinical findings.
              </CardDescription>
            </div>
            <span className="text-xs font-medium text-[#64748B]">
              Showing {records.length} matching record
              {records.length === 1 ? "" : "s"}
            </span>
          </div>

          {/* Search & Filter Controls */}
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                placeholder="Search Prediction ID or Scan ID..."
                aria-label="Search by Prediction ID or Scan ID"
                className="h-8 pl-9 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B]">
                <Filter className="h-3.5 w-3.5" />
                Filters:
              </span>

              <select
                aria-label="Filter by scan type"
                value={scanTypeFilter}
                onChange={(e) => onScanTypeFilterChange(e.target.value)}
                className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              >
                {SCAN_TYPE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t === "All" ? "All Scan Types" : t}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by processing status"
                value={statusFilter}
                onChange={(e) => onStatusFilterChange(e.target.value)}
                className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              >
                <option value="All">All Statuses</option>
                <option value="Successfully Processed">
                  Successfully Processed
                </option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>

              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClearFilters}
                  className="h-8 px-2 text-xs text-[#5B6B82]"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear filters
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Prediction ID</TableHead>
                <TableHead>Scan ID</TableHead>
                <TableHead>Model Version</TableHead>
                <TableHead>Scan Type</TableHead>
                <TableHead>Prediction Date</TableHead>
                <TableHead>Processing Duration</TableHead>
                <TableHead>Confidence Score</TableHead>
                <TableHead>Processing Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageItems.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="py-8 text-center text-xs text-[#64748B]"
                  >
                    No AI analytics records match the active filters.
                  </TableCell>
                </TableRow>
              ) : (
                pageItems.map((row) => (
                  <TableRow key={row.predictionId}>
                    <TableCell className="font-mono text-xs font-semibold text-[#172033]">
                      {row.predictionId}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#2563EB]">
                      {row.scanId}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#475569]">
                      {row.modelVersion}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#172033]">
                      {row.scanType}
                    </TableCell>
                    <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                      {row.predictionDate}
                    </TableCell>
                    <TableCell className="tabular-nums text-xs text-[#475569]">
                      {row.processingDurationSec !== null
                        ? `${row.processingDurationSec.toFixed(1)}s`
                        : "—"}
                    </TableCell>
                    <TableCell className="tabular-nums text-xs font-medium text-[#172033]">
                      {row.confidenceScore !== null
                        ? `${row.confidenceScore.toFixed(1)}%`
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={STATUS_BADGE[row.processingStatus]}>
                        {row.processingStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelected(row)}
                          className="h-7 px-2.5 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Details
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            navigate("/admin/scan-management", {
                              state: { scanId: row.scanId },
                            })
                          }
                          className="h-7 px-2 text-xs text-[#2563EB] hover:bg-blue-50 hover:text-[#1D4ED8]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          View Scan
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Pagination Footer */}
          <div className="flex flex-col items-center justify-between gap-2 border-t border-[#E5E9F2] px-4 py-3 text-xs text-[#64748B] sm:flex-row">
            <span>
              Page{" "}
              <strong className="font-semibold text-[#172033]">{page}</strong>{" "}
              of{" "}
              <strong className="font-semibold text-[#172033]">
                {totalPages}
              </strong>{" "}
              ({records.length} total records)
            </span>

            <div className="inline-flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="h-7 px-2.5 text-xs"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="h-7 px-2.5 text-xs"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Details Modal */}
      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle>AI Analytics Record Details</DialogTitle>
            <DialogDescription>
              Operational execution details for{" "}
              <span className="font-mono font-semibold text-[#172033]">
                {selected?.predictionId}
              </span>
              .
            </DialogDescription>
          </DialogHeader>

          {selected && (
            <div className="space-y-4">
              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  Demo telemetry only. Confidence scores and successful
                  processing do not indicate validated medical accuracy.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <MetaCell label="Prediction ID" value={selected.predictionId} mono />
                <MetaCell label="Scan ID" value={selected.scanId} mono />
                <MetaCell label="Model Name" value={selected.modelName} />
                <MetaCell label="Model Version" value={selected.modelVersion} mono />
                <MetaCell label="Scan Type" value={selected.scanType} />
                <MetaCell label="Prediction Date" value={selected.predictionDate} />
                <MetaCell
                  label="Processing Duration"
                  value={
                    selected.processingDurationSec !== null
                      ? `${selected.processingDurationSec.toFixed(1)} seconds`
                      : "N/A"
                  }
                />
                <MetaCell
                  label="Confidence Score"
                  value={
                    selected.confidenceScore !== null
                      ? `${selected.confidenceScore.toFixed(1)}%`
                      : "N/A"
                  }
                />
                <MetaCell label="Compute Node" value={selected.computeNode} mono />
                <MetaCell label="Processing Status" value={selected.processingStatus} />
              </div>

              <div className="rounded-lg border border-[#E5E9F2] bg-[#F8FAFC] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Pipeline Note
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                  {selected.pipelineSummary}
                </p>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            {selected && (
              <Button
                variant="outline"
                onClick={() => {
                  const scanId = selected.scanId;
                  setSelected(null);
                  navigate("/admin/scan-management", { state: { scanId } });
                }}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View Scan
              </Button>
            )}
            <Button onClick={() => setSelected(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function MetaCell({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-lg border border-[#EDF1F7] bg-white px-3 py-2">
      <p className="text-[11px] text-[#64748B]">{label}</p>
      <p
        className={`mt-0.5 font-semibold text-[#172033] ${mono ? "font-mono" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}
