import type { DemoAccount, RoleOption, UserRole } from "@/types/auth";

export const ROLE_OPTIONS: RoleOption[] = [
  {
    id: "labs",
    title: "Labs",
    label: "Laboratory Staff",
    description: "Manage patients and MRI uploads.",
    dashboardPath: "/labs/dashboard",
    demoEmail: "labs@brainmri.demo",
  },
  {
    id: "radiologist",
    title: "Radiologist",
    label: "Radiologist",
    description: "Review MRI scans and reports.",
    dashboardPath: "/radiologist/dashboard",
    demoEmail: "radiologist@brainmri.demo",
  },
  {
    id: "patient",
    title: "Patient",
    label: "Patient",
    description: "Access personal scan and report information.",
    dashboardPath: "/patient/dashboard",
    demoEmail: "patient@brainmri.demo",
  },
];

export const ROLE_DASHBOARD_PATHS: Record<UserRole, string> = {
  admin: "/admin/dashboard",
  labs: "/labs/dashboard",
  radiologist: "/radiologist/dashboard",
  patient: "/patient/dashboard",
};

/**
 * Demonstration accounts for frontend-only login simulation.
 * Passwords are NEVER written to localStorage or sessionStorage.
 */
export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: "usr-labs-01",
    role: "labs",
    email: "labs@brainmri.demo",
    userId: "LAB-1024",
    demoPassword: "Labs@123",
    fullName: "Kiran Desai",
    department: "MRI Imaging Laboratory (Demo)",
    dashboardPath: "/labs/dashboard",
  },
  {
    id: "usr-rad-01",
    role: "radiologist",
    email: "radiologist@brainmri.demo",
    userId: "RAD-2048",
    demoPassword: "Radio@123",
    fullName: "Dr. Ananya Mehta, MD",
    department: "Diagnostic Radiology (Demo)",
    dashboardPath: "/radiologist/dashboard",
  },
  {
    id: "usr-pat-01",
    role: "patient",
    email: "patient@brainmri.demo",
    userId: "PT-10482",
    demoPassword: "Patient@123",
    fullName: "Rohan Deshmukh",
    department: "Patient Portal (Demo)",
    dashboardPath: "/patient/dashboard",
  },
];
