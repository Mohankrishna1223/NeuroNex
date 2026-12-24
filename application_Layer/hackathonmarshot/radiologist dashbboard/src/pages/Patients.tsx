import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Info, X } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PatientFilters } from "@/components/patients/PatientFilters";
import { PatientProfileView } from "@/components/patients/PatientProfileView";
import { PatientsTable } from "@/components/patients/PatientsTable";
import { PatientSummaryCards } from "@/components/patients/PatientSummaryCards";
import { useAppNavigation } from "@/context/NavigationContext";
import { INITIAL_NOTIFICATIONS } from "@/data/mockData";
import { INITIAL_PATIENTS_DATA } from "@/data/patientsMockData";
import { INITIAL_REPORTS_DATA } from "@/data/reportsMockData";
import { openPrintableReportDocument } from "@/lib/reportExport";
import type { NavItemId, NotificationItem } from "@/types/dashboard";
import type {
  Patient,
  PatientAgeGroup,
  PatientFiltersState,
  PatientReport,
  PatientSortField,
  PatientSortOrder,
} from "@/types/patient";

const INITIAL_FILTERS: PatientFiltersState = {
  searchQuery: "",
  gender: "All",
  ageGroup: "All",
  scanStatus: "All",
  reportStatus: "All",
  registrationDate: "",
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

const PAGE_SIZE = 8;

function matchesAgeGroup(age: number, group: PatientAgeGroup): boolean {
  if (group === "All") return true;
  if (group === "Under 18") return age < 18;
  if (group === "18–40") return age >= 18 && age <= 40;
  if (group === "41–60") return age >= 41 && age <= 60;
  return age > 60;
}

function getLatestScanDate(patient: Patient): string {
  if (patient.scans.length === 0) return "";
  return patient.scans.reduce(
    (latest, scan) => (scan.scanDate > latest ? scan.scanDate : latest),
    patient.scans[0].scanDate
  );
}

export default function Patients() {
  const navigation = useAppNavigation();

  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS_DATA);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [filters, setFilters] = useState<PatientFiltersState>(INITIAL_FILTERS);
  const [sortField, setSortField] =
    useState<PatientSortField>("latestScanDate");
  const [sortOrder, setSortOrder] = useState<PatientSortOrder>("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(
    null
  );
  const [notice, setNotice] = useState<{
    kind: "info" | "success";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const filteredAndSortedPatients = useMemo(() => {
    const q = filters.searchQuery.trim().toLowerCase();

    const list = patients.filter((pat) => {
      if (filters.gender !== "All" && pat.gender !== filters.gender) {
        return false;
      }
      if (!matchesAgeGroup(pat.age, filters.ageGroup)) {
        return false;
      }
      if (
        filters.scanStatus !== "All" &&
        pat.scanStatus !== filters.scanStatus
      ) {
        return false;
      }
      if (
        filters.reportStatus !== "All" &&
        pat.reportStatus !== filters.reportStatus
      ) {
        return false;
      }
      if (
        filters.registrationDate &&
        pat.registrationDate !== filters.registrationDate
      ) {
        return false;
      }
      if (!q) return true;

      const matchesScanId = pat.scans.some((s) =>
        s.scanId.toLowerCase().includes(q)
      );
      return (
        pat.patientId.toLowerCase().includes(q) ||
        pat.fullName.toLowerCase().includes(q) ||
        pat.maskedContact.toLowerCase().includes(q) ||
        matchesScanId
      );
    });

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortField === "patientName") {
        cmp = a.fullName.localeCompare(b.fullName);
      } else if (sortField === "totalScans") {
        cmp = a.scans.length - b.scans.length;
      } else {
        cmp = getLatestScanDate(a).localeCompare(getLatestScanDate(b));
      }
      return sortOrder === "desc" ? -cmp : cmp;
    });
  }, [patients, filters, sortField, sortOrder]);

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) ?? null,
    [patients, selectedPatientId]
  );

  const handleFilterChange = (patch: Partial<PatientFiltersState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS);
    setCurrentPage(1);
  };

  const handleSort = (field: PatientSortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setSortField(field);
      setSortOrder(field === "patientName" ? "asc" : "desc");
    }
  };

  const handleViewScan = (scanId: string) => {
    if (navigation) {
      navigation.navigateTo("scan-review", { scanId });
    } else {
      setNotice({
        kind: "info",
        text: `Navigation placeholder: open Scan Review for ${scanId}.`,
      });
    }
  };

  const handleViewAnalysis = (scanId: string) => {
    if (navigation) {
      navigation.navigateTo("ai-analysis", { scanId });
    } else {
      setNotice({
        kind: "info",
        text: `Navigation placeholder: open AI Analysis for ${scanId}.`,
      });
    }
  };

  const handleViewReport = (reportId: string) => {
    if (navigation) {
      navigation.navigateTo("reports", { reportId });
    } else {
      setNotice({
        kind: "info",
        text: `Navigation placeholder: open Reports Management for ${reportId}.`,
      });
    }
  };

  const handleDownloadReport = (patient: Patient, rep: PatientReport) => {
    const existing = INITIAL_REPORTS_DATA.find(
      (r) => r.reportId === rep.reportId
    );
    const printable = existing ?? {
      id: rep.reportId,
      reportId: rep.reportId,
      patientId: patient.patientId,
      patientName: patient.fullName,
      age: patient.age,
      gender: patient.gender,
      scanId: rep.scanId,
      scanDate: rep.reportDate,
      reportDate: rep.reportDate,
      modality: "MRI" as const,
      scanType: "Brain MRI" as const,
      bodyRegion: "Brain" as const,
      fieldStrength: "3.0T" as const,
      priority: "Normal" as const,
      status: rep.reportStatus,
      radiologistName: rep.radiologist,
      radiologistId: "RAD-2048",
      referringPhysician: patient.medicalHistory.referringPhysician,
      clinicalHistory: patient.medicalHistory.clinicalHistory,
      clinicalIndication: "Sample demonstration report summary.",
      technique: "Brain MRI demonstration sequence.",
      findings: "Illustrative mock report record — not a clinical document.",
      impression: `Sample ${rep.reportStatus.toLowerCase()} demonstration record.`,
      recommendations: "No clinical recommendations (demo data).",
      radiologistNotes: patient.medicalHistory.medicalNotes,
      finalizedAt: rep.reportStatus === "Finalized" ? rep.reportDate : null,
      timeline: [],
    };
    const opened = openPrintableReportDocument(printable);
    setNotice({
      kind: "success",
      text: opened
        ? `Opened print-ready DEMO report preview for ${rep.reportId}.`
        : `Popup blocked — downloaded print-ready HTML file for ${rep.reportId}.`,
    });
  };

  const handleSaveDemoEdit = (
    id: string,
    patch: {
      maskedContact: string;
      referringPhysician: string;
      medicalNotes: string;
    }
  ) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              maskedContact: patch.maskedContact,
              medicalHistory: {
                ...p.medicalHistory,
                referringPhysician: patch.referringPhysician,
                medicalNotes: patch.medicalNotes,
              },
            }
          : p
      )
    );
    setNotice({
      kind: "success",
      text: "Updated mock patient details in local browser state only.",
    });
  };

  const handleSidebarPlaceholder = (id: NavItemId) => {
    if (id === "logout") {
      setNotice({
        kind: "info",
        text: "Demo mode: Logout is a frontend-only placeholder action.",
      });
      return;
    }
    if (id === "patients") return;
    setNotice({
      kind: "info",
      text: `${NAV_LABELS[id]} placeholder selected. Staying on Patients Management.`,
    });
  };

  const handleProfileAction = (action: NavItemId | "preferences") => {
    if (action === "preferences") {
      setNotice({
        kind: "info",
        text: "Display Preferences is a frontend-only placeholder.",
      });
      return;
    }
    handleSidebarPlaceholder(action);
  };

  return (
    <DashboardLayout
      headerTitle="Patients Management"
      headerSubtitle="View patient profiles, MRI examination history, and associated reports."
      searchPlaceholder="Search Patient ID, Name, Scan ID..."
      activeNav="patients"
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
          const match = patients.find((p) =>
            p.scans.some((s) => s.scanId === item.scanId)
          );
          if (match) setSelectedPatientId(match.id);
        }
      }}
      onProfileAction={handleProfileAction}
      pendingCount={8}
      flaggedCount={4}
    >
      <div className="space-y-5 sm:space-y-6">
        {notice && (
          <div
            role="status"
            className={
              notice.kind === "success"
                ? "flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900"
                : "flex items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-medium text-[#1E3A8A]"
            }
          >
            <div className="flex items-center gap-2">
              {notice.kind === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <Info className="h-4 w-4 shrink-0 text-[#2563EB]" />
              )}
              <span>{notice.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="rounded p-0.5 hover:bg-black/5"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {selectedPatient ? (
          <PatientProfileView
            patient={selectedPatient}
            onBack={() => setSelectedPatientId(null)}
            onViewScan={handleViewScan}
            onViewAnalysis={handleViewAnalysis}
            onViewReport={handleViewReport}
            onDownloadReport={handleDownloadReport}
            onSaveDemoEdit={handleSaveDemoEdit}
          />
        ) : (
          <>
            <PatientSummaryCards />

            <PatientFilters
              filters={filters}
              onChange={handleFilterChange}
              onClear={handleClearFilters}
              matchingCount={filteredAndSortedPatients.length}
              totalCount={patients.length}
            />

            <PatientsTable
              patients={filteredAndSortedPatients}
              sortField={sortField}
              sortOrder={sortOrder}
              onSort={handleSort}
              onViewProfile={(pat) => setSelectedPatientId(pat.id)}
              onClearFilters={handleClearFilters}
              currentPage={currentPage}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
