export type UserRole = "admin" | "labs" | "radiologist" | "patient";

export interface RoleOption {
  id: UserRole;
  title: string;
  label: string;
  description: string;
  dashboardPath: string;
  demoEmail: string;
}

export interface DemoAccount {
  id: string;
  role: UserRole;
  email: string;
  userId: string;
  /** Demonstration password stored in local mock module only (never saved in storage). */
  demoPassword: string;
  fullName: string;
  department: string;
  dashboardPath: string;
}

export interface MockAuthSession {
  id: string;
  role: UserRole;
  email: string;
  userId: string;
  fullName: string;
  department: string;
  dashboardPath: string;
  loggedInAt: string;
  rememberMe: boolean;
}
