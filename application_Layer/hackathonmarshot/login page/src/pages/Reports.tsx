import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Info, Plus, X } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ReportDetailsView } from "@/components/reports/ReportDetailsView";
import { ReportFilters } from "@/components/reports/ReportFilters";
import { ReportFormModal } from "@/components/reports/ReportFormModal";
import { ReportsTable } from "@/components/reports/ReportsTable";
import { ReportSummaryCards } from "@/components/reports/ReportSummaryCards";
import { Button } from "@/components/ui/button";
import { INITIAL_NOTIFICATIONS, RADIOLOGIST_PROFILE } from "@/data/mockData";
import { INITIAL_REPORTS_DATA } from "@/data/reportsMockData";
import { openPrintableReportDocument } from "@/lib/reportExport";
import type { NavItemId, NotificationItem } from "@/types/dashboard";
import type {
  MriReportRecord,
  ReportFiltersState,
  ReportFormValues,
  ReportSortField,
  ReportStatus,
  SortOrder,
} from "@/types/report";

const INITIAL_FILTERS: ReportFiltersState = {
  searchQuery: "",
  status: "All",
  scanType: "All",
  priority: "All",
  dateFrom: "",
  dateTo: "",
};

const NAV_LABELS: Record<NavItemId, string> = {
  dashboard: "Dashboard",
  "assigned-scans": "Assigned Scans",
  "scan-review": "Scan Review",
  "ai-analysis": "AI Analysis",
  reports: "Reports",
  patients: "Patients",
  profile: "Profile",
  logout: "Logout",
};

const STATUS_RANK: Record<ReportStatus, number> = {
  Draft: 1,
  "Pending Review": 2,
  Finalized: 3,
};

const PAGE_SIZE = 8;

