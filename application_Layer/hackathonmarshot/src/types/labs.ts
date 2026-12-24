export type LabAccountStatus = "Active" | "Inactive";

export type LabType =
  | "Hospital Imaging Dept."
  | "Diagnostic Center"
  | "Standalone MRI Lab"
  | "Academic Medical Lab";

export interface LabRecord {
  labId: string;
  labName: string;
  labType: LabType;
  institutionName: string;
  branchName: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  staffId: string;
  staffName: string;
  email: string;
  mobileNumber: string;
  designation: string;
  department: string;
  username: string;
  registrationDate: string; // YYYY-MM-DD
  lastLogin: string;
  accountStatus: LabAccountStatus;
  totalUploads: number;
  todaysUploads: number;
  successfulUploads: number;
  failedUploads: number;
  recentScanIds: string[];
}

export interface LabActivityEvent {
  id: string;
  type: "registered" | "updated" | "activated" | "deactivated" | "upload";
  title: string;
  description: string;
  timestamp: string;
}

export type LabSortField =
  | "labId"
  | "labName"
  | "staffName"
  | "totalUploads"
  | "registrationDate"
  | "accountStatus";

export type LabSortDir = "asc" | "desc";
