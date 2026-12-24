import { useEffect, useState } from "react";
import { AlertCircle, Save, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type {
  MriReportRecord,
  ReportFormValues,
  ReportGender,
  ReportPriority,
  ReportScanType,
} from "@/types/report";

interface ReportFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingReport: MriReportRecord | null;
  onSubmit: (values: ReportFormValues, targetStatus: "Draft" | "Pending Review") => void;
}

const EMPTY_VALUES: ReportFormValues = {
  patientId: "",
  patientName: "",
  age: "",
  gender: "Male",
  scanId: "",
  scanDate: "2026-12-23",
  scanType: "Brain MRI",
  priority: "Medium",
  clinicalHistory: "",
  referringPhysician: "",
  clinicalIndication: "",
  technique: "",
  findings: "",
  impression: "",
  recommendations: "",
  radiologistNotes: "",
};

function recordToValues(report: MriReportRecord): ReportFormValues {
  return {
    patientId: report.patientId,
    patientName: report.patientName,
    age: String(report.age),
    gender: report.gender,
    scanId: report.scanId,
    scanDate: report.scanDate,
    scanType: report.scanType,
    priority: report.priority,
    clinicalHistory: report.clinicalHistory,
    referringPhysician: report.referringPhysician,
    clinicalIndication: report.clinicalIndication,
    technique: report.technique,
    findings: report.findings,
    impression: report.impression,
    recommendations: report.recommendations,
    radiologistNotes: report.radiologistNotes,
  };
}

