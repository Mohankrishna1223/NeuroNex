export type AnalyticsDateRange = "Today" | "7D" | "30D" | "90D";
export type AnalyticsModelFilter = "All" | "mri-seg-v2.4.1" | "mri-seg-v2.4.0" | "mri-seg-v2.3.2";
export type AnalyticsScanType = "Brain MRI" | "T1-weighted" | "T2-weighted" | "FLAIR" | "DWI";
export type AnalyticsStatus = "Successfully Processed" | "Failed" | "Pending";

export interface AnalyticsKpiCardData {
  id: string;
  label: string;
  value: string;
  comparison: string;
  trend: "up" | "down" | "neutral";
  trendTone: "success" | "warning" | "danger" | "info";
  iconKey:
    | "total"
    | "success"
    | "failed"
    | "pending"
    | "time"
    | "confidence";
}

export interface AnalyticsTrendPoint {
  label: string;
  successful: number;
  failed: number;
  pending: number;
}

export interface ProcessingTimeDayPoint {
  day: string;
  avgSec: number;
  fastestSec: number;
  slowestSec: number;
}

export interface ConfidenceBucket {
  range: string;
  count: number;
}

export interface ScanTypeAnalyticsItem {
  scanType: AnalyticsScanType;
  total: number;
  percentage: number;
  successful: number;
  failed: number;
  pending: number;
}

export interface ModelComparisonRow {
  modelName: string;
  version: string;
  totalPredictions: number;
  successfulProcessing: number;
  failedProcessing: number;
  avgProcessingTimeSec: number;
  avgConfidenceScore: number;
  status: "Active" | "Previous" | "Deprecated";
}

export interface AiAnalyticsRecord {
  predictionId: string;
  scanId: string;
  modelName: string;
  modelVersion: Exclude<AnalyticsModelFilter, "All">;
  scanType: AnalyticsScanType;
  predictionDate: string;
  rangeBucket: AnalyticsDateRange[];
  processingDurationSec: number | null;
  confidenceScore: number | null;
  processingStatus: AnalyticsStatus;
  computeNode: string;
  pipelineSummary: string;
}
