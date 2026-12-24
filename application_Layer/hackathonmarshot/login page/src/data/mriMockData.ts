import type {
  AiFlaggedRegion,
  MriPlaneSeries,
  MriSliceItem,
  MriStudyRecord,
} from "@/types/mri";

function buildAxialSlices(): MriSliceItem[] {
  const flaggedRegionsMap: Record<number, AiFlaggedRegion[]> = {
    5: [
      {
        id: "ax-5-r1",
        label: "Sample Region A1",
        x: 34,
        y: 28,
        width: 14,
        height: 13,
        illustrativeScore: 76,
        regionNote:
          "Illustrative highlight marking a frontal area for manual inspection.",
      },
    ],
    6: [
      {
        id: "ax-6-r1",
        label: "Sample Region A1",
        x: 33,
        y: 27,
        width: 16,
        height: 14,
        illustrativeScore: 84,
        regionNote:
          "Illustrative preliminary marker — requires independent radiologist review.",
      },
      {
        id: "ax-6-r2",
        label: "Sample Region A2",
        x: 56,
        y: 44,
        width: 11,
        height: 11,
        illustrativeScore: 62,
        regionNote:
          "Illustrative secondary focus shown for workflow demonstration only.",
      },
    ],
    7: [
      {
        id: "ax-7-r1",
        label: "Sample Region A1",
        x: 34,
        y: 29,
        width: 14,
        height: 12,
        illustrativeScore: 79,
        regionNote:
          "Adjacent axial slice linked to illustrative marker A1.",
      },
    ],
  };

  return Array.from({ length: 12 }, (_, idx) => {
    const num = idx + 1;
    const padded = num.toString().padStart(2, "0");
    const flaggedRegions = flaggedRegionsMap[num] ?? [];
    return {
      sliceNumber: num,
      positionMm: Number((-28 + idx * 5.0).toFixed(1)),
      imageUrl: `/images/mri/axial/axial-${padded}.jpg`,
      thumbnailUrl: `/images/mri/thumbnails/axial-${padded}.jpg`,
      dimensions: "512 × 512 px",
      isFlagged: flaggedRegions.length > 0,
      flaggedRegions,
    };
  });
}

function buildCoronalSlices(): MriSliceItem[] {
  const flaggedRegionsMap: Record<number, AiFlaggedRegion[]> = {
    5: [
      {
        id: "cor-5-r1",
        label: "Sample Region C1",
        x: 36,
        y: 34,
        width: 13,
        height: 12,
        illustrativeScore: 71,
        regionNote:
          "Illustrative coronal reference marker for demonstration only.",
      },
    ],
  };

  return Array.from({ length: 10 }, (_, idx) => {
    const num = idx + 1;
    const padded = num.toString().padStart(2, "0");
    const flaggedRegions = flaggedRegionsMap[num] ?? [];
    return {
      sliceNumber: num,
      positionMm: Number((-22.5 + idx * 5.0).toFixed(1)),
      imageUrl: `/images/mri/coronal/coronal-${padded}.jpg`,
      thumbnailUrl: `/images/mri/thumbnails/coronal-${padded}.jpg`,
      dimensions: "512 × 512 px",
      isFlagged: flaggedRegions.length > 0,
      flaggedRegions,
    };
  });
}

function buildSagittalSlices(): MriSliceItem[] {
  const flaggedRegionsMap: Record<number, AiFlaggedRegion[]> = {
    6: [
      {
        id: "sag-6-r1",
        label: "Sample Region S1",
        x: 42,
        y: 36,
        width: 13,
        height: 12,
        illustrativeScore: 68,
        regionNote:
          "Illustrative sagittal reference marker for demonstration only.",
      },
    ],
  };

  return Array.from({ length: 10 }, (_, idx) => {
    const num = idx + 1;
    const padded = num.toString().padStart(2, "0");
    const flaggedRegions = flaggedRegionsMap[num] ?? [];
    return {
      sliceNumber: num,
      positionMm: Number((-22.5 + idx * 5.0).toFixed(1)),
      imageUrl: `/images/mri/sagittal/sagittal-${padded}.jpg`,
      thumbnailUrl: `/images/mri/thumbnails/sagittal-${padded}.jpg`,
      dimensions: "512 × 512 px",
      isFlagged: flaggedRegions.length > 0,
      flaggedRegions,
    };
  });
}

const AXIAL_SERIES: MriPlaneSeries = {
  plane: "axial",
  label: "Axial",
  description: "Horizontal cross-section (T2-FLAIR · Demo Series)",
  orientationMarkers: { top: "A", bottom: "P", left: "R", right: "L" },
  defaultSliceIndex: 5, // Slice 6 / 12 (flagged sample slice)
  sliceThicknessMm: 5.0,
  slices: buildAxialSlices(),
};

const CORONAL_SERIES: MriPlaneSeries = {
  plane: "coronal",
  label: "Coronal",
  description: "Coronal preview series (derived demo assets)",
  orientationMarkers: { top: "S", bottom: "I", left: "R", right: "L" },
  defaultSliceIndex: 4, // Slice 5 / 10
  sliceThicknessMm: 5.0,
  slices: buildCoronalSlices(),
};

const SAGITTAL_SERIES: MriPlaneSeries = {
  plane: "sagittal",
  label: "Sagittal",
  description: "Sagittal preview series (derived demo assets)",
  orientationMarkers: { top: "S", bottom: "I", left: "A", right: "P" },
  defaultSliceIndex: 5, // Slice 6 / 10
  sliceThicknessMm: 5.0,
  slices: buildSagittalSlices(),
};

export const MRI_STUDY_MOCK_LIST: MriStudyRecord[] = [
  {
    id: "study-0891",
    patientId: "PT-10482",
    patientName: "Rohan Deshmukh",
    age: 58,
    sex: "M",
    scanId: "MRI-2026-0891",
    scanDate: "2026-12-23",
    scanModality: "MR · T2-FLAIR",
    scanType: "Brain MRI",
    fieldStrength: "3.0T",
    referringDepartment: "Neurology",
    assignedRadiologist: "Dr. Ananya Mehta, MD (RAD-2048)",
    initialReviewStatus: "Pending",
    aiAnalysisStatus: "Completed — Flagged",
    illustrativeConfidence: 84,
    verificationStatus: "Awaiting Verification",
    observations: [
      "Sample observation: Selected axial slices (5–7) are marked with illustrative region overlays for demonstration.",
      "Sample observation: Review slice transitions across Axial, Coronal, and Sagittal panels.",
      "Sample observation: No diagnostic assertion is made by this frontend prototype.",
    ],
    disclaimer:
      "AI-generated findings are preliminary and require independent radiologist verification.",
    series: {
      axial: AXIAL_SERIES,
      coronal: CORONAL_SERIES,
      sagittal: SAGITTAL_SERIES,
    },
  },
];

export const DEFAULT_MRI_STUDY: MriStudyRecord = MRI_STUDY_MOCK_LIST[0];
