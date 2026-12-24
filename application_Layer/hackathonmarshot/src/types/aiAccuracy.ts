export type AccuracyDateRange = "7D" | "30D" | "90D";
export type AccuracyModelFilter =
  | "All"
  | "mri-seg-v2.4.1"
  | "mri-seg-v2.4.0"
  | "mri-seg-v2.3.2";
export type EvaluationDatasetFilter =
  | "All"
  | "None Supplied"
  | "Pending Ground-Truth Set";
export type EvaluationStatusFilter = "All" | "Not Evaluated" | "Pending Setup";

export interface ReliabilityTrendPoint {
  label: string;
  successful: number;
  failed: number;
  successRatePct: number;
  avgDurationSec: number;
}

export interface RangeReliabilitySnapshot {
  totalRequests: number;
  successful: number;
  failed: number;
  pending: number;
  avgDurationSec: number;
  trends: ReliabilityTrendPoint[];
}

export interface AccuracyModelRow {
  modelName: string;
  version: Exclude<AccuracyModelFilter, "All">;
  totalRequests: number;
  successfulProcessing: number;
  failedProcessing: number;
  avgProcessingTimeSec: number;
  validatedAccuracy: "Not Available";
  validationDataset: string;
  evaluationStatus: "Not Evaluated" | "Pending Setup";
}

export interface EvaluationDatasetMeta {
  id: string;
  datasetName: string;
  validationSamples: number;
  groundTruthAvailability: "Not Available" | "Required";
  expertVerificationStatus: "Not Verified" | "Pending Verification";
  evaluationDate: string;
  modelVersionEvaluated: string;
  evaluationStatus: "Not Evaluated" | "Pending Setup";
  notes: string;
}
