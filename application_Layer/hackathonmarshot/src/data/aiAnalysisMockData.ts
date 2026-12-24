import type {
  ActiveAnalysisContext,
  AiObservationItem,
  AnalysisHistoryRecord,
  AnalysisPlaneData,
  AnalysisSlice,
} from "@/types/aiAnalysis";

const AXIAL_CONFIDENCE = [42, 49, 55, 63, 79, 88, 84, 71, 58, 52, 46, 39];
const CORONAL_CONFIDENCE = [38, 46, 54, 68, 82, 74, 61, 51, 44, 37];
const SAGITTAL_CONFIDENCE = [35, 44, 52, 64, 73, 81, 66, 53, 45, 38];

const AXIAL_FLAG_CONFIG: Record<
  number,
  {
    priority: "High" | "Medium" | "Low";
    category: string;
    overlays: AnalysisSlice["overlays"];
  }
> = {
  4: {
    priority: "Low",
    category: "Sample Intensity Variance",
    overlays: [
      { id: "ov-ax-4", label: "Marker L1", x: 55, y: 52, width: 11, height: 10, score: 63 },
    ],
  },
  5: {
    priority: "Medium",
    category: "Sample Focal Marker",
    overlays: [
      { id: "ov-ax-5", label: "Marker M1", x: 34, y: 29, width: 14, height: 12, score: 79 },
    ],
  },
  6: {
    priority: "High",
    category: "Sample Region of Interest",
    overlays: [
      { id: "ov-ax-6a", label: "Marker H1", x: 33, y: 27, width: 16, height: 14, score: 88 },
      { id: "ov-ax-6b", label: "Marker M2", x: 57, y: 44, width: 11, height: 11, score: 66 },
    ],
  },
  7: {
    priority: "High",
    category: "Sample Region of Interest",
    overlays: [
      { id: "ov-ax-7", label: "Marker H2", x: 34, y: 29, width: 14, height: 12, score: 84 },
    ],
  },
  8: {
    priority: "Medium",
    category: "Sample Symmetry Note",
    overlays: [
      { id: "ov-ax-8", label: "Marker M3", x: 52, y: 31, width: 12, height: 11, score: 71 },
    ],
  },
};

const CORONAL_FLAG_CONFIG: Record<
  number,
  {
    priority: "High" | "Medium" | "Low";
    category: string;
    overlays: AnalysisSlice["overlays"];
  }
> = {
  5: {
    priority: "High",
    category: "Sample Coronal Marker",
    overlays: [
      { id: "ov-cor-5", label: "Marker C1", x: 36, y: 33, width: 14, height: 13, score: 82 },
    ],
  },
  6: {
    priority: "Medium",
    category: "Sample Intensity Variance",
    overlays: [
      { id: "ov-cor-6", label: "Marker C2", x: 48, y: 36, width: 12, height: 11, score: 74 },
    ],
  },
};

const SAGITTAL_FLAG_CONFIG: Record<
  number,
  {
    priority: "High" | "Medium" | "Low";
    category: string;
    overlays: AnalysisSlice["overlays"];
  }
> = {
  5: {
    priority: "Low",
    category: "Sample Profile Note",
    overlays: [
      { id: "ov-sag-5", label: "Marker S1", x: 40, y: 38, width: 12, height: 11, score: 73 },
    ],
  },
  6: {
    priority: "Medium",
    category: "Sample Sagittal Marker",
    overlays: [
      { id: "ov-sag-6", label: "Marker S2", x: 43, y: 34, width: 13, height: 12, score: 81 },
    ],
  },
};

function buildPlaneSlices(
  plane: "axial" | "coronal" | "sagittal",
  scores: number[],
  flagMap: Record<
    number,
    {
      priority: "High" | "Medium" | "Low";
      category: string;
      overlays: AnalysisSlice["overlays"];
    }
  >,
  startMm: number
): AnalysisSlice[] {
  return scores.map((score, idx) => {
    const sliceNumber = idx + 1;
    const padded = sliceNumber.toString().padStart(2, "0");
    const flag = flagMap[sliceNumber];
    return {
      sliceNumber,
      positionMm: Number((startMm + idx * 5.0).toFixed(1)),
      imageUrl: `/images/mri/${plane}/${plane}-${padded}.jpg`,
      thumbnailUrl: `/images/mri/thumbnails/${plane}-${padded}.jpg`,
      confidenceScore: score,
      isFlagged: Boolean(flag),
      flagPriority: flag?.priority,
      flagCategory: flag?.category,
      overlays: flag?.overlays ?? [],
    };
  });
}

