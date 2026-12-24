export type NavItemId =
  | "dashboard"
  | "assigned-scans"
  | "scan-review"
  | "ai-analysis"
  | "reports"
  | "patients"
  | "profile"
  | "logout";

export type AiStatus = "Flagged" | "Normal" | "Processing";

export type ReviewStatus = "Pending" | "In Review" | "Completed";

export type PriorityLevel = "Urgent" | "High" | "Routine";

export type ScanSequence =
  | "Axial T2-FLAIR"
  | "Axial T1 + Contrast"
  | "Axial DWI / ADC"
  | "Sagittal T1"
  | "Coronal T2"
  | "MRA Head";

export type KpiFilterKey = "all" | "pending" | "completed" | "flagged";

export interface MriScanRecord {
  id: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  patientSex: "M" | "F";
  scanId: string;
  scanType: ScanSequence;
  scanDate: string;
  aiStatus: AiStatus;
  reviewStatus: ReviewStatus;
  priority: PriorityLevel;
  sliceCount: number;
  flaggedSlices: number;
  aiConfidence: number | null;
  aiSummary: string;
  clinicalIndication: string;
  referringPhysician: string;
  imageVariant: "flair" | "t1c";
  modalityFieldStrength: "1.5T" | "3.0T";
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  severity: "info" | "warning" | "critical" | "success";
  scanId?: string;
}

export type ActivityType =
  | "assigned"
  | "ai_completed"
  | "review_started"
  | "report_finalized";

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  timestamp: string;
  scanId: string;
}

export interface PendingTaskItem {
  id: string;
  title: string;
  scanId: string;
  patientId: string;
  category: "Review" | "Report Finalization" | "Verification";
  priority: PriorityLevel;
  dueLabel: string;
  completed: boolean;
}

export interface AiDistributionPoint {
  name: string;
  count: number;
  color: string;
}

export interface AiRecentSummary {
  id: string;
  scanId: string;
  patientId: string;
  finding: string;
  flaggedSlices: number;
  severity: "flagged" | "normal";
  analyzedAt: string;
}
