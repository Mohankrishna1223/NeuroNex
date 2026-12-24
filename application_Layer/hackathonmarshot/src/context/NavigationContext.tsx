import { createContext, useContext, useState } from "react";
import type { NavItemId } from "@/types/dashboard";

export type ActivePage =
  | "dashboard"
  | "assigned-scans"
  | "scan-review"
  | "ai-analysis"
  | "reports"
  | "patients"
  | "profile";

export interface NavigationParams {
  scanId?: string;
  reportId?: string;
  patientId?: string;
}

interface NavigationContextValue {
  activePage: ActivePage;
  navParams: NavigationParams;
  navigateTo: (page: ActivePage, params?: NavigationParams) => void;
  handleSidebarNav: (id: NavItemId, fallback: (id: NavItemId) => void) => void;
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

export function NavigationProvider({
  children,
  initialPage = "dashboard",
}: {
  children: React.ReactNode;
  initialPage?: ActivePage;
}) {
  const [activePage, setActivePage] = useState<ActivePage>(initialPage);
  const [navParams, setNavParams] = useState<NavigationParams>({});

  const navigateTo = (page: ActivePage, params: NavigationParams = {}) => {
    setNavParams(params);
    setActivePage(page);
  };

  const handleSidebarNav = (
    id: NavItemId,
    fallback: (id: NavItemId) => void
  ) => {
    if (id === "dashboard") {
      navigateTo("dashboard");
      fallback(id);
      return;
    }
    if (id === "assigned-scans") {
      navigateTo("assigned-scans");
      return;
    }
    if (id === "scan-review") {
      navigateTo("scan-review");
      return;
    }
    if (id === "ai-analysis") {
      navigateTo("ai-analysis");
      return;
    }
    if (id === "reports") {
      navigateTo("reports");
      return;
    }
    if (id === "patients") {
      navigateTo("patients");
      return;
    }
    if (id === "profile") {
      navigateTo("profile");
      return;
    }
    fallback(id);
  };

  return (
    <NavigationContext.Provider
      value={{ activePage, navParams, navigateTo, handleSidebarNav }}
    >
      {children}
    </NavigationContext.Provider>
  );
}

export function useAppNavigation() {
  return useContext(NavigationContext);
}