function nowStamp(): string {
  const now = new Date();
  const date = now.toISOString().slice(0, 10);
  const time = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${date} · ${time}`;
}

export default function Reports() {
  const [reports, setReports] = useState<MriReportRecord[]>(INITIAL_REPORTS_DATA);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [filters, setFilters] = useState<ReportFiltersState>(INITIAL_FILTERS);
  const [sortField, setSortField] = useState<ReportSortField>("reportDate");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [currentPage, setCurrentPage] = useState(1);

  const [viewingReportId, setViewingReportId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingReport, setEditingReport] = useState<MriReportRecord | null>(
    null
  );
  const [toast, setToast] = useState<{
    kind: "success" | "info";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Derived KPI totals (initially 48 Total, 8 Draft, 6 Pending Review, 34 Finalized)
  const kpis = useMemo(() => {
    const total = reports.length;
    const drafts = reports.filter((r) => r.status === "Draft").length;
    const pending = reports.filter((r) => r.status === "Pending Review").length;
    const finalized = reports.filter((r) => r.status === "Finalized").length;
    return { total, drafts, pending, finalized };
  }, [reports]);

  const filteredReports = useMemo(() => {
    const q = filters.searchQuery.trim().toLowerCase();
    const list = reports.filter((rep) => {
      if (filters.status !== "All" && rep.status !== filters.status) {
        return false;
      }
      if (filters.scanType !== "All" && rep.scanType !== filters.scanType) {
        return false;
      }
      if (filters.priority !== "All" && rep.priority !== filters.priority) {
        return false;
      }
      if (filters.dateFrom && rep.reportDate < filters.dateFrom) {
        return false;
      }
      if (filters.dateTo && rep.reportDate > filters.dateTo) {
        return false;
      }
      if (!q) return true;

      return (
        rep.reportId.toLowerCase().includes(q) ||
        rep.patientId.toLowerCase().includes(q) ||
        rep.patientName.toLowerCase().includes(q) ||
        rep.scanId.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortField === "reportDate") {
        cmp = a.reportDate.localeCompare(b.reportDate);
        if (cmp === 0) cmp = a.reportId.localeCompare(b.reportId);
      } else {
        cmp = STATUS_RANK[a.status] - STATUS_RANK[b.status];
        if (cmp === 0) cmp = b.reportDate.localeCompare(a.reportDate);
      }
      return sortOrder === "desc" ? -cmp : cmp;
    });
  }, [reports, filters, sortField, sortOrder]);

  const viewingReport = useMemo(
    () => reports.find((r) => r.id === viewingReportId) ?? null,
    [reports, viewingReportId]
  );

  const handleFilterChange = (patch: Partial<ReportFiltersState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS);
    setCurrentPage(1);
  };

  const handleSort = (field: ReportSortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setSortField(field);
      setSortOrder(field === "reportDate" ? "desc" : "asc");
    }
  };

  const handleOpenCreate = () => {
    setEditingReport(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (report: MriReportRecord) => {
    if (report.status === "Finalized") {
      setToast({
        kind: "info",
        text: `${report.reportId} is finalized and read-only.`,
      });
      return;
    }
    setEditingReport(report);
    setFormOpen(true);
  };

  const handleSubmitForm = (
    values: ReportFormValues,
    targetStatus: "Draft" | "Pending Review"
  ) => {
    const stamp = nowStamp();
    const todayIso = new Date().toISOString().slice(0, 10);

    if (editingReport) {
      setReports((prev) =>
        prev.map((rep) => {
          if (rep.id !== editingReport.id) return rep;
          const updatedTimeline = rep.timeline.map((ev) => {
            if (targetStatus === "Pending Review" && ev.id === "ev-review") {
              return {
                ...ev,
                completed: true,
                timestamp: stamp,
                description: "Submitted for review in current browser session.",
                source: "session" as const,
              };
            }
            return ev;
          });
          return {
            ...rep,
            patientId: values.patientId.trim(),
            patientName: values.patientName.trim(),
            age: Number(values.age) || rep.age,
            gender: values.gender,
            scanId: values.scanId.trim(),
            scanDate: values.scanDate || rep.scanDate,
            scanType: values.scanType,
            priority: values.priority,
            clinicalHistory: values.clinicalHistory.trim(),
            referringPhysician: values.referringPhysician.trim() || rep.referringPhysician,
            clinicalIndication: values.clinicalIndication.trim(),
            technique: values.technique.trim(),
            findings: values.findings.trim(),
            impression: values.impression.trim(),
            recommendations: values.recommendations.trim(),
            radiologistNotes: values.radiologistNotes.trim(),
            status: targetStatus,
            timeline: updatedTimeline,
          };
        })
      );

      setToast({
        kind: "success",
        text: `Updated ${editingReport.reportId} as "${targetStatus}" (local frontend state).`,
      });
      return;
    }

    const nextNum = 1049 + Math.max(0, reports.length - INITIAL_REPORTS_DATA.length);
    const newId = `rep-new-${Date.now()}`;
    const newReportId = `RPT-2026-${nextNum}`;

    const newRecord: MriReportRecord = {
      id: newId,
      reportId: newReportId,
      patientId: values.patientId.trim(),
      patientName: values.patientName.trim(),
      age: Number(values.age) || 0,
      gender: values.gender,
      scanId: values.scanId.trim(),
      scanDate: values.scanDate || todayIso,
      reportDate: todayIso,
      modality: "MRI",
      scanType: values.scanType,
      bodyRegion: "Brain",
      fieldStrength: "3.0T",
      priority: values.priority,
      status: targetStatus,
      radiologistName: RADIOLOGIST_PROFILE.name,
      radiologistId: RADIOLOGIST_PROFILE.hospitalId,
      referringPhysician: values.referringPhysician.trim() || "—",
      clinicalHistory: values.clinicalHistory.trim(),
      clinicalIndication: values.clinicalIndication.trim(),
      technique: values.technique.trim(),
      findings: values.findings.trim(),
      impression: values.impression.trim(),
      recommendations: values.recommendations.trim(),
      radiologistNotes: values.radiologistNotes.trim(),
      finalizedAt: null,
      timeline: [
        {
          id: "ev-upload",
          label: "MRI Scan Uploaded",
          timestamp: values.scanDate || todayIso,
          description: "Illustrative scan reference attached.",
          completed: true,
          source: "illustrative",
        },
        {
          id: "ev-ai",
          label: "AI Analysis Completed",
          timestamp: values.scanDate || todayIso,
          description: "Illustrative preliminary screening record.",
          completed: true,
          source: "illustrative",
        },
        {
          id: "ev-review",
          label: "Radiologist Review Completed",
          timestamp: targetStatus === "Pending Review" ? stamp : "Pending",
          description:
            targetStatus === "Pending Review"
              ? "Marked ready for review in current session."
              : "Review pending prior to finalization.",
          completed: targetStatus === "Pending Review",
          source: "session",
        },
        {
          id: "ev-created",
          label: "Report Created",
          timestamp: stamp,
          description: "Created locally in browser state.",
          completed: true,
          source: "session",
        },
        {
          id: "ev-final",
          label: "Report Finalized",
          timestamp: "Awaiting sign-off",
          description: "Requires confirmation dialog.",
          completed: false,
          source: "session",
        },
      ],
    };

    setReports((prev) => [newRecord, ...prev]);
    setViewingReportId(null);
    setCurrentPage(1);
    setToast({
      kind: "success",
      text: `Created ${newReportId} as "${targetStatus}" (local frontend state).`,
    });
  };

  const handleSubmitForReview = (report: MriReportRecord) => {
    if (
      !report.clinicalIndication.trim() ||
      !report.technique.trim() ||
      !report.findings.trim() ||
      !report.impression.trim()
    ) {
      setToast({
        kind: "info",
        text: "Please edit and complete Clinical Indication, Technique, Findings, and Impression before submitting.",
      });
      return;
    }

    const stamp = nowStamp();
    setReports((prev) =>
      prev.map((r) =>
        r.id === report.id
          ? {
              ...r,
              status: "Pending Review",
              timeline: r.timeline.map((ev) =>
                ev.id === "ev-review"
                  ? {
                      ...ev,
                      completed: true,
                      timestamp: stamp,
                      description: "Submitted for review in this session.",
                      source: "session",
                    }
                  : ev
              ),
            }
          : r
      )
    );
    setToast({
      kind: "success",
      text: `${report.reportId} moved to "Pending Review" (local state).`,
    });
  };

  const handleFinalize = (report: MriReportRecord) => {
    const stamp = nowStamp();
    setReports((prev) =>
      prev.map((r) =>
        r.id === report.id
          ? {
              ...r,
              status: "Finalized",
              finalizedAt: stamp,
              timeline: r.timeline.map((ev) => {
                if (ev.id === "ev-review") {
                  return {
                    ...ev,
                    completed: true,
                    timestamp: ev.completed ? ev.timestamp : stamp,
                  };
                }
                if (ev.id === "ev-final") {
                  return {
                    ...ev,
                    completed: true,
                    timestamp: stamp,
                    description: "Finalized locally via confirmation dialog.",
                    source: "session",
                  };
                }
                return ev;
              }),
            }
          : r
      )
    );
    setToast({
      kind: "success",
      text: `Report ${report.reportId} finalized locally and locked as read-only.`,
    });
  };

  const handleDownloadPdf = (report: MriReportRecord) => {
    const openedPopup = openPrintableReportDocument(report);
    setToast({
      kind: "success",
      text: openedPopup
        ? `Opened print-ready PDF preview for ${report.reportId} (DEMO / SAMPLE REPORT).`
        : `Popup blocked — downloaded print-ready HTML document for ${report.reportId}.`,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSidebarPlaceholder = (id: NavItemId) => {
    if (id === "logout") {
      setToast({
        kind: "info",
        text: "Demo mode: Logout is a frontend-only placeholder action.",
      });
      return;
    }
    if (id === "reports") return;
    setToast({
      kind: "info",
      text: `${NAV_LABELS[id]} placeholder selected. Staying on Reports Management.`,
    });
  };

  const handleProfileAction = (action: NavItemId | "preferences") => {
    if (action === "preferences") {
      setToast({
        kind: "info",
        text: "Display Preferences is a frontend-only placeholder.",
      });
      return;
    }
    handleSidebarPlaceholder(action);
  };

  const createButton = !viewingReport ? (
    <Button
      type="button"
      size="sm"
      onClick={handleOpenCreate}
      className="no-print h-9 shrink-0 gap-1.5"
    >
      <Plus className="h-4 w-4" />
      <span className="hidden sm:inline">Create New Report</span>
      <span className="sm:hidden">New</span>
    </Button>
  ) : null;

  return (
    <DashboardLayout
      headerTitle="Reports Management"
      headerSubtitle="Manage MRI reports, review findings, and track report completion."
      searchPlaceholder="Search Report, Patient, or Scan ID..."
      headerExtraActions={createButton}
      activeNav="reports"
      onSelectNav={handleSidebarPlaceholder}
      searchQuery={filters.searchQuery}
      onSearchChange={(value) => handleFilterChange({ searchQuery: value })}
      notifications={notifications}
      onMarkAsRead={(id) =>
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        )
      }
      onMarkAllRead={() =>
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
      }
      onSelectNotification={(item) => {
        if (item.scanId) {
          const match = reports.find((r) => r.scanId === item.scanId);
          if (match) setViewingReportId(match.id);
        }
      }}
      onProfileAction={handleProfileAction}
      pendingCount={kpis.pending}
      flaggedCount={4}
    >
      <div className="space-y-5 sm:space-y-6">
        {/* Local state feedback notification */}
        {toast && (
          <div
            role="status"
            className={
              toast.kind === "success"
                ? "no-print flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900"
                : "no-print flex items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-medium text-[#1E3A8A]"
            }
          >
            <div className="flex items-center gap-2">
              {toast.kind === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <Info className="h-4 w-4 shrink-0 text-[#2563EB]" />
              )}
              <span>{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="rounded p-0.5 hover:bg-black/5"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {viewingReport ? (
          <ReportDetailsView
            report={viewingReport}
            onBack={() => setViewingReportId(null)}
            onEdit={handleOpenEdit}
            onSubmitForReview={handleSubmitForReview}
            onFinalize={handleFinalize}
            onPrint={handlePrint}
            onDownloadPdf={handleDownloadPdf}
          />
        ) : (
          <>
            <ReportSummaryCards
              total={kpis.total}
              drafts={kpis.drafts}
              pending={kpis.pending}
              finalized={kpis.finalized}
              activeStatus={filters.status}
              onSelectStatus={(status) => handleFilterChange({ status })}
            />

            <ReportFilters
              filters={filters}
              onChange={handleFilterChange}
              onClear={handleClearFilters}
              matchingCount={filteredReports.length}
              totalCount={reports.length}
            />

            <ReportsTable
              reports={filteredReports}
              sortField={sortField}
              sortOrder={sortOrder}
              onSort={handleSort}
              onView={(rep) => setViewingReportId(rep.id)}
              onEdit={handleOpenEdit}
              onDownload={handleDownloadPdf}
              onClearFilters={handleClearFilters}
              currentPage={currentPage}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </div>

      {/* Create / Edit Report Modal */}
      <ReportFormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        editingReport={editingReport}
        onSubmit={handleSubmitForm}
      />
    </DashboardLayout>
  );
}
