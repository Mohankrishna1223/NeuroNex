import { useEffect } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ImageOff,
  UserPlus,
  X,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatClinicalDate } from "@/lib/utils";
import type { ManagedScanRecord } from "@/types/scanManagement";

interface ScanDetailsDrawerProps {
  scan: ManagedScanRecord | null;
  onClose: () => void;
  onOpenAssign: (scan: ManagedScanRecord) => void;
}

export function ScanDetailsDrawer({
  scan,
  onClose,
  onOpenAssign,
}: ScanDetailsDrawerProps) {
  useEffect(() => {
    if (!scan) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [scan, onClose]);

  if (!scan) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Scan details for ${scan.scanId}`}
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
                {scan.scanId}
              </h3>
              <Badge
                variant={
                  scan.priority === "Urgent" || scan.priority === "High"
                    ? "danger"
                    : scan.priority === "Medium"
                      ? "warning"
                      : "secondary"
                }
              >
                {scan.priority}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-[#64748B]">
              {scan.patientName} ({scan.patientId}) · Read-only clinical demo
              metadata
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scan details drawer"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172033]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* MRI Preview Placeholder */}
          <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-5 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-200/80 text-slate-500">
              <ImageOff className="h-5 w-5" />
            </div>
            <p className="mt-2.5 text-xs font-semibold text-[#334155]">
              MRI Preview Unavailable in Admin Console
            </p>
            <p className="mx-auto mt-1 max-w-sm text-[11px] leading-relaxed text-[#64748B]">
              Demo preview placeholder only — not an actual patient scan. Full
              slice viewing is handled exclusively in the Radiologist Review
              workspace.
            </p>
          </div>

          <Section title="A. Patient & Scan Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Patient ID" value={scan.patientId} mono />
              <Field label="Patient Name" value={scan.patientName} />
              <Field label="Scan ID" value={scan.scanId} mono />
              <Field label="Scan Type" value={scan.scanType} />
              <Field label="MRI Modality" value={scan.modality} />
              <Field
                label="Scan Date"
                value={formatClinicalDate(scan.scanDate)}
              />
              <Field
                label="Slice Count"
                value={scan.sliceCount > 0 ? `${scan.sliceCount} slices` : "—"}
              />
              <Field label="File Format" value={scan.fileFormat} />
              <Field label="File Size" value={scan.fileSize} />
            </div>
          </Section>

          <Section title="B. Labs Upload Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Lab ID" value={scan.labId} mono />
              <Field label="Lab Name" value={scan.uploadingLab} />
              <Field label="Uploading Staff" value={scan.uploadingStaff} />
              <Field label="Upload Date & Time" value={scan.uploadDateTime} />
              <Field label="Upload Status" value={scan.uploadStatus} />
            </div>
          </Section>

          <Section title="C. AI Processing Information">
            {scan.failureReason && (
              <div className="mb-2.5 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>
                  <strong>Failure Reason:</strong> {scan.failureReason}
                </span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <Field
                label="Prediction ID"
                value={scan.predictionId ?? "—"}
                mono
              />
              <Field label="Model Name" value={scan.modelName ?? "—"} />
              <Field
                label="Model Version"
                value={scan.modelVersion ?? "—"}
                mono
              />
              <Field label="Processing Status" value={scan.aiStatus} />
              <Field
                label="Processing Duration"
                value={scan.processingDuration ?? "—"}
              />
              <Field
                label="Confidence Score"
                value={
                  scan.confidenceScore !== null
                    ? `${scan.confidenceScore.toFixed(1)}% (estimate)`
                    : "—"
                }
              />
              <Field
                label="Flagged Slices (Demo)"
                value={
                  scan.flaggedSlices !== null
                    ? `${scan.flaggedSlices} slices`
                    : "—"
                }
              />
            </div>
          </Section>

          <Section title="D. Radiologist Assignment">
            <div className="grid grid-cols-2 gap-2.5">
              <Field
                label="Assigned Radiologist"
                value={scan.assignedRadiologist ?? "Unassigned"}
              />
              <Field
                label="Radiologist ID"
                value={scan.radiologistId ?? "—"}
                mono
              />
              <Field
                label="Assignment Date"
                value={scan.assignmentDate ?? "—"}
              />
              <Field label="Priority" value={scan.priority} />
              <Field label="Review Status" value={scan.reviewStatus} />
            </div>
            {scan.assignmentNotes && (
              <div className="mt-2 rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] px-3 py-2 text-xs text-[#475569]">
                <strong>Assignment Notes:</strong> {scan.assignmentNotes}
              </div>
            )}
          </Section>

          <Section title="E. Report Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Report ID" value={scan.reportId ?? "—"} mono />
              <Field label="Report Status" value={scan.reportStatus} />
              <Field
                label="Creation Date"
                value={scan.reportCreationDate ?? "—"}
              />
              <Field
                label="Finalization Date"
                value={scan.finalizationDate ?? "—"}
              />
            </div>
          </Section>

          <Section title="F. Complete Scan Timeline">
            <ol className="relative space-y-3 pl-1 before:absolute before:bottom-2 before:left-[14px] before:top-2 before:w-px before:bg-[#E5E9F2]">
              {scan.timeline.map((evt, idx) => (
                <li key={idx} className="relative flex items-start gap-3">
                  <div className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E5E9F2] bg-white">
                    {evt.status === "done" ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    ) : evt.status === "failed" ? (
                      <XCircle className="h-3.5 w-3.5 text-rose-600" />
                    ) : (
                      <Clock className="h-3.5 w-3.5 text-[#2563EB]" />
                    )}
                  </div>
                  <div className="flex flex-1 items-start justify-between gap-2 text-xs">
                    <div>
                      <p className="font-medium text-[#172033]">{evt.label}</p>
                      <p className="text-[11px] text-[#64748B]">{evt.actor}</p>
                    </div>
                    <span className="tabular-nums shrink-0 text-[11px] text-[#64748B]">
                      {evt.timestamp}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </Section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-[#E5E9F2] bg-[#F8FAFC] px-5 py-3">
          {scan.reportStatus !== "Finalized" ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onClose();
                onOpenAssign(scan);
              }}
            >
              <UserPlus className="h-3.5 w-3.5" />
              {scan.assignedRadiologist
                ? "Reassign Radiologist"
                : "Assign Radiologist"}
            </Button>
          ) : (
            <span className="text-[11px] font-medium text-[#64748B]">
              Finalized report — read-only
            </span>
          )}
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
