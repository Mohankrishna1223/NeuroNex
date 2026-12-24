import { useState } from "react";
import { ChevronDown, ChevronUp, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatClinicalDate } from "@/lib/utils";
import type { MriStudyRecord } from "@/types/mri";

interface PatientInfoPanelProps {
  study: MriStudyRecord;
}

export function PatientInfoPanel({ study }: PatientInfoPanelProps) {
  const [expanded, setExpanded] = useState(true);

  const rows: Array<{ label: string; value: string; mono?: boolean }> = [
    { label: "Patient ID", value: study.patientId, mono: true },
    { label: "Patient Name", value: study.patientName },
    {
      label: "Age",
      value: `${study.age} yrs (${study.sex === "M" ? "Male" : "Female"})`,
    },
    { label: "Scan ID", value: study.scanId, mono: true },
    { label: "Scan Date", value: formatClinicalDate(study.scanDate) },
    {
      label: "Scan Modality",
      value: `${study.scanModality} (${study.fieldStrength})`,
    },
    { label: "Scan Type", value: study.scanType },
    { label: "Referring Dept", value: study.referringDepartment },
    { label: "Assigned Radiologist", value: study.assignedRadiologist },
  ];

  return (
    <Card className="overflow-hidden">
      <CardHeader className="p-0">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="flex w-full items-center justify-between gap-2 px-5 py-3.5 text-left transition-colors hover:bg-[#FAFBFD]"
        >
          <span className="flex items-center gap-2">
            <User className="h-4 w-4 text-[#2563EB]" />
            <CardTitle className="text-[14px]">
              Patient &amp; Scan Details
            </CardTitle>
          </span>
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-[#64748B]" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#64748B]" />
          )}
        </button>
      </CardHeader>

      {expanded && (
        <CardContent className="border-t border-[#EDF1F7] p-0">
          <dl className="divide-y divide-[#F1F5F9] text-xs">
            {rows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-3 px-5 py-2.5"
              >
                <dt className="text-[#64748B]">{row.label}</dt>
                <dd
                  className={
                    row.mono
                      ? "text-right font-mono font-semibold text-[#172033]"
                      : "text-right font-medium text-[#172033]"
                  }
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="border-t border-[#EDF1F7] bg-[#FAFBFD] px-5 py-2 text-[10px] text-[#94A3B8]">
            Demonstration data only · Not a real patient record.
          </p>
        </CardContent>
      )}
    </Card>
  );
}
