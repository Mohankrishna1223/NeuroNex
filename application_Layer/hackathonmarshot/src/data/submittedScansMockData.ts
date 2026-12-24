import { EXISTING_PATIENTS } from "@/data/labsUploadMockData";
import type { MriSequence, ScanPriority } from "@/types/labsUpload";

export type SubReviewStatus =
  | "Awaiting Assignment"
  | "Assigned"
  | "Under Review"
  | "Review Completed";

export type SubReportStatus =
  | "Not Created"
  | "Draft"
  | "Pending Finalization"
  | "Finalized";

export interface SubmissionTimelineEvent {
  label: string;
  timestamp: string;
}

export interface SubmittedScanRecord {
  submissionId: string;
  scanId: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  scanType: string;
  sequence: MriSequence;
  scanDate: string;
  uploadDate: string;
  submissionDateIso: string;
  submissionDateTime: string;
  submittingLab: string;
  labStaffName: string;
  assignedRadiologist: string | null;
  radiologistId: string | null;
  assignmentDate: string | null;
  reviewStatus: SubReviewStatus;
  reportId: string | null;
  reportStatus: SubReportStatus;
  reportFinalizationDate: string | null;
  priority: ScanPriority;
  fileCount: number;
  totalSizeDisplay: string;
  timeline: SubmissionTimelineEvent[];
}

export interface SubmissionNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  scanId: string;
  unread: boolean;
  tone: "info" | "success" | "warning";
}

const RADIOLOGISTS = [
  { id: "RAD-2041", name: "Dr. Elena Vance" },
  { id: "RAD-2042", name: "Dr. Marcus Reid" },
  { id: "RAD-2043", name: "Dr. Priya Nair" },
  { id: "RAD-2044", name: "Dr. Hannah Lin" },
  { id: "RAD-2045", name: "Dr. Arjun Mehta" },
];

