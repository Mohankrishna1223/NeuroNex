import { useEffect } from "react";
import { AlertTriangle, Info, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type {
  ActivityStatus,
  SystemActivityRecord,
} from "@/types/systemLogs";

interface ActivityDetailsDrawerProps {
  record: SystemActivityRecord | null;
  onClose: () => void;
}

const STATUS_VARIANT: Record<
  ActivityStatus,
  "success" | "danger" | "warning" | "secondary"
> = {
  Success: "success",
  Failed: "danger",
  Pending: "warning",
  Warning: "warning",
};

export function ActivityDetailsDrawer({
  record,
  onClose,
}: ActivityDetailsDrawerProps) {
  useEffect(() => {
    if (!record) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [record, onClose]);

  if (!record) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Activity details for ${record.activityId}`}
    >
      <div
        className="fixed inset-0 bg-[#101D35]/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E5E9F2] px-5 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-mono text-base font-bold text-[#172033]">
                {record.activityId}
              </h3>
              <Badge variant={STATUS_VARIANT[record.status]}>
                {record.status}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-[#64748B]">
              {record.category} · Illustrative demo audit log
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close activity details drawer"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172033]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/75 px-3 py-2 text-xs text-[#1E3A8A]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
            <span>
              <strong>Safe Demo Telemetry:</strong> No passwords, tokens,
              authentication secrets, or real personal data are stored or shown.
            </span>
          </div>

          {record.status === "Failed" && record.failureReason && (
            <div className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div>
                <p className="font-semibold text-rose-800">
                  Failure Reason (Illustrative)
                </p>
                <p className="mt-0.5 leading-relaxed">{record.failureReason}</p>
              </div>
            </div>
          )}

          <Section title="Activity Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Activity ID" value={record.activityId} mono />
              <Field label="Activity Category" value={record.category} />
              <Field label="Timestamp" value={record.timestampDisplay} />
              <Field label="Activity Status" value={record.status} />
              <div className="col-span-2">
                <Field label="Action Description" value={record.action} />
              </div>
            </div>
          </Section>

          <Section title="User Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="User ID" value={record.userId} mono />
              <Field label="User Name" value={record.userName} />
              <Field label="User Role" value={record.userRole} />
              <Field label="Department / Org." value={record.department} />
            </div>
          </Section>

          <Section title="Related Record Information">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <Field
                label="Scan ID"
                value={record.relatedScanId ?? "—"}
                mono
              />
              <Field
                label="Patient ID"
                value={record.relatedPatientId ?? "—"}
                mono
              />
              <Field
                label="Prediction ID"
                value={record.relatedPredictionId ?? "—"}
                mono
              />
              <Field
                label="Report ID"
                value={record.relatedReportId ?? "—"}
                mono
              />
            </div>
          </Section>

          <Section title="Technical Information (Illustrative)">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Browser" value={record.browserInfo} />
              <Field label="Operating System" value={record.operatingSystem} />
              <Field
                label="IP Address (Demo)"
                value={record.ipAddress}
                mono
              />
              <Field
                label="Session Reference"
                value={record.sessionRef}
                mono
              />
            </div>
          </Section>

          <Section title="Event Details">
            <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] px-3.5 py-3 text-xs leading-relaxed text-[#334155]">
              {record.eventDetails}
            </div>
          </Section>
        </div>

        <div className="flex justify-end border-t border-[#E5E9F2] bg-[#F8FAFC] px-5 py-3">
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
    <div className="space-y-2">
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
