import { useState } from "react";
import { ShieldCheck, UserCircle2 } from "lucide-react";
import { RadiologistPageShell } from "@/components/layout/RadiologistPageShell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/loading";
import { useAuth } from "@/context/AuthContext";
import { useRadiologistLiveData } from "@/lib/radiologistData";

export default function Profile() {
  const { user } = useAuth();
  const { uploads, doctors, loading } = useRadiologistLiveData();
  const [searchQuery, setSearchQuery] = useState("");

  const doctor =
    doctors.find((d) => d.doctor_code === user?.userId) ||
    doctors[0] ||
    null;

  return (
    <RadiologistPageShell
      activeNav="profile"
      headerTitle="Profile"
      headerSubtitle="Authenticated radiologist profile loaded from Supabase doctors table."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      pendingCount={uploads.length}
      flaggedCount={uploads.filter((u) => u.patient_status === "FLAGGED").length}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-bold text-[#172033]">Radiologist Profile</h1>
          <Badge
            variant="outline"
            className="border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-700"
          >
            Live Supabase Record
          </Badge>
        </div>

        <Card className="p-6">
          {loading && !doctor ? (
            <div className="flex items-center gap-4">
              <Skeleton className="h-14 w-14 rounded-2xl" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-44" />
                <Skeleton className="h-3.5 w-60" />
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#2563EB]/10 text-[#2563EB]">
                <UserCircle2 className="h-8 w-8" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#172033]">
                  {doctor?.full_name || user?.fullName || "Radiologist"}
                </h2>
                <p className="text-xs text-[#5B6B82]">
                  {doctor?.doctor_code || user?.userId || "doc001"} ·{" "}
                  {doctor?.specialization || "Diagnostic Radiology"} ·{" "}
                  {doctor?.email || user?.email || "-"}
                </p>
              </div>
              <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                {doctor?.is_available === false ? "UNAVAILABLE" : "AVAILABLE"}
              </span>
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold text-[#172033]">Clinical Details</h3>
          <div className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <p className="text-[11px] font-medium text-[#5B6B82]">License Number</p>
              <p className="mt-1 font-bold text-[#172033]">{doctor?.license_number || "-"}</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <p className="text-[11px] font-medium text-[#5B6B82]">Hospital / Centre</p>
              <p className="mt-1 font-bold text-[#172033]">{doctor?.hospital_name || "-"}</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <p className="text-[11px] font-medium text-[#5B6B82]">Phone</p>
              <p className="mt-1 font-bold text-[#172033]">{doctor?.phone || "-"}</p>
            </div>
          </div>
        </Card>
      </div>
    </RadiologistPageShell>
  );
}
