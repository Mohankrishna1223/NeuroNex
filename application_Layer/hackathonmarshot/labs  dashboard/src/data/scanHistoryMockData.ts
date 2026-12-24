import { EXISTING_PATIENTS } from "@/data/labsUploadMockData";
import type { LabUploadRecord, MriSequence, ScanPriority } from "@/types/labsUpload";

export type HistoryAiStatus = "Uploaded" | "Processing" | "Completed" | "Failed";
export type HistorySubmissionStatus =
  | "Not Submitted"
  | "Submitted"
  | "Awaiting Review"
  | "Review Completed";

export interface ScanHistoryItem {
  scanId: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  medicalRecordId: string;
  scanType: string;
  sequence: MriSequence;
  scanDate: string; // YYYY-MM-DD
  uploadDateIso: string;
  uploadDateTime: string;
  fileCount: number;
  totalSizeDisplay: string;
  fileFormats: string[];
  fileNames: string[];
  uploadStatus: "Uploaded";
  aiStatus: HistoryAiStatus;
  processingStarted: string | null;
  processingCompleted: string | null;
  processingDuration: string | null;
  errorMessage: string | null;
  submissionStatus: HistorySubmissionStatus;
  assignedRadiologist: string | null;
  submissionDate: string | null;
  reviewStatus: string;
  priority: ScanPriority;
  clinicalIndication: string;
}

const RADIOLOGISTS = [
  "Dr. Priya Nair",
  "Dr. Elena Vance",
  "Dr. Marcus Reid",
  "Dr. Hannah Lin",
  "Dr. Arjun Mehta",
];

function patientFor(idx: number) {
  return EXISTING_PATIENTS[idx % EXISTING_PATIENTS.length];
}

export function buildInitialHistoryItems(): ScanHistoryItem[] {
  const sequences: MriSequence[] = [
    "FLAIR",
    "T1 Contrast",
    "DWI",
    "T1",
    "T2",
    "ADC",
  ];
  const priorities: ScanPriority[] = ["High", "Urgent", "Normal"];

  const items: ScanHistoryItem[] = [];
  for (let i = 0; i < 20; i++) {
    const num = 248 - i;
    const scanId = `SCN-2026-${String(num).padStart(4, "0")}`;
    const pt = patientFor(i);
    const seq = sequences[i % sequences.length];
    const day = Math.max(1, 23 - Math.floor(i * 0.9));
    const dateStr = `2026-12-${String(day).padStart(2, "0")}`;
    const hour = String(19 - (i % 10)).padStart(2, "0");
    const min = String((38 + i * 7) % 60).padStart(2, "0");
    const displayDate = `Dec ${String(day).padStart(2, "0")}, 2026 · ${hour}:${min}`;

    let aiStatus: HistoryAiStatus = "Completed";
    let submissionStatus: HistorySubmissionStatus = "Review Completed";
    let errorMessage: string | null = null;
    let assignedRadiologist: string | null = RADIOLOGISTS[i % RADIOLOGISTS.length];
    let submissionDate: string | null = `Dec ${String(day).padStart(2, "0")}, 2026`;
    let reviewStatus = "Review Completed";
    let duration: string | null = `${(4.1 + (i % 5) * 0.3).toFixed(1)}s`;
    let started: string | null = `${dateStr} ${hour}:${min}`;
    let completed: string | null = `${dateStr} ${hour}:${min}`;

    if (i === 1) {
      aiStatus = "Completed";
      submissionStatus = "Not Submitted";
      assignedRadiologist = null;
      submissionDate = null;
      reviewStatus = "Ready to Submit";
    } else if (i === 2 || i === 6) {
      aiStatus = "Processing";
      submissionStatus = "Not Submitted";
      assignedRadiologist = null;
      submissionDate = null;
      reviewStatus = "Pending AI";
      completed = null;
      duration = null;
    } else if (i === 3 || i === 13) {
      aiStatus = "Failed";
      submissionStatus = "Not Submitted";
      assignedRadiologist = null;
      submissionDate = null;
      reviewStatus = "Blocked (AI Failed)";
      errorMessage =
        i === 3
          ? "DICOM header mismatch: missing SliceThickness tag in series 42–48 (demo)."
          : "Simulated worker timeout while normalizing slice archive.";
    } else if (i === 5 || i === 9 || i === 15) {
      aiStatus = "Completed";
      submissionStatus = "Awaiting Review";
      reviewStatus = "Awaiting Review";
    } else if (i === 8 || i === 12) {
      aiStatus = "Completed";
      submissionStatus = "Submitted";
      reviewStatus = "Under Review";
    } else if (i === 10 || i === 17) {
      aiStatus = "Uploaded";
      submissionStatus = "Not Submitted";
      assignedRadiologist = null;
      submissionDate = null;
      reviewStatus = "Awaiting AI";
      started = null;
      completed = null;
      duration = null;
    }

    items.push({
      scanId,
      patientId: pt.patientId,
      patientName: pt.fullName,
      patientAge: pt.age,
      patientGender: pt.gender,
      medicalRecordId: pt.medicalRecordId,
      scanType: `Brain MRI · ${seq}`,
      sequence: seq,
      scanDate: dateStr,
      uploadDateIso: `${dateStr}T${hour}:${min}:00`,
      uploadDateTime: displayDate,
      fileCount: 96 + (i % 6) * 12,
      totalSizeDisplay: `${(121 + (i % 7) * 14.3).toFixed(1)} MB`,
      fileFormats: i % 3 === 0 ? ["DICOM (.dcm)"] : i % 3 === 1 ? ["ZIP (DICOM)"] : ["NIfTI (.nii.gz)"],
      fileNames:
        i % 3 === 0
          ? [`${scanId.toLowerCase()}_s01.dcm`, `${scanId.toLowerCase()}_s02.dcm`]
          : i % 3 === 1
            ? [`${scanId.toLowerCase()}_bundle.zip`]
            : [`${scanId.toLowerCase()}_volume.nii.gz`],
      uploadStatus: "Uploaded",
      aiStatus,
      processingStarted: started,
      processingCompleted: completed,
      processingDuration: duration,
      errorMessage,
      submissionStatus,
      assignedRadiologist,
      submissionDate,
      reviewStatus,
      priority: priorities[i % priorities.length],
      clinicalIndication: "Illustrative demo clinical indication (not real patient data).",
    });
  }
  return items;
}

