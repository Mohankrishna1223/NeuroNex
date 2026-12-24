import { useEffect } from "react";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Info,
  Printer,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatClinicalDate } from "@/lib/utils";
import type {
  AdminReportRecord,
  ReportLifecycleStatus,
} from "@/types/reportsOverview";

interface ReportDetailsDrawerProps {
  report: AdminReportRecord | null;
  onClose: () => void;
}

const STATUS_VARIANT: Record<
  ReportLifecycleStatus,
  "success" | "warning" | "default" | "secondary"
> = {
  Finalized: "success",
  "Pending Finalization": "warning",
  Draft: "default",
  "Not Created": "secondary",
};

export function ReportDetailsDrawer({
  report,
  onClose,
}: ReportDetailsDrawerProps) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!report) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [report, onClose]);

  if (!report) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Report details for ${report.reportId}`}
    >
      <div
        className="fixed inset-0 bg-[#101D35]/45 backdrop-blur-[1px] no-print"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="printable-report relative z-10 flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E5E9F2] px-5 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-mono text-base font-bold text-[#172033]">
                {report.reportId}
              </h3>
              <Badge variant={STATUS_VARIANT[report.reportStatus]}>
                {report.reportStatus}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Linked Scan: {report.scanId} · Read-only administrative view
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report details drawer"
            className="no-print rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172033]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>Sample Content Only:</strong> All report text below is
              illustrative demo content and must not be interpreted as real
              patient findings.
            </span>
          </div>

          <Section title="A. Report Information">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Report ID" value={report.reportId} mono />
              <Field label="Scan ID" value={report.scanId} mono />
              <Field label="Created Date" value={report.createdDisplay} />
              <Field label="Last Updated" value={report.lastUpdated} />
              <Field label="Report Status" value={report.reportStatus} />
              <Field
                label="Finalization Date"
                value={report.finalizationDate ?? "—"}
              />
            </div>
          </Section>

          <Section title="B. Patient Information">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <Field label="Patient ID" value={report.patientId} mono />
              <Field label="Patient Name" value={report.patientName} />
              <Field label="Age" value={`${report.patientAge} yrs`} />
              <Field label="Gender" value={report.patientGender} />
            </div>
          </Section>

          <Section title="C. Scan Information">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <Field label="Scan ID" value={report.scanId} mono />
              <Field label="MRI Scan Type" value={report.scanType} />
              <Field label="Modality" value={report.modality} />
              <Field
                label="Scan Date"
                value={formatClinicalDate(report.scanDate)}
              />
              <div className="sm:col-span-2">
                <Field label="Uploading Lab" value={report.uploadingLab} />
              </div>
            </div>
          </Section>

          <Section title="D. Radiologist Information">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <Field
                label="Radiologist ID"
                value={report.radiologistId}
                mono
              />
              <Field label="Name" value={report.radiologistName} />
              <Field label="Qualification" value={report.qualification} />
              <Field label="Specialization" value={report.specialization} />
            </div>
          </Section>

          <Section title="E. Report Content (Sample Demo Text)">
            {report.reportStatus === "Not Created" ? (
              <div className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-5 text-center text-xs text-[#64748B]">
                No report draft has been created for this scan yet.
              </div>
            ) : (
              <div className="space-y-2.5 text-xs">
                {report.clinicalIndication && (
                  <ContentBlock
                    label="Clinical Indication"
                    text={report.clinicalIndication}
                  />
                )}
                {report.mriTechnique && (
                  <ContentBlock
                    label="MRI Technique"
                    text={report.mriTechnique}
                  />
                )}
                {report.findings && (
                  <ContentBlock label="Findings" text={report.findings} />
                )}
                {report.impression && (
                  <ContentBlock label="Impression" text={report.impression} />
                )}
                {report.recommendations && (
                  <ContentBlock
                    label="Recommendations"
                    text={report.recommendations}
                  />
                )}
                {report.radiologistNotes && (
                  <ContentBlock
                    label="Radiologist Notes"
                    text={report.radiologistNotes}
                  />
                )}
              </div>
            )}
          </Section>

          <Section title="F. Report Timeline">
            <ol className="relative space-y-3 pl-1 before:absolute before:bottom-2 before:left-[14px] before:top-2 before:w-px before:bg-[#E5E9F2]">
              {report.timeline.map((step, idx) => (
                <li key={idx} className="relative flex items-start gap-3">
                  <div className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E5E9F2] bg-white">
                    {step.state === "completed" ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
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
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E9F2] bg-[#F8FAFC] px-5 py-3">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onClose();
                navigate("/admin/scan-management", {
                  state: { scanId: report.scanId },
                });
              }}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Scan
            </Button>
            {report.reportStatus !== "Not Created" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
              >
                <Printer className="h-3.5 w-3.5" />
                Print Report
              </Button>
            )}
          </div>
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

function ContentBlock({ label, text }: { label: string; text: string }) {
  return (
    <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] px-3.5 py-2.5">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
        {label}
      </p>
      <p className="mt-1 leading-relaxed text-[#334155]">{text}</p>
    </div>
  );
}
