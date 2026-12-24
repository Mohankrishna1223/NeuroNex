import { useEffect, useState } from "react";
import { ShieldCheck, UserCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/loading";
import { useAuth } from "@/context/AuthContext";

const API_BASE = (import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

interface UserRow {
  id: number;
  user_code: string;
  full_name: string;
  role: string;
  email?: string | null;
  is_active: boolean;
  created_at: string;
}

export default function LabsProfile() {
  const { user } = useAuth();
  const [labRow, setLabRow] = useState<UserRow | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/users`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: UserRow[]) => {
        if (!Array.isArray(data)) return;
        const match =
          data.find((u) => u.user_code === user?.userId) ||
          data.find((u) => u.role === "labs") ||
          null;
        setLabRow(match);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user?.userId]);

  return (
    <div className="space-y-5">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
            Labs Profile
          </h2>
          <Badge
            variant="outline"
            className="border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-700"
          >
            Live Supabase User
          </Badge>
        </div>
        <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
          Authenticated laboratory account details loaded from Supabase.
        </p>
      </div>

      <Card className="p-6">
        {loading && !labRow ? (
          <div className="flex items-center gap-4">
            <Skeleton className="h-14 w-14 rounded-2xl" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-3.5 w-56" />
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-4">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#2563EB]/10 text-[#2563EB]">
              <UserCircle2 className="h-8 w-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#172033]">
                {labRow?.full_name || user?.fullName || "MRI Imaging Lab"}
              </h3>
              <p className="text-xs text-[#5B6B82]">
                {labRow?.user_code || user?.userId || "labs001"} ·{" "}
                {labRow?.email || user?.email || "labs@brainmri.demo"}
              </p>
            </div>
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              {(labRow?.role || "labs").toUpperCase()}
            </span>
          </div>
        )}
      </Card>

      <Card className="p-5">
        <h3 className="text-sm font-bold text-[#172033]">Account Summary</h3>
        <div className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-medium text-[#5B6B82]">User Code</p>
            <p className="mt-1 font-bold text-[#172033]">
              {labRow?.user_code || user?.userId || "labs001"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-medium text-[#5B6B82]">Email</p>
            <p className="mt-1 font-bold text-[#172033]">
              {labRow?.email || user?.email || "labs@brainmri.demo"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-medium text-[#5B6B82]">Status</p>
            <p className="mt-1 font-bold text-emerald-700">
              {labRow?.is_active === false ? "Inactive" : "Active"}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