export function mapUploadedRecordToHistory(rec: LabUploadRecord): ScanHistoryItem {
  const pt = EXISTING_PATIENTS.find((p) => p.patientId === rec.patientId);
  const aiStatus: HistoryAiStatus =
    rec.status === "Completed"
      ? "Completed"
      : rec.status === "AI Processing"
        ? "Processing"
        : "Uploaded";
  return {
    scanId: rec.scanId,
    patientId: rec.patientId,
    patientName: rec.patientName,
    patientAge: pt?.age ?? 0,
    patientGender: pt?.gender ?? "Not specified",
    medicalRecordId: pt?.medicalRecordId ?? "—",
    scanType: `${rec.scanType} · ${rec.sequence}`,
    sequence: rec.sequence,
    scanDate: rec.scanDate,
    uploadDateIso: `${rec.scanDate}T20:00:00`,
    uploadDateTime: rec.uploadDateTime,
    fileCount: rec.fileCount,
    totalSizeDisplay: rec.totalSizeDisplay,
    fileFormats: ["Demo Upload Asset"],
    fileNames: rec.fileNames,
    uploadStatus: "Uploaded",
    aiStatus,
    processingStarted: aiStatus !== "Uploaded" ? rec.uploadDateTime : null,
    processingCompleted: aiStatus === "Completed" ? rec.uploadDateTime : null,
    processingDuration: aiStatus === "Completed" ? "4.5s" : null,
    errorMessage: null,
    submissionStatus: rec.status === "Completed" ? "Submitted" : "Not Submitted",
    assignedRadiologist: null,
    submissionDate: null,
    reviewStatus: rec.nextStage,
    priority: rec.priority,
    clinicalIndication:
      rec.clinicalIndication || "No optional clinical indication supplied.",
  };
}
