import {
  Brain,
  CheckCircle2,
  FlaskConical,
  LogOut,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/types/auth";

interface RoleDashboardPlaceholderProps {
  role: UserRole;
}

const ROLE_META: Record<
  UserRole,
  {
    title: string;
    subtitle: string;
    folderNote: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  admin: {
    title: "Admin Dashboard",
    subtitle: "System Administration portal for analytics, audits, users, and logs.",
    folderNote: "Existing sibling project folder: admin dashboard/",
    icon: ShieldCheck,
  },
  labs: {
    title: "Labs Dashboard",
    subtitle: "Laboratory Staff portal for patient intake and MRI uploads.",
    folderNote: "Existing sibling project folder: labs  dashboard/",
    icon: FlaskConical,
  },
  radiologist: {
    title: "Radiologist Dashboard",
    subtitle:
      "Diagnostic Radiology portal for scan review, AI analysis, and reporting.",
    folderNote: "Existing sibling project folder: radiologist dashbboard/",
    icon: Stethoscope,
  },
  patient: {
    title: "Patient Dashboard",
    subtitle:
      "Personal patient portal for viewing MRI study status and finalized reports.",
    folderNote: "Patient Dashboard module is not yet implemented in this folder.",
    icon: UserRound,
  },
};

export default function RoleDashboardPlaceholder({
  role,
}: RoleDashboardPlaceholderProps) {
  const { user, logout, loginNotice } = useAuth();
  const navigate = useNavigate();
  const meta = ROLE_META[role];
  const RoleIcon = meta.icon;

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#172033]">
      {/* Top Bar */}
      <header className="border-b border-[#E5E9F2] bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#101D35] text-white">
              <Brain className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-semibold text-[#172033]">
                Brain MRI Review Assistant
              </p>
              <p className="text-[11px] text-[#64748B]">{meta.title}</p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="gap-1.5"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-8 sm:px-6">
        {loginNotice && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{loginNotice}</span>
          </div>
        )}

        <Card className="p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                <RoleIcon className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#172033]">
                  {meta.title}
                </h1>
                <p className="mt-1 text-sm text-[#64748B]">{meta.subtitle}</p>
              </div>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Protected Route Active (Demo)
            </span>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-[#EDF1F7] bg-[#F8FAFC] p-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-[#64748B]">Signed-In Name</dt>
              <dd className="mt-0.5 font-semibold text-[#172033]">
                {user?.fullName}
              </dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Role</dt>
              <dd className="mt-0.5 font-semibold capitalize text-[#2563EB]">
                {user?.role}
              </dd>
            </div>
            <div>
              <dt className="text-[#64748B]">User ID</dt>
              <dd className="mt-0.5 font-mono font-semibold text-[#172033]">
                {user?.userId}
              </dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Session Started</dt>
              <dd className="mt-0.5 font-medium tabular-nums text-[#172033]">
                {user?.loggedInAt}
              </dd>
            </div>
          </dl>

          <p className="mt-5 text-xs leading-relaxed text-[#64748B]">
            This placeholder destination confirms role-based redirect routing (
            <code className="font-mono text-[#172033]">
              /{role}/dashboard
            </code>
            ). {meta.folderNote} Trying to visit another role&apos;s URL while
            signed in redirects you back here automatically. Real authorization
            must be enforced on the backend server.
          </p>
        </Card>
      </main>
    </div>
  );
}
