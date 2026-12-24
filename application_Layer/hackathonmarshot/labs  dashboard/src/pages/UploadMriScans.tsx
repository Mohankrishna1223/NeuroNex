import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  FileText,
  HelpCircle,
  Info,
  Save,
  UploadCloud,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MriFileDropzoneCard } from "@/components/upload/MriFileDropzoneCard";
import { PatientSelectorCard } from "@/components/upload/PatientSelectorCard";
import { UploadSuccessCard } from "@/components/upload/UploadSuccessCard";
import {
  EXISTING_PATIENTS,
  formatBytes,
  MRI_SEQUENCES,
  SCAN_PRIORITIES,
} from "@/data/labsUploadMockData";
import { cn, formatClinicalDate } from "@/lib/utils";
import type {
  ExistingPatient,
  LabUploadRecord,
  MriSequence,
  ScanPriority,
  SelectedMriFileMeta,
  UploadDraft,
} from "@/types/labsUpload";

interface UploadMriScansProps {
  history: LabUploadRecord[];
  onAddRecord: (record: LabUploadRecord) => void;
  savedDraft: UploadDraft | null;
  onSaveDraft: (draft: UploadDraft | null) => void;
}

function generateUniqueScanId(existing: LabUploadRecord[]): string {
  const nums = existing
    .map((r) => Number(r.scanId.split("-").pop() ?? "0"))
    .filter((n) => !Number.isNaN(n));
  let next = (nums.length > 0 ? Math.max(...nums) : 248) + 1;
  let candidate = `SCN-2026-${String(next).padStart(4, "0")}`;
  const used = new Set(existing.map((r) => r.scanId));
  while (used.has(candidate)) {
    next += 1;
    candidate = `SCN-2026-${String(next).padStart(4, "0")}`;
  }
  return candidate;
}

