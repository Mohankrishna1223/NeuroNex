export type AdminRoutePath =
  | "/admin/dashboard"
  | "/admin/ai-analytics"
  | "/admin/ai-prediction-logs"
  | "/admin/ai-accuracy"
  | "/admin/labs-registration"
  | "/admin/radiologist-registration"
  | "/admin/scan-id-management"
  | "/admin/scan-management"
  | "/admin/reports-overview"
  | "/admin/system-activity-logs"
  | "/admin/users"
  | "/admin/profile";

export type ProcessingStatus = "Successful" | "Processing" | "Pending" | "Failed";
export type ReviewStatus =
  | "Ready for Review"
  | "Under Review"
  | "Report Finalized"
  | "Awaiting AI"
  | "Failed";

export interface KpiStat {
  id: string;
  label: string;
  value: string;
  sublabel: string;
  trendLabel: string;
  trendTone: "success" | "warning" | "info" | "neutral";
  iconKey:
    | "scans"
    | "predictions"
    | "success-rate"
    | "labs"
    | "radiologists"
    | "pending-assignments"
    | "under-review"
    | "finalized";
  href: AdminRoutePath;
}

export interface PredictionTrendPoint {
  date: string;
  successful: number;
  failed: number;
  pending: number;
}

export type TrendRange = "7D" | "14D" | "30D";

export interface AiPerformanceSummary {
  totalPredictions: number;
  successfulPredictions: number;
  failedPredictions: number;
  pendingPredictions: number;
  avgProcessingTimeSec: number;
  avgConfidenceScore: number;
  processingSuccessRate: number;
}

export interface WorkflowStage {
  id: string;
  label: string;
  count: number;
  percentage: number;
  barColor: string;
  badgeTone: "default" | "success" | "warning" | "danger" | "secondary";
  description: string;
  filterKey?: ProcessingStatus | ReviewStatus;
}

export interface StaffActivityItem {
  id: string;
  name: string;
  unit: string;
  action: string;
  timestamp: string;
}

export interface LabsStaffSummary {
  total: number;
  active: number;
  inactive: number;
  uploadsToday: number;
  recentUploads: StaffActivityItem[];
}

export interface RadiologistStaffSummary {
  total: number;
  active: number;
  inactive: number;
  pendingWorkload: number;
  recentCompletions: StaffActivityItem[];
}

export interface AiPredictionRecord {
  predictionId: string;
  scanId: string;
  modelVersion: string;
  predictionDate: string;
  processingDuration: string;
  confidenceScore: number | null;
  processingStatus: ProcessingStatus;
  pipelineNote: string;
  inputModality: string;
  computeNode: string;
}

export interface ScanActivityRecord {
  scanId: string;
  patientId: string;
  scanType: string;
  uploadedBy: string;
  assignedRadiologist: string | null;
  uploadDate: string;
  processingStatus: ProcessingStatus;
  reviewStatus: ReviewStatus;
  facility: string;
  sliceCount: number;
}

export interface SystemActivityEvent {
  id: string;
  category:
    | "labs-account"
    | "radiologist-account"
    | "scan-upload"
    | "scan-assigned"
    | "ai-completed"
    | "report-finalized";
  title: string;
  actor: string;
  action: string;
  date: string;
  time: string;
}

export interface AdminPendingTask {
  id: string;
  title: string;
  description: string;
  count: number;
  priority: "High" | "Medium" | "Low";
  actionLabel: string;
  href: AdminRoutePath;
}

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
  tone: "info" | "warning" | "success" | "danger";
  href: AdminRoutePath;
}
