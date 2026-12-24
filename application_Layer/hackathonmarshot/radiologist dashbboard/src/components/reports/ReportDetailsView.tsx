import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Lock,
  Pencil,
  Printer,
  Send,
} from "lucide-react";
import {
  ReportPriorityBadge,
  ReportStatusBadge,
} from "@/components/reports/ReportStatusBadge";
import { ReportTimeline } from "@/components/reports/ReportTimeline";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatClinicalDate } from "@/lib/utils";
import type { MriReportRecord } from "@/types/report";

interface ReportDetailsViewProps {
  report: MriReportRecord;
  onBack: () => void;
  onEdit: (report: MriReportRecord) => void;
  onSubmitForReview: (report: MriReportRecord) => void;
  onFinalize: (report: MriReportRecord) => void;
  onPrint: () => void;
  onDownloadPdf: (report: MriReportRecord) => void;
}

export function ReportDetailsView({
  report,
  onBack,
  onEdit,
  onSubmitForReview,
  onFinalize,
  onPrint,
  onDownloadPdf,
}: ReportDetailsViewProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const isFinalized = report.status === "Finalized";
  const hasRequiredFields = Boolean(
    report.clinicalIndication.trim() &&
      report.technique.trim() &&
      report.findings.trim() &&
      report.impression.trim()
  );

  return (
    <div className="space-y-5">
      {/* Top Action Bar (hidden when printing) */}
      <div className="no-print flex flex-col gap-3 rounded-xl border border-[#E5E9F2] bg-white p-4 shadow-card lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onBack}
            className="gap-1.5"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Reports
          </Button>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-semibold text-[#172033]">
              {report.reportId}
            </span>
            <ReportStatusBadge status={report.status} />
            <ReportPriorityBadge priority={report.priority} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isFinalized && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onEdit(report)}
              className="gap-1.5"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Report
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onPrint}
            className="gap-1.5"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Report
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onDownloadPdf(report)}
            className="gap-1.5"
          >
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </Button>
          {report.status === "Draft" && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => onSubmitForReview(report)}
              className="gap-1.5"
            >
              <Send className="h-3.5 w-3.5" />
              Submit for Review
            </Button>
          )}
          {!isFinalized && (
            <Button
              type="button"
              size="sm"
              disabled={!hasRequiredFields}
              onClick={() => setConfirmOpen(true)}
              title={
                hasRequiredFields
                  ? "Finalize report (confirmation required)"
                  : "Complete required fields before finalizing"
              }
              className="gap-1.5"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Finalize Report
            </Button>
          )}
        </div>
      </div>

      {/* Main Layout: Printable Report Document + Side Timeline */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Hospital-Style Printable Report Sheet */}
        <Card className="printable-report overflow-hidden xl:col-span-8">
          <div className="border-b-2 border-[#101D35] bg-white px-6 py-5 sm:px-8">
            <div className="mb-3 flex items-center justify-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-900">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
              DEMO / SAMPLE REPORT — Not a real clinical document
            </div>

            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-[#101D35]">
                  Brain MRI Radiology Report
                </h2>
                <p className="text-xs text-[#5B6B82]">
                  Brain MRI Review Assistant · Diagnostic Radiology (Demo)
                </p>
              </div>
              <div className="text-xs text-[#475569] sm:text-right">
                <p>
                  <strong>Report ID:</strong>{" "}
                  <span className="font-mono text-[#172033]">{report.reportId}</span>
                </p>
                <p>
                  <strong>Report Date:</strong>{" "}
                  {formatClinicalDate(report.reportDate)}
                </p>
                <p className="mt-1 inline-flex items-center gap-1 font-semibold text-[#172033]">
                  {isFinalized && <Lock className="h-3 w-3 text-emerald-600" />}
                  Status: {report.status}
                </p>
              </div>
            </div>
          </div>

          <CardContent className="space-y-6 px-6 py-6 text-sm sm:px-8">
            {/* 1. Report Information */}
            <section>
              <h3 className="mb-2 border-b border-[#EDF1F7] pb-1 text-[11px] font-bold uppercase tracking-wider text-[#101D35]">
                1. Report Information
              </h3>
              <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <div>
                  <dt className="text-[#64748B]">Report ID</dt>
                  <dd className="font-mono font-semibold text-[#172033]">{report.reportId}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Report Date</dt>
                  <dd className="font-medium text-[#172033]">{formatClinicalDate(report.reportDate)}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Priority</dt>
                  <dd className="mt-0.5"><ReportPriorityBadge priority={report.priority} /></dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Status</dt>
                  <dd className="mt-0.5"><ReportStatusBadge status={report.status} /></dd>
                </div>
              </dl>
            </section>

            {/* 2. Patient Information */}
            <section>
              <h3 className="mb-2 border-b border-[#EDF1F7] pb-1 text-[11px] font-bold uppercase tracking-wider text-[#101D35]">
                2. Patient Information
              </h3>
              <dl className="grid grid-cols-2 gap-3 rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] p-3.5 text-xs sm:grid-cols-4">
                <div>
                  <dt className="text-[#64748B]">Patient ID</dt>
                  <dd className="font-mono font-semibold text-[#172033]">{report.patientId}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Patient Name</dt>
                  <dd className="font-semibold text-[#172033]">{report.patientName}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Age</dt>
                  <dd className="font-medium text-[#172033]">{report.age} yrs</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Gender</dt>
                  <dd className="font-medium text-[#172033]">{report.gender}</dd>
                </div>
              </dl>
            </section>

            {/* 3. Scan Information */}
            <section>
              <h3 className="mb-2 border-b border-[#EDF1F7] pb-1 text-[11px] font-bold uppercase tracking-wider text-[#101D35]">
                3. Scan Information
              </h3>
              <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <div>
                  <dt className="text-[#64748B]">Scan ID</dt>
                  <dd className="font-mono font-semibold text-[#2563EB]">{report.scanId}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Scan Date</dt>
                  <dd className="font-medium text-[#172033]">{formatClinicalDate(report.scanDate)}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Modality / Type</dt>
                  <dd className="font-medium text-[#172033]">{report.modality} · {report.scanType}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Region / Field</dt>
                  <dd className="font-medium text-[#172033]">{report.bodyRegion} ({report.fieldStrength})</dd>
                </div>
              </dl>
            </section>

            {/* 4. Clinical Indication */}
            <section>
              <h3 className="mb-1.5 border-b border-[#EDF1F7] pb-1 text-[11px] font-bold uppercase tracking-wider text-[#101D35]">
                4. Clinical Indication
              </h3>
              <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-[#334155]">
                {report.clinicalIndication || "—"}
              </p>
            </section>

            {/* 5. MRI Technique */}
            <section>
              <h3 className="mb-1.5 border-b border-[#EDF1F7] pb-1 text-[11px] font-bold uppercase tracking-wider text-[#101D35]">
                5. MRI Technique
              </h3>
              <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-[#334155]">
                {report.technique || "—"}
              </p>
            </section>

            {/* 6. Findings */}
            <section>
              <h3 className="mb-1.5 border-b border-[#EDF1F7] pb-1 text-[11px] font-bold uppercase tracking-wider text-[#101D35]">
                6. Findings
              </h3>
              <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-[#334155]">
                {report.findings || "—"}
              </p>
            </section>

            {/* 7. Impression */}
            <section>
              <h3 className="mb-1.5 border-b border-[#EDF1F7] pb-1 text-[11px] font-bold uppercase tracking-wider text-[#101D35]">
                7. Impression
              </h3>
              <div className="rounded-lg border border-[#E5E9F2] bg-[#FAFBFD] p-3.5 text-[13px] font-medium leading-relaxed text-[#172033]">
                {report.impression || "—"}
              </div>
            </section>

            {/* 8. Recommendations */}
            <section>
              <h3 className="mb-1.5 border-b border-[#EDF1F7] pb-1 text-[11px] font-bold uppercase tracking-wider text-[#101D35]">
                8. Recommendations
              </h3>
              <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-[#334155]">
                {report.recommendations || "—"}
              </p>
              {report.radiologistNotes && (
                <p className="mt-2 rounded bg-[#F5F7FA] px-3 py-2 text-xs text-[#475569]">
                  <strong>Internal Radiologist Notes:</strong>{" "}
                  {report.radiologistNotes}
                </p>
              )}
            </section>

            {/* 9. Radiologist Information */}
            <section className="border-t border-[#CBD5E1] pt-4">
              <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#101D35]">
                9. Radiologist Information
              </h3>
              <div className="flex flex-col justify-between gap-2 text-xs text-[#475569] sm:flex-row">
                <div>
                  <p className="font-semibold text-[#172033]">
                    {report.radiologistName}
                  </p>
                  <p>Hospital ID: {report.radiologistId} · Diagnostic Radiology</p>
                  <p>Referring Physician: {report.referringPhysician}</p>
                </div>
                <div className="sm:text-right">
                  <p className="font-medium text-[#172033]">
                    {report.finalizedAt
                      ? `Finalized: ${report.finalizedAt}`
                      : "Pending Finalization"}
                  </p>
                  <p className="text-[11px] text-[#94A3B8]">
                    {isFinalized
                      ? "Read-only demonstration record"
                      : "Local draft state"}
                  </p>
                </div>
              </div>
            </section>
          </CardContent>
        </Card>

        {/* 10. Report Status and Timeline */}
        <Card className="no-print h-fit xl:col-span-4">
          <CardHeader className="border-b border-[#EDF1F7] pb-3">
            <CardTitle className="text-[15px]">
              10. Report Status &amp; Timeline
            </CardTitle>
            <p className="text-xs text-[#64748B]">
              Historical dates are illustrative mock events; session changes are
              tagged as UI actions.
            </p>
          </CardHeader>
          <CardContent className="pt-5">
            <ReportTimeline events={report.timeline} />
          </CardContent>
        </Card>
      </div>

      {/* Finalize Confirmation Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">
              Confirm Report Finalization
            </DialogTitle>
            <DialogDescription className="pt-1 leading-relaxed">
              Finalize demonstration report{" "}
              <strong className="font-mono text-[#172033]">
                {report.reportId}
              </strong>{" "}
              for <strong>{report.patientName}</strong>? Finalized reports become
              read-only by default in local frontend state.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                onFinalize(report);
                setConfirmOpen(false);
              }}
              className="gap-1.5"
            >
              <CheckCircle2 className="h-4 w-4" />
              Confirm &amp; Finalize
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
