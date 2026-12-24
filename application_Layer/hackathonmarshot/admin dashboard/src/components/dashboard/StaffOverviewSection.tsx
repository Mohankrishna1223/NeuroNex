import { ArrowRight, FlaskConical, Stethoscope } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  LabsStaffSummary,
  RadiologistStaffSummary,
} from "@/types/admin";

interface StaffOverviewSectionProps {
  labs: LabsStaffSummary;
  radiologists: RadiologistStaffSummary;
}

export function StaffOverviewSection({
  labs,
  radiologists,
}: StaffOverviewSectionProps) {
  const navigate = useNavigate();

  return (
    <section
      aria-label="Staff overview"
      className="grid grid-cols-1 gap-4 lg:grid-cols-2"
    >
      {/* Labs Staff Card */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <FlaskConical className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>Labs Staff Overview</CardTitle>
              <CardDescription>
                Registered laboratory accounts and recent upload activity.
              </CardDescription>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/admin/labs-registration")}
            className="shrink-0"
          >
            View All
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] p-3 text-center">
              <p className="text-[11px] font-medium text-[#64748B]">
                Total Accounts
              </p>
              <p className="tabular-nums mt-0.5 text-xl font-bold text-[#172033]">
                {labs.total}
              </p>
            </div>
            <div className="rounded-lg border border-emerald-100 bg-emerald-50/70 p-3 text-center">
              <p className="text-[11px] font-medium text-emerald-700">Active</p>
              <p className="tabular-nums mt-0.5 text-xl font-bold text-emerald-700">
                {labs.active}
              </p>
            </div>
            <div className="rounded-lg border border-amber-100 bg-amber-50/70 p-3 text-center">
              <p className="text-[11px] font-medium text-amber-700">Inactive</p>
              <p className="tabular-nums mt-0.5 text-xl font-bold text-amber-700">
                {labs.inactive}
              </p>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Recent Upload Activity
              </p>
              <span className="text-[11px] font-medium text-[#2563EB]">
                {labs.uploadsToday} uploads today
              </span>
            </div>
            <ul className="divide-y divide-[#EDF1F7] rounded-lg border border-[#EDF1F7]">
              {labs.recentUploads.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-semibold text-[#172033]">
                      {item.name}{" "}
                      <span className="font-mono text-[11px] font-normal text-[#64748B]">
                        ({item.unit})
                      </span>
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[#5B6B82]">
                      {item.action}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-[#64748B]">
                    {item.timestamp}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Radiologist Staff Card */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#101D35]">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>Radiologist Staff Overview</CardTitle>
              <CardDescription>
                Active specialist roster, workload, and completed reviews.
              </CardDescription>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/admin/radiologist-registration")}
            className="shrink-0"
          >
            View All
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-4 gap-2">
            <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] p-2.5 text-center">
              <p className="text-[11px] font-medium text-[#64748B]">Total</p>
              <p className="tabular-nums mt-0.5 text-xl font-bold text-[#172033]">
                {radiologists.total}
              </p>
            </div>
            <div className="rounded-lg border border-emerald-100 bg-emerald-50/70 p-2.5 text-center">
              <p className="text-[11px] font-medium text-emerald-700">Active</p>
              <p className="tabular-nums mt-0.5 text-xl font-bold text-emerald-700">
                {radiologists.active}
              </p>
            </div>
            <div className="rounded-lg border border-amber-100 bg-amber-50/70 p-2.5 text-center">
              <p className="text-[11px] font-medium text-amber-700">Inactive</p>
              <p className="tabular-nums mt-0.5 text-xl font-bold text-amber-700">
                {radiologists.inactive}
              </p>
            </div>
            <div className="rounded-lg border border-blue-100 bg-blue-50/70 p-2.5 text-center">
              <p className="text-[11px] font-medium text-[#1D4ED8]">Workload</p>
              <p className="tabular-nums mt-0.5 text-xl font-bold text-[#1D4ED8]">
                {radiologists.pendingWorkload}
              </p>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Recently Completed Reviews
              </p>
              <span className="text-[11px] font-medium text-amber-700">
                {radiologists.pendingWorkload} pending reviews
              </span>
            </div>
            <ul className="divide-y divide-[#EDF1F7] rounded-lg border border-[#EDF1F7]">
              {radiologists.recentCompletions.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-semibold text-[#172033]">
                      {item.name}{" "}
                      <span className="font-mono text-[11px] font-normal text-[#64748B]">
                        ({item.unit})
                      </span>
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[#5B6B82]">
                      {item.action}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-[#64748B]">
                    {item.timestamp}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
