export type RadiologistAccountStatus = "Active" | "Inactive";
export type WorkloadLevel = "Low" | "Moderate" | "High";

export interface RadiologistActivityItem {
  id: string;
  label: string;
  detail: string;
  timestamp: string;
}

export interface RadiologistRecord {
  radiologistId: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  email: string;
  mobileNumber: string;
  photoPreviewUrl: string | null;
  medicalRegNumber: string;
  qualification: string;
  specialization: string;
  experienceYears: number;
  hospitalName: string;
  department: string;
  address: string;
  city: string;
  state: string;
  username: string;
  registrationDate: string; // YYYY-MM-DD
  lastLogin: string;
  accountStatus: RadiologistAccountStatus;
  assignedScans: number;
  pendingReviews: number;
  underReview: number;
  completedReports: number;
  avgReviewTimeMin: number;
  recentActivity: RadiologistActivityItem[];
}

export interface RadiologistLogEvent {
  id: string;
  type: "registered" | "updated" | "activated" | "deactivated" | "assigned";
  title: string;
  description: string;
  timestamp: string;
}

export type RadSortField =
  | "radiologistId"
  | "fullName"
  | "experienceYears"
  | "assignedScans"
  | "pendingReviews"
  | "completedReports"
  | "registrationDate"
  | "accountStatus";

export type RadSortDir = "asc" | "desc";
