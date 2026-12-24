export type MriSequence =
  | "T1"
  | "T2"
  | "FLAIR"
  | "DWI"
  | "ADC"
  | "T1 Contrast";

export type ScanPriority = "Normal" | "High" | "Urgent";

export interface ExistingPatient {
  patientId: string;
  fullName: string;
  age: number;
  gender: string;
  medicalRecordId: string;
}

export interface SelectedMriFileMeta {
  id: string;
  name: string;
  sizeBytes: number;
  sizeDisplay: string;
  format: string;
}

export interface UploadDraft {
  id: string;
  savedAt: string;
  patientId: string;
  sequence: MriSequence;
  scanDate: string;
  scanTime: string;
  clinicalIndication: string;
  referringDoctor: string;
  priority: ScanPriority;
  additionalNotes: string;
  files: SelectedMriFileMeta[];
}

export interface LabUploadRecord {
  scanId: string;
  patientId: string;
  patientName: string;
  scanType: string;
  sequence: MriSequence;
  scanDate: string; // YYYY-MM-DD
  uploadDateTime: string;
  priority: ScanPriority;
  fileCount: number;
  totalSizeDisplay: string;
  status: "Uploaded" | "AI Processing" | "Completed" | "Draft";
  nextStage: string;
  clinicalIndication: string;
  referringDoctor: string;
  additionalNotes: string;
  fileNames: string[];
}
