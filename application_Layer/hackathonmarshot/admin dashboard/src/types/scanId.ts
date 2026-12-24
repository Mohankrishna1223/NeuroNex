export type ScanWorkflowStatus =
  | "Generated"
  | "Uploaded"
  | "Processing"
  | "Processing Completed"
  | "Awaiting Assignment"
  | "Assigned"
  | "Under Review"
  | "Review Completed"
  | "Report Finalized"
  | "Failed"
  | "Cancelled";

export type AiStatusLabel =
  | "Not Started"
  | "Processing"
  | "Successful"
  | "Pending"
  | "Failed";

export type ReviewStatusLabel =
  | "Not Assigned"
  | "Assigned"
  | "Under Review"
  | "Review Completed"
  | "Cancelled"
  | "Failed";

export type ReportStatusLabel =
  | "Not Created"
  | "Draft"
  | "Finalized"
  | "N/A";

export interface ExistingDemoPatient {
  patientId: string;
  patientName: string;
}

export interface ScanWorkflowStep {
  label: string;
  timestamp: string;
  state: "completed" | "active" | "failed" | "cancelled";
}

export interface ScanIdRecord {
  scanId: string;
  patientId: string;
  patientName: string;
  scanType: string;
  modality: string;
  scanDate: string; // YYYY-MM-DD
  sliceCount: number;
  uploadRefNumber: string;
  uploadingLab: string;
  uploadingStaff: string;
  uploadDateTime: string;
  fileFormat: string;
  fileSize: string;
  uploadStatus: "Uploaded" | "Pending Upload" | "Failed";
  predictionId: string | null;
  modelName: string | null;
  modelVersion: string | null;
  aiStatus: AiStatusLabel;
  predictionDate: string | null;
  confidenceScore: number | null;
  flaggedSlices: number | null;
  assignedRadiologist: string | null;
  radiologistId: string | null;
  assignmentDate: string | null;
  reviewStatus: ReviewStatusLabel;
  reviewCompletionDate: string | null;
  reportId: string | null;
  reportCreationDate: string | null;
  reportStatus: ReportStatusLabel;
  reportFinalizationDate: string | null;
  workflowStatus: ScanWorkflowStatus;
  timeline: ScanWorkflowStep[];
}

export interface ScanIdActivityItem {
  id: string;
  actor: string;
  scanId: string;
  action: string;
  date: string;
  time: string;
  category: "generated" | "uploaded" | "ai" | "assigned" | "reviewed" | "finalized";
}

export type ScanSortField =
  | "scanId"
  | "patientId"
  | "patientName"
  | "scanDate"
  | "workflowStatus";

export type ScanSortDir = "asc" | "desc";
