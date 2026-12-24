export type ReportLifecycleStatus =
  | "Not Created"
  | "Draft"
  | "Pending Finalization"
  | "Finalized";

export type ReportDateRange = "7D" | "30D" | "90D";

export interface ReportTimelineStep {
  label: string;
  timestamp: string;
  state: "completed" | "active";
}

export interface AdminReportRecord {
  reportId: string;
  scanId: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  scanType: string;
  modality: string;
  scanDate: string; // YYYY-MM-DD
  uploadingLab: string;
  radiologistId: string;
  radiologistName: string;
  qualification: string;
  specialization: string;
  createdDate: string; // YYYY-MM-DD
  createdDisplay: string;
  lastUpdated: string;
  finalizationDate: string | null;
  turnaroundHours: number | null;
  reportStatus: ReportLifecycleStatus;
  clinicalIndication: string | null;
  mriTechnique: string | null;
  findings: string | null;
  impression: string | null;
  recommendations: string | null;
  radiologistNotes: string | null;
  timeline: ReportTimelineStep[];
}

export interface ReportTurnaroundPoint {
  label: string;
  avgTurnaroundHrs: number;
  completedPerDay: number;
  pendingPerDay: number;
}

export type ReportSortField =
  | "reportId"
  | "scanId"
  | "patientId"
  | "createdDate"
  | "turnaroundHours"
  | "reportStatus";

export type ReportSortDir = "asc" | "desc";
