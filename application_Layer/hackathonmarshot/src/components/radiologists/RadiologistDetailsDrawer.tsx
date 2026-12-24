import { useEffect } from "react";
import { Pencil, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatClinicalDate } from "@/lib/utils";
import type { RadiologistRecord } from "@/types/radiologists";

interface RadiologistDetailsDrawerProps {
  radiologist: RadiologistRecord | null;
  onClose: () => void;
  onEdit: (rad: RadiologistRecord) => void;
}

function getInitials(name: string): string {
  return name
    .replace(/^Dr\.\s*/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");
}

export function RadiologistDetailsDrawer({
  radiologist,
  onClose,
  onEdit,
}: RadiologistDetailsDrawerProps) {
  useEffect(() => {
    if (!radiologist) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [radiologist, onClose]);

  if (!radiologist) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Details for ${radiologist.fullName}`}
    >
      <div
        className="fixed inset-0 bg-[#101D35]/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E5E9F2] px-5 py-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12 border border-[#E5E9F2]">
              {radiologist.photoPreviewUrl && (
                <AvatarImage
                  src={radiologist.photoPreviewUrl}
                  alt={radiologist.fullName}
                />
              )}
              <AvatarFallback className="bg-[#101D35] text-sm font-semibold text-white">
                {getInitials(radiologist.fullName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-[#172033]">
                  {radiologist.fullName}
                </h3>
                <Badge
                  variant={
                    radiologist.accountStatus === "Active"
                      ? "success"
                      : "secondary"
                  }
                >
                  {radiologist.accountStatus}
                </Badge>
              </div>
              <p className="mt-0.5 font-mono text-xs text-[#64748B]">
                {radiologist.radiologistId} · {radiologist.specialization}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close radiologist details drawer"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172033]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <Section title="Personal Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field
                label="Radiologist ID"
                value={radiologist.radiologistId}
                mono
              />
              <Field label="Full Name" value={radiologist.fullName} />
              <Field label="Email" value={radiologist.email} />
              <Field label="Mobile" value={radiologist.mobileNumber} />
              <div className="col-span-2">
                <Field
                  label="Location"
                  value={`${radiologist.address}, ${radiologist.city}, ${radiologist.state}`}
                />
              </div>
            </div>
          </Section>

          <Section title="Professional Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Qualification" value={radiologist.qualification} />
              <Field
                label="Specialization"
                value={radiologist.specialization}
              />
              <Field
                label="Years of Experience"
                value={`${radiologist.experienceYears} years`}
              />
              <Field
                label="Medical Reg. Number"
                value={radiologist.medicalRegNumber}
                mono
              />
              <Field
                label="Hospital / Organization"
                value={radiologist.hospitalName}
              />
              <Field label="Department" value={radiologist.department} />
            </div>
          </Section>

          <Section title="Account Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Username" value={radiologist.username} mono />
              <Field
                label="Registration Date"
                value={formatClinicalDate(radiologist.registrationDate)}
              />
              <Field
                label="Last Login (Demo)"
                value={radiologist.lastLogin}
              />
              <Field
                label="Account Status"
                value={
                  radiologist.accountStatus === "Active"
                    ? "Active (Eligible for assignments)"
                    : "Inactive (Excluded from new assignments)"
                }
              />
            </div>
          </Section>

          <Section title="Workload Overview">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              <MiniStat
                label="Assigned"
                value={String(radiologist.assignedScans)}
                tone="text-[#172033]"
              />
              <MiniStat
                label="Pending"
                value={String(radiologist.pendingReviews)}
                tone="text-amber-700"
              />
              <MiniStat
                label="In Review"
                value={String(radiologist.underReview)}
                tone="text-[#2563EB]"
              />
              <MiniStat
                label="Completed"
                value={String(radiologist.completedReports)}
                tone="text-emerald-700"
              />
              <MiniStat
                label="Avg Time"
                value={`${radiologist.avgReviewTimeMin}m`}
                tone="text-[#334155]"
              />
            </div>
          </Section>

          <Section title="Recent Activity (Demo)">
            <ul className="divide-y divide-[#EDF1F7] rounded-lg border border-[#EDF1F7]">
              {radiologist.recentActivity.length === 0 ? (
                <li className="px-3 py-3 text-xs text-[#64748B]">
                  No recent review activity recorded yet.
                </li>
              ) : (
                radiologist.recentActivity.map((act) => (
                  <li
                    key={act.id}
                    className="flex items-start justify-between gap-3 px-3 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#172033]">
                        {act.label}
                      </p>
                      <p className="text-[#5B6B82]">{act.detail}</p>
                    </div>
                    <span className="shrink-0 text-[11px] text-[#64748B]">
                      {act.timestamp}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </Section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-[#E5E9F2] bg-[#F8FAFC] px-5 py-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onClose();
              onEdit(radiologist);
            }}
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Details
          </Button>
          <Button size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2.5">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
        {title}
      </h4>
      {children}
    </div>
  );
}

function Field({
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
        className={cn(
          "mt-0.5 break-words text-xs font-semibold text-[#172033]",
          mono && "font-mono"
        )}
      >
        {value}
      </p>
    </div>
  );
}

function MiniStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: string;
}) {
  return (
    <div className="rounded-lg border border-[#EDF1F7] bg-white px-2 py-2 text-center">
      <p className="text-[10px] text-[#64748B]">{label}</p>
      <p className={cn("tabular-nums mt-0.5 text-base font-bold", tone)}>
        {value}
      </p>
    </div>
  );
}
