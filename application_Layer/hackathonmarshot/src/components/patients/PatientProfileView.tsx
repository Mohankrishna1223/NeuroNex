import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Download,
  Eye,
  FileCheck2,
  FileText,
  Pencil,
  Save,
  Scan,
  ScanEye,
  Upload,
  User,
  UserCheck,
} from "lucide-react";
import {
  PatientReportStatusBadge,
  PatientScanStatusBadge,
} from "@/components/patients/PatientStatusBadge";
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
import { cn, formatClinicalDate } from "@/lib/utils";
import type {
  Patient,
  PatientActivity,
  PatientReport,
} from "@/types/patient";

type ProfileTab = "overview" | "scans" | "ai" | "reports";

interface PatientProfileViewProps {
  patient: Patient;
  onBack: () => void;
  onViewScan: (scanId: string) => void;
  onViewAnalysis: (scanId: string) => void;
  onViewReport: (reportId: string) => void;
  onDownloadReport: (patient: Patient, report: PatientReport) => void;
  onSaveDemoEdit: (
    patientId: string,
    patch: {
      maskedContact: string;
      referringPhysician: string;
      medicalNotes: string;
    }
  ) => void;
}

const ACTIVITY_ICON: Record<
  PatientActivity["type"],
  {
    icon: React.ComponentType<{ className?: string }>;
    bg: string;
    fg: string;
  }
> = {
  registered: { icon: UserCheck, bg: "bg-slate-100", fg: "text-slate-600" },
  uploaded: { icon: Upload, bg: "bg-blue-50", fg: "text-[#2563EB]" },
  ai: { icon: Activity, bg: "bg-amber-50", fg: "text-amber-600" },
  review: { icon: ScanEye, bg: "bg-slate-100", fg: "text-[#172033]" },
  report: { icon: FileCheck2, bg: "bg-emerald-50", fg: "text-emerald-600" },
};

