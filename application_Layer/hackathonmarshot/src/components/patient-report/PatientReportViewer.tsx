import {
  ArrowLeft,
  Brain,
  CheckCircle2,
  Copy,
  Download,
  Info,
  LogOut,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { PatientReportRecord } from "@/data/patientReportMockData";
import { formatClinicalDate } from "@/lib/utils";

interface PatientReportViewerProps {
  report: PatientReportRecord;
  onCopyScanId: (scanId: string) => void;
  onBackToSearch: () => void;
  onExit: () => void;
}

export function PatientReportViewer({
  report,
  onCopyScanId,
  onBackToSearch,
  onExit,
}: PatientReportViewerProps) {
  const handleDownloadDemo = () => {
    const content = [
      "BRAIN MRI REVIEW ASSISTANT — DEMONSTRATION REPORT",
      "=================================================",
      "NOTICE: Illustrative demo data only. Not real clinical findings.",
      "",
      `Report ID:            ${report.reportId}`,
      `Status:               ${report.reportStatus}`,
      `Report Created Date:  ${report.reportCreatedDate}`,
      `Reporting Radiologist:${report.reportingRadiologist} (${report.radiologistCredentials})`,
      "",
      "PATIENT INFORMATION",
      `Name:                 ${report.patientName}`,
      `Patient ID:           ${report.patientId}`,
      `Scan ID:              ${report.scanId}`,
      `Age:                  ${report.age} years`,
      `Scan Date:            ${formatClinicalDate(report.scanDate)}`,
      `MRI Modality:         ${report.mriModality}`,
      `Referring Doctor:     ${report.referringDoctor}`,
      "",
      "CLINICAL INDICATION",
      report.clinicalIndication,
      "",
      "MRI TECHNIQUE",
      report.mriTechnique,
      "",
      "OBSERVATIONS / FINDINGS",
      report.observations,
      "",
      "IMPRESSION",
      report.impression,
      "",
      "RECOMMENDATIONS",
      report.recommendations,
      "",
      `Signed (Demo): ${report.reportingRadiologist}, ${report.radiologistCredentials}`,
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${report.scanId}-${report.reportId}-demo.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-4 px-4 py-6 sm:px-6 sm:py-8">
      {/* Top Action Bar */}
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={onBackToSearch}>
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Search
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onCopyScanId(report.scanId)}
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Scan ID
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleDownloadDemo}>
            <Download className="h-3.5 w-3.5" />
            Download Report
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" />
            Print Report
          </Button>
          <Button variant="secondary" size="sm" onClick={onExit}>
            <LogOut className="h-3.5 w-3.5" />
            Exit Report
          </Button>
        </div>
      </div>

      {/* Printable Report Document */}
      <Card className="printable-report overflow-hidden border-[#DCE2EC] bg-white shadow-md">
        {/* Hospital Letterhead */}
        <div className="flex flex-col gap-3 border-b border-[#E5E9F2] bg-[#101D35] px-6 py-5 text-white sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2563EB]">
              <Brain className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight sm:text-lg">
                Brain MRI Review Assistant
              </h1>
              <p className="text-xs text-slate-300">
                Patient Finalized MRI Report Portal
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start gap-1 sm:items-end">
            <Badge className="border-emerald-400/30 bg-emerald-500/20 text-emerald-100">
              <CheckCircle2 className="h-3 w-3" />
              Finalized
            </Badge>
            <span className="font-mono text-xs text-slate-300">
              {report.reportId}
            </span>
          </div>
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          {/* Demo Content Disclaimer */}
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>Demonstration Data Only:</strong> The content below is
              fictional placeholder text for interface preview and does not
              represent actual clinical interpretations or medical advice.
            </span>
          </div>

          {/* Patient & Report Metadata */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="space-y-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Patient Information
              </h2>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <MetaCell label="Patient Name" value={report.patientName} />
                <MetaCell label="Patient ID" value={report.patientId} mono />
                <MetaCell label="Scan ID" value={report.scanId} mono />
                <MetaCell label="Age" value={`${report.age} years`} />
                <MetaCell
                  label="Scan Date"
                  value={formatClinicalDate(report.scanDate)}
                />
                <MetaCell label="MRI Modality" value={report.mriModality} />
                <div className="col-span-2">
                  <MetaCell
                    label="Referring Doctor"
                    value={report.referringDoctor}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Report Information
              </h2>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <MetaCell label="Report ID" value={report.reportId} mono />
                <MetaCell label="Report Status" value={report.reportStatus} />
                <div className="col-span-2">
                  <MetaCell
                    label="Reporting Radiologist"
                    value={report.reportingRadiologist}
                  />
                </div>
                <div className="col-span-2">
                  <MetaCell
                    label="Report Created Date"
                    value={report.reportCreatedDate}
                  />
                </div>
                <div className="col-span-2 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-emerald-800">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span className="text-[11.5px] font-medium">
                    Verified access session active (demo safeguard)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Clinical Report Sections */}
          <div className="space-y-4 border-t border-[#E5E9F2] pt-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Clinical Report Sections (Sample Demo Content)
            </h2>

            <ReportBlock
              title="Clinical Indication"
              body={report.clinicalIndication}
            />
            <ReportBlock title="MRI Technique" body={report.mriTechnique} />
            <ReportBlock
              title="Observations / Findings"
              body={report.observations}
            />
            <ReportBlock title="Impression" body={report.impression} highlight />
            <ReportBlock title="Recommendations" body={report.recommendations} />
          </div>

          {/* Signature Footer */}
          <div className="flex flex-col gap-2 border-t border-[#E5E9F2] pt-5 text-xs sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#64748B]">
                Electronically Signed By (Demo)
              </p>
              <p className="mt-1 text-sm font-bold text-[#172033]">
                {report.reportingRadiologist}
              </p>
              <p className="text-xs text-[#5B6B82]">
                {report.radiologistCredentials}
              </p>
            </div>
            <p className="text-[11px] text-[#64748B]">
              Your medical report is confidential. Access is restricted to
              verified users.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

function MetaCell({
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
        className={`mt-0.5 font-semibold text-[#172033] ${mono ? "font-mono" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}

function ReportBlock({
  title,
  body,
  highlight,
}: {
  title: string;
  body: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        highlight
          ? "border-blue-200 bg-blue-50/50"
          : "border-[#EDF1F7] bg-[#F8FAFC]"
      }`}
    >
      <h3 className="text-xs font-bold uppercase tracking-wider text-[#172033]">
        {title}
      </h3>
      <p className="mt-1.5 text-[13px] leading-relaxed text-[#334155]">
        {body}
      </p>
    </div>
  );
}