export function buildSubmittedScans(): SubmittedScanRecord[] {
  const sequences: MriSequence[] = [
    "FLAIR",
    "T1 Contrast",
    "T2",
    "DWI",
    "T1",
    "ADC",
  ];
  const priorities: ScanPriority[] = ["High", "Urgent", "Normal"];

  const rows: SubmittedScanRecord[] = [];
  for (let i = 0; i < 20; i++) {
    const scanNum = 248 - i;
    const subNum = 400 - i;
    const scanId = `SCN-2026-${String(scanNum).padStart(4, "0")}`;
    const submissionId = `SUB-2026-${String(subNum).padStart(4, "0")}`;
    const pt = EXISTING_PATIENTS[i % EXISTING_PATIENTS.length];
    const seq = sequences[i % sequences.length];
    const day = Math.max(1, 23 - Math.floor(i * 0.9));
    const dayPad = String(day).padStart(2, "0");
    const dateStr = `2026-12-${dayPad}`;
    const hour = String(19 - (i % 9)).padStart(2, "0");
    const min = String((45 + i * 5) % 60).padStart(2, "0");
    const subDisplay = `Dec ${dayPad}, 2026 · ${hour}:${min}`;
    const uploadDisplay = `Dec ${dayPad}, 2026 · ${String(Math.max(8, Number(hour) - 1)).padStart(2, "0")}:${min}`;

    // Mutually exclusive distribution across the 20 demo records
    let reviewStatus: SubReviewStatus = "Review Completed";
    let reportStatus: SubReportStatus = "Finalized";
    let rad: { id: string; name: string } | null =
      RADIOLOGISTS[i % RADIOLOGISTS.length];
    let assignmentDate: string | null = subDisplay;
    let reportId: string | null = `RPT-${4421 - i}`;
    let reportFinalizationDate: string | null = `Dec ${dayPad}, 2026`;

    const timeline: SubmissionTimelineEvent[] = [
      { label: "MRI uploaded", timestamp: uploadDisplay },
      { label: "AI processing completed", timestamp: uploadDisplay },
      { label: "Scan submitted", timestamp: subDisplay },
    ];

    if (i === 1 || i === 7 || i === 14) {
      reviewStatus = "Awaiting Assignment";
      reportStatus = "Not Created";
      rad = null;
      assignmentDate = null;
      reportId = null;
      reportFinalizationDate = null;
    } else if (i === 5 || i === 11 || i === 16) {
      reviewStatus = "Assigned";
      reportStatus = "Not Created";
      reportId = null;
      reportFinalizationDate = null;
      timeline.push({ label: "Radiologist assigned", timestamp: subDisplay });
    } else if (i === 0 || i === 8 || i === 12 || i === 17) {
      reviewStatus = "Under Review";
      reportStatus = "Draft";
      reportFinalizationDate = null;
      timeline.push(
        { label: "Radiologist assigned", timestamp: subDisplay },
        { label: "Review started", timestamp: subDisplay }
      );
    } else if (i === 3 || i === 10) {
      reviewStatus = "Review Completed";
      reportStatus = "Pending Finalization";
      reportFinalizationDate = null;
      timeline.push(
        { label: "Radiologist assigned", timestamp: subDisplay },
        { label: "Review started", timestamp: subDisplay },
        { label: "Review completed", timestamp: subDisplay }
      );
    } else {
      timeline.push(
        { label: "Radiologist assigned", timestamp: subDisplay },
        { label: "Review started", timestamp: subDisplay },
        { label: "Review completed", timestamp: subDisplay },
        { label: "Report finalized", timestamp: `Dec ${dayPad}, 2026` }
      );
    }

    rows.push({
      submissionId,
      scanId,
      patientId: pt.patientId,
      patientName: pt.fullName,
      patientAge: pt.age,
      patientGender: pt.gender,
      scanType: `Brain MRI · ${seq}`,
      sequence: seq,
      scanDate: dateStr,
      uploadDate: uploadDisplay,
      submissionDateIso: `${dateStr}T${hour}:${min}:00`,
      submissionDateTime: subDisplay,
      submittingLab: "Central Imaging Lab A (LAB-1001)",
      labStaffName: "Ananya Sharma",
      assignedRadiologist: rad?.name ?? null,
      radiologistId: rad?.id ?? null,
      assignmentDate,
      reviewStatus,
      reportId,
      reportStatus,
      reportFinalizationDate,
      priority: priorities[i % priorities.length],
      fileCount: 96 + (i % 6) * 12,
      totalSizeDisplay: `${(124 + (i % 7) * 12.5).toFixed(1)} MB`,
      timeline,
    });
  }

  return rows;
}

export const INITIAL_SUBMISSION_NOTIFICATIONS: SubmissionNotification[] = [
  {
    id: "sn-1",
    title: "Report finalized",
    message: "Dr. Elena Vance finalized report RPT-4419 for SCN-2026-0244.",
    time: "18 min ago",
    scanId: "SCN-2026-0244",
    unread: true,
    tone: "success",
  },
  {
    id: "sn-2",
    title: "Submission requires attention",
    message: "SCN-2026-0247 is still awaiting radiologist assignment.",
    time: "42 min ago",
    scanId: "SCN-2026-0247",
    unread: true,
    tone: "warning",
  },
  {
    id: "sn-3",
    title: "Review started",
    message: "Dr. Priya Nair started reviewing SCN-2026-0248.",
    time: "1 hr ago",
    scanId: "SCN-2026-0248",
    unread: true,
    tone: "info",
  },
  {
    id: "sn-4",
    title: "Radiologist assigned",
    message: "SCN-2026-0243 assigned to Dr. Marcus Reid.",
    time: "2 hrs ago",
    scanId: "SCN-2026-0243",
    unread: false,
    tone: "info",
  },
  {
    id: "sn-5",
    title: "Review completed",
    message: "Dr. Arjun Mehta completed review for SCN-2026-0238.",
    time: "5 hrs ago",
    scanId: "SCN-2026-0238",
    unread: false,
    tone: "success",
  },
  {
    id: "sn-6",
    title: "Scan successfully submitted",
    message: "SCN-2026-0240 entered the radiologist routing queue.",
    time: "1 day ago",
    scanId: "SCN-2026-0240",
    unread: false,
    tone: "success",
  },
];
