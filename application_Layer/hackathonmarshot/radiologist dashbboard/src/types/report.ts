export type ReportStatus = "Draft" | "Pending Review" | "Finalized";

export type ReportScanType = "Brain MRI" | "Contrast MRI" | "Functional MRI";

export type ReportPriority = "Normal" | "Medium" | "High";

export type ReportGender = "Male" | "Female" | "Other";

export type ReportSortField = "reportDate" | "status";

export type SortOrder = "asc" | "desc";

export interface ReportTimelineEvent {
  id: string;
  label: string;
  timestamp: string;
  description: string;
  completed: boolean;
  source: "illustrative" | "session";
}

export interface MriReportRecord {
  id: string;
  reportId: string;
  patientId: string;
  patientName: string;
  age: number;
  gender: ReportGender;
  scanId: string;
  scanDate: string; // YYYY-MM-DD
  reportDate: string; // YYYY-MM-DD
  modality: "MRI";
  scanType: ReportScanType;
  bodyRegion: "Brain";
  fieldStrength: "1.5T" | "3.0T";
  priority: ReportPriority;
  status: ReportStatus;
  radiologistName: string;
  radiologistId: string;
  referringPhysician: string;
  clinicalHistory: string;
  clinicalIndication: string;
  technique: string;
  findings: string;
  impression: string;
  recommendations: string;
  radiologistNotes: string;
  finalizedAt: string | null;
  timeline: ReportTimelineEvent[];
}

export interface ReportFiltersState {
  searchQuery: string;
  status: ReportStatus | "All";
  scanType: ReportScanType | "All";
  priority: ReportPriority | "All";
  dateFrom: string;
  dateTo: string;
}

export interface ReportFormValues {
  patientId: string;
  patientName: string;
  age: string;
  gender: ReportGender;
  scanId: string;
  scanDate: string;
  scanType: ReportScanType;
  priority: ReportPriority;
  clinicalHistory: string;
  referringPhysician: string;
  clinicalIndication: string;
  technique: string;
  findings: string;
  impression: string;
  recommendations: string;
  radiologistNotes: string;
}
