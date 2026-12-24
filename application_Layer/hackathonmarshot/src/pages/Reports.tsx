import { useCallback, useEffect, useState } from "react";
import { CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, RefreshCw, X } from "lucide-react";
import { RadiologistPageShell } from "@/components/layout/RadiologistPageShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChasingSpinner } from "@/components/ui/loading";
import { useAuth } from "@/context/AuthContext";
import { API_BASE, groupUploadsByUser, useRadiologistLiveData } from "@/lib/radiologistData";

interface AvailabilityRow {
  id?: number;
  doctor_code: string;
  available_date: string;
  is_available: boolean;
  notes?: string | null;
}

function toISO(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function Reports() {
  const { user } = useAuth();
  const doctorCode = user?.userId || "doc001";
  const { uploads } = useRadiologistLiveData();
  const [searchQuery, setSearchQuery] = useState("");

  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingDate, setSavingDate] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const loadAvailability = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(
        `${API_BASE}/doctor-availability?doctor_code=${encodeURIComponent(doctorCode)}`
      );
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d?.detail || `Failed to load availability (${res.status})`);
      }
      const rows = (await res.json()) as AvailabilityRow[];
      setAvailableDates(
        rows
          .filter((r) => r.is_available !== false)
          .map((r) => r.available_date)
          .sort()
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not load availability.");
    } finally {
      setLoading(false);
    }
  }, [doctorCode]);

  useEffect(() => {
    loadAvailability();
  }, [loadAvailability]);

  const toggleDate = async (dateIso: string) => {
    const currentlyAvailable = availableDates.includes(dateIso);
    const nextState = !currentlyAvailable;
    setSavingDate(dateIso);
    setErrorMsg("");
    try {
      const res = await fetch(`${API_BASE}/doctor-availability`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctor_code: doctorCode,
          available_date: dateIso,
          is_available: nextState,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.detail || `Failed to save date (${res.status})`);
      }
      setAvailableDates((prev) =>
        nextState
          ? Array.from(new Set([...prev, dateIso])).sort()
          : prev.filter((d) => d !== dateIso)
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not update date.");
    } finally {
      setSavingDate(null);
    }
  };

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const monthLabel = month.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const grouped = groupUploadsByUser(uploads);

  return (
    <RadiologistPageShell
      activeNav="reports"
      headerTitle="Doctor Availability"
      headerSubtitle="Click dates on the calendar to mark when you are available for patients."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      pendingCount={grouped.length}
      flaggedCount={grouped.filter((g) => g.latest.patient_status === "FLAGGED").length}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-[#172033]">Availability Calendar</h1>
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-700"
            >
              {doctorCode} · {availableDates.length} Marked
            </Badge>
          </div>
          <Button variant="outline" size="sm" onClick={loadAvailability} disabled={loading} className="bg-white">
            {loading ? <ChasingSpinner size={14} strokeColor="#2563EB" /> : <RefreshCw className="h-3.5 w-3.5" />}
            Refresh
          </Button>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Interactive Monthly Calendar */}
          <Card className="p-5 xl:col-span-8">
            <div className="mb-5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setMonth(new Date(year, monthIndex - 1, 1))}
                className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <h2 className="text-base font-bold text-[#172033]">{monthLabel}</h2>
              <button
                type="button"
                onClick={() => setMonth(new Date(year, monthIndex + 1, 1))}
                className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 text-center text-[11px] font-semibold uppercase text-[#64748B]">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="pb-2">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`e-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const dateIso = toISO(new Date(year, monthIndex, day));
                const isMarked = availableDates.includes(dateIso);
                const isSaving = savingDate === dateIso;
                return (
                  <button
                    key={dateIso}
                    type="button"
                    onClick={() => toggleDate(dateIso)}
                    disabled={isSaving}
                    className={`relative flex aspect-square min-h-[52px] flex-col items-center justify-center rounded-xl border text-xs font-semibold transition ${
                      isMarked
                        ? "border-emerald-500 bg-emerald-500 text-white shadow-sm hover:bg-emerald-600"
                        : "border-slate-200 bg-white text-[#172033] hover:border-blue-300 hover:bg-blue-50"
                    }`}
                  >
                    {isSaving ? (
                      <ChasingSpinner
                        size={16}
                        strokeColor={isMarked ? "#ffffff" : "#2563EB"}
                        trackColor={isMarked ? "rgba(255,255,255,0.3)" : undefined}
                      />
                    ) : (
                      <>
                        <span>{day}</span>
                        {isMarked && (
                          <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider">
                            Available
                          </span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-[11px] text-[#64748B]">
              <span className="inline-flex items-center gap-1.5">
                <i className="inline-block h-3 w-3 rounded bg-emerald-500" />
                Doctor Available (shown on Patient Dashboard)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <i className="inline-block h-3 w-3 rounded border border-slate-300 bg-white" />
                Normal Appointment Date
              </span>
            </div>
          </Card>

          {/* Marked Dates List */}
          <Card className="p-5 xl:col-span-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <CalendarDays className="h-4 w-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-[#172033]">
                Marked Available Dates ({availableDates.length})
              </h3>
            </div>
            <div className="mt-3 max-h-[420px] space-y-2 overflow-y-auto">
              {availableDates.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#64748B]">
                  Click any date on the calendar to mark yourself available.
                </p>
              ) : (
                availableDates.map((d) => (
                  <div
                    key={d}
                    className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs"
                  >
                    <span className="inline-flex items-center gap-2 font-semibold text-emerald-900">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      {new Date(`${d}T12:00:00`).toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleDate(d)}
                      disabled={savingDate === d}
                      className="rounded p-1 text-emerald-700 hover:bg-emerald-100"
                      aria-label={`Remove ${d}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </RadiologistPageShell>
  );
}
