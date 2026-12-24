import { useEffect } from "react";
import { FlaskConical, Pencil, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatClinicalDate } from "@/lib/utils";
import type { LabRecord } from "@/types/labs";

interface LabDetailsDrawerProps {
  lab: LabRecord | null;
  onClose: () => void;
  onEdit: (lab: LabRecord) => void;
}

export function LabDetailsDrawer({
  lab,
  onClose,
  onEdit,
}: LabDetailsDrawerProps) {
  useEffect(() => {
    if (!lab) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lab, onClose]);

  if (!lab) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Details for ${lab.labName}`}
    >
      <div
        className="fixed inset-0 bg-[#101D35]/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E5E9F2] px-5 py-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <FlaskConical className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-[#172033]">
                  {lab.labName}
                </h3>
                <Badge
                  variant={
                    lab.accountStatus === "Active" ? "success" : "secondary"
                  }
                >
                  {lab.accountStatus}
                </Badge>
              </div>
              <p className="mt-0.5 font-mono text-xs text-[#64748B]">
                {lab.labId} · Demo Laboratory Account
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close lab details drawer"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172033]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <Section title="Lab Information">
            <div className="grid grid-cols-2 gap-2.5">
              <InfoField label="Lab ID" value={lab.labId} mono />
              <InfoField label="Lab Name" value={lab.labName} />
              <InfoField label="Lab Type" value={lab.labType} />
              <InfoField
                label="Hospital / Diagnostic Center"
                value={lab.institutionName}
              />
              <InfoField label="Branch" value={lab.branchName} />
              <InfoField
                label="Location"
                value={`${lab.city}, ${lab.state} ${lab.postalCode}`}
              />
              <div className="col-span-2">
                <InfoField label="Address" value={lab.address} />
              </div>
            </div>
          </Section>

          <Section title="Staff Information">
            <div className="grid grid-cols-2 gap-2.5">
              <InfoField label="Staff ID" value={lab.staffId} mono />
              <InfoField label="Full Name" value={lab.staffName} />
              <InfoField label="Email" value={lab.email} />
              <InfoField label="Mobile" value={lab.mobileNumber} />
              <InfoField label="Designation" value={lab.designation} />
              <InfoField label="Department" value={lab.department} />
            </div>
          </Section>

          <Section title="Account Information">
            <div className="grid grid-cols-2 gap-2.5">
              <InfoField label="Username" value={lab.username} mono />
              <InfoField
                label="Registration Date"
                value={formatClinicalDate(lab.registrationDate)}
              />
              <InfoField label="Last Login (Demo)" value={lab.lastLogin} />
              <InfoField label="Account Status" value={lab.accountStatus} />
            </div>
          </Section>

          <Section title="Upload Activity">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <MiniStat
                label="Total Uploads"
                value={lab.totalUploads}
                tone="text-[#172033]"
              />
              <MiniStat
                label="Today"
                value={lab.todaysUploads}
                tone="text-[#2563EB]"
              />
              <MiniStat
                label="Successful"
                value={lab.successfulUploads}
                tone="text-emerald-700"
              />
              <MiniStat
                label="Failed"
                value={lab.failedUploads}
                tone="text-rose-700"
              />
            </div>

            <div className="mt-2.5 rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Recent Uploaded Scan IDs
              </p>
              {lab.recentScanIds.length === 0 ? (
                <p className="mt-1.5 text-xs text-[#64748B]">
                  No uploads recorded yet for this newly registered account.
                </p>
              ) : (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {lab.recentScanIds.map((id) => (
                    <Badge
                      key={id}
                      variant="default"
                      className="font-mono text-[11px]"
                    >
                      {id}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </Section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-[#E5E9F2] bg-[#F8FAFC] px-5 py-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onClose();
              onEdit(lab);
            }}
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Lab Details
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

function InfoField({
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
  value: number;
  tone: string;
}) {
  return (
    <div className="rounded-lg border border-[#EDF1F7] bg-white px-2.5 py-2 text-center">
      <p className="text-[10.5px] text-[#64748B]">{label}</p>
      <p className={cn("tabular-nums mt-0.5 text-lg font-bold", tone)}>
        {value}
      </p>
    </div>
  );
}
