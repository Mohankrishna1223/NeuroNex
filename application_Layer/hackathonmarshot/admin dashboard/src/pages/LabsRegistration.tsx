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
  UploadCloud,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from "lucide-react";
import { LabDetailsDrawer } from "@/components/labs/LabDetailsDrawer";
import { LabFormDialog } from "@/components/labs/LabFormDialog";
import { LabsKpiGrid } from "@/components/labs/LabsKpiGrid";
import { LabStatusConfirmDialog } from "@/components/labs/LabStatusConfirmDialog";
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
  INITIAL_LAB_ACTIVITY,
  INITIAL_LAB_RECORDS,
} from "@/data/labsMockData";
import { cn, formatClinicalDate } from "@/lib/utils";
import type {
  LabAccountStatus,
  LabActivityEvent,
  LabRecord,
  LabSortDir,
  LabSortField,
} from "@/types/labs";

const PAGE_SIZE = 7;

interface LabsRegistrationProps {
  globalSearch: string;
}

const ACTIVITY_ICON: Record<
  LabActivityEvent["type"],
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
  upload: { icon: UploadCloud, bg: "bg-sky-50", color: "text-sky-600" },
};

export default function LabsRegistration({
  globalSearch,
}: LabsRegistrationProps) {
  const [labs, setLabs] = useState<LabRecord[]>(INITIAL_LAB_RECORDS);
  const [activities, setActivities] =
    useState<LabActivityEvent[]>(INITIAL_LAB_ACTIVITY);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | LabAccountStatus>(
    "All"
  );
  const [locationFilter, setLocationFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState<"All" | "ThisMonth" | "Last90D">(
    "All"
  );

  const [sortField, setSortField] = useState<LabSortField>("labId");
  const [sortDir, setSortDir] = useState<LabSortDir>("asc");
  const [page, setPage] = useState(1);

  const [viewingLab, setViewingLab] = useState<LabRecord | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editingLab, setEditingLab] = useState<LabRecord | null>(null);

  const [statusConfirm, setStatusConfirm] = useState<{
    lab: LabRecord;
    targetStatus: LabAccountStatus;
  } | null>(null);

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const pushToast = (msg: string) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const locationOptions = useMemo(() => {
    const unique = Array.from(
      new Set(labs.map((l) => `${l.city}, ${l.state}`))
    ).sort();
    return ["All", ...unique];
  }, [labs]);

  const kpis = useMemo(() => {
    const active = labs.filter((l) => l.accountStatus === "Active").length;
    const inactive = labs.length - active;
    const newThisMonth = labs.filter((l) =>
      l.registrationDate.startsWith("2026-12")
    ).length;
    const totalUploads = labs.reduce((sum, l) => sum + l.totalUploads, 0);
    return { total: labs.length, active, inactive, newThisMonth, totalUploads };
  }, [labs]);

  const effectiveSearch = (searchQuery || globalSearch).trim().toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const filtered = labs.filter((l) => {
      const matchesQuery =
        !effectiveSearch ||
        l.labId.toLowerCase().includes(effectiveSearch) ||
        l.labName.toLowerCase().includes(effectiveSearch) ||
        l.staffName.toLowerCase().includes(effectiveSearch) ||
        l.email.toLowerCase().includes(effectiveSearch);

      const matchesStatus =
        statusFilter === "All" || l.accountStatus === statusFilter;

      const matchesLocation =
        locationFilter === "All" ||
        `${l.city}, ${l.state}` === locationFilter;

      let matchesDate = true;
      if (dateFilter === "ThisMonth") {
        matchesDate = l.registrationDate.startsWith("2026-12");
      } else if (dateFilter === "Last90D") {
        matchesDate = l.registrationDate >= "2026-09-24";
      }

      return matchesQuery && matchesStatus && matchesLocation && matchesDate;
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
    labs,
    effectiveSearch,
    statusFilter,
    locationFilter,
    dateFilter,
    sortField,
    sortDir,
  ]);

  useEffect(() => {
    setPage(1);
  }, [effectiveSearch, statusFilter, locationFilter, dateFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / PAGE_SIZE)
  );
  const pageItems = filteredAndSorted.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const handleSort = (field: LabSortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir(field === "totalUploads" ? "desc" : "asc");
    }
  };

  const renderSortIcon = (field: LabSortField) => {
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
    type: LabActivityEvent["type"],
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
      { id: `lact-${Date.now()}`, type, title, description, timestamp },
      ...prev,
    ]);
  };

  const handleSaveLab = (saved: LabRecord, mode: "create" | "edit") => {
    if (mode === "create") {
      setLabs((prev) => [saved, ...prev]);
      addActivity(
        "registered",
        "New Lab registered",
        `${saved.labName} (${saved.labId}) registered for authorized staff ${saved.staffName}.`
      );
      pushToast(`Registered ${saved.labName} (${saved.labId}) in demo state.`);
    } else {
      setLabs((prev) =>
        prev.map((l) => (l.labId === saved.labId ? saved : l))
      );
      addActivity(
        "updated",
        "Lab details updated",
        `Updated details for ${saved.labName} (${saved.labId}).`
      );
      pushToast(`Updated ${saved.labName} (${saved.labId}).`);
    }
    setFormOpen(false);
    setEditingLab(null);
  };

  const handleConfirmStatusChange = () => {
    if (!statusConfirm) return;
    const { lab, targetStatus } = statusConfirm;
    setLabs((prev) =>
      prev.map((item) =>
        item.labId === lab.labId
          ? { ...item, accountStatus: targetStatus }
          : item
      )
    );
    addActivity(
      targetStatus === "Active" ? "activated" : "deactivated",
      targetStatus === "Active"
        ? "Lab account activated"
        : "Lab account deactivated",
      `${lab.labName} (${lab.labId}) status changed to ${targetStatus}.`
    );
    pushToast(`${lab.labName} (${lab.labId}) marked ${targetStatus}.`);
    setStatusConfirm(null);
  };

  const handleExportCsv = () => {
    const header = [
      "Lab ID",
      "Lab Name",
      "Staff Name",
      "Email",
      "Mobile Number",
      "City",
      "State",
      "Total MRI Uploads",
      "Registration Date",
      "Account Status",
      "Note",
    ];
    const rows = filteredAndSorted.map((l) => [
      l.labId,
      l.labName,
      l.staffName,
      l.email,
      l.mobileNumber,
      l.city,
      l.state,
      l.totalUploads,
      l.registrationDate,
      l.accountStatus,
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
    link.setAttribute("download", "labs-staff-demo.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    pushToast(`Exported ${filteredAndSorted.length} lab records to CSV.`);
  };

  const hasFilters =
    Boolean(searchQuery) ||
    statusFilter !== "All" ||
    locationFilter !== "All" ||
    dateFilter !== "All";

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    setLocationFilter("All");
    setDateFilter("All");
  };

  return (
    <div className="space-y-5">
      {/* Inline Success Toast */}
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
            aria-label="Dismiss message"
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
              Labs Registration
            </h2>
            <Badge variant="outline" className="text-[11px] font-medium">
              Demo Management Console
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Register and manage authorized laboratory staff accounts.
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
              setEditingLab(null);
              setFormOpen(true);
            }}
            className="h-9 px-3.5 text-xs"
          >
            <Plus className="h-4 w-4" />
            Register New Lab
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <LabsKpiGrid
        total={kpis.total}
        active={kpis.active}
        inactive={kpis.inactive}
        newThisMonth={kpis.newThisMonth}
        totalUploads={kpis.totalUploads}
      />

      {/* Labs Staff Table */}
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Registered Laboratory Staff</CardTitle>
              <CardDescription>
                Showing {filteredAndSorted.length} of {labs.length} authorized
                lab accounts. Labs upload MRI scans for existing Patient IDs
                only.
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

          {/* Search & Filters */}
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-12">
            <div className="relative xl:col-span-5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Lab ID, Lab Name, Staff Name, or Email..."
                aria-label="Search Labs staff"
                className="h-9 pl-9 text-xs"
              />
            </div>

            <select
              aria-label="Filter by account status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "All" | LabAccountStatus)
              }
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 xl:col-span-2"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <select
              aria-label="Filter by location"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 xl:col-span-3"
            >
              {locationOptions.map((loc) => (
                <option key={loc} value={loc}>
                  {loc === "All" ? "All Locations" : loc}
                </option>
              ))}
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
                    onClick={() => handleSort("labId")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Lab ID {renderSortIcon("labId")}
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("labName")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Lab Name {renderSortIcon("labName")}
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("staffName")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Staff Name {renderSortIcon("staffName")}
                  </button>
                </TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Mobile Number</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("totalUploads")}
                    className="inline-flex items-center gap-1 hover:text-[#172033]"
                  >
                    Uploads {renderSortIcon("totalUploads")}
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
                  <TableCell colSpan={10} className="py-10 text-center">
                    <p className="text-sm font-semibold text-[#172033]">
                      No matching laboratory accounts
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Adjust your search or clear active filters.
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
                pageItems.map((lab) => (
                  <TableRow key={lab.labId}>
                    <TableCell className="font-mono text-xs font-semibold text-[#2563EB]">
                      {lab.labId}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs font-semibold text-[#172033]">
                      {lab.labName}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#334155]">
                      {lab.staffName}
                    </TableCell>
                    <TableCell className="text-xs text-[#475569]">
                      {lab.email}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#475569]">
                      {lab.mobileNumber}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#475569]">
                      {lab.city}, {lab.state}
                    </TableCell>
                    <TableCell className="tabular-nums text-xs font-semibold text-[#172033]">
                      {lab.totalUploads}
                    </TableCell>
                    <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                      {formatClinicalDate(lab.registrationDate)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          lab.accountStatus === "Active"
                            ? "success"
                            : "secondary"
                        }
                      >
                        {lab.accountStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setViewingLab(lab)}
                          className="h-7 px-2 text-xs"
                          title="View Details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setFormMode("edit");
                            setEditingLab(lab);
                            setFormOpen(true);
                          }}
                          className="h-7 px-2 text-xs text-[#334155]"
                          title="Edit Lab"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setStatusConfirm({
                              lab,
                              targetStatus:
                                lab.accountStatus === "Active"
                                  ? "Inactive"
                                  : "Active",
                            })
                          }
                          className={cn(
                            "h-7 px-2 text-xs",
                            lab.accountStatus === "Active"
                              ? "text-amber-700 hover:bg-amber-50 hover:text-amber-800"
                              : "text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                          )}
                          title={
                            lab.accountStatus === "Active"
                              ? "Deactivate account"
                              : "Activate account"
                          }
                        >
                          <Power className="h-3.5 w-3.5" />
                          {lab.accountStatus === "Active"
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

          {/* Pagination Footer */}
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

      {/* Registration Activity Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Registration Activity</CardTitle>
          <CardDescription>
            Recent laboratory onboarding, status changes, and upload events
            (demo).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="relative space-y-3.5 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-[#E5E9F2]">
            {activities.slice(0, 6).map((evt) => {
              const meta = ACTIVITY_ICON[evt.type];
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

      {/* Drawers & Dialogs */}
      <LabDetailsDrawer
        lab={viewingLab}
        onClose={() => setViewingLab(null)}
        onEdit={(lab) => {
          setFormMode("edit");
          setEditingLab(lab);
          setFormOpen(true);
        }}
      />

      <LabFormDialog
        open={formOpen}
        mode={formMode}
        initialLab={editingLab}
        existingLabs={labs}
        onClose={() => {
          setFormOpen(false);
          setEditingLab(null);
        }}
        onSave={handleSaveLab}
      />

      <LabStatusConfirmDialog
        lab={statusConfirm?.lab ?? null}
        targetStatus={statusConfirm?.targetStatus ?? null}
        onCancel={() => setStatusConfirm(null)}
        onConfirm={handleConfirmStatusChange}
      />
    </div>
  );
}
