import { useEffect } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Image as ImageIcon,
  RefreshCw,
  Send,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ScanHistoryItem } from "@/data/scanHistoryMockData";
import { cn, formatClinicalDate } from "@/lib/utils";

interface ScanHistoryDetailsDrawerProps {
  item: ScanHistoryItem | null;
  onClose: () => void;
  onCopyId: (scanId: string) => void;
  onOpenPreview: (item: ScanHistoryItem) => void;
  onRetry: (scanId: string) => void;
  onSubmitToRad: (scanId: string) => void;
}

export function ScanHistoryDetailsDrawer({
  item,
  onClose,
  onCopyId,
  onOpenPreview,
  onRetry,
  onSubmitToRad,
}: ScanHistoryDetailsDrawerProps) {
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, onClose]);

  if (!item) return null;

  const stages = [
    { label: "Uploaded", done: true },
    {
      label: "AI Processing",
      done: item.aiStatus === "Completed" || item.aiStatus === "Processing",
    },
    { label: "Processing Completed", done: item.aiStatus === "Completed" },
    {
      label: "Submitted",
      done: item.submissionStatus !== "Not Submitted",
    },
    {
      label: "Radiologist Review",
      done:
        item.submissionStatus === "Awaiting Review" ||
        item.submissionStatus === "Review Completed",
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Scan details for ${item.scanId}`}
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
                {item.scanId}
              </h3>
              <Badge
                variant={
                  item.aiStatus === "Completed"
                    ? "success"
                    : item.aiStatus === "Failed"
                      ? "danger"
                      : item.aiStatus === "Processing"
                        ? "default"
                        : "secondary"
                }
              >
                {item.aiStatus}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-[#64748B]">
              {item.patientName} ({item.patientId}) · Read-only laboratory view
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
          {/* Workflow Stages Strip */}
          <div className="rounded-xl border border-[#E5E9F2] bg-[#F8FAFC] p-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Workflow Stages
            </p>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              {stages.map((st, idx) => (
                <div key={st.label} className="inline-flex items-center gap-1">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium",
                      st.done
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-200/70 text-slate-600"
                    )}
                  >
                    {st.done && <CheckCircle2 className="h-3 w-3" />}
                    {st.label}
                  </span>
                  {idx < stages.length - 1 && (
                    <span className="text-[#CBD5E1]">→</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Section title="Patient Information">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <Field label="Patient ID" value={item.patientId} mono />
              <Field label="Patient Name" value={item.patientName} />
              <Field label="Age" value={item.patientAge > 0 ? `${item.patientAge} yrs` : "—"} />
              <Field label="Gender" value={item.patientGender} />
              <Field label="Medical Record ID" value={item.medicalRecordId} mono />
            </div>
          </Section>

          <Section title="Scan Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Scan ID" value={item.scanId} mono />
              <Field label="Scan Type" value={item.scanType} />
              <Field label="MRI Sequence" value={item.sequence} />
              <Field label="Scan Date" value={formatClinicalDate(item.scanDate)} />
              <Field label="Upload Date" value={item.uploadDateTime} />
              <Field label="Priority" value={item.priority} />
              <div className="col-span-2">
                <Field label="Clinical Indication" value={item.clinicalIndication} />
              </div>
            </div>
          </Section>

          <Section title="Upload Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Number of Files" value={String(item.fileCount)} />
              <Field label="Total File Size" value={item.totalSizeDisplay} />
              <Field label="File Formats" value={item.fileFormats.join(", ")} />
              <Field label="Upload Status" value={item.uploadStatus} />
              <div className="col-span-2">
                <Field
                  label="Original File Names"
                  value={item.fileNames.join(", ")}
                  mono
                />
              </div>
            </div>
          </Section>

          <Section title="AI Processing Information">
            {item.errorMessage && (
              <div className="mb-2.5 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{item.errorMessage}</span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Processing Status" value={item.aiStatus} />
              <Field label="Processing Start" value={item.processingStarted ?? "—"} />
              <Field label="Completion Time" value={item.processingCompleted ?? "—"} />
              <Field label="Duration (Demo)" value={item.processingDuration ?? "—"} />
            </div>
          </Section>

          <Section title="Radiologist Submission Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Submission Status" value={item.submissionStatus} />
              <Field
                label="Assigned Radiologist"
                value={item.assignedRadiologist ?? "Not assigned yet"}
              />
              <Field label="Submission Date" value={item.submissionDate ?? "—"} />
              <Field label="Review Status" value={item.reviewStatus} />
            </div>
          </Section>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E9F2] bg-[#F8FAFC] px-5 py-3">
          <div className="flex flex-wrap gap-1.5">
            <Button variant="outline" size="sm" onClick={() => onCopyId(item.scanId)} className="h-8 text-xs">
              <Copy className="h-3.5 w-3.5" />
              Copy ID
            </Button>
            <Button variant="outline" size="sm" onClick={() => onOpenPreview(item)} className="h-8 text-xs">
              <ImageIcon className="h-3.5 w-3.5" />
              MRI Files
            </Button>
            {item.aiStatus === "Failed" && (
              <Button variant="outline" size="sm" onClick={() => onRetry(item.scanId)} className="h-8 text-xs text-amber-700">
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </Button>
            )}
            {item.aiStatus === "Completed" && item.submissionStatus === "Not Submitted" && (
              <Button size="sm" onClick={() => onSubmitToRad(item.scanId)} className="h-8 text-xs">
                <Send className="h-3.5 w-3.5" />
                Submit
              </Button>
            )}
          </div>
          <Button variant="secondary" size="sm" onClick={onClose} className="h-8 text-xs">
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
