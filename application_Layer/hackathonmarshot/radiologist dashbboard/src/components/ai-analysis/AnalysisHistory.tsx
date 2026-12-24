import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, FilterX, Search } from "lucide-react";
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
  AnalysisHistoryRecord,
  AnalysisRunStatus,
} from "@/types/aiAnalysis";

interface AnalysisHistoryProps {
  records: AnalysisHistoryRecord[];
  onInspectHistoryRecord: (record: AnalysisHistoryRecord) => void;
}

const STATUS_BADGE: Record<
  AnalysisRunStatus,
  "danger" | "success" | "warning"
> = {
  "Completed — Flagged": "danger",
  "Completed — Unflagged": "success",
  "Pending Review": "warning",
};

const PAGE_SIZE = 6;

export function AnalysisHistory({
  records,
  onInspectHistoryRecord,
}: AnalysisHistoryProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<AnalysisRunStatus | "All">(
    "All"
  );
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((rec) => {
      if (statusFilter !== "All" && rec.analysisStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        rec.scanId.toLowerCase().includes(q) ||
        rec.patientId.toLowerCase().includes(q) ||
        rec.patientName.toLowerCase().includes(q) ||
        rec.modelVersion.toLowerCase().includes(q)
      );
    });
  }, [records, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);

  const hasFilters = search.trim() !== "" || statusFilter !== "All";

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-[#EDF1F7] pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Analysis History</CardTitle>
            <CardDescription className="mt-1">
              Recent mock AI triage runs across assigned brain MRI studies.
            </CardDescription>
          </div>
          {hasFilters && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch("");
                setStatusFilter("All");
                setPage(1);
              }}
              className="h-8 gap-1.5 self-start text-xs sm:self-auto"
            >
              <FilterX className="h-3.5 w-3.5" />
              Clear Filters
            </Button>
          )}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:max-w-lg">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search Scan ID, Patient ID..."
              className="h-8 pl-8 text-xs"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as AnalysisRunStatus | "All");
              setPage(1);
            }}
            aria-label="Filter analysis history by status"
            className="h-8 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none"
          >
            <option value="All">Status: All</option>
            <option value="Completed — Flagged">Completed — Flagged</option>
            <option value="Completed — Unflagged">Completed — Unflagged</option>
            <option value="Pending Review">Pending Review</option>
          </select>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-[#F8FAFC]">
              <TableHead>Scan ID</TableHead>
              <TableHead>Patient ID</TableHead>
              <TableHead>Analysis Date</TableHead>
              <TableHead>Model Version</TableHead>
              <TableHead>Flagged Slices</TableHead>
              <TableHead>Analysis Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageItems.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={7}
                  className="py-10 text-center text-xs text-[#64748B]"
                >
                  No analysis history records match your current search or
                  filter.
                </TableCell>
              </TableRow>
            ) : (
              pageItems.map((rec) => (
                <TableRow key={rec.id}>
                  <TableCell className="whitespace-nowrap font-mono text-xs font-semibold text-[#2563EB]">
                    {rec.scanId}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <p className="font-mono text-xs font-medium text-[#334155]">
                      {rec.patientId}
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      {rec.patientName}
                    </p>
                  </TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums text-[#475569]">
                    {formatClinicalDate(rec.analysisDate)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-mono text-xs text-[#475569]">
                    {rec.modelVersion}
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-semibold tabular-nums">
                    <span
                      className={
                        rec.flaggedSlices > 0
                          ? "text-rose-600"
                          : "text-emerald-700"
                      }
                    >
                      {rec.flaggedSlices}
                    </span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Badge variant={STATUS_BADGE[rec.analysisStatus]}>
                      {rec.analysisStatus}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onInspectHistoryRecord(rec)}
                      className="h-7 gap-1 px-2.5 text-xs"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Open
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#EDF1F7] bg-[#FAFBFD] px-4 py-3 sm:flex-row">
          <p className="text-xs text-[#64748B]">
            Showing{" "}
            <span className="font-semibold tabular-nums text-[#172033]">
              {filtered.length === 0 ? 0 : start + 1}–
              {Math.min(start + PAGE_SIZE, filtered.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold tabular-nums text-[#172033]">
              {filtered.length}
            </span>{" "}
            analysis runs
          </p>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 px-2.5 text-xs"
              disabled={safePage <= 1}
              onClick={() => setPage(safePage - 1)}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Button
                key={p}
                type="button"
                variant={p === safePage ? "default" : "outline"}
                size="sm"
                onClick={() => setPage(p)}
                className={cn(
                  "h-8 w-8 p-0 text-xs tabular-nums",
                  p !== safePage && "text-[#475569]"
                )}
              >
                {p}
              </Button>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 px-2.5 text-xs"
              disabled={safePage >= totalPages}
              onClick={() => setPage(safePage + 1)}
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
