export type LogProcessingStatus =
  | "Successful"
  | "Failed"
  | "Pending"
  | "Processing";

export type LogDateRange = "All" | "Today" | "7D" | "30D" | "90D";
export type LogModelVersion =
  | "mri-seg-v2.4.1"
  | "mri-seg-v2.4.0"
  | "mri-seg-v2.3.2";
export type LogScanType =
  | "Brain MRI"
  | "T1-weighted"
  | "T2-weighted"
  | "FLAIR"
  | "DWI";

export interface PredictionEventStep {
  label: string;
  timestamp: string;
  status: "completed" | "failed" | "pending" | "active";
  detail: string;
}

export interface PredictionLogRecord {
  predictionId: string;
  scanId: string;
  patientId: string;
  modelName: string;
  modelVersion: LogModelVersion;
  modelStatus: "Active" | "Previous" | "Deprecated";
  scanType: LogScanType;
  predictionDateIso: string; // e.g. "2026-12-23T19:42:00"
  predictionDateDisplay: string; // e.g. "Dec 23, 2026 · 19:42"
  rangeBuckets: Exclude<LogDateRange, "All">[];
  processingDurationSec: number | null;
  confidenceScore: number | null;
  flaggedSlices: number | null;
  totalSlices: number;
  facility: string;
  uploadedBy: string;
  processingStatus: LogProcessingStatus;
  processingEnvironment: string;
  outputSummary: string;
  startedAt: string;
  completedAt: string | null;
  executionResult: string;
  failureReason: string | null;
  timeline: PredictionEventStep[];
}

export type SortField =
  | "predictionId"
  | "scanId"
  | "patientId"
  | "predictionDateIso"
  | "processingDurationSec"
  | "confidenceScore"
  | "processingStatus";

export type SortDirection = "asc" | "desc";
