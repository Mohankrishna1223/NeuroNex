import type {
  AccuracyDateRange,
  AccuracyModelFilter,
  AccuracyModelRow,
  EvaluationDatasetFilter,
  EvaluationDatasetMeta,
  RangeReliabilitySnapshot,
} from "@/types/aiAccuracy";

export const ACCURACY_RANGE_OPTIONS: {
  value: AccuracyDateRange;
  label: string;
}[] = [
  { value: "7D", label: "Last 7 Days" },
  { value: "30D", label: "Last 30 Days" },
  { value: "90D", label: "Last 90 Days" },
];

export const ACCURACY_MODEL_OPTIONS: {
  value: AccuracyModelFilter;
  label: string;
}[] = [
  { value: "All", label: "All Model Versions" },
  { value: "mri-seg-v2.4.1", label: "mri-seg-v2.4.1" },
  { value: "mri-seg-v2.4.0", label: "mri-seg-v2.4.0" },
  { value: "mri-seg-v2.3.2", label: "mri-seg-v2.3.2" },
];

export const ACCURACY_DATASET_OPTIONS: {
  value: EvaluationDatasetFilter;
  label: string;
}[] = [
  { value: "All", label: "All Evaluation Datasets" },
  { value: "None Supplied", label: "No Ground-Truth Dataset" },
  { value: "Pending Ground-Truth Set", label: "Pending Ground-Truth Set (Demo)" },
];

/**
 * Exact baseline totals for default 7D / All:
 * Total Requests: 1,248 | Successful: 1,203 | Failed: 25 | Pending: 20
 * Completed (denominator) = 1,203 + 25 = 1,228
 * Processing Success Rate = (1,203 / 1,228) * 100 = 97.96% -> 98.0%
 */
export const RELIABILITY_SNAPSHOTS: Record<
  AccuracyDateRange,
  RangeReliabilitySnapshot
> = {
  "7D": {
    totalRequests: 1248,
    successful: 1203,
    failed: 25,
    pending: 20,
    avgDurationSec: 4.8,
    trends: [
      { label: "Dec 17", successful: 164, failed: 4, successRatePct: 97.6, avgDurationSec: 4.9 },
      { label: "Dec 18", successful: 170, failed: 3, successRatePct: 98.3, avgDurationSec: 4.7 },
      { label: "Dec 19", successful: 167, failed: 5, successRatePct: 97.1, avgDurationSec: 5.2 },
      { label: "Dec 20", successful: 179, failed: 2, successRatePct: 98.9, avgDurationSec: 4.5 },
      { label: "Dec 21", successful: 166, failed: 4, successRatePct: 97.6, avgDurationSec: 4.8 },
      { label: "Dec 22", successful: 175, failed: 3, successRatePct: 98.3, avgDurationSec: 4.9 },
      { label: "Dec 23", successful: 182, failed: 4, successRatePct: 97.8, avgDurationSec: 4.6 },
    ],
  },
  "30D": {
    totalRequests: 4862,
    successful: 4674,
    failed: 108,
    pending: 80,
    avgDurationSec: 5.0,
    trends: [
      { label: "Nov 26", successful: 642, failed: 16, successRatePct: 97.6, avgDurationSec: 5.3 },
      { label: "Dec 01", successful: 661, failed: 15, successRatePct: 97.8, avgDurationSec: 5.1 },
      { label: "Dec 06", successful: 658, failed: 18, successRatePct: 97.3, avgDurationSec: 5.2 },
      { label: "Dec 11", successful: 672, failed: 14, successRatePct: 98.0, avgDurationSec: 4.9 },
      { label: "Dec 16", successful: 684, failed: 15, successRatePct: 97.9, avgDurationSec: 4.8 },
      { label: "Dec 20", successful: 678, failed: 14, successRatePct: 98.0, avgDurationSec: 4.9 },
      { label: "Dec 23", successful: 679, failed: 16, successRatePct: 97.7, avgDurationSec: 4.7 },
    ],
  },
  "90D": {
    totalRequests: 14210,
    successful: 13618,
    failed: 342,
    pending: 250,
    avgDurationSec: 5.2,
    trends: [
      { label: "Oct W1", successful: 1742, failed: 51, successRatePct: 97.2, avgDurationSec: 5.8 },
      { label: "Oct W3", successful: 1824, failed: 48, successRatePct: 97.4, avgDurationSec: 5.6 },
      { label: "Nov W1", successful: 1896, failed: 44, successRatePct: 97.7, avgDurationSec: 5.4 },
      { label: "Nov W3", successful: 1962, failed: 42, successRatePct: 97.9, avgDurationSec: 5.2 },
      { label: "Dec W1", successful: 2018, failed: 39, successRatePct: 98.1, avgDurationSec: 5.0 },
      { label: "Dec W2", successful: 2064, failed: 38, successRatePct: 98.2, avgDurationSec: 4.9 },
      { label: "Dec W3", successful: 2112, failed: 36, successRatePct: 98.3, avgDurationSec: 4.8 },
    ],
  },
};

export const ACCURACY_MODEL_ROWS: AccuracyModelRow[] = [
  {
    modelName: "NeuroAssist SegCore",
    version: "mri-seg-v2.4.1",
    totalRequests: 742,
    successfulProcessing: 721,
    failedProcessing: 11,
    avgProcessingTimeSec: 4.5,
    validatedAccuracy: "Not Available",
    validationDataset: "None Supplied",
    evaluationStatus: "Not Evaluated",
  },
  {
    modelName: "NeuroAssist SegCore",
    version: "mri-seg-v2.4.0",
    totalRequests: 384,
    successfulProcessing: 366,
    failedProcessing: 9,
    avgProcessingTimeSec: 5.1,
    validatedAccuracy: "Not Available",
    validationDataset: "Pending Ground-Truth Set",
    evaluationStatus: "Pending Setup",
  },
  {
    modelName: "NeuroAssist SegCore",
    version: "mri-seg-v2.3.2",
    totalRequests: 122,
    successfulProcessing: 116,
    failedProcessing: 5,
    avgProcessingTimeSec: 5.9,
    validatedAccuracy: "Not Available",
    validationDataset: "None Supplied",
    evaluationStatus: "Not Evaluated",
  },
];

export const EVALUATION_DATASET_RECORDS: EvaluationDatasetMeta[] = [
  {
    id: "ds-1",
    datasetName: "Clinical Validation Cohort A (Demo Placeholder)",
    validationSamples: 0,
    groundTruthAvailability: "Not Available",
    expertVerificationStatus: "Pending Verification",
    evaluationDate: "Not Scheduled",
    modelVersionEvaluated: "mri-seg-v2.4.1",
    evaluationStatus: "Not Evaluated",
    notes:
      "Illustrative placeholder only. No real patient MRI scans or expert-verified labels are currently attached.",
  },
  {
    id: "ds-2",
    datasetName: "Pending Ground-Truth Set (Demo Placeholder)",
    validationSamples: 0,
    groundTruthAvailability: "Required",
    expertVerificationStatus: "Not Verified",
    evaluationDate: "Not Evaluated",
    modelVersionEvaluated: "mri-seg-v2.4.0",
    evaluationStatus: "Pending Setup",
    notes:
      "Awaiting blinded radiologist reference annotations before clinical metrics can be computed.",
  },
];
