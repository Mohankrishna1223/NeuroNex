export type LabsAiStatus =
  | "Uploaded"
  | "AI Processing"
  | "Processing Completed"
  | "Processing Failed";

export type LabsSubmissionStatus =
  | "Not Submitted"
  | "Submitted"
  | "Awaiting Review"
  | "Under Review"
  | "Review Completed";

export interface LabsUploadEntry {
  scanId: string;
  patientId: string;
  patientName: string;
  scanType: string;
  uploadDateIso: string;
  uploadDateTime: string;
  fileCount: number;
  fileSize: string;
  aiStatus: LabsAiStatus;
  submissionStatus: LabsSubmissionStatus;
  sequence: string;
  priority: "Normal" | "High" | "Urgent";
  notes: string;
}

export interface LabsSubmittedEntry {
  scanId: string;
  patientId: string;
  patientName: string;
  assignedRadiologist: string;
  submissionDate: string;
  reviewStatus: "Awaiting Review" | "Under Review" | "Review Completed";
  priority: "Normal" | "High" | "Urgent";
  scanType: string;
  notes: string;
}

export interface LabsPendingTask {
  id: string;
  title: string;
  description: string;
  scanId: string;
  priority: "High" | "Medium" | "Low";
  actionLabel: string;
  target: "upload-details" | "navigate-upload" | "navigate-submitted";
}

export interface LabsNotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
  scanId: string;
  tone: "info" | "success" | "warning" | "danger";
}

export interface LabsActivityItem {
  id: string;
  type: "upload" | "verified" | "ai-start" | "ai-done" | "ai-fail" | "submitted" | "review" | "notification";
  description: string;
  scanId: string;
  dateTime: string;
  status: "Success" | "Pending" | "Failed" | "Info";
}

export interface DailyUploadPoint {
  day: string;
  uploads: number;
  successful: number;
  failed: number;
  pending: number;
}
