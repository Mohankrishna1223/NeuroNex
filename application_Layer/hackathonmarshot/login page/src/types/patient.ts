export type PatientGender = "Male" | "Female" | "Other";

export type PatientAgeGroup =
  | "All"
  | "Under 18"
  | "18–40"
  | "41–60"
  | "Above 60";

export type PatientScanStatus = "Uploaded" | "Under Review" | "Completed";

export type PatientReportStatus =
  | "Not Started"
  | "Draft"
  | "Pending Review"
  | "Finalized";

export type PatientScanType =
  | "Brain MRI"
  | "Contrast MRI"
  | "Functional MRI";

export type PatientSortField = "patientName" | "latestScanDate" | "totalScans";

export type PatientSortOrder = "asc" | "desc";

export interface PatientMedicalHistory {
  clinicalHistory: string;
  referringPhysician: string;
  medicalNotes: string;
  previousMriHistory: string;
}

export interface PatientScan {
  scanId: string;
  scanType: PatientScanType;
  scanDate: string; // YYYY-MM-DD
  modality: "MRI";
  slices: number;
  aiStatus: "Not Started" | "Completed";
  reviewStatus: "Pending" | "In Progress" | "Reviewed";
}

export interface PatientAIAnalysis {
  analysisId: string;
  scanId: string;
  analysisDate: string; // YYYY-MM-DD
  modelName: string;
  modelVersion: string;
  flaggedSlices: number;
  analysisStatus: "Pending" | "Completed — Demo";
  verificationStatus: "Pending" | "Verified";
}

export interface PatientReport {
  reportId: string;
  scanId: string;
  reportDate: string; // YYYY-MM-DD
  reportStatus: "Draft" | "Pending Review" | "Finalized";
  radiologist: string;
}

export interface PatientActivity {
  id: string;
  title: string;
  date: string;
  description: string;
  type: "registered" | "uploaded" | "ai" | "review" | "report";
}

export interface Patient {
  id: string;
  patientId: string;
  fullName: string;
  age: number;
  gender: PatientGender;
  dateOfBirth: string; // YYYY-MM-DD (mock)
  maskedContact: string; // masked only — never full phone
  registrationDate: string; // YYYY-MM-DD
  isActive: boolean;
  scanStatus: PatientScanStatus;
  reportStatus: PatientReportStatus;
  medicalHistory: PatientMedicalHistory;
  scans: PatientScan[];
  analyses: PatientAIAnalysis[];
  reports: PatientReport[];
  activities: PatientActivity[];
}

export interface PatientFiltersState {
  searchQuery: string;
  gender: PatientGender | "All";
  ageGroup: PatientAgeGroup;
  scanStatus: PatientScanStatus | "All";
  reportStatus: PatientReportStatus | "All";
  registrationDate: string; // "" or YYYY-MM-DD
}
