import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  FilterX,
  UserRound,
  UserSearch,
} from "lucide-react";
import {
  PatientReportStatusBadge,
  PatientScanStatusBadge,
} from "@/components/patients/PatientStatusBadge";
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
  Patient,
  PatientSortField,
  PatientSortOrder,
} from "@/types/patient";

interface PatientsTableProps {
  patients: Patient[];
  sortField: PatientSortField;
  sortOrder: PatientSortOrder;
  onSort: (field: PatientSortField) => void;
  onViewProfile: (patient: Patient) => void;
  onClearFilters: () => void;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

function getLatestScanDate(patient: Patient): string {
  if (patient.scans.length === 0) return "";
  return patient.scans.reduce(
    (latest, scan) => (scan.scanDate > latest ? scan.scanDate : latest),
    patient.scans[0].scanDate
  );
}

export function PatientsTable({
  patients,
  sortField,
  sortOrder,
  onSort,
  onViewProfile,
  onClearFilters,
  currentPage,
  pageSize,
  onPageChange,
}: PatientsTableProps) {
  const totalPages = Math.max(1, Math.ceil(patients.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pageItems = patients.slice(startIndex, startIndex + pageSize);

  const renderSortIcon = (field: PatientSortField) => {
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
            <CardTitle>Registered Patients Directory</CardTitle>
            <CardDescription className="mt-1">
              Demonstration RIS records with masked contact numbers. Click{" "}
              <strong>View Profile</strong> for linked scan, AI, and report
              history.
            </CardDescription>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
            <span>Sort:</span>
            <Button
              type="button"
              variant={sortField === "latestScanDate" ? "secondary" : "outline"}
              size="sm"
              onClick={() => onSort("latestScanDate")}
              className="h-7 gap-1 px-2 text-xs"
            >
              Latest Scan {renderSortIcon("latestScanDate")}
            </Button>
            <Button
              type="button"
              variant={sortField === "patientName" ? "secondary" : "outline"}
              size="sm"
              onClick={() => onSort("patientName")}
              className="h-7 gap-1 px-2 text-xs"
            >
              Name {renderSortIcon("patientName")}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-[#F8FAFC]">
              <TableHead>Patient ID</TableHead>
              <TableHead>
                <button
                  type="button"
                  onClick={() => onSort("patientName")}
                  className="inline-flex items-center gap-1 uppercase tracking-wider text-[#64748B] hover:text-[#172033]"
                >
                  Patient Name {renderSortIcon("patientName")}
                </button>
              </TableHead>
              <TableHead>Age</TableHead>
              <TableHead>Gender</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>
                <button
                  type="button"
                  onClick={() => onSort("totalScans")}
                  className="inline-flex items-center gap-1 uppercase tracking-wider text-[#64748B] hover:text-[#172033]"
                >
                  Total Scans {renderSortIcon("totalScans")}
                </button>
              </TableHead>
              <TableHead>
                <button
                  type="button"
                  onClick={() => onSort("latestScanDate")}
                  className="inline-flex items-center gap-1 uppercase tracking-wider text-[#64748B] hover:text-[#172033]"
                >
                  Latest Scan {renderSortIcon("latestScanDate")}
                </button>
              </TableHead>
              <TableHead>Scan Status</TableHead>
              <TableHead>Report Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {pageItems.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={10} className="px-6 py-14 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E5E9F2] bg-[#F5F7FA] text-[#64748B]">
                      <UserSearch className="h-7 w-7" />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold text-[#172033]">
                      No patients match your filters
                    </h3>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Try adjusting your search query, gender, age group, or
                      status filters.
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
              pageItems.map((patient) => {
                const latestScan = getLatestScanDate(patient);
                return (
                  <TableRow
                    key={patient.id}
                    onClick={() => onViewProfile(patient)}
                    className="cursor-pointer"
                  >
                    <TableCell className="whitespace-nowrap font-mono text-xs font-semibold text-[#2563EB]">
                      {patient.patientId}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-medium text-[#172033]">
                      {patient.fullName}
                    </TableCell>
                    <TableCell className="whitespace-nowrap tabular-nums text-[#475569]">
                      {patient.age}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-[#475569]">
                      {patient.gender}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-mono text-xs text-[#64748B]">
                      {patient.maskedContact}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-semibold tabular-nums text-[#172033]">
                      {patient.scans.length}
                    </TableCell>
                    <TableCell className="whitespace-nowrap tabular-nums text-[#475569]">
                      {latestScan ? formatClinicalDate(latestScan) : "—"}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <PatientScanStatusBadge status={patient.scanStatus} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <PatientReportStatusBadge status={patient.reportStatus} />
                    </TableCell>
                    <TableCell
                      className="whitespace-nowrap text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onViewProfile(patient)}
                        className="h-7 gap-1.5 px-2.5 text-xs"
                      >
                        <UserRound className="h-3.5 w-3.5" />
                        View Profile
                      </Button>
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
              {patients.length === 0 ? 0 : startIndex + 1}–
              {Math.min(startIndex + pageSize, patients.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold tabular-nums text-[#172033]">
              {patients.length}
            </span>{" "}
            sample profiles
          </p>

          <div className="flex items-center gap-1.5">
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
