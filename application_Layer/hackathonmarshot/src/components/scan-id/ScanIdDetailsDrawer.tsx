import { useEffect } from "react";
import {
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  X,
  XCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatClinicalDate } from "@/lib/utils";
import type { ScanIdRecord, ScanWorkflowStatus } from "@/types/scanId";

interface ScanIdDetailsDrawerProps {
  record: ScanIdRecord | null;
  onClose: () => void;
  onCopyId: (scanId: string) => void;
}

export function getWorkflowBadgeVariant(
  status: ScanWorkflowStatus
): "success" | "default" | "warning" | "danger" | "secondary" {
  switch (status) {
    case "Report Finalized":
    case "Review Completed":
    case "Processing Completed":
      return "success";
    case "Processing":
    case "Assigned":
    case "Under Review":
    case "Uploaded":
    case "Generated":
      return "default";
    case "Awaiting Assignment":
      return "warning";
    case "Failed":
      return "danger";
    case "Cancelled":
      return "secondary";
  }
}

export function ScanIdDetailsDrawer({
  record,
  onClose,
  onCopyId,
}: ScanIdDetailsDrawerProps) {
  const navigate = useNavigate();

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
      aria-label={`Scan ID details for ${record.scanId}`}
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
                {record.scanId}
              </h3>
              <Badge variant={getWorkflowBadgeVariant(record.workflowStatus)}>
                {record.workflowStatus}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-[#64748B]">
              {record.patientName} ({record.patientId}) · Demo workflow record
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scan ID details drawer"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172033]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <Section title="A. Scan Identification">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Scan ID" value={record.scanId} mono />
              <Field label="Patient ID" value={record.patientId} mono />
              <Field label="Patient Name" value={record.patientName} />
              <Field
                label="Scan Date"
                value={formatClinicalDate(record.scanDate)}
              />
              <Field label="Scan Type" value={record.scanType} />
              <Field label="Modality" value={record.modality} />
              <Field
                label="Slice Count"
                value={
                  record.sliceCount > 0 ? `${record.sliceCount} slices` : "—"
                }
              />
              <Field
                label="Upload Ref. Number"
                value={record.uploadRefNumber}
                mono
              />
            </div>
          </Section>

          <Section title="B. Upload Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Uploading Lab" value={record.uploadingLab} />
              <Field label="Uploading Staff" value={record.uploadingStaff} />
              <Field
                label="Upload Date & Time"
                value={record.uploadDateTime}
              />
              <Field label="File Format" value={record.fileFormat} />
              <Field label="File Size" value={record.fileSize} />
              <Field label="Upload Status" value={record.uploadStatus} />
            </div>
          </Section>

          <Section title="C. AI Prediction Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field
                label="Prediction ID"
                value={record.predictionId ?? "—"}
                mono
              />
              <Field label="Model Name" value={record.modelName ?? "—"} />
              <Field
                label="Model Version"
                value={record.modelVersion ?? "—"}
                mono
              />
              <Field label="Processing Status" value={record.aiStatus} />
              <Field
                label="Prediction Date"
                value={record.predictionDate ?? "—"}
              />
              <Field
                label="Confidence Score"
                value={
                  record.confidenceScore !== null
                    ? `${record.confidenceScore.toFixed(1)}% (estimate)`
                    : "—"
                }
              />
              <Field
                label="Flagged Slices (Demo)"
                value={
                  record.flaggedSlices !== null
                    ? `${record.flaggedSlices} slices`
                    : "—"
                }
              />
            </div>
          </Section>

          <Section title="D. Radiologist Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field
                label="Assigned Radiologist"
                value={record.assignedRadiologist ?? "Unassigned"}
              />
              <Field
                label="Radiologist ID"
                value={record.radiologistId ?? "—"}
                mono
              />
              <Field
                label="Assignment Date"
                value={record.assignmentDate ?? "—"}
              />
              <Field label="Review Status" value={record.reviewStatus} />
              <Field
                label="Review Completion Date"
                value={record.reviewCompletionDate ?? "—"}
              />
            </div>
          </Section>

          <Section title="E. Report Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Report ID" value={record.reportId ?? "—"} mono />
              <Field
                label="Report Creation Date"
                value={record.reportCreationDate ?? "—"}
              />
              <Field label="Report Status" value={record.reportStatus} />
              <Field
                label="Finalization Date"
                value={record.reportFinalizationDate ?? "—"}
              />
            </div>
          </Section>

          <Section title="F. Workflow Timeline">
            <ol className="relative space-y-3 pl-1 before:absolute before:bottom-2 before:left-[14px] before:top-2 before:w-px before:bg-[#E5E9F2]">
              {record.timeline.map((step, idx) => (
                <li key={idx} className="relative flex items-start gap-3">
                  <div className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E5E9F2] bg-white">
                    {step.state === "completed" ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    ) : step.state === "failed" ? (
                      <XCircle className="h-3.5 w-3.5 text-rose-600" />
                    ) : step.state === "cancelled" ? (
                      <XCircle className="h-3.5 w-3.5 text-slate-500" />
                    ) : (
                      <Clock className="h-3.5 w-3.5 text-[#2563EB]" />
                    )}
                  </div>
                  <div className="flex flex-1 items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#172033]">
                      {step.label}
                    </span>
                    <span className="tabular-nums text-[11px] text-[#64748B]">
                      {step.timestamp}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </Section>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E9F2] bg-[#F8FAFC] px-5 py-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onCopyId(record.scanId)}
              className="h-8 text-xs"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy ID
            </Button>
            {record.predictionId && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onClose();
                  navigate("/admin/ai-prediction-logs");
                }}
                className="h-8 text-xs"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                AI Logs
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onClose();
                navigate("/admin/scan-management", {
                  state: { scanId: record.scanId },
                });
              }}
              className="h-8 text-xs"
            >
              Scan Mgmt
            </Button>
            {record.reportStatus === "Finalized" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onClose();
                  navigate("/admin/reports-overview", {
                    state: { scanId: record.scanId },
                  });
                }}
                className="h-8 text-xs"
              >
                <FileText className="h-3.5 w-3.5" />
                View Report
              </Button>
            )}
          </div>

          <Button size="sm" onClick={onClose} className="h-8 text-xs">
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