const AXIAL_PLANE: AnalysisPlaneData = {
  plane: "axial",
  label: "Axial",
  description: "T2-FLAIR local demo slice series (12 slices)",
  orientation: { top: "A", bottom: "P", left: "R", right: "L" },
  defaultIndex: 5, // Slice 6 / 12
  slices: buildPlaneSlices("axial", AXIAL_CONFIDENCE, AXIAL_FLAG_CONFIG, -28),
};

const CORONAL_PLANE: AnalysisPlaneData = {
  plane: "coronal",
  label: "Coronal",
  description: "Derived local coronal demo preview series (10 slices)",
  orientation: { top: "S", bottom: "I", left: "R", right: "L" },
  defaultIndex: 4, // Slice 5 / 10
  slices: buildPlaneSlices("coronal", CORONAL_CONFIDENCE, CORONAL_FLAG_CONFIG, -22.5),
};

const SAGITTAL_PLANE: AnalysisPlaneData = {
  plane: "sagittal",
  label: "Sagittal",
  description: "Derived local sagittal demo preview series (10 slices)",
  orientation: { top: "S", bottom: "I", left: "A", right: "P" },
  defaultIndex: 5, // Slice 6 / 10
  slices: buildPlaneSlices("sagittal", SAGITTAL_CONFIDENCE, SAGITTAL_FLAG_CONFIG, -22.5),
};

const INITIAL_OBSERVATIONS: AiObservationItem[] = [
  {
    id: "obs-ax-6",
    sliceNumber: 6,
    plane: "axial",
    priority: "High",
    category: "Sample Region of Interest",
    confidenceScore: 88,
    description:
      "Demonstration note: Illustrative marker placed on Axial slice 6 for independent review workflow testing. Does not represent a clinical diagnosis.",
    verificationStatus: "Pending",
    radiologistNote: "",
    updatedAt: null,
  },
  {
    id: "obs-ax-7",
    sliceNumber: 7,
    plane: "axial",
    priority: "High",
    category: "Sample Region of Interest",
    confidenceScore: 84,
    description:
      "Demonstration note: Adjacent slice marker paired with slice 6 so radiologists can inspect continuity across neighboring demo slices.",
    verificationStatus: "Pending",
    radiologistNote: "",
    updatedAt: null,
  },
  {
    id: "obs-ax-5",
    sliceNumber: 5,
    plane: "axial",
    priority: "Medium",
    category: "Sample Focal Marker",
    confidenceScore: 79,
    description:
      "Demonstration note: Secondary illustrative observation on Axial slice 5. Verify against grayscale image before recording disposition.",
    verificationStatus: "Pending",
    radiologistNote: "",
    updatedAt: null,
  },
  {
    id: "obs-ax-8",
    sliceNumber: 8,
    plane: "axial",
    priority: "Medium",
    category: "Sample Symmetry Note",
    confidenceScore: 71,
    description:
      "Demonstration note: Sample comparison prompt for hemisphere visual check on Axial slice 8. Prototype mock output only.",
    verificationStatus: "Further Review Required",
    radiologistNote: "Compare with adjacent superior slice before sign-off.",
    updatedAt: "13:12",
  },
  {
    id: "obs-ax-4",
    sliceNumber: 4,
    plane: "axial",
    priority: "Low",
    category: "Sample Intensity Variance",
    confidenceScore: 63,
    description:
      "Demonstration note: Low-priority sample marker on Axial slice 4 included to demonstrate multi-tier filtering and verification states.",
    verificationStatus: "Accepted",
    radiologistNote: "Acknowledged as benign demo reference point.",
    updatedAt: "12:55",
  },
  {
    id: "obs-cor-5",
    sliceNumber: 5,
    plane: "coronal",
    priority: "High",
    category: "Sample Coronal Marker",
    confidenceScore: 82,
    description:
      "Demonstration note: Coronal plane sample marker illustrating multi-view navigation and independent verification workflow.",
    verificationStatus: "Pending",
    radiologistNote: "",
    updatedAt: null,
  },
  {
    id: "obs-cor-6",
    sliceNumber: 6,
    plane: "coronal",
    priority: "Medium",
    category: "Sample Intensity Variance",
    confidenceScore: 74,
    description:
      "Demonstration note: Coronal slice 6 reference marker for interface validation only. Not clinically validated.",
    verificationStatus: "Pending",
    radiologistNote: "",
    updatedAt: null,
  },
  {
    id: "obs-sag-6",
    sliceNumber: 6,
    plane: "sagittal",
    priority: "Medium",
    category: "Sample Sagittal Marker",
    confidenceScore: 81,
    description:
      "Demonstration note: Sagittal plane illustrative highlight for cross-plane UI review testing only.",
    verificationStatus: "Pending",
    radiologistNote: "",
    updatedAt: null,
  },
  {
    id: "obs-sag-5",
    sliceNumber: 5,
    plane: "sagittal",
    priority: "Low",
    category: "Sample Profile Note",
    confidenceScore: 73,
    description:
      "Demonstration note: Low-priority sagittal marker to verify filtering across planes.",
    verificationStatus: "Rejected",
    radiologistNote: "Demo rejection example: artifact / no further action.",
    updatedAt: "12:40",
  },
];