export default function UploadMriScans({
  history,
  onAddRecord,
  savedDraft,
  onSaveDraft,
}: UploadMriScansProps) {
  const navigate = useNavigate();

  const [selectedPatient, setSelectedPatient] =
    useState<ExistingPatient | null>(null);
  const [sequence, setSequence] = useState<MriSequence>("FLAIR");
  const [scanDate, setScanDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [scanTime, setScanTime] = useState(() =>
    new Date().toTimeString().slice(0, 5)
  );
  const [clinicalIndication, setClinicalIndication] = useState("");
  const [referringDoctor, setReferringDoctor] = useState("");
  const [priority, setPriority] = useState<ScanPriority>("Normal");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [files, setFiles] = useState<SelectedMriFileMeta[]>([]);

  const [errors, setErrors] = useState<{
    patient?: string;
    scanDate?: string;
    scanTime?: string;
    files?: string;
  }>({});

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [successRecord, setSuccessRecord] = useState<LabUploadRecord | null>(
    null
  );
  const [viewingRecord, setViewingRecord] = useState<LabUploadRecord | null>(
    null
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleString("en-US", {
      weekday: "short",
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setClockText(
        new Date().toLocaleString("en-US", {
          weekday: "short",
          month: "short",
          day: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 4000);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const totalSizeBytes = useMemo(
    () => files.reduce((sum, f) => sum + f.sizeBytes, 0),
    [files]
  );

  const activeStep = useMemo(() => {
    if (successRecord) return 5;
    if (files.length > 0 && selectedPatient && scanDate && scanTime) return 4;
    if (files.length > 0) return 3;
    if (selectedPatient) return 2;
    return 1;
  }, [selectedPatient, scanDate, scanTime, files.length, successRecord]);

  const validateForSubmit = (): boolean => {
    const next: typeof errors = {};
    if (!selectedPatient) {
      next.patient = "Please search and select an existing patient.";
    }
    if (!scanDate) next.scanDate = "Scan date is required.";
    if (!scanTime) next.scanTime = "Scan time is required.";
    if (files.length === 0) {
      next.files = "Please select at least one supported MRI scan file.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSaveAsDraft = () => {
    if (!selectedPatient && !scanDate && files.length === 0) {
      setToastMsg(
        "Select a patient or add scan details before saving a draft."
      );
      return;
    }

    const draft: UploadDraft = {
      id: `DRF-${Date.now()}`,
      savedAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      patientId: selectedPatient?.patientId ?? "",
      sequence,
      scanDate,
      scanTime,
      clinicalIndication,
      referringDoctor,
      priority,
      additionalNotes,
      files,
    };
    onSaveDraft(draft);
    setToastMsg(
      `Draft saved locally at ${draft.savedAt}. You can resume it anytime in this session.`
    );
  };

  const handleResumeDraft = () => {
    if (!savedDraft) return;
    const matchedPatient =
      EXISTING_PATIENTS.find((p) => p.patientId === savedDraft.patientId) ??
      null;
    setSelectedPatient(matchedPatient);
    setSequence(savedDraft.sequence);
    setScanDate(savedDraft.scanDate);
    setScanTime(savedDraft.scanTime);
    setClinicalIndication(savedDraft.clinicalIndication);
    setReferringDoctor(savedDraft.referringDoctor);
    setPriority(savedDraft.priority);
    setAdditionalNotes(savedDraft.additionalNotes);
    setFiles(savedDraft.files);
    setErrors({});
    setSuccessRecord(null);
    setToastMsg("Resumed saved draft into the upload form.");
  };

  const handleOpenConfirm = () => {
    if (!validateForSubmit()) {
      setToastMsg("Please resolve the highlighted validation fields first.");
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmUpload = () => {
    if (!selectedPatient) return;
    setConfirmOpen(false);
    setIsUploading(true);
    setUploadProgress(10);

    let progress = 10;
    const timer = window.setInterval(() => {
      progress += 18;
      if (progress >= 100) {
        window.clearInterval(timer);
        setUploadProgress(100);

        const newScanId = generateUniqueScanId(history);
        const nowDisplay = `${new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        })} · ${new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })}`;

        const record: LabUploadRecord = {
          scanId: newScanId,
          patientId: selectedPatient.patientId,
          patientName: selectedPatient.fullName,
          scanType: "Brain MRI",
          sequence,
          scanDate,
          uploadDateTime: nowDisplay,
          priority,
          fileCount: files.length,
          totalSizeDisplay: formatBytes(totalSizeBytes),
          status: "Uploaded",
          nextStage: "AI Processing",
          clinicalIndication: clinicalIndication.trim(),
          referringDoctor: referringDoctor.trim(),
          additionalNotes: additionalNotes.trim(),
          fileNames: files.map((f) => f.name),
        };

        onAddRecord(record);
        onSaveDraft(null);
        setSuccessRecord(record);
        setIsUploading(false);
        setUploadProgress(null);
        setToastMsg(`Generated unique demo Scan ID ${newScanId}.`);
      } else {
        setUploadProgress(progress);
      }
    }, 180);
  };

  const handleUploadAnother = () => {
    setSelectedPatient(null);
    setSequence("FLAIR");
    setScanDate(new Date().toISOString().slice(0, 10));
    setScanTime(new Date().toTimeString().slice(0, 5));
    setClinicalIndication("");
    setReferringDoctor("");
    setPriority("Normal");
    setAdditionalNotes("");
    setFiles([]);
    setErrors({});
    setSuccessRecord(null);
    setUploadProgress(null);
  };

  const handleCopyScanId = async (scanId: string) => {
    try {
      await navigator.clipboard.writeText(scanId);
      setToastMsg(`Copied ${scanId} to clipboard.`);
    } catch {
      setToastMsg(`Scan ID: ${scanId}`);
    }
  };

  const steps = [
    { num: 1, label: "Select Patient" },
    { num: 2, label: "Enter Scan Details" },
    { num: 3, label: "Upload MRI Files" },
    { num: 4, label: "Review Information" },
    { num: 5, label: "Submit Scan" },
  ];

  const recentFive = history.slice(0, 5);

  return (
    <div className="space-y-5">
      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 shadow-sm"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {toastMsg}
          </span>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="rounded p-0.5 hover:bg-emerald-100"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs text-[#64748B]">
            <button
              type="button"
              onClick={() => navigate("/labs/dashboard")}
              className="hover:text-[#2563EB] hover:underline"
            >
              Dashboard
            </button>{" "}
            <span className="mx-1">/</span>
            <span className="font-medium text-[#172033]">Upload MRI Scans</span>
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
              Upload MRI Scans
            </h1>
            <Badge variant="outline" className="text-[11px]">
              Frontend Demo
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Upload brain MRI scans for AI-assisted processing and Radiologist
            review.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="tabular-nums rounded-lg border border-[#E5E9F2] bg-white px-3 py-1.5 text-xs font-medium text-[#475569]">
            {clockText}
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setHelpOpen(true)}
            aria-label="Upload instructions and help"
            title="Upload instructions"
            className="bg-white"
          >
            <HelpCircle className="h-4 w-4 text-[#2563EB]" />
          </Button>
        </div>
      </div>

      {/* Step Indicator */}
      <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#E5E9F2] bg-white p-3 sm:grid-cols-5">
        {steps.map((s) => {
          const done = s.num < activeStep;
          const current = s.num === activeStep;
          return (
            <div
              key={s.num}
              className={cn(
                "flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs",
                current
                  ? "bg-blue-50 font-semibold text-[#1D4ED8]"
                  : done
                    ? "bg-emerald-50/70 font-medium text-emerald-700"
                    : "text-[#64748B]"
              )}
            >
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                  current
                    ? "bg-[#2563EB] text-white"
                    : done
                      ? "bg-emerald-600 text-white"
                      : "bg-[#E5E9F2] text-[#475569]"
                )}
              >
                {done ? "✓" : s.num}
              </span>
              <span className="truncate">{s.label}</span>
            </div>
          );
        })}
      </div>

      {/* Saved Draft Banner */}
      {savedDraft && !successRecord && (
        <div className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>Saved Draft Available</strong> ({savedDraft.savedAt}) —{" "}
              {savedDraft.patientId || "No patient selected"} ·{" "}
              {savedDraft.sequence} · {savedDraft.files.length} file(s).
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleResumeDraft}
              className="h-7 bg-white text-xs"
            >
              Resume Draft
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onSaveDraft(null)}
              className="h-7 text-xs text-amber-900"
            >
              Discard
            </Button>
          </div>
        </div>
      )}

      {/* Upload Success Screen vs Main Form */}
      {successRecord ? (
        <UploadSuccessCard
          record={successRecord}
          onCopyScanId={handleCopyScanId}
          onViewDetails={(rec) => setViewingRecord(rec)}
          onUploadAnother={handleUploadAnother}
        />
      ) : (
        <>
          {/* Step 1: Patient Selection */}
          <PatientSelectorCard
            selectedPatient={selectedPatient}
            onSelectPatient={(p) => {
              setSelectedPatient(p);
              if (errors.patient)
                setErrors((prev) => ({ ...prev, patient: undefined }));
            }}
            error={errors.patient}
          />

          {/* Step 2: MRI Scan Information */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white">
                  2
                </span>
                <CardTitle>MRI Scan Information</CardTitle>
              </div>
              <CardDescription className="mt-1">
                Enter acquisition details for this Brain MRI study.
              </CardDescription>
            </CardHeader>

            <CardContent className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#334155]">
                  Scan Type
                </label>
                <Input
                  value="Brain MRI"
                  disabled
                  className="bg-[#F8FAFC] text-xs font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#334155]">
                  MRI Sequence <span className="text-rose-500">*</span>
                </label>
                <select
                  value={sequence}
                  onChange={(e) => setSequence(e.target.value as MriSequence)}
                  className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                >
                  {MRI_SEQUENCES.map((seq) => (
                    <option key={seq} value={seq}>
                      {seq}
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
                  value={scanDate}
                  onChange={(e) => {
                    setScanDate(e.target.value);
                    if (errors.scanDate)
                      setErrors((prev) => ({ ...prev, scanDate: undefined }));
                  }}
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
                  Scan Time <span className="text-rose-500">*</span>
                </label>
                <Input
                  type="time"
                  value={scanTime}
                  onChange={(e) => {
                    setScanTime(e.target.value);
                    if (errors.scanTime)
                      setErrors((prev) => ({ ...prev, scanTime: undefined }));
                  }}
                  className="text-xs"
                />
                {errors.scanTime && (
                  <p className="text-[11px] font-medium text-rose-600">
                    {errors.scanTime}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#334155]">
                  Modality
                </label>
                <Input
                  value="MRI"
                  disabled
                  className="bg-[#F8FAFC] text-xs font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#334155]">
                  Body Region
                </label>
                <Input
                  value="Brain"
                  disabled
                  className="bg-[#F8FAFC] text-xs font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#334155]">
                  Referring Doctor (Optional)
                </label>
                <Input
                  value={referringDoctor}
                  onChange={(e) => setReferringDoctor(e.target.value)}
                  placeholder="e.g. Dr. Elena Vance"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#334155]">
                  Priority <span className="text-rose-500">*</span>
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as ScanPriority)}
                  className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                >
                  {SCAN_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="block text-xs font-medium text-[#334155]">
                  Clinical Indication (Optional)
                </label>
                <Input
                  value={clinicalIndication}
                  onChange={(e) => setClinicalIndication(e.target.value)}
                  placeholder="Brief reason for MRI study..."
                  className="text-xs"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="block text-xs font-medium text-[#334155]">
                  Additional Notes (Optional)
                </label>
                <Input
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="Technical notes for radiologist intake..."
                  className="text-xs"
                />
              </div>
            </CardContent>
          </Card>

          {/* Step 3: MRI File Upload */}
          <MriFileDropzoneCard
            files={files}
            onAddFiles={(newFiles) => {
              setFiles((prev) => [...prev, ...newFiles]);
              if (errors.files)
                setErrors((prev) => ({ ...prev, files: undefined }));
            }}
            onRemoveFile={(id) =>
              setFiles((prev) => prev.filter((f) => f.id !== id))
            }
            onClearAll={() => setFiles([])}
            uploadProgress={uploadProgress}
            error={errors.files}
          />

          {/* Step 4 & 5: Review Summary & Actions */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white">
                  4
                </span>
                <CardTitle>Review Before Upload</CardTitle>
              </div>
              <CardDescription className="mt-1">
                Verify selected patient, sequence details, and MRI files before
                submitting (Step 5).
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <SummaryTile
                  label="Selected Patient ID"
                  value={selectedPatient?.patientId ?? "Not selected"}
                  mono
                />
                <SummaryTile
                  label="Patient Name"
                  value={selectedPatient?.fullName ?? "—"}
                />
                <SummaryTile label="Scan Type" value="Brain MRI" />
                <SummaryTile label="MRI Sequence" value={sequence} />
                <SummaryTile
                  label="Scan Date"
                  value={scanDate ? formatClinicalDate(scanDate) : "—"}
                />
                <SummaryTile label="Priority" value={priority} />
                <SummaryTile
                  label="Total Files"
                  value={`${files.length} file${files.length === 1 ? "" : "s"}`}
                />
                <SummaryTile
                  label="Total File Size"
                  value={formatBytes(totalSizeBytes)}
                />
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/75 px-3 py-2 text-xs text-[#1E3A8A]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                <span>
                  <strong>Demonstration Notice:</strong> Uploading simulates
                  ingestion locally and generates a unique Scan ID. No real
                  clinical validation or external AI processing occurs.
                </span>
              </div>

              <div className="flex flex-col-reverse gap-2.5 border-t border-[#EDF1F7] pt-4 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSaveAsDraft}
                  disabled={isUploading}
                >
                  <Save className="h-4 w-4" />
                  Save as Draft
                </Button>
                <Button
                  type="button"
                  onClick={handleOpenConfirm}
                  disabled={isUploading}
                >
                  <UploadCloud className="h-4 w-4" />
                  {isUploading ? "Uploading..." : "Upload MRI Scan"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Recent Upload History (Latest 5) */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle>Recent Upload History</CardTitle>
            <CardDescription>
              Latest 5 uploads recorded in this local laboratory session (demo).
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/labs/scan-history")}
          >
            View All
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Scan ID</TableHead>
                <TableHead>Patient ID</TableHead>
                <TableHead>Scan Date</TableHead>
                <TableHead>Upload Date</TableHead>
                <TableHead>Number of Files</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentFive.map((rec) => (
                <TableRow key={rec.scanId}>
                  <TableCell className="font-mono text-xs font-semibold text-[#2563EB]">
                    {rec.scanId}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-[#475569]">
                    {rec.patientId}
                  </TableCell>
                  <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                    {formatClinicalDate(rec.scanDate)}
                  </TableCell>
                  <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                    {rec.uploadDateTime}
                  </TableCell>
                  <TableCell className="tabular-nums text-xs font-medium text-[#172033]">
                    {rec.fileCount}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        rec.status === "Completed"
                          ? "success"
                          : rec.status === "AI Processing"
                            ? "default"
                            : rec.status === "Uploaded"
                              ? "success"
                              : "warning"
                      }
                    >
                      {rec.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setViewingRecord(rec)}
                      className="h-7 px-2.5 text-xs"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Confirm Upload Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle>Confirm MRI Scan Upload</DialogTitle>
            <DialogDescription>
              Review the details below before starting the simulated local
              upload.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] p-3.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Patient</span>
              <span className="font-semibold text-[#172033]">
                {selectedPatient?.fullName} ({selectedPatient?.patientId})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Sequence</span>
              <span className="font-semibold text-[#172033]">{sequence}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Priority</span>
              <span className="font-semibold text-[#172033]">{priority}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Files</span>
              <span className="tabular-nums font-semibold text-[#172033]">
                {files.length} ({formatBytes(totalSizeBytes)})
              </span>
            </div>
            <div className="flex justify-between border-t border-[#E5E9F2] pt-2">
              <span className="text-[#64748B]">Next Stage</span>
              <span className="font-semibold text-[#2563EB]">
                AI Processing
              </span>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmUpload}>
              <UploadCloud className="h-4 w-4" />
              Confirm &amp; Upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Help Instructions Dialog */}
      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-[#2563EB]" />
              Upload Instructions (Demo)
            </DialogTitle>
            <DialogDescription>
              Follow these steps to simulate uploading a Brain MRI study.
            </DialogDescription>
          </DialogHeader>
          <ol className="list-decimal space-y-2 pl-5 text-xs leading-relaxed text-[#334155]">
            <li>Search and select an existing patient record by ID or name.</li>
            <li>Choose the MRI sequence, scan date/time, and priority.</li>
            <li>
              Drag &amp; drop or browse supported files (.dcm, .zip, .nii,
              .nii.gz).
            </li>
            <li>Review the summary card, then save a draft or submit.</li>
            <li>
              Copy the generated Scan ID or open Scan History to verify local
              updates.
            </li>
          </ol>
          <DialogFooter>
            <Button size="sm" onClick={() => setHelpOpen(false)}>
              Got it
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Scan Details Modal */}
      <Dialog
        open={Boolean(viewingRecord)}
        onOpenChange={(open) => {
          if (!open) setViewingRecord(null);
        }}
      >
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="font-mono">
              {viewingRecord?.scanId}
            </DialogTitle>
            <DialogDescription>
              Upload record summary (frontend demo data).
            </DialogDescription>
          </DialogHeader>
          {viewingRecord && (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <SummaryTile
                  label="Patient ID"
                  value={viewingRecord.patientId}
                  mono
                />
                <SummaryTile
                  label="Patient Name"
                  value={viewingRecord.patientName}
                />
                <SummaryTile label="Sequence" value={viewingRecord.sequence} />
                <SummaryTile label="Priority" value={viewingRecord.priority} />
                <SummaryTile
                  label="Scan Date"
                  value={formatClinicalDate(viewingRecord.scanDate)}
                />
                <SummaryTile
                  label="Upload Time"
                  value={viewingRecord.uploadDateTime}
                />
                <SummaryTile
                  label="Files"
                  value={`${viewingRecord.fileCount} (${viewingRecord.totalSizeDisplay})`}
                />
                <SummaryTile
                  label="Next Stage"
                  value={viewingRecord.nextStage}
                />
              </div>
              {viewingRecord.fileNames.length > 0 && (
                <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] p-3">
                  <p className="text-[11px] font-semibold text-[#64748B]">
                    Attached Files
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#334155]">
                    {viewingRecord.fileNames.join(", ")}
                  </p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button size="sm" onClick={() => setViewingRecord(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SummaryTile({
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
        className={`mt-0.5 truncate text-xs font-semibold text-[#172033] ${mono ? "font-mono" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}
