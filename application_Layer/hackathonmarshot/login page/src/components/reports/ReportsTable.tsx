import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileSearch,
  FilterX,
  Pencil,
} from "lucide-react";
import {
  ReportPriorityBadge,
  ReportStatusBadge,
} from "@/components/reports/ReportStatusBadge";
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
import type {
  MriReportRecord,
  ReportSortField,
  SortOrder,
} from "@/types/report";

interface ReportsTableProps {
  reports: MriReportRecord[];
  sortField: ReportSortField;
  sortOrder: SortOrder;
  onSort: (field: ReportSortField) => void;
  onView: (report: MriReportRecord) => void;
  onEdit: (report: MriReportRecord) => void;
  onDownload: (report: MriReportRecord) => void;
  onClearFilters: () => void;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export function ReportsTable({
  reports,
  sortField,
  sortOrder,
  onSort,
  onView,
  onEdit,
  onDownload,
  onClearFilters,
  currentPage,
  pageSize,
  onPageChange,
}: ReportsTableProps) {
  const totalPages = Math.max(1, Math.ceil(reports.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pageItems = reports.slice(startIndex, startIndex + pageSize);

  const renderSortIcon = (field: ReportSortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-[#94A3B8]" />;
    }
    return sortOrder === "desc" ? (
      <ArrowDown className="h-3.5 w-3.5 text-[#2563EB]" />
    ) : (
      <ArrowUp className="h-3.5 w-3.5 text-[#2563EB]" />
    );
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-[#EDF1F7] pb-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Radiology Reports Directory</CardTitle>
            <CardDescription className="mt-1">
              Click <strong>View</strong> to preview a hospital-style report or{" "}
              <strong>Edit</strong> on non-finalized reports.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#64748B]">
            <span>Sort:</span>
            <Button
              type="button"
              variant={sortField === "reportDate" ? "secondary" : "outline"}
              size="sm"
              className="h-7 gap-1 px-2.5 text-xs"
              onClick={() => onSort("reportDate")}
            >
              Date {renderSortIcon("reportDate")}
            </Button>
            <Button
              type="button"
              variant={sortField === "status" ? "secondary" : "outline"}
              size="sm"
              className="h-7 gap-1 px-2.5 text-xs"
              onClick={() => onSort("status")}
            >
              Status {renderSortIcon("status")}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-[#F8FAFC]">
              <TableHead>Report ID</TableHead>
              <TableHead>Patient ID</TableHead>
              <TableHead>Patient Name</TableHead>
              <TableHead>Scan ID</TableHead>
              <TableHead>Scan Type</TableHead>
              <TableHead>
                <button
                  type="button"
                  onClick={() => onSort("reportDate")}
                  className="inline-flex items-center gap-1 uppercase tracking-wider text-[#64748B] hover:text-[#172033]"
                >
                  Report Date {renderSortIcon("reportDate")}
                </button>
              </TableHead>
              <TableHead>Radiologist</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>
                <button
                  type="button"
                  onClick={() => onSort("status")}
                  className="inline-flex items-center gap-1 uppercase tracking-wider text-[#64748B] hover:text-[#172033]"
                >
                  Status {renderSortIcon("status")}
                </button>
              </TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {pageItems.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={10} className="px-6 py-14 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E5E9F2] bg-[#F5F7FA] text-[#64748B]">
                      <FileSearch className="h-7 w-7" />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold text-[#172033]">
                      No matching reports found
                    </h3>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Adjust your search terms, status filter, or date range to
                      view reports.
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
              pageItems.map((report) => {
                const isFinalized = report.status === "Finalized";
                return (
                  <TableRow key={report.id}>
                    <TableCell className="whitespace-nowrap font-mono text-xs font-semibold text-[#172033]">
                      {report.reportId}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-mono text-xs text-[#475569]">
                      {report.patientId}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-medium text-[#172033]">
                      {report.patientName}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-mono text-xs text-[#2563EB]">
                      {report.scanId}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-[#334155]">
                      {report.scanType}
                    </TableCell>
                    <TableCell className="whitespace-nowrap tabular-nums text-[#475569]">
                      {formatClinicalDate(report.reportDate)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#475569]">
                      {report.radiologistName}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <ReportPriorityBadge priority={report.priority} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <ReportStatusBadge status={report.status} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => onView(report)}
                          className="h-7 gap-1 px-2 text-xs"
                          title="View report preview"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isFinalized}
                          onClick={() => onEdit(report)}
                          className="h-7 gap-1 px-2 text-xs"
                          title={
                            isFinalized
                              ? "Finalized reports are read-only"
                              : "Edit draft report"
                          }
                        >
                          <Pencil className="h-3 w-3" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => onDownload(report)}
                          className="h-7 w-7 text-[#475569] hover:text-[#2563EB]"
                          title="Download / Print PDF report (DEMO)"
                          aria-label={`Download ${report.reportId}`}
                        >
                          <Download className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#EDF1F7] bg-[#FAFBFD] px-4 py-3 sm:flex-row">
          <p className="text-xs text-[#64748B]">
            Showing{" "}
            <span className="font-semibold tabular-nums text-[#172033]">
              {reports.length === 0 ? 0 : startIndex + 1}–
              {Math.min(startIndex + pageSize, reports.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold tabular-nums text-[#172033]">
              {reports.length}
            </span>{" "}
            reports
          </p>

          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 px-2.5 text-xs"
              disabled={safePage <= 1}
              onClick={() => onPageChange(safePage - 1)}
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
                onClick={() => onPageChange(p)}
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
