import type {
  ExistingPatient,
  LabUploadRecord,
  MriSequence,
  ScanPriority,
} from "@/types/labsUpload";

export const MRI_SEQUENCES: MriSequence[] = [
  "T1",
  "T2",
  "FLAIR",
  "DWI",
  "ADC",
  "T1 Contrast",
];

export const SCAN_PRIORITIES: ScanPriority[] = ["Normal", "High", "Urgent"];

export const EXISTING_PATIENTS: ExistingPatient[] = [
  {
    patientId: "PT-10482",
    fullName: "Claire Henderson",
    age: 42,
    gender: "Female",
    medicalRecordId: "MRN-884012",
  },
  {
    patientId: "PT-10479",
    fullName: "Robert Alvarez",
    age: 55,
    gender: "Male",
    medicalRecordId: "MRN-883941",
  },
  {
    patientId: "PT-10475",
    fullName: "Meera Krishnan",
    age: 38,
    gender: "Female",
    medicalRecordId: "MRN-883804",
  },
  {
    patientId: "PT-10471",
    fullName: "Thomas O'Connor",
    age: 61,
    gender: "Male",
    medicalRecordId: "MRN-883715",
  },
  {
    patientId: "PT-10468",
    fullName: "Natalie Wong",
    age: 36,
    gender: "Female",
    medicalRecordId: "MRN-883620",
  },
  {
    patientId: "PT-10464",
    fullName: "Jason Patel",
    age: 49,
    gender: "Male",
    medicalRecordId: "MRN-883519",
  },
  {
    patientId: "PT-10459",
    fullName: "Rachel Green",
    age: 33,
    gender: "Female",
    medicalRecordId: "MRN-883408",
  },
  {
    patientId: "PT-10452",
    fullName: "Kevin Morales",
    age: 64,
    gender: "Male",
    medicalRecordId: "MRN-883295",
  },
];

export const INITIAL_UPLOAD_HISTORY: LabUploadRecord[] = [
  {
    scanId: "SCN-2026-0248",
    patientId: "PT-10482",
    patientName: "Claire Henderson",
    scanType: "Brain MRI",
    sequence: "FLAIR",
    scanDate: "2026-12-23",
    uploadDateTime: "Dec 23, 2026 · 19:38",
    priority: "High",
    fileCount: 144,
    totalSizeDisplay: "184.2 MB",
    status: "AI Processing",
    nextStage: "AI Processing",
    clinicalIndication: "Routine follow-up MRI study (demo).",
    referringDoctor: "Dr. Elena Vance",
    additionalNotes: "Demo seed record.",
    fileNames: ["series_flair_001.dcm", "series_flair_002.dcm"],
  },
  {
    scanId: "SCN-2026-0247",
    patientId: "PT-10479",
    patientName: "Robert Alvarez",
    scanType: "Brain MRI",
    sequence: "T1 Contrast",
    scanDate: "2026-12-23",
    uploadDateTime: "Dec 23, 2026 · 19:08",
    priority: "Urgent",
    fileCount: 128,
    totalSizeDisplay: "162.4 MB",
    status: "Uploaded",
    nextStage: "AI Processing",
    clinicalIndication: "Contrast evaluation study (demo).",
    referringDoctor: "Dr. Marcus Reid",
    additionalNotes: "",
    fileNames: ["brain_t1c_study.zip"],
  },
  {
    scanId: "SCN-2026-0246",
    patientId: "PT-10475",
    patientName: "Meera Krishnan",
    scanType: "Brain MRI",
    sequence: "DWI",
    scanDate: "2026-12-23",
    uploadDateTime: "Dec 23, 2026 · 18:48",
    priority: "Normal",
    fileCount: 96,
    totalSizeDisplay: "121.0 MB",
    status: "AI Processing",
    nextStage: "AI Processing",
    clinicalIndication: "",
    referringDoctor: "",
    additionalNotes: "",
    fileNames: ["dwi_volume.nii.gz"],
  },
  {
    scanId: "SCN-2026-0244",
    patientId: "PT-10468",
    patientName: "Natalie Wong",
    scanType: "Brain MRI",
    sequence: "FLAIR",
    scanDate: "2026-12-22",
    uploadDateTime: "Dec 22, 2026 · 17:40",
    priority: "Normal",
    fileCount: 152,
    totalSizeDisplay: "198.1 MB",
    status: "Completed",
    nextStage: "Radiologist Review",
    clinicalIndication: "Baseline brain imaging (demo).",
    referringDoctor: "Dr. Priya Nair",
    additionalNotes: "",
    fileNames: ["flair_axial_bundle.zip"],
  },
  {
    scanId: "SCN-2026-0243",
    patientId: "PT-10464",
    patientName: "Jason Patel",
    scanType: "Brain MRI",
    sequence: "T2",
    scanDate: "2026-12-22",
    uploadDateTime: "Dec 22, 2026 · 16:08",
    priority: "Normal",
    fileCount: 140,
    totalSizeDisplay: "176.5 MB",
    status: "Completed",
    nextStage: "Radiologist Review",
    clinicalIndication: "",
    referringDoctor: "",
    additionalNotes: "Verified complete DICOM archive.",
    fileNames: ["t2_brain_series.dcm"],
  },
];

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  );
  return `${(bytes / Math.pow(1024, idx)).toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}
