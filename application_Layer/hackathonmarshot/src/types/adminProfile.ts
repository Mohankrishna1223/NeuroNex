export interface AdminProfileData {
  fullName: string;
  adminId: string;
  employeeId: string;
  email: string;
  mobileNumber: string;
  gender: string;
  dateOfBirth: string;
  address: string;
  city: string;
  state: string;
  country: string;
  role: "System Administrator";
  department: string;
  organization: string;
  joiningDate: string;
  accountCreatedDate: string;
  accountStatus: "Active";
  username: string;
  lastLogin: string;
  lastPasswordUpdate: string;
  preferredLanguage: string;
  timeZone: string;
}

export interface AdminNotificationPrefs {
  aiFailureAlerts: boolean;
  newScanUploadAlerts: boolean;
  scanAssignmentAlerts: boolean;
  reportFinalizationAlerts: boolean;
  systemErrorAlerts: boolean;
  staffActivityAlerts: boolean;
}

export interface AdminRecentActivityItem {
  id: string;
  activity: string;
  detail: string;
  date: string;
  time: string;
  status: "Completed" | "Reviewed" | "Exported";
}
