export type MriViewPlane = "axial" | "coronal" | "sagittal";

export type MriReviewState = "Pending" | "In Progress" | "Reviewed";

export interface AiFlaggedRegion {
  id: string;
  label: string;
  /** Percentage coordinates (0–100) relative to the square MRI frame */
  x: number;
  y: number;
  width: number;
  height: number;
  illustrativeScore: number; // Illustrative only, NOT diagnostic certainty
  regionNote: string;
}

export interface MriSliceItem {
  sliceNumber: number; // 1-indexed within the plane's total series display
  positionMm: number; // Slice position in millimeters
  imageUrl: string;
  thumbnailUrl: string;
  dimensions: string;
  isFlagged: boolean;
  flaggedRegions: AiFlaggedRegion[];
}

export interface MriPlaneSeries {
  plane: MriViewPlane;
  label: string;
  description: string;
  orientationMarkers: {
    top: string;
    bottom: string;
    left: string;
    right: string;
  };
  defaultSliceIndex: number;
  sliceThicknessMm: number;
  slices: MriSliceItem[];
}

export interface MriStudyRecord {
  id: string;
  patientId: string;
  patientName: string;
  age: number;
  sex: "M" | "F";
  scanId: string;
  scanDate: string;
  scanModality: string;
  scanType: string;
  fieldStrength: "1.5T" | "3.0T";
  referringDepartment: string;
  assignedRadiologist: string;
  initialReviewStatus: MriReviewState;
  aiAnalysisStatus: "Completed — Flagged" | "Completed — No Flags" | "Pending";
  illustrativeConfidence: number; // Illustrative only
  verificationStatus: "Awaiting Verification" | "Verified";
  observations: string[];
  disclaimer: string;
  series: Record<MriViewPlane, MriPlaneSeries>;
}

export interface ReviewDraftNote {
  text: string;
  savedAt: string | null;
}
