import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, RefreshCw, Search, UserCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EXISTING_PATIENTS } from "@/data/labsUploadMockData";
import type { ExistingPatient } from "@/types/labsUpload";

interface PatientSelectorCardProps {
  selectedPatient: ExistingPatient | null;
  onSelectPatient: (patient: ExistingPatient | null) => void;
  error?: string;
}

export function PatientSelectorCard({
  selectedPatient,
  onSelectPatient,
  error,
}: PatientSelectorCardProps) {
  const [query, setQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const trimmed = query.trim().toLowerCase();

  const matches = useMemo(() => {
    if (!trimmed) return EXISTING_PATIENTS;
    return EXISTING_PATIENTS.filter(
      (p) =>
        p.patientId.toLowerCase().includes(trimmed) ||
        p.fullName.toLowerCase().includes(trimmed)
    );
  }, [trimmed]);

  const notFoundMessage =
    trimmed.length > 0 && matches.length === 0
      ? `No existing patient found matching "${query.trim()}". Patients must already exist in the system.`
      : null;

  const handleChoose = (patient: ExistingPatient) => {
    onSelectPatient(patient);
    setQuery("");
    setDropdownOpen(false);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white">
              1
            </span>
            <CardTitle>Select Existing Patient</CardTitle>
          </div>
          <CardDescription className="mt-1">
            Search existing patients by Patient ID or Patient Name. Patient
            registration is not performed here.
          </CardDescription>
        </div>

        {selectedPatient && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onSelectPatient(null)}
            className="shrink-0 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Change Patient
          </Button>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {!selectedPatient ? (
          <div className="relative space-y-2">
            <label
              htmlFor="patient-search"
              className="block text-xs font-medium text-[#334155]"
            >
              Patient ID or Patient Name <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <Input
                id="patient-search"
                type="text"
                value={query}
                onFocus={() => setDropdownOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setDropdownOpen(true);
                }}
                placeholder="Search e.g. PT-10482 or Claire Henderson..."
                className="pl-9 text-xs"
              />
            </div>

            {dropdownOpen && matches.length > 0 && (
              <ul
                role="listbox"
                aria-label="Matching existing patients"
                className="max-h-56 overflow-y-auto rounded-xl border border-[#DCE2EC] bg-white p-1.5 shadow-lg"
              >
                {matches.map((patient) => (
                  <li key={patient.patientId}>
                    <button
                      type="button"
                      onClick={() => handleChoose(patient)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors hover:bg-[#EFF6FF]"
                    >
                      <div>
                        <span className="font-mono font-semibold text-[#2563EB]">
                          {patient.patientId}
                        </span>
                        <span className="mx-2 text-[#CBD5E1]">•</span>
                        <span className="font-semibold text-[#172033]">
                          {patient.fullName}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#64748B]">
                        {patient.age} yrs · {patient.gender} ·{" "}
                        {patient.medicalRecordId}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {notFoundMessage && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{notFoundMessage}</span>
              </div>
            )}

            {error && !notFoundMessage && (
              <p role="alert" className="text-xs font-medium text-rose-600">
                {error}
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/75 px-3 py-2 text-xs font-medium text-emerald-800">
              <UserCheck className="h-4 w-4 text-emerald-600" />
              <span>
                Existing patient verified and auto-populated (demo record).
              </span>
              <Badge variant="success" className="ml-auto text-[10px]">
                <CheckCircle2 className="h-3 w-3" />
                Selected
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <ReadOnlyField
                label="Patient ID"
                value={selectedPatient.patientId}
                mono
              />
              <ReadOnlyField
                label="Patient Name"
                value={selectedPatient.fullName}
              />
              <ReadOnlyField
                label="Age"
                value={`${selectedPatient.age} years`}
              />
              <ReadOnlyField label="Gender" value={selectedPatient.gender} />
              <ReadOnlyField
                label="Medical Record ID"
                value={selectedPatient.medicalRecordId}
                mono
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ReadOnlyField({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] px-3 py-2">
      <p className="text-[11px] text-[#64748B]">{label}</p>
      <p
        className={`mt-0.5 text-xs font-semibold text-[#172033] ${mono ? "font-mono" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}
