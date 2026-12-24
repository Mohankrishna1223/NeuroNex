import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Pencil,
  Plus,
  Power,
  Search,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from "lucide-react";
import { RadiologistDetailsDrawer } from "@/components/radiologists/RadiologistDetailsDrawer";
import { RadiologistFormDialog } from "@/components/radiologists/RadiologistFormDialog";
import { RadiologistKpiGrid } from "@/components/radiologists/RadiologistKpiGrid";
import { RadiologistStatusDialog } from "@/components/radiologists/RadiologistStatusDialog";
import { WorkloadMonitorSection } from "@/components/radiologists/WorkloadMonitorSection";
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
import {
  INITIAL_RADIOLOGIST_ACTIVITY,
  INITIAL_RADIOLOGIST_RECORDS,
  SPECIALIZATION_OPTIONS,
} from "@/data/radiologistsMockData";
import { cn, formatClinicalDate } from "@/lib/utils";
import type {
  RadSortDir,
  RadSortField,
  RadiologistAccountStatus,
  RadiologistLogEvent,
  RadiologistRecord,
} from "@/types/radiologists";

const PAGE_SIZE = 7;

interface RadiologistRegistrationProps {
  globalSearch: string;
}

const EVT_ICON: Record<
  RadiologistLogEvent["type"],
  {
    icon: React.ComponentType<{ className?: string }>;
    bg: string;
    color: string;
  }
> = {
  registered: { icon: UserPlus, bg: "bg-blue-50", color: "text-[#2563EB]" },
  updated: { icon: Pencil, bg: "bg-slate-100", color: "text-[#334155]" },
  activated: {
    icon: UserCheck,
    bg: "bg-emerald-50",
    color: "text-emerald-600",
  },
  deactivated: { icon: UserX, bg: "bg-amber-50", color: "text-amber-600" },
  assigned: { icon: CheckCircle2, bg: "bg-indigo-50", color: "text-indigo-600" },
};

