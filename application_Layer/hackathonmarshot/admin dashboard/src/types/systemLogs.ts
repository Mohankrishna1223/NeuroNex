export type SystemUserRole = "Admin" | "Labs" | "Radiologist" | "AI System";

export type ActivityCategory =
  | "User Management"
  | "Staff Registration"
  | "MRI Scan Uploads"
  | "Scan Assignments"
  | "AI Predictions"
  | "Radiologist Reviews"
  | "Report Finalization"
  | "Account Status Changes"
  | "System Errors";

export type ActivityStatus = "Success" | "Failed" | "Pending" | "Warning";

export interface SystemActivityRecord {
  activityId: string;
  timestampIso: string;
  timestampDisplay: string;
  dateLabel: string;
  timeLabel: string;
  rangeBuckets: Array<"Today" | "7D" | "30D" | "90D">;
  userName: string;
  userId: string;
  userRole: SystemUserRole;
  department: string;
  category: ActivityCategory;
  action: string;
  relatedScanId: string | null;
  relatedPatientId: string | null;
  relatedPredictionId: string | null;
  relatedReportId: string | null;
  ipAddress: string; // RFC 5737 documentation/demo IP only
  browserInfo: string;
  operatingSystem: string;
  sessionRef: string;
  status: ActivityStatus;
  eventDetails: string;
  failureReason: string | null;
}

export type SysLogSortField =
  | "activityId"
  | "timestampIso"
  | "userName"
  | "userRole"
  | "category"
  | "status";

export type SysLogSortDir = "asc" | "desc";
