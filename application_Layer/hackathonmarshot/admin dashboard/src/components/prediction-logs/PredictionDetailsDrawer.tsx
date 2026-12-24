import { useEffect } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cpu,
  Info,
  Loader2,
  X,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type {
  LogProcessingStatus,
  PredictionEventStep,
  PredictionLogRecord,
} from "@/types/predictionLogs";

interface PredictionDetailsDrawerProps {
  record: PredictionLogRecord | null;
  onClose: () => void;
  onOpenScan: (scanId: string) => void;
}

const STATUS_VARIANT: Record<
  LogProcessingStatus,
  "success" | "danger" | "warning" | "default"
> = {
  Successful: "success",
  Failed: "danger",
  Pending: "warning",
  Processing: "default",
};

function StepIcon({ status }: { status: PredictionEventStep["status"] }) {
  if (status === "completed") {
    return <CheckCircle2 className="h-4 w-4 text-emerald-600" />;
  }
  if (status === "failed") {
    return <XCircle className="h-4 w-4 text-rose-600" />;
  }
  if (status === "active") {
    return <Loader2 className="h-4 w-4 animate-spin text-[#2563EB]" />;
  }
  return <Clock className="h-4 w-4 text-amber-600" />;
}

export function PredictionDetailsDrawer({
  record,
  onClose,
  onOpenScan,
}: PredictionDetailsDrawerProps) {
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
      aria-label={`Prediction details for ${record.predictionId}`}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#101D35]/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Side Drawer */}
      <div className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E5E9F2] px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-mono text-base font-bold text-[#172033]">
                {record.predictionId}
              </h3>
              <Badge variant={STATUS_VARIANT[record.processingStatus]}>
                {record.processingStatus}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Prediction Log Details · Illustrative demo telemetry (read-only)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close prediction details drawer"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172033]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Read-only Safety Notice */}
          <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/75 px-3 py-2 text-xs text-[#1E3A8A]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
            <p>
              <strong>Read-Only Audit View:</strong> Confidence scores are model
              estimates, not verified accuracy. Successful processing does not
              confirm clinical correctness. Admins cannot modify prediction
              results.
            </p>
          </div>

          {/* Failure Reason Alert (only when failed) */}
          {record.processingStatus === "Failed" && record.failureReason && (
            <div className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div>
                <p className="font-semibold text-rose-800">
                  Failure Reason (Demo)
                </p>
                <p className="mt-0.5 leading-relaxed">{record.failureReason}</p>
              </div>
            </div>
          )}

          {/* 1. Basic Information */}
          <Section title="Basic Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Prediction ID" value={record.predictionId} mono />
              <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] px-3 py-2">
                <p className="text-[11px] text-[#64748B]">Scan ID</p>
                <button
                  type="button"
                  onClick={() => onOpenScan(record.scanId)}
                  className="mt-0.5 font-mono text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  {record.scanId}
                </button>
              </div>
              <Field label="Patient ID" value={record.patientId} mono />
              <Field label="Scan Type" value={record.scanType} />
              <Field
                label="Prediction Date"
                value={record.predictionDateDisplay}
              />
              <Field
                label="Processing Duration"
                value={
                  record.processingDurationSec !== null
                    ? `${record.processingDurationSec.toFixed(1)} seconds`
                    : "—"
                }
              />
            </div>
          </Section>

          {/* 2. Model Information */}
          <Section title="Model Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Model Name" value={record.modelName} />
              <Field label="Model Version" value={record.modelVersion} mono />
              <Field label="Model Status" value={record.modelStatus} />
              <Field
                label="Processing Environment"
                value={record.processingEnvironment}
              />
            </div>
          </Section>

          {/* 3. Prediction Information */}
          <Section title="Prediction Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field
                label="Confidence Score"
                value={
                  record.confidenceScore !== null
                    ? `${record.confidenceScore.toFixed(1)}% (estimate)`
                    : "Not available"
                }
              />
              <Field
                label="Flagged Slices (Demo)"
                value={
                  record.flaggedSlices !== null
                    ? `${record.flaggedSlices} of ${record.totalSlices} slices`
                    : "—"
                }
              />
            </div>
            <div className="mt-2.5 rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] px-3 py-2.5 text-xs">
              <p className="text-[11px] font-medium text-[#64748B]">
                Illustrative Output Summary
              </p>
              <p className="mt-1 leading-relaxed text-[#334155]">
                {record.outputSummary}
              </p>
            </div>
          </Section>

          {/* 4. Execution Information */}
          <Section title="Execution Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Processing Started" value={record.startedAt} mono />
              <Field
                label="Processing Completed"
                value={record.completedAt ?? "—"}
                mono
              />
              <Field
                label="Execution Duration"
                value={
                  record.processingDurationSec !== null
                    ? `${record.processingDurationSec.toFixed(1)}s`
                    : "—"
                }
              />
              <Field label="Execution Result" value={record.executionResult} />
            </div>
          </Section>

          {/* 5. Event Timeline */}
          <Section title="Event Timeline">
            <ol className="relative space-y-3.5 pl-1 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-[#E5E9F2]">
              {record.timeline.map((step, idx) => (
                <li
                  key={`${step.label}-${idx}`}
                  className="relative flex items-start gap-3"
                >
                  <div className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E5E9F2] bg-white">
                    <StepIcon status={step.status} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#172033]">
                        {step.label}
                      </p>
                      <span className="tabular-nums shrink-0 font-mono text-[10.5px] text-[#64748B]">
                        {step.timestamp}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-[#5B6B82]">
                      {step.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-[#E5E9F2] bg-[#F8FAFC] px-5 py-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenScan(record.scanId)}
          >
            <Cpu className="h-3.5 w-3.5" />
            Inspect Scan {record.scanId}
          </Button>
          <Button size="sm" onClick={onClose}>
            Close Drawer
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
