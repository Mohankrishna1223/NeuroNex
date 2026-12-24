export type UploadStatus = "Uploaded" | "Upload Failed";
export type MgmtAiStatus = "Pending" | "Processing" | "Completed" | "Failed";
export type MgmtReviewStatus =
  | "Awaiting Assignment"
  | "Assigned"
  | "Under Review"
  | "Review Completed";
export type MgmtReportStatus =
  | "Not Created"
  | "Draft"
  | "Pending Finalization"
  | "Finalized";
export type ScanPriority = "Low" | "Medium" | "High" | "Urgent";

export interface ScanTimelineEvent {
  label: string;
  timestamp: string;
  actor: string;
  status: "done" | "active" | "failed";
}

export interface ManagedScanRecord {
  scanId: string;
  patientId: string;
  patientName: string;
  scanType: string;
  modality: string;
  scanDate: string; // YYYY-MM-DD
  sliceCount: number;
  fileFormat: string;
  fileSize: string;
  labId: string;
  uploadingLab: string;
  uploadingStaff: string;
  uploadDateTime: string;
  uploadStatus: UploadStatus;
  predictionId: string | null;
  modelName: string | null;
  modelVersion: string | null;
  aiStatus: MgmtAiStatus;
  processingDuration: string | null;
  confidenceScore: number | null;
  flaggedSlices: number | null;
  failureReason: string | null;
  assignedRadiologist: string | null;
  radiologistId: string | null;
  assignmentDate: string | null;
  assignmentNotes: string | null;
  reviewStatus: MgmtReviewStatus;
  reportId: string | null;
  reportStatus: MgmtReportStatus;
  reportCreationDate: string | null;
  finalizationDate: string | null;
  priority: ScanPriority;
  timeline: ScanTimelineEvent[];
}

export interface AssignableRadiologist {
  radiologistId: string;
  fullName: string;
  specialization: string;
  currentWorkload: number;
  accountStatus: "Active" | "Inactive";
}

export type MgmtSortField =
  | "scanId"
  | "patientId"
  | "scanDate"
  | "priority"
  | "aiStatus"
  | "reviewStatus";

export type MgmtSortDir = "asc" | "desc";