export const ACTIVE_ANALYSIS_DATA: ActiveAnalysisContext = {
  patientId: "PT-10482",
  patientName: "Rohan Deshmukh",
  scanId: "MRI-2026-0891",
  scanDate: "2026-12-23",
  analysisStatus: "Completed — Flagged",
  analysisSummary:
    "Illustrative triage demo completed across 32 local sample slices (12 Axial, 10 Coronal, 10 Sagittal). Nine sample markers were generated across tiers solely to demonstrate radiologist verification, confidence visualization, and slice navigation. No real AI inference or clinical diagnosis is performed.",
  model: {
    modelName: "BrainMRI-TriageNet (Demo Mock)",
    modelVersion: "v2.4.1-demo",
    analysisDate: "2026-12-23 · 13:38",
    processingDuration: "18.4 sec (simulated)",
    mriModality: "Brain MRI · T2-FLAIR (3.0T)",
    slicesAnalyzed: 32,
    analysisStatus: "Completed — Demo Data",
  },
  planes: {
    axial: AXIAL_PLANE,
    coronal: CORONAL_PLANE,
    sagittal: SAGITTAL_PLANE,
  },
  initialObservations: INITIAL_OBSERVATIONS,
};

/**
 * 24 static mock analysis history records aligned with the Summary Cards:
 * - Total Analyzed Scans: 24
 * - Flagged Slices (total sum across records): 18
 * - Pending Verification: 6  (verificationState === "Pending")
 * - Reviewed Cases: 18       (verificationState === "Reviewed")
 */
