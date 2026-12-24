export type ThemePreference = "light" | "dark" | "system";

export type OrientationPreference = "Axial" | "Coronal" | "Sagittal";

export interface ProfessionalInfo {
  fullName: string;
  radiologistId: string;
  designation: string;
  department: string;
  specialization: string;
  yearsOfExperience: number;
  institutionName: string;
  workEmail: string;
  workPhone: string;
  joiningDate: string; // YYYY-MM-DD
}

export interface PersonalInfo {
  fullName: string;
  dateOfBirth: string; // YYYY-MM-DD
  gender: "Male" | "Female" | "Other" | "Prefer not to say";
  contactNumber: string;
  email: string;
  city: string;
  country: string;
}

export interface AccountInfo {
  accountId: string;
  username: string;
  registeredEmail: string;
  accountStatus: "Active" | "Inactive";
  lastLogin: string;
}

export interface NotificationPreferences {
  newScanAssigned: boolean;
  aiAnalysisCompleted: boolean;
  reportPendingFinalization: boolean;
  reportFinalized: boolean;
  patientRecordUpdated: boolean;
  systemNotifications: boolean;
  emailNotifications: boolean;
}

export interface AppearancePreferences {
  theme: ThemePreference;
  compactView: boolean;
  showDashboardStats: boolean;
  defaultOrientation: OrientationPreference;
}

export interface ProfessionalCredentials {
  medicalRegistrationNumber: string;
  qualifications: string;
  certifications: string;
  specialization: string;
}

export interface WorkPreferences {
  defaultDashboardView: "Dashboard" | "Assigned Scans" | "Reports";
  dateFormat: "MMM DD, YYYY" | "DD/MM/YYYY" | "YYYY-MM-DD";
  timeFormat: "24-hour" | "12-hour";
  defaultTablePageSize: 6 | 8 | 12;
}

export interface AccountActivityItem {
  id: string;
  activity: string;
  description: string;
  date: string;
  status: "Successful" | "Completed" | "Viewed";
  isSample?: boolean;
}
