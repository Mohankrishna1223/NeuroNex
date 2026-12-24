import { useEffect, useState } from "react";
import { Info, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  EXISTING_DEMO_PATIENTS,
  LAB_CHOICES,
  MRI_MODALITIES,
  SCAN_TYPES,
} from "@/data/scanIdMockData";
import type { ScanIdRecord } from "@/types/scanId";

interface GenerateScanIdDialogProps {
  open: boolean;
  existingRecords: ScanIdRecord[];
  onClose: () => void;
  onGenerate: (record: ScanIdRecord) => void;
}

function generateNextScanId(records: ScanIdRecord[]): string {
  const nums = records
    .map((r) => Number(r.scanId.split("-").pop() ?? "0"))
    .filter((n) => !Number.isNaN(n));
  const next = (nums.length > 0 ? Math.max(...nums) : 248) + 1;
  return `SCN-2026-${String(next).padStart(4, "0")}`;
}

interface FormState {
  scanId: string;
  patientId: string;
  scanType: string;
  modality: string;
  scanDate: string;
  uploadingLab: string;
  uploadRefNumber: string;
}

function buildInitial(records: ScanIdRecord[]): FormState {
  return {
    scanId: generateNextScanId(records),
    patientId: "",
    scanType: SCAN_TYPES[0],
    modality: MRI_MODALITIES[0],
    scanDate: new Date().toISOString().slice(0, 10),
    uploadingLab: LAB_CHOICES[0],
    uploadRefNumber: "",
  };
}

export function GenerateScanIdDialog({
  open,
  existingRecords,
  onClose,
  onGenerate,
}: GenerateScanIdDialogProps) {
  const [form, setForm] = useState<FormState>(() =>
    buildInitial(existingRecords)
  );
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormState, string>>
  >({});

  useEffect(() => {
    if (open) {
      setForm(buildInitial(existingRecords));
      setErrors({});
    }
  }, [open, existingRecords]);

  const setField = <K extends keyof FormState>(k: K, v: FormState[K]) => {
    setForm((prev) => ({ ...prev, [k]: v }));
    if (errors[k]) setErrors((prev) => ({ ...prev, [k]: undefined }));
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.scanId.trim()) {
      next.scanId = "Scan ID is required.";
    } else if (
      existingRecords.some(
        (r) => r.scanId.toLowerCase() === form.scanId.trim().toLowerCase()
      )
    ) {
      next.scanId = "This Scan ID already exists.";
    }

    const patient = EXISTING_DEMO_PATIENTS.find(
      (p) => p.patientId === form.patientId
    );
    if (!patient) {
      next.patientId = "Select an existing demo patient record.";
    }

    if (!form.scanDate) next.scanDate = "Scan date is required.";
    if (!form.uploadRefNumber.trim()) {
      next.uploadRefNumber = "Upload reference number is required.";
    } else if (
      existingRecords.some(
        (r) =>
          r.uploadRefNumber.toLowerCase() ===
          form.uploadRefNumber.trim().toLowerCase()
      )
    ) {
      next.uploadRefNumber =
        "A scan record already exists for this upload reference.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const patient = EXISTING_DEMO_PATIENTS.find(
      (p) => p.patientId === form.patientId
    )!;
    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newRecord: ScanIdRecord = {
      scanId: form.scanId.trim(),
      patientId: patient.patientId,
      patientName: patient.patientName,
      scanType: form.scanType,
      modality: form.modality,
      scanDate: form.scanDate,
      sliceCount: 0,
      uploadRefNumber: form.uploadRefNumber.trim(),
      uploadingLab: form.uploadingLab,
      uploadingStaff: "Assigned Lab Desk",
      uploadDateTime: "Pending upload",
      fileFormat: "Pending",
      fileSize: "—",
      uploadStatus: "Pending Upload",
      predictionId: null,
      modelName: null,
      modelVersion: null,
      aiStatus: "Not Started",
      predictionDate: null,
      confidenceScore: null,
      flaggedSlices: null,
      assignedRadiologist: null,
      radiologistId: null,
      assignmentDate: null,
      reviewStatus: "Not Assigned",
      reviewCompletionDate: null,
      reportId: null,
      reportCreationDate: null,
      reportStatus: "Not Created",
      reportFinalizationDate: null,
      workflowStatus: "Generated",
      timeline: [
        {
          label: "Scan ID generated",
          timestamp: `Today · ${nowTime}`,
          state: "completed",
        },
      ],
    };

    onGenerate(newRecord);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Generate New Scan ID</DialogTitle>
          <DialogDescription>
            Create a unique demo identifier linked to an existing patient
            record. No patient registration occurs here.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/75 px-3 py-2 text-xs text-[#1E3A8A]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
            <span>
              Local demonstration only — no actual hospital record is created.
              Scan IDs link exclusively to pre-existing demo patients.
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#334155]">
                Scan ID <span className="text-rose-500">*</span>
              </label>
              <Input
                value={form.scanId}
                onChange={(e) => setField("scanId", e.target.value)}
                className="font-mono text-xs"
              />
              {errors.scanId && (
                <p className="text-[11px] font-medium text-rose-600">
                  {errors.scanId}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#334155]">
                Existing Patient ID <span className="text-rose-500">*</span>
              </label>
              <select
                value={form.patientId}
                onChange={(e) => setField("patientId", e.target.value)}
                className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              >
                <option value="">Select existing patient...</option>
                {EXISTING_DEMO_PATIENTS.map((p) => (
                  <option key={p.patientId} value={p.patientId}>
                    {p.patientId} — {p.patientName}
                  </option>
                ))}
              </select>
              {errors.patientId && (
                <p className="text-[11px] font-medium text-rose-600">
                  {errors.patientId}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#334155]">
                Scan Type <span className="text-rose-500">*</span>
              </label>
              <select
                value={form.scanType}
                onChange={(e) => setField("scanType", e.target.value)}
                className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              >
                {SCAN_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#334155]">
                MRI Modality <span className="text-rose-500">*</span>
              </label>
              <select
                value={form.modality}
                onChange={(e) => setField("modality", e.target.value)}
                className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              >
                {MRI_MODALITIES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#334155]">
                Scan Date <span className="text-rose-500">*</span>
              </label>
              <Input
                type="date"
                value={form.scanDate}
                onChange={(e) => setField("scanDate", e.target.value)}
                className="text-xs"
              />
              {errors.scanDate && (
                <p className="text-[11px] font-medium text-rose-600">
                  {errors.scanDate}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#334155]">
                Uploading Lab <span className="text-rose-500">*</span>
              </label>
              <select
                value={form.uploadingLab}
                onChange={(e) => setField("uploadingLab", e.target.value)}
                className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              >
                {LAB_CHOICES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="block text-xs font-medium text-[#334155]">
                Upload Reference Number <span className="text-rose-500">*</span>
              </label>
              <Input
                value={form.uploadRefNumber}
                onChange={(e) => setField("uploadRefNumber", e.target.value)}
                placeholder="e.g. UPL-REF-88249"
                className="font-mono text-xs"
              />
              {errors.uploadRefNumber && (
                <p className="text-[11px] font-medium text-rose-600">
                  {errors.uploadRefNumber}
                </p>
              )}
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2 sm:justify-between sm:gap-0">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setForm(buildInitial(existingRecords));
                setErrors({});
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>

            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit">Generate Scan ID</Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