export default function RadiologistRegistration({
  globalSearch,
}: RadiologistRegistrationProps) {
  const [radiologists, setRadiologists] = useState<RadiologistRecord[]>(
    INITIAL_RADIOLOGIST_RECORDS
  );
  const [activities, setActivities] = useState<RadiologistLogEvent[]>(
    INITIAL_RADIOLOGIST_ACTIVITY
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "All" | RadiologistAccountStatus
  >("All");
  const [specFilter, setSpecFilter] = useState("All");
  const [expFilter, setExpFilter] = useState<"All" | "0-7" | "8-12" | "13+">(
    "All"
  );
  const [dateFilter, setDateFilter] = useState<"All" | "ThisMonth" | "Last90D">(
    "All"
  );

  const [sortField, setSortField] = useState<RadSortField>("radiologistId");
  const [sortDir, setSortDir] = useState<RadSortDir>("asc");
  const [page, setPage] = useState(1);

  const [viewingRad, setViewingRad] = useState<RadiologistRecord | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editingRad, setEditingRad] = useState<RadiologistRecord | null>(null);
  const [statusConfirm, setStatusConfirm] = useState<{
    rad: RadiologistRecord;
    targetStatus: RadiologistAccountStatus;
  } | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 4000);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const kpis = useMemo(() => {
    const active = radiologists.filter(
      (r) => r.accountStatus === "Active"
    ).length;
    const inactive = radiologists.length - active;
    const newThisMonth = radiologists.filter((r) =>
      r.registrationDate.startsWith("2026-12")
    ).length;
    const pendingReviews = radiologists.reduce(
      (s, r) => s + r.pendingReviews,
      0
    );
    const completedReviews = radiologists.reduce(
      (s, r) => s + r.completedReports,
      0
    );
    return {
      total: radiologists.length,
      active,
      inactive,
      newThisMonth,
      pendingReviews,
      completedReviews,
    };
  }, [radiologists]);

  const effectiveSearch = (searchQuery || globalSearch).trim().toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const filtered = radiologists.filter((r) => {
      const matchesSearch =
        !effectiveSearch ||
        r.radiologistId.toLowerCase().includes(effectiveSearch) ||
        r.fullName.toLowerCase().includes(effectiveSearch) ||
        r.email.toLowerCase().includes(effectiveSearch) ||
        r.medicalRegNumber.toLowerCase().includes(effectiveSearch);

      const matchesStatus =
        statusFilter === "All" || r.accountStatus === statusFilter;
      const matchesSpec =
        specFilter === "All" || r.specialization === specFilter;

      let matchesExp = true;
      if (expFilter === "0-7") matchesExp = r.experienceYears <= 7;
      else if (expFilter === "8-12")
        matchesExp = r.experienceYears >= 8 && r.experienceYears <= 12;
      else if (expFilter === "13+") matchesExp = r.experienceYears >= 13;

      let matchesDate = true;
      if (dateFilter === "ThisMonth")
        matchesDate = r.registrationDate.startsWith("2026-12");
      else if (dateFilter === "Last90D")
        matchesDate = r.registrationDate >= "2026-09-24";

      return (
        matchesSearch &&
        matchesStatus &&
        matchesSpec &&
        matchesExp &&
        matchesDate
      );
    });

    return [...filtered].sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      const av = a[sortField];
      const bv = b[sortField];
      if (typeof av === "number" && typeof bv === "number") {
        return (av - bv) * dir;
      }
      return String(av).localeCompare(String(bv)) * dir;
    });
  }, [
    radiologists,
    effectiveSearch,
    statusFilter,
    specFilter,
    expFilter,
    dateFilter,
    sortField,
    sortDir,
  ]);

  useEffect(() => {
    setPage(1);
  }, [effectiveSearch, statusFilter, specFilter, expFilter, dateFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / PAGE_SIZE)
  );
  const pageItems = filteredAndSorted.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const handleSort = (field: RadSortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir(
        field === "experienceYears" ||
          field === "pendingReviews" ||
          field === "completedReports"
          ? "desc"
          : "asc"
      );
    }
  };

  const renderSortIcon = (field: RadSortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-[#94A3B8]" />;
    }
    return sortDir === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#2563EB]" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#2563EB]" />
    );
  };

  const addActivity = (
    type: RadiologistLogEvent["type"],
    title: string,
    description: string
  ) => {
    const timestamp = `${new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    })} · ${new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
    setActivities((prev) => [
      { id: `ra-${Date.now()}`, type, title, description, timestamp },
      ...prev,
    ]);
  };

  const handleSaveRad = (saved: RadiologistRecord, mode: "create" | "edit") => {
    if (mode === "create") {
      setRadiologists((prev) => [saved, ...prev]);
      addActivity(
        "registered",
        "New Radiologist registered",
        `${saved.fullName} (${saved.radiologistId}) registered in ${saved.specialization}.`
      );
      setToastMsg(
        `Registered ${saved.fullName} (${saved.radiologistId}) in demo state.`
      );
    } else {
      setRadiologists((prev) =>
        prev.map((r) => (r.radiologistId === saved.radiologistId ? saved : r))
      );
      addActivity(
        "updated",
        "Radiologist details updated",
        `Updated profile details for ${saved.fullName} (${saved.radiologistId}).`
      );
      setToastMsg(`Updated ${saved.fullName} (${saved.radiologistId}).`);
    }
    setFormOpen(false);
    setEditingRad(null);
  };

  const handleConfirmStatus = () => {
    if (!statusConfirm) return;
    const { rad, targetStatus } = statusConfirm;
    setRadiologists((prev) =>
      prev.map((item) =>
        item.radiologistId === rad.radiologistId
          ? { ...item, accountStatus: targetStatus }
          : item
      )
    );
    addActivity(
      targetStatus === "Active" ? "activated" : "deactivated",
      targetStatus === "Active" ? "Account activated" : "Account deactivated",
      targetStatus === "Active"
        ? `${rad.fullName} (${rad.radiologistId}) restored to assignment choices.`
        : `${rad.fullName} (${rad.radiologistId}) paused from new scan assignments.`
    );
    setToastMsg(`${rad.fullName} (${rad.radiologistId}) marked ${targetStatus}.`);
    setStatusConfirm(null);
  };

  const handleExportCsv = () => {
    const header = [
      "Radiologist ID",
      "Full Name",
      "Email",
      "Qualification",
      "Specialization",
      "Experience (yrs)",
      "Medical Reg Number",
      "Assigned Scans",
      "Pending Reviews",
      "Completed Reports",
      "Registration Date",
      "Account Status",
      "Note",
    ];
    const rows = filteredAndSorted.map((r) => [
      r.radiologistId,
      r.fullName,
      r.email,
      r.qualification,
      r.specialization,
      r.experienceYears,
      r.medicalRegNumber,
      r.assignedScans,
      r.pendingReviews,
      r.completedReports,
      r.registrationDate,
      r.accountStatus,
      "Illustrative Demo Data Only",
    ]);
    const csv = [header, ...rows]
      .map((line) =>
        line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "radiologists-staff-demo.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setToastMsg(
      `Exported ${filteredAndSorted.length} radiologist records to CSV.`
    );
  };

  const hasFilters =
    Boolean(searchQuery) ||
    statusFilter !== "All" ||
    specFilter !== "All" ||
    expFilter !== "All" ||
    dateFilter !== "All";

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    setSpecFilter("All");
    setExpFilter("All");
    setDateFilter("All");
  };

  return (
    <div className="space-y-5">
      {toastMsg && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 shadow-sm"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {toastMsg}
          </span>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="rounded p-0.5 hover:bg-emerald-100"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
              Radiologist Registration
            </h2>
            <Badge variant="outline" className="text-[11px] font-medium">
              Demo Management Console
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Register and manage authorized radiologists and their professional
            information.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={filteredAndSorted.length === 0}
            className="h-9 px-3 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Export Staff ({filteredAndSorted.length})
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setFormMode("create");
              setEditingRad(null);
              setFormOpen(true);
            }}
            className="h-9 px-3.5 text-xs"
          >
            <Plus className="h-4 w-4" />
            Register New Radiologist
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <RadiologistKpiGrid
        total={kpis.total}
        active={kpis.active}
        inactive={kpis.inactive}
        newThisMonth={kpis.newThisMonth}
        pendingReviews={kpis.pendingReviews}
        completedReviews={kpis.completedReviews}
      />

      {/* Radiologist Records Table */}
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Registered Radiologists</CardTitle>
              <CardDescription>
                Showing {filteredAndSorted.length} of {radiologists.length}{" "}
                illustrative records. Inactive radiologists are excluded from
                new scan assignments while keeping history visible.
              </CardDescription>
            </div>
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="h-8 self-start px-2.5 text-xs text-[#5B6B82] sm:self-auto"
              >
                <X className="h-3.5 w-3.5" />
                Clear filters
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-12">
            <div className="relative xl:col-span-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, name, email, or reg. number..."
                aria-label="Search radiologists"
                className="h-9 pl-9 text-xs"
              />
            </div>

            <select
              aria-label="Filter by account status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as "All" | RadiologistAccountStatus
                )
              }
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 xl:col-span-2"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <select
              aria-label="Filter by specialization"
              value={specFilter}
              onChange={(e) => setSpecFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 xl:col-span-2"
            >
              <option value="All">All Specializations</option>
              {SPECIALIZATION_OPTIONS.map((sp) => (
                <option key={sp} value={sp}>
                  {sp}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by experience range"
              value={expFilter}
              onChange={(e) =>
                setExpFilter(
                  e.target.value as "All" | "0-7" | "8-12" | "13+"
                )
              }
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 xl:col-span-2"
            >
              <option value="All">All Experience</option>
              <option value="0-7">0–7 Years</option>
              <option value="8-12">8–12 Years</option>
              <option value="13+">13+ Years</option>
            </select>

            <select
              aria-label="Filter by registration date"
              value={dateFilter}
              onChange={(e) =>
                setDateFilter(
                  e.target.value as "All" | "ThisMonth" | "Last90D"
                )
              }
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 xl:col-span-2"
            >
              <option value="All">All Dates</option>
              <option value="ThisMonth">This Month (Dec)</option>
              <option value="Last90D">Last 90 Days</option>
            </select>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("radiologistId")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    ID {renderSortIcon("radiologistId")}
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("fullName")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Full Name {renderSortIcon("fullName")}
                  </button>
                </TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Qualification</TableHead>
                <TableHead>Specialization</TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("experienceYears")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Exp. {renderSortIcon("experienceYears")}
                  </button>
                </TableHead>
                <TableHead>Med. Reg. No.</TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("assignedScans")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Assigned {renderSortIcon("assignedScans")}
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("pendingReviews")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Pending {renderSortIcon("pendingReviews")}
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("completedReports")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Completed {renderSortIcon("completedReports")}
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("registrationDate")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Reg. Date {renderSortIcon("registrationDate")}
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("accountStatus")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Status {renderSortIcon("accountStatus")}
                  </button>
                </TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={13} className="py-10 text-center">
                    <p className="text-sm font-semibold text-[#172033]">
                      No matching radiologist records
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Adjust your search query or clear active filters.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearFilters}
                      className="mt-3"
                    >
                      Clear filters
                    </Button>
                  </TableCell>
                </TableRow>
              ) : (
                pageItems.map((rad) => (
                  <TableRow key={rad.radiologistId}>
                    <TableCell className="font-mono text-xs font-semibold text-[#2563EB]">
                      {rad.radiologistId}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs font-semibold text-[#172033]">
                      {rad.fullName}
                    </TableCell>
                    <TableCell className="text-xs text-[#475569]">
                      {rad.email}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#475569]">
                      {rad.qualification}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#334155]">
                      {rad.specialization}
                    </TableCell>
                    <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                      {rad.experienceYears} yrs
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#475569]">
                      {rad.medicalRegNumber}
                    </TableCell>
                    <TableCell className="tabular-nums text-xs font-medium">
                      {rad.assignedScans}
                    </TableCell>
                    <TableCell className="tabular-nums text-xs font-semibold text-amber-700">
                      {rad.pendingReviews}
                    </TableCell>
                    <TableCell className="tabular-nums text-xs font-semibold text-emerald-700">
                      {rad.completedReports}
                    </TableCell>
                    <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                      {formatClinicalDate(rad.registrationDate)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          rad.accountStatus === "Active"
                            ? "success"
                            : "secondary"
                        }
                      >
                        {rad.accountStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setViewingRad(rad)}
                          className="h-7 px-2 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setFormMode("edit");
                            setEditingRad(rad);
                            setFormOpen(true);
                          }}
                          className="h-7 px-2 text-xs"
                          title="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setStatusConfirm({
                              rad,
                              targetStatus:
                                rad.accountStatus === "Active"
                                  ? "Inactive"
                                  : "Active",
                            })
                          }
                          className={cn(
                            "h-7 px-2 text-xs",
                            rad.accountStatus === "Active"
                              ? "text-amber-700 hover:bg-amber-50 hover:text-amber-800"
                              : "text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                          )}
                        >
                          <Power className="h-3.5 w-3.5" />
                          {rad.accountStatus === "Active"
                            ? "Deactivate"
                            : "Activate"}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <div className="flex flex-col items-center justify-between gap-2 border-t border-[#E5E9F2] px-4 py-3 text-xs text-[#64748B] sm:flex-row">
            <span>
              Page{" "}
              <strong className="font-semibold text-[#172033]">{page}</strong>{" "}
              of{" "}
              <strong className="font-semibold text-[#172033]">
                {totalPages}
              </strong>{" "}
              ({filteredAndSorted.length} records)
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

      {/* Workload Monitoring */}
      <WorkloadMonitorSection radiologists={radiologists} />

      {/* Registration Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Registration Activity</CardTitle>
          <CardDescription>
            Recent radiologist onboarding, account status changes, and scan
            assignments (demo).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="relative space-y-3.5 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-[#E5E9F2]">
            {activities.slice(0, 6).map((evt) => {
              const meta = EVT_ICON[evt.type];
              const Icon = meta.icon;
              return (
                <li key={evt.id} className="relative flex items-start gap-3">
                  <div
                    className={cn(
                      "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white ring-1 ring-[#E5E9F2]",
                      meta.bg
                    )}
                  >
                    <Icon className={cn("h-4 w-4", meta.color)} />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-0.5 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#172033]">
                        {evt.title}
                      </p>
                      <p className="text-xs text-[#5B6B82]">
                        {evt.description}
                      </p>
                    </div>
                    <span className="tabular-nums shrink-0 text-[11px] text-[#64748B]">
                      {evt.timestamp}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </CardContent>
      </Card>

      <RadiologistDetailsDrawer
        radiologist={viewingRad}
        onClose={() => setViewingRad(null)}
        onEdit={(rad) => {
          setFormMode("edit");
          setEditingRad(rad);
          setFormOpen(true);
        }}
      />

      <RadiologistFormDialog
        open={formOpen}
        mode={formMode}
        initialRad={editingRad}
        existingRads={radiologists}
        onClose={() => {
          setFormOpen(false);
          setEditingRad(null);
        }}
        onSave={handleSaveRad}
      />

      <RadiologistStatusDialog
        radiologist={statusConfirm?.rad ?? null}
        targetStatus={statusConfirm?.targetStatus ?? null}
        onCancel={() => setStatusConfirm(null)}
        onConfirm={handleConfirmStatus}
      />
    </div>
  );
}