export function ReportFormModal({
  open,
  onOpenChange,
  editingReport,
  onSubmit,
}: ReportFormModalProps) {
  const [values, setValues] = useState<ReportFormValues>(EMPTY_VALUES);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setValues(editingReport ? recordToValues(editingReport) : EMPTY_VALUES);
      setError(null);
    }
  }, [open, editingReport]);

  const setField = <K extends keyof ReportFormValues>(
    key: K,
    val: ReportFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [key]: val }));
    if (error) setError(null);
  };

  const handleSave = (targetStatus: "Draft" | "Pending Review") => {
    if (!values.patientId.trim() || !values.patientName.trim() || !values.scanId.trim()) {
      setError("Patient ID, Patient Name, and Scan ID are required.");
      return;
    }

    if (targetStatus === "Pending Review") {
      if (
        !values.clinicalIndication.trim() ||
        !values.technique.trim() ||
        !values.findings.trim() ||
        !values.impression.trim()
      ) {
        setError(
          "To submit for review, please complete Clinical Indication, Technique, Findings, and Impression."
        );
        return;
      }
    }

    onSubmit(values, targetStatus);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto p-0">
        <DialogHeader className="border-b border-[#E5E9F2] px-6 py-4">
          <DialogTitle className="text-lg">
            {editingReport
              ? `Edit Report — ${editingReport.reportId}`
              : "Create New MRI Report"}
          </DialogTitle>
          <DialogDescription>
            Demonstration reporting form. Changes are stored in local React
            state only and are not sent to any hospital server.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 px-6 py-5">
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* A. Patient Information */}
          <section className="space-y-3">
            <h3 className="border-b border-[#EDF1F7] pb-1.5 text-xs font-semibold uppercase tracking-wider text-[#101D35]">
              A. Patient Information
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Patient ID <span className="text-rose-500">*</span>
                </label>
                <Input
                  value={values.patientId}
                  onChange={(e) => setField("patientId", e.target.value)}
                  placeholder="e.g. PT-10501"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Patient Name <span className="text-rose-500">*</span>
                </label>
                <Input
                  value={values.patientName}
                  onChange={(e) => setField("patientName", e.target.value)}
                  placeholder="Sample patient name"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Age
                </label>
                <Input
                  type="number"
                  min={0}
                  max={120}
                  value={values.age}
                  onChange={(e) => setField("age", e.target.value)}
                  placeholder="e.g. 48"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Gender
                </label>
                <select
                  value={values.gender}
                  onChange={(e) => setField("gender", e.target.value as ReportGender)}
                  className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-3 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Scan ID <span className="text-rose-500">*</span>
                </label>
                <Input
                  value={values.scanId}
                  onChange={(e) => setField("scanId", e.target.value)}
                  placeholder="e.g. MRI-2026-0895"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Scan Date
                </label>
                <Input
                  type="date"
                  value={values.scanDate}
                  onChange={(e) => setField("scanDate", e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* B. Examination Details */}
          <section className="space-y-3">
            <h3 className="border-b border-[#EDF1F7] pb-1.5 text-xs font-semibold uppercase tracking-wider text-[#101D35]">
              B. Examination Details
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Modality
                </label>
                <Input value="MRI" readOnly className="bg-[#F5F7FA] text-[#64748B]" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Scan Type
                </label>
                <select
                  value={values.scanType}
                  onChange={(e) =>
                    setField("scanType", e.target.value as ReportScanType)
                  }
                  className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-3 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                >
                  <option value="Brain MRI">Brain MRI</option>
                  <option value="Contrast MRI">Contrast MRI</option>
                  <option value="Functional MRI">Functional MRI</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Body Region
                </label>
                <Input value="Brain" readOnly className="bg-[#F5F7FA] text-[#64748B]" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Priority
                </label>
                <select
                  value={values.priority}
                  onChange={(e) =>
                    setField("priority", e.target.value as ReportPriority)
                  }
                  className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-3 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                >
                  <option value="Normal">Normal</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Clinical History
                </label>
                <Input
                  value={values.clinicalHistory}
                  onChange={(e) => setField("clinicalHistory", e.target.value)}
                  placeholder="Sample clinical history summary..."
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Referring Physician
                </label>
                <Input
                  value={values.referringPhysician}
                  onChange={(e) => setField("referringPhysician", e.target.value)}
                  placeholder="e.g. Dr. S. Kulkarni (Neurology)"
                />
              </div>
            </div>
          </section>

          {/* C. Report Findings */}
          <section className="space-y-3">
            <h3 className="border-b border-[#EDF1F7] pb-1.5 text-xs font-semibold uppercase tracking-wider text-[#101D35]">
              C. Report Findings
            </h3>
            <div className="grid grid-cols-1 gap-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  1. Clinical Indication
                </label>
                <textarea
                  rows={2}
                  value={values.clinicalIndication}
                  onChange={(e) => setField("clinicalIndication", e.target.value)}
                  placeholder="Enter sample reason for MRI examination..."
                  className="w-full rounded-lg border border-[#DCE2EC] bg-white p-2.5 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  2. Technique
                </label>
                <textarea
                  rows={2}
                  value={values.technique}
                  onChange={(e) => setField("technique", e.target.value)}
                  placeholder="Describe sample MRI sequences and field strength..."
                  className="w-full rounded-lg border border-[#DCE2EC] bg-white p-2.5 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  3. Findings
                </label>
                <textarea
                  rows={3}
                  value={values.findings}
                  onChange={(e) => setField("findings", e.target.value)}
                  placeholder="Enter placeholder findings for workflow demo (do not enter real patient PHI)..."
                  className="w-full rounded-lg border border-[#DCE2EC] bg-white p-2.5 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  4. Impression
                </label>
                <textarea
                  rows={2}
                  value={values.impression}
                  onChange={(e) => setField("impression", e.target.value)}
                  placeholder="Enter sample summary impression..."
                  className="w-full rounded-lg border border-[#DCE2EC] bg-white p-2.5 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  5. Recommendations
                </label>
                <textarea
                  rows={2}
                  value={values.recommendations}
                  onChange={(e) => setField("recommendations", e.target.value)}
                  placeholder="Optional follow-up or clinical correlation notes..."
                  className="w-full rounded-lg border border-[#DCE2EC] bg-white p-2.5 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>
            </div>
          </section>

          {/* Separate Radiologist Notes */}
          <section className="space-y-2 rounded-lg border border-[#E5E9F2] bg-[#FAFBFD] p-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#475569]">
              Radiologist Notes (Internal Demo Field)
            </label>
            <textarea
              rows={2}
              value={values.radiologistNotes}
              onChange={(e) => setField("radiologistNotes", e.target.value)}
              placeholder="Optional working notes retained locally with this draft..."
              className="w-full rounded-lg border border-[#DCE2EC] bg-white p-2.5 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </section>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E5E9F2] bg-[#FAFBFD] px-6 py-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => handleSave("Draft")}
            className="gap-1.5"
          >
            <Save className="h-4 w-4" />
            Save as Draft
          </Button>
          <Button
            type="button"
            onClick={() => handleSave("Pending Review")}
            className="gap-1.5"
          >
            <Send className="h-4 w-4" />
            Submit for Review
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
