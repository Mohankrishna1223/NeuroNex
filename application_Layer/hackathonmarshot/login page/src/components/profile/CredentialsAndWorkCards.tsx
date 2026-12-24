import { Award, Save, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  ProfessionalCredentials,
  WorkPreferences,
} from "@/types/profile";

export function CredentialsCard({
  credentials,
}: {
  credentials: ProfessionalCredentials;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2 border-b border-[#EDF1F7] pb-3">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-4 w-4 text-[#2563EB]" />
            Professional Credentials
          </CardTitle>
          <CardDescription className="mt-1">
            Sample values only — credentials are not externally verified.
          </CardDescription>
        </div>
        <Badge variant="outline" className="text-[10px]">
          Unverified Demo
        </Badge>
      </CardHeader>
      <CardContent className="pt-4">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-xs sm:grid-cols-2">
          <div>
            <dt className="text-[#64748B]">Medical Registration Number</dt>
            <dd className="mt-0.5 font-mono font-semibold text-[#172033]">
              {credentials.medicalRegistrationNumber}
            </dd>
          </div>
          <div>
            <dt className="text-[#64748B]">Specialization</dt>
            <dd className="mt-0.5 font-medium text-[#172033]">
              {credentials.specialization}
            </dd>
          </div>
          <div>
            <dt className="text-[#64748B]">Qualifications</dt>
            <dd className="mt-0.5 font-medium text-[#172033]">
              {credentials.qualifications}
            </dd>
          </div>
          <div>
            <dt className="text-[#64748B]">Certifications</dt>
            <dd className="mt-0.5 font-medium text-[#172033]">
              {credentials.certifications}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}

interface WorkPreferencesCardProps {
  prefs: WorkPreferences;
  onChange: (patch: Partial<WorkPreferences>) => void;
  onSave: () => void;
}

export function WorkPreferencesCard({
  prefs,
  onChange,
  onSave,
}: WorkPreferencesCardProps) {
  return (
    <Card>
      <CardHeader className="border-b border-[#EDF1F7] pb-3">
        <CardTitle className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#2563EB]" />
          Work Preferences
        </CardTitle>
        <CardDescription>
          Local workspace defaults (saved in React state only).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 pt-4 text-xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-medium text-[#475569]">
              Default Dashboard View
            </label>
            <select
              value={prefs.defaultDashboardView}
              onChange={(e) =>
                onChange({
                  defaultDashboardView: e.target
                    .value as WorkPreferences["defaultDashboardView"],
                })
              }
              className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none"
            >
              <option value="Dashboard">Dashboard</option>
              <option value="Assigned Scans">Assigned Scans</option>
              <option value="Reports">Reports</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-[#475569]">
              Preferred Date Format
            </label>
            <select
              value={prefs.dateFormat}
              onChange={(e) =>
                onChange({
                  dateFormat: e.target.value as WorkPreferences["dateFormat"],
                })
              }
              className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none"
            >
              <option value="MMM DD, YYYY">MMM DD, YYYY</option>
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-[#475569]">
              Preferred Time Format
            </label>
            <select
              value={prefs.timeFormat}
              onChange={(e) =>
                onChange({
                  timeFormat: e.target.value as WorkPreferences["timeFormat"],
                })
              }
              className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none"
            >
              <option value="24-hour">24-hour (14:30)</option>
              <option value="12-hour">12-hour (2:30 PM)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-[#475569]">
              Default Table Page Size
            </label>
            <select
              value={prefs.defaultTablePageSize}
              onChange={(e) =>
                onChange({
                  defaultTablePageSize: Number(
                    e.target.value
                  ) as WorkPreferences["defaultTablePageSize"],
                })
              }
              className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none"
            >
              <option value={6}>6 rows per page</option>
              <option value={8}>8 rows per page</option>
              <option value={12}>12 rows per page</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end">
          <Button type="button" size="sm" onClick={onSave} className="gap-1.5">
            <Save className="h-3.5 w-3.5" />
            Save Preferences
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
