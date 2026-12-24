import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { ROLE_DASHBOARD_PATHS } from "@/data/mockAuthData";
import type { UserRole } from "@/types/auth";

interface ProtectedRouteProps {
  allowedRole: UserRole;
  children: React.ReactNode;
}

/**
 * Frontend-only demonstration route guard.
 * Note: Real authorization must always be enforced on the backend server.
 */
export function ProtectedRoute({ allowedRole, children }: ProtectedRouteProps) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== allowedRole) {
    return <Navigate to={ROLE_DASHBOARD_PATHS[user.role]} replace />;
  }

  return <>{children}</>;
}