export const ANALYSIS_HISTORY_MOCK_DATA: AnalysisHistoryRecord[] = [
  { id: "ah-01", scanId: "MRI-2026-0891", patientId: "PT-10482", patientName: "Rohan Deshmukh", analysisDate: "2026-12-23", modelVersion: "v2.4.1-demo", flaggedSlices: 5, analysisStatus: "Completed — Flagged", verificationState: "Pending" },
  { id: "ah-02", scanId: "MRI-2026-0890", patientId: "PT-10479", patientName: "Neha Sharma", analysisDate: "2026-12-23", modelVersion: "v2.4.1-demo", flaggedSlices: 3, analysisStatus: "Completed — Flagged", verificationState: "Pending" },
  { id: "ah-03", scanId: "MRI-2026-0889", patientId: "PT-10474", patientName: "David Miller", analysisDate: "2026-12-23", modelVersion: "v2.4.1-demo", flaggedSlices: 4, analysisStatus: "Completed — Flagged", verificationState: "Pending" },
  { id: "ah-04", scanId: "MRI-2026-0887", patientId: "PT-10468", patientName: "Priya Menon", analysisDate: "2026-12-22", modelVersion: "v2.4.1-demo", flaggedSlices: 3, analysisStatus: "Completed — Flagged", verificationState: "Pending" },
  { id: "ah-05", scanId: "MRI-2026-0885", patientId: "PT-10465", patientName: "Arjun Patel", analysisDate: "2026-12-22", modelVersion: "v2.4.1-demo", flaggedSlices: 2, analysisStatus: "Pending Review", verificationState: "Pending" },
  { id: "ah-06", scanId: "MRI-2026-0884", patientId: "PT-10461", patientName: "Sarah Jenkins", analysisDate: "2026-12-22", modelVersion: "v2.4.1-demo", flaggedSlices: 1, analysisStatus: "Pending Review", verificationState: "Pending" },
  { id: "ah-07", scanId: "MRI-2026-0882", patientId: "PT-10457", patientName: "Vikram Joshi", analysisDate: "2026-12-22", modelVersion: "v2.4.0-demo", flaggedSlices: 0, analysisStatus: "Completed — Unflagged", verificationState: "Reviewed" },
  { id: "ah-08", scanId: "MRI-2026-0880", patientId: "PT-10453", patientName: "Emily Carter", analysisDate: "2026-12-21", modelVersion: "v2.4.0-demo", flaggedSlices: 0, analysisStatus: "Completed — Unflagged", verificationState: "Reviewed" },
  { id: "ah-09", scanId: "MRI-2026-0879", patientId: "PT-10449", patientName: "Mohammed Ali", analysisDate: "2026-12-21", modelVersion: "v2.4.0-demo", flaggedSlices: 0, analysisStatus: "Completed — Unflagged", verificationState: "Reviewed" },
  { id: "ah-10", scanId: "MRI-2026-0877", patientId: "PT-10446", patientName: "Kavita Rao", analysisDate: "2026-12-21", modelVersion: "v2.4.0-demo", flaggedSlices: 0, analysisStatus: "Completed — Unflagged", verificationState: "Reviewed" },
  { id: "ah-11", scanId: "MRI-2026-0875", patientId: "PT-10441", patientName: "Daniel Brooks", analysisDate: "2026-12-21", modelVersion: "v2.4.0-demo", flaggedSlices: 0, analysisStatus: "Completed — Unflagged", verificationState: "Reviewed" },
  { id: "ah-12", scanId: "MRI-2026-0873", patientId: "PT-10437", patientName: "Meera Nair", analysisDate: "2026-12-20", modelVersion: "v2.4.0-demo", flaggedSlices: 0, analysisStatus: "Completed — Unflagged", verificationState: "Reviewed" },
  { id: "ah-13", scanId: "MRI-2026-0871", patientId: "PT-10432", patientName: "Sanjay Gupta", analysisDate: "2026-12-20", modelVersion: "v2.4.0-demo", flaggedSlices: 0, analysisStatus: "Completed — Unflagged", verificationState: "Reviewed" },
  { id: "ah-14", scanId: "MRI-2026-0869", patientId: "PT-10428", patientName: "Hannah Lee", analysisDate: "2026-12-20", modelVersion: "v2.4.0-demo", flaggedSlices: 0, analysisStatus: "Completed — Unflagged", verificationState: "Reviewed" },
  { id: "ah-15", scanId: "MRI-2026-0866", patientId: "PT-10422", patientName: "Rajesh Verma", analysisDate: "2026-12-19", modelVersion: "v2.3.8-demo", flaggedSlices: 0, analysisStatus: "Completed — Unflagged", verificationState: "Reviewed" },
  { id: "ah-16", scanId: "MRI-2026-0864", patientId: "PT-10419", patientName: "Olivia Bennett", analysisDate: "2026-12-19", modelVersion: "v2.3.8-demo", flaggedSlices: 0, analysisStatus: "Completed — Unflagged", verificationState: "Reviewed" },
  { id: "ah-17", scanId: "MRI-2026-0861", patientId: "PT-10415", patientName: "Karthik Subramanian", analysisDate: "2026-12-19", modelVersion: "v2.3.8-demo", flaggedSlices: 0, analysisStatus: "Completed — Unflagged", verificationState: "Reviewed" },
  { id: "ah-18", scanId: "MRI-2026-0859", patientId: "PT-10411", patientName: "Anjali Desai", analysisDate: "2026-12-18", modelVersion: "v2.3.8-demo", flaggedSlices: 0, analysisStatus: "Completed — Unflagged", verificationState: "Reviewed" },
  { id: "ah-19", scanId: "MRI-2026-0857", patientId: "PT-10408", patientName: "Thomas Wright", analysisDate: "2026-12-18", modelVersion: "v2.3.8-demo", flaggedSlices: 0, analysisStatus: "Completed — Unflagged", verificationState: "Reviewed" },
  { id: "ah-20", scanId: "MRI-2026-0854", patientId: "PT-10404", patientName: "Sneha Kulkarni", analysisDate: "2026-12-18", modelVersion: "v2.3.8-demo", flaggedSlices: 0, analysisStatus: "Completed — Unflagged", verificationState: "Reviewed" },
  { id: "ah-21", scanId: "MRI-2026-0851", patientId: "PT-10399", patientName: "Robert Chen", analysisDate: "2026-12-17", modelVersion: "v2.3.8-demo", flaggedSlices: 0, analysisStatus: "Completed — Unflagged", verificationState: "Reviewed" },
  { id: "ah-22", scanId: "MRI-2026-0848", patientId: "PT-10396", patientName: "Divya Krishnan", analysisDate: "2026-12-17", modelVersion: "v2.3.8-demo", flaggedSlices: 0, analysisStatus: "Completed — Unflagged", verificationState: "Reviewed" },
  { id: "ah-23", scanId: "MRI-2026-0845", patientId: "PT-10392", patientName: "James Anderson", analysisDate: "2026-12-17", modelVersion: "v2.3.8-demo", flaggedSlices: 0, analysisStatus: "Completed — Unflagged", verificationState: "Reviewed" },
  { id: "ah-24", scanId: "MRI-2026-0842", patientId: "PT-10388", patientName: "Pooja Malhotra", analysisDate: "2026-12-16", modelVersion: "v2.3.8-demo", flaggedSlices: 0, analysisStatus: "Completed — Unflagged", verificationState: "Reviewed" },
];
