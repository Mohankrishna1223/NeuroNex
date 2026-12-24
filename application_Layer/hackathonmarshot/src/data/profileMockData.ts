import type {
  AccountActivityItem,
  AccountInfo,
  AppearancePreferences,
  NotificationPreferences,
  PersonalInfo,
  ProfessionalCredentials,
  ProfessionalInfo,
  WorkPreferences,
} from "@/types/profile";

export const INITIAL_PROFESSIONAL_INFO: ProfessionalInfo = {
  fullName: "Dr. Ananya Mehta, MD",
  radiologistId: "RAD-2048",
  designation: "Senior Radiologist",
  department: "Diagnostic Radiology",
  specialization: "Brain & Cross-Sectional MRI",
  yearsOfExperience: 11,
  institutionName: "MetroHealth Teaching Hospital (Demo)",
  workEmail: "a.mehta@metrohealth-demo.org",
  workPhone: "+91 22 4000 2048",
  joiningDate: "2019-03-18",
};

export const INITIAL_PERSONAL_INFO: PersonalInfo = {
  fullName: "Ananya Mehta",
  dateOfBirth: "1986-08-24",
  gender: "Female",
  contactNumber: "+91 98000 02048",
  email: "ananya.mehta.demo@example.com",
  city: "Mumbai",
  country: "India",
};

export const INITIAL_ACCOUNT_INFO: AccountInfo = {
  accountId: "ACC-88412",
  username: "dr.mehta.demo",
  registeredEmail: "a.mehta@metrohealth-demo.org",
  accountStatus: "Active",
  lastLogin: "Dec 23, 2026 · 07:32 (sample)",
};

export const INITIAL_NOTIFICATION_PREFS: NotificationPreferences = {
  newScanAssigned: true,
  aiAnalysisCompleted: true,
  reportPendingFinalization: true,
  reportFinalized: false,
  patientRecordUpdated: true,
  systemNotifications: true,
  emailNotifications: false,
};

export const INITIAL_APPEARANCE_PREFS: AppearancePreferences = {
  theme: "light",
  compactView: false,
  showDashboardStats: true,
  defaultOrientation: "Axial",
};

export const INITIAL_CREDENTIALS: ProfessionalCredentials = {
  medicalRegistrationNumber: "DEMO-MED-2015-44109",
  qualifications: "MBBS, MD (Radiodiagnosis) — sample",
  certifications: "Fellowship in Diagnostic MRI (illustrative)",
  specialization: "Brain & Cross-Sectional MRI",
};

export const INITIAL_WORK_PREFS: WorkPreferences = {
  defaultDashboardView: "Dashboard",
  dateFormat: "MMM DD, YYYY",
  timeFormat: "24-hour",
  defaultTablePageSize: 8,
};

export const INITIAL_ACCOUNT_ACTIVITY: AccountActivityItem[] = [
  {
    id: "act-1",
    activity: "Login",
    description: "Account login (sample browser session)",
    date: "Dec 23, 2026 · 07:32",
    status: "Successful",
    isSample: true,
  },
  {
    id: "act-2",
    activity: "Scan Reviewed",
    description: "MRI scan review completed (MRI-2026-0871)",
    date: "Dec 22, 2026 · 16:45",
    status: "Completed",
    isSample: true,
  },
  {
    id: "act-3",
    activity: "Report Created",
    description: "New report drafted (RPT-2026-1048)",
    date: "Dec 22, 2026 · 14:18",
    status: "Completed",
    isSample: true,
  },
  {
    id: "act-4",
    activity: "AI Analysis Viewed",
    description: "Analysis details opened (MRI-2026-0891)",
    date: "Dec 21, 2026 · 11:20",
    status: "Viewed",
    isSample: true,
  },
  {
    id: "act-5",
    activity: "Profile Updated",
    description: "Profile information updated (sample event)",
    date: "Dec 18, 2026 · 09:50",
    status: "Completed",
    isSample: true,
  },
];