export function PatientProfileView({
  patient,
  onBack,
  onViewScan,
  onViewAnalysis,
  onViewReport,
  onDownloadReport,
  onSaveDemoEdit,
}: PatientProfileViewProps) {
  const [activeTab, setActiveTab] = useState<ProfileTab>("overview");
  const [editOpen, setEditOpen] = useState(false);
  const [contactDraft, setContactDraft] = useState(patient.maskedContact);
  const [physicianDraft, setPhysicianDraft] = useState(
    patient.medicalHistory.referringPhysician
  );
  const [notesDraft, setNotesDraft] = useState(
    patient.medicalHistory.medicalNotes
  );

  // Mathematically derived strictly from THIS patient's linked records
  const totalScans = patient.scans.length;
  const completedScans = patient.scans.filter(
    (s) => s.reviewStatus === "Reviewed"
  ).length;
  const pendingReviews = patient.scans.filter(
    (s) => s.reviewStatus !== "Reviewed"
  ).length;
  const finalizedReports = patient.reports.filter(
    (r) => r.reportStatus === "Finalized"
  ).length;

  const openEditDialog = () => {
    setContactDraft(patient.maskedContact);
    setPhysicianDraft(patient.medicalHistory.referringPhysician);
    setNotesDraft(patient.medicalHistory.medicalNotes);
    setEditOpen(true);
  };

  const tabs: Array<{
    id: ProfileTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }> = [
    { id: "overview", label: "View Patient Details", icon: User },
    {
      id: "scans",
      label: "View MRI History",
      icon: Scan,
      count: patient.scans.length,
    },
    {
      id: "ai",
      label: "View AI Analysis History",
      icon: Activity,
      count: patient.analyses.length,
    },
    {
      id: "reports",
      label: "View Reports",
      icon: FileText,
      count: patient.reports.length,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Top Profile Header */}
      <div className="flex flex-col gap-4 rounded-xl border border-[#E5E9F2] bg-white p-5 shadow-card lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#101D35] text-sm font-semibold text-white">
            {patient.fullName
              .split(" ")
              .map((p) => p[0])
              .slice(0, 2)
              .join("")}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-[#172033]">
                {patient.fullName}
              </h2>
              <span className="font-mono text-xs font-semibold text-[#2563EB]">
                {patient.patientId}
              </span>
              <Badge variant={patient.isActive ? "success" : "secondary"}>
                {patient.isActive ? "Active" : "Inactive"}
              </Badge>
              <Badge variant="outline" className="text-[10px]">
                Demo Profile
              </Badge>
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B]">
              <span>
                {patient.age} yrs · {patient.gender}
              </span>
              <span className="font-mono">{patient.maskedContact}</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-[#94A3B8]" />
                Registered {formatClinicalDate(patient.registrationDate)}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={openEditDialog}
            className="gap-1.5"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Patient (Demo)
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onBack}
            className="gap-1.5"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Patients
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div
        className="flex flex-wrap gap-2 rounded-xl border border-[#E5E9F2] bg-white p-2 shadow-card"
        role="tablist"
        aria-label="Patient profile sections"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors",
                isActive
                  ? "bg-[#2563EB] text-white shadow-sm"
                  : "text-[#475569] hover:bg-[#F5F7FA] hover:text-[#172033]"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
              {typeof tab.count === "number" && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-[#EEF2F7] text-[#475569]"
                  )}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === "overview" && (
        <div className="space-y-5">
          {/* C. Scan Statistics */}
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <Card className="p-4">
              <p className="text-xs font-medium text-[#64748B]">
                Total MRI Scans
              </p>
              <p className="mt-1.5 text-2xl font-bold tabular-nums text-[#172033]">
                {totalScans}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium text-[#64748B]">
                Completed Scans
              </p>
              <p className="mt-1.5 text-2xl font-bold tabular-nums text-emerald-700">
                {completedScans}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium text-[#64748B]">
                Pending Reviews
              </p>
              <p className="mt-1.5 text-2xl font-bold tabular-nums text-amber-600">
                {pendingReviews}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium text-[#64748B]">
                Reports Finalized
              </p>
              <p className="mt-1.5 text-2xl font-bold tabular-nums text-[#2563EB]">
                {finalizedReports}
              </p>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* A. Basic Information & B. Medical Information */}
            <div className="space-y-5 lg:col-span-7">
              <Card>
                <CardHeader className="border-b border-[#EDF1F7] pb-3">
                  <CardTitle>A. Basic Information</CardTitle>
                  <CardDescription>
                    Masked demonstration demographics — not real patient data.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                  <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-xs sm:grid-cols-2">
                    <div>
                      <dt className="text-[#64748B]">Patient ID</dt>
                      <dd className="mt-0.5 font-mono font-semibold text-[#172033]">
                        {patient.patientId}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Full Name</dt>
                      <dd className="mt-0.5 font-semibold text-[#172033]">
                        {patient.fullName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Age / Gender</dt>
                      <dd className="mt-0.5 font-medium text-[#172033]">
                        {patient.age} yrs · {patient.gender}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Date of Birth (Mock)</dt>
                      <dd className="mt-0.5 tabular-nums font-medium text-[#172033]">
                        {formatClinicalDate(patient.dateOfBirth)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Masked Contact Number</dt>
                      <dd className="mt-0.5 font-mono font-medium text-[#172033]">
                        {patient.maskedContact}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Registration Date</dt>
                      <dd className="mt-0.5 tabular-nums font-medium text-[#172033]">
                        {formatClinicalDate(patient.registrationDate)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Current Scan Status</dt>
                      <dd className="mt-1">
                        <PatientScanStatusBadge status={patient.scanStatus} />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Current Report Status</dt>
                      <dd className="mt-1">
                        <PatientReportStatusBadge
                          status={patient.reportStatus}
                        />
                      </dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="border-b border-[#EDF1F7] pb-3">
                  <CardTitle>B. Medical Information (Mock)</CardTitle>
                  <CardDescription>
                    Illustrative referral notes only. No real medical diagnoses.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 pt-4 text-xs">
                  <div>
                    <p className="font-semibold text-[#475569]">
                      Clinical History
                    </p>
                    <p className="mt-0.5 leading-relaxed text-[#334155]">
                      {patient.medicalHistory.clinicalHistory}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#475569]">
                      Referring Physician
                    </p>
                    <p className="mt-0.5 text-[#334155]">
                      {patient.medicalHistory.referringPhysician}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#475569]">
                      Relevant Medical Notes
                    </p>
                    <p className="mt-0.5 leading-relaxed text-[#334155]">
                      {patient.medicalHistory.medicalNotes}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#475569]">
                      Previous MRI Examination History
                    </p>
                    <p className="mt-0.5 text-[#334155]">
                      {patient.medicalHistory.previousMriHistory}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* D. Recent Activity */}
            <Card className="h-fit lg:col-span-5">
              <CardHeader className="border-b border-[#EDF1F7] pb-3">
                <CardTitle>D. Recent Activity</CardTitle>
                <CardDescription>
                  Static sample timeline linked to {patient.patientId}.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4">
                <ol className="relative space-y-4">
                  {patient.activities.map((ev, idx) => {
                    const meta = ACTIVITY_ICON[ev.type];
                    const Icon = meta.icon;
                    const isLast = idx === patient.activities.length - 1;
                    return (
                      <li key={ev.id} className="relative flex gap-3">
                        {!isLast && (
                          <span
                            className="absolute left-[15px] top-8 h-[calc(100%-8px)] w-px bg-[#E5E9F2]"
                            aria-hidden="true"
                          />
                        )}
                        <div
                          className={cn(
                            "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                            meta.bg,
                            meta.fg
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-[13px] font-semibold text-[#172033]">
                              {ev.title}
                            </p>
                            <span className="text-[11px] tabular-nums text-[#94A3B8]">
                              {ev.date}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#64748B]">
                            {ev.description}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Tab 2: MRI Scan History */}
      {activeTab === "scans" && (
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-[#EDF1F7] pb-3">
            <CardTitle>MRI Scan History — {patient.fullName}</CardTitle>
            <CardDescription>
              All mock examinations linked to {patient.patientId}. Clicking{" "}
              <strong>View Scan</strong> opens the Scan Review workstation.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-[#F8FAFC]">
                  <TableHead>Scan ID</TableHead>
                  <TableHead>Scan Type</TableHead>
                  <TableHead>Scan Date</TableHead>
                  <TableHead>Modality</TableHead>
                  <TableHead>Slices</TableHead>
                  <TableHead>AI Status</TableHead>
                  <TableHead>Review Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patient.scans.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="py-10 text-center text-xs text-[#64748B]"
                    >
                      No MRI scans associated with this sample patient.
                    </TableCell>
                  </TableRow>
                ) : (
                  patient.scans.map((scan) => (
                    <TableRow key={scan.scanId}>
                      <TableCell className="whitespace-nowrap font-mono text-xs font-semibold text-[#2563EB]">
                        {scan.scanId}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-[#172033]">
                        {scan.scanType}
                      </TableCell>
                      <TableCell className="whitespace-nowrap tabular-nums text-[#475569]">
                        {formatClinicalDate(scan.scanDate)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-[#475569]">
                        {scan.modality}
                      </TableCell>
                      <TableCell className="whitespace-nowrap tabular-nums text-[#475569]">
                        {scan.slices}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Badge
                          variant={
                            scan.aiStatus === "Completed"
                              ? "success"
                              : "warning"
                          }
                        >
                          {scan.aiStatus}
                        </Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Badge
                          variant={
                            scan.reviewStatus === "Reviewed"
                              ? "success"
                              : scan.reviewStatus === "In Progress"
                                ? "default"
                                : "warning"
                          }
                        >
                          {scan.reviewStatus}
                        </Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => onViewScan(scan.scanId)}
                          className="h-7 gap-1.5 text-xs"
                        >
                          <ScanEye className="h-3.5 w-3.5" />
                          View Scan
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Tab 3: AI Analysis History */}
      {activeTab === "ai" && (
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-[#EDF1F7] pb-3">
            <CardTitle>AI Analysis History — {patient.fullName}</CardTitle>
            <CardDescription>
              All AI entries below are illustrative sample/demo observations and
              require independent radiologist verification.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 p-0">
            <div className="mx-5 mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                Sample/demo AI records only. Preliminary outputs do not
                represent confirmed medical abnormalities.
              </span>
            </div>

            <Table>
              <TableHeader>
                <TableRow className="hover:bg-[#F8FAFC]">
                  <TableHead>Scan ID</TableHead>
                  <TableHead>Analysis Date</TableHead>
                  <TableHead>Model Name &amp; Version</TableHead>
                  <TableHead>Flagged Slices</TableHead>
                  <TableHead>Analysis Status</TableHead>
                  <TableHead>Verification Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patient.analyses.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="py-10 text-center text-xs text-[#64748B]"
                    >
                      No sample AI analysis runs recorded for this patient yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  patient.analyses.map((run) => (
                    <TableRow key={run.analysisId}>
                      <TableCell className="whitespace-nowrap font-mono text-xs font-semibold text-[#2563EB]">
                        {run.scanId}
                      </TableCell>
                      <TableCell className="whitespace-nowrap tabular-nums text-[#475569]">
                        {formatClinicalDate(run.analysisDate)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <p className="text-xs font-medium text-[#172033]">
                          {run.modelName}
                        </p>
                        <p className="font-mono text-[11px] text-[#64748B]">
                          {run.modelVersion}
                        </p>
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-semibold tabular-nums">
                        <span
                          className={
                            run.flaggedSlices > 0
                              ? "text-rose-600"
                              : "text-emerald-700"
                          }
                        >
                          {run.flaggedSlices}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Badge
                          variant={
                            run.analysisStatus === "Pending"
                              ? "warning"
                              : "default"
                          }
                        >
                          {run.analysisStatus}
                        </Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Badge
                          variant={
                            run.verificationStatus === "Verified"
                              ? "success"
                              : "warning"
                          }
                        >
                          {run.verificationStatus}
                        </Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => onViewAnalysis(run.scanId)}
                          className="h-7 gap-1.5 text-xs"
                        >
                          <Activity className="h-3.5 w-3.5" />
                          View Analysis
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Tab 4: Reports History */}
      {activeTab === "reports" && (
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-[#EDF1F7] pb-3">
            <CardTitle>Reports History — {patient.fullName}</CardTitle>
            <CardDescription>
              Reports linked to {patient.patientId}. Clicking{" "}
              <strong>View Report</strong> opens the Reports Management module.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-[#F8FAFC]">
                  <TableHead>Report ID</TableHead>
                  <TableHead>Scan ID</TableHead>
                  <TableHead>Report Date</TableHead>
                  <TableHead>Report Status</TableHead>
                  <TableHead>Radiologist</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patient.reports.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-10 text-center text-xs text-[#64748B]"
                    >
                      No reports have been created for this sample patient yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  patient.reports.map((rep) => (
                    <TableRow key={rep.reportId}>
                      <TableCell className="whitespace-nowrap font-mono text-xs font-semibold text-[#172033]">
                        {rep.reportId}
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-mono text-xs text-[#2563EB]">
                        {rep.scanId}
                      </TableCell>
                      <TableCell className="whitespace-nowrap tabular-nums text-[#475569]">
                        {formatClinicalDate(rep.reportDate)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <PatientReportStatusBadge status={rep.reportStatus} />
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-[#475569]">
                        {rep.radiologist}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onViewReport(rep.reportId)}
                            className="h-7 gap-1 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View Report
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => onDownloadReport(patient, rep)}
                            className="h-7 w-7 text-[#475569] hover:text-[#2563EB]"
                            title="Download printable DEMO report"
                            aria-label={`Download ${rep.reportId}`}
                          >
                            <Download className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Frontend-only Edit Patient (Demo) Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">
              Edit Patient Mock Details — {patient.patientId}
            </DialogTitle>
            <DialogDescription>
              Updates local React demonstration state only. Does not modify any
              official medical record or database.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 text-xs">
            <div>
              <label className="mb-1 block font-medium text-[#475569]">
                Masked Contact Label
              </label>
              <Input
                value={contactDraft}
                onChange={(e) => setContactDraft(e.target.value)}
                placeholder="+91 ••••••0000"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#475569]">
                Referring Physician
              </label>
              <Input
                value={physicianDraft}
                onChange={(e) => setPhysicianDraft(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#475569]">
                Relevant Medical Notes (Demo)
              </label>
              <textarea
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                className="w-full rounded-lg border border-[#DCE2EC] bg-white p-2.5 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                onSaveDemoEdit(patient.id, {
                  maskedContact: contactDraft.trim() || patient.maskedContact,
                  referringPhysician:
                    physicianDraft.trim() ||
                    patient.medicalHistory.referringPhysician,
                  medicalNotes: notesDraft.trim(),
                });
                setEditOpen(false);
              }}
              className="gap-1.5"
            >
              <Save className="h-3.5 w-3.5" />
              Save Local Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
