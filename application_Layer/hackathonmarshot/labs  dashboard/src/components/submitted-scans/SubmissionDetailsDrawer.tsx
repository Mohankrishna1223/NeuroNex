import { useEffect } from "react";
import { CheckCircle2, Copy, Info, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SubmittedScanRecord } from "@/data/submittedScansMockData";
import { cn, formatClinicalDate } from "@/lib/utils";

interface SubmissionDetailsDrawerProps {
  record: SubmittedScanRecord | null;
  onClose: () => void;
  onCopyScanId: (scanId: string) => void;
}

export function SubmissionDetailsDrawer({
  record,
  onClose,
  onCopyScanId,
}: SubmissionDetailsDrawerProps) {
  useEffect(() => {
    if (!record) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [record, onClose]);

  if (!record) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Submission details for ${record.submissionId}`}
    >
      <div
        className="fixed inset-0 bg-[#101D35]/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#E5E9F2] px-5 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-mono text-base font-bold text-[#172033]">
                {record.submissionId}
              </h3>
              <Badge
                variant={
                  record.reviewStatus === "Review Completed"
                    ? "success"
                    : record.reviewStatus === "Awaiting Assignment"
                      ? "warning"
                      : "default"
                }
              >
                {record.reviewStatus}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Scan {record.scanId} · Read-only laboratory status view
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/75 px-3 py-2 text-xs text-[#1E3A8A]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
            <span>
              <strong>Read-Only View:</strong> Labs staff monitor status only
              and cannot edit radiologist observations, approve clinical
              interpretations, or finalize reports.
            </span>
          </div>

          <Section title="Patient Information">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <Field label="Patient ID" value={record.patientId} mono />
              <Field label="Patient Name" value={record.patientName} />
              <Field label="Age" value={`${record.patientAge} yrs`} />
              <Field label="Gender" value={record.patientGender} />
            </div>
          </Section>

          <Section title="Scan Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Scan ID" value={record.scanId} mono />
              <Field label="Scan Type" value={record.scanType} />
              <Field label="MRI Sequence" value={record.sequence} />
              <Field label="Scan Date" value={formatClinicalDate(record.scanDate)} />
              <Field label="Upload Date" value={record.uploadDate} />
              <Field label="Priority" value={record.priority} />
              <Field
                label="Files / Size"
                value={`${record.fileCount} files (${record.totalSizeDisplay})`}
              />
            </div>
          </Section>

          <Section title="Submission Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Submission ID" value={record.submissionId} mono />
              <Field label="Submission Date" value={record.submissionDateTime} />
              <Field label="Submission Status" value="Submitted" />
              <Field label="Lab Staff Name" value={record.labStaffName} />
              <div className="col-span-2">
                <Field label="Submitting Lab" value={record.submittingLab} />
              </div>
            </div>
          </Section>

          <Section title="Radiologist Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field
                label="Assigned Radiologist"
                value={record.assignedRadiologist ?? "Awaiting Assignment"}
              />
              <Field label="Radiologist ID" value={record.radiologistId ?? "—"} mono />
              <Field label="Assignment Date" value={record.assignmentDate ?? "—"} />
              <Field label="Review Status" value={record.reviewStatus} />
            </div>
          </Section>

          <Section title="Report Information">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <Field label="Report ID" value={record.reportId ?? "—"} mono />
              <Field label="Report Status" value={record.reportStatus} />
              <Field
                label="Finalization Date"
                value={record.reportFinalizationDate ?? "—"}
              />
            </div>
          </Section>

          <Section title="Workflow Timeline">
            <ol className="relative space-y-3 pl-1 before:absolute before:bottom-2 before:left-[14px] before:top-2 before:w-px before:bg-[#E5E9F2]">
              {record.timeline.map((evt, idx) => (
                <li key={idx} className="relative flex items-start gap-3">
                  <div className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E5E9F2] bg-white">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  </div>
                  <div className="flex flex-1 items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#172033]">
                      {evt.label}
                    </span>
                    <span className="tabular-nums text-[11px] text-[#64748B]">
                      {evt.timestamp}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </Section>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[#E5E9F2] bg-[#F8FAFC] px-5 py-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onCopyScanId(record.scanId)}
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Scan ID
          </Button>
          <Button size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
        {title}
      </h4>
      {children}
    </div>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] px-3 py-2">
      <p className="text-[11px] text-[#64748B]">{label}</p>
      <p className={cn("mt-0.5 break-words text-xs font-semibold text-[#172033]", mono && "font-mono")}>
        {value}
      </p>
    </div>
  );
}
