export type AnalysisPlane = "axial" | "coronal" | "sagittal";

export type FlagPriority = "High" | "Medium" | "Low";

export type VerificationStatus =
  | "Pending"
  | "Accepted"
  | "Rejected"
  | "Further Review Required";

export type AnalysisRunStatus =
  | "Completed — Flagged"
  | "Completed — Unflagged"
  | "Pending Review";

export interface IllustrativeOverlayBox {
  id: string;
  label: string;
  x: number; // %
  y: number; // %
  width: number; // %
  height: number; // %
  score: number; // illustrative %
}

export interface AnalysisSlice {
  sliceNumber: number;
  positionMm: number;
  imageUrl: string;
  thumbnailUrl: string;
  confidenceScore: number; // illustrative %
  isFlagged: boolean;
  flagPriority?: FlagPriority;
  flagCategory?: string; // sample label
  overlays: IllustrativeOverlayBox[];
}

export interface AnalysisPlaneData {
  plane: AnalysisPlane;
  label: string;
  description: string;
  orientation: { top: string; bottom: string; left: string; right: string };
  defaultIndex: number;
  slices: AnalysisSlice[];
}

export interface AiObservationItem {
  id: string;
  sliceNumber: number;
  plane: AnalysisPlane;
  priority: FlagPriority;
  category: string; // sample label
  confidenceScore: number; // illustrative %
  description: string; // carefully worded demo observation
  verificationStatus: VerificationStatus;
  radiologistNote: string;
  updatedAt: string | null;
}

export interface ModelMetadata {
  modelName: string;
  modelVersion: string;
  analysisDate: string;
  processingDuration: string;
  mriModality: string;
  slicesAnalyzed: number;
  analysisStatus: string;
}

export interface AnalysisHistoryRecord {
  id: string;
  scanId: string;
  patientId: string;
  patientName: string;
  analysisDate: string; // YYYY-MM-DD
  modelVersion: string;
  flaggedSlices: number;
  analysisStatus: AnalysisRunStatus;
  verificationState: "Pending" | "Reviewed";
}

export interface ActiveAnalysisContext {
  patientId: string;
  patientName: string;
  scanId: string;
  scanDate: string;
  analysisStatus: string;
  analysisSummary: string;
  model: ModelMetadata;
  planes: Record<AnalysisPlane, AnalysisPlaneData>;
  initialObservations: AiObservationItem[];
}
