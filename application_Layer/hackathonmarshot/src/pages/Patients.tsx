import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { RadiologistPageShell } from "@/components/layout/RadiologistPageShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChasingSpinner, Skeleton } from "@/components/ui/loading";
import { useRadiologistLiveData } from "@/lib/radiologistData";

export default function Patients() {
  const { patients, uploads, appointments, loading, errorMsg, refresh } = useRadiologistLiveData();
  const [searchQuery, setSearchQuery] = useState("");

  const q = searchQuery.trim().toLowerCase();
  const filtered = patients.filter(
    (p) =>
      !q ||
      p.patient_code.toLowerCase().includes(q) ||
      p.full_name.toLowerCase().includes(q) ||
      (p.email || "").toLowerCase().includes(q)
  );

  return (
    <RadiologistPageShell
      activeNav="patients"
      headerTitle="Patients"
      headerSubtitle="Live patient directory from Supabase joined with MRI cases and appointments."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      pendingCount={uploads.length}
      flaggedCount={uploads.filter((u) => u.patient_status === "FLAGGED").length}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-[#172033]">Registered Patients</h1>
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-700"
            >
              Live Supabase Table
            </Badge>
          </div>
          <Button variant="outline" size="sm" onClick={refresh} disabled={loading} className="bg-white">
            {loading ? <ChasingSpinner size={14} strokeColor="#2563EB" /> : <RefreshCw className="h-3.5 w-3.5" />}
            Refresh
          </Button>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            {errorMsg}
          </div>
        )}

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-xs">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-5 py-3">Patient Code</th>
                  <th className="px-4 py-3">Full Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Age / Gender</th>
                  <th className="px-4 py-3">MRI Cases</th>
                  <th className="px-5 py-3">Appointments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading && patients.length === 0 ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <tr key={i}><td colSpan={7} className="px-5 py-3.5"><Skeleton className="h-4 w-full" /></td></tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-8 text-center text-[#64748B]">
                      No patients found in Supabase.
                    </td>
                  </tr>
                ) : (
                  filtered.map((p) => {
                    const pUploads = uploads.filter((u) => u.user_id === p.patient_code);
                    const pApts = appointments.filter((a) => a.user_id === p.patient_code);
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3 font-mono font-semibold text-[#2563EB]">{p.patient_code}</td>
                        <td className="px-4 py-3 font-medium text-[#172033]">{p.full_name}</td>
                        <td className="px-4 py-3 text-[#64748B]">{p.email || "-"}</td>
                        <td className="px-4 py-3 text-[#64748B]">{p.phone || "-"}</td>
                        <td className="px-4 py-3 text-[#475569]">
                          {p.age ?? "-"} / {p.gender || "-"}
                        </td>
                        <td className="px-4 py-3 font-semibold text-[#172033]">{pUploads.length}</td>
                        <td className="px-5 py-3 font-semibold text-[#172033]">{pApts.length}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </RadiologistPageShell>
  );
}
