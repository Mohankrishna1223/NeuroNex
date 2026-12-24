export type PatientReportStatus = "Finalized" | "Pending Review" | "Draft";

export interface PatientReportRecord {
  scanId: string;
  verificationDob: string; // YYYY-MM-DD (demo verification only)
  reportStatus: PatientReportStatus;
  patientName: string;
  patientId: string;
  age: number;
  scanDate: string; // YYYY-MM-DD
  mriModality: string;
  referringDoctor: string;
  reportId: string;
  reportingRadiologist: string;
  radiologistCredentials: string;
  reportCreatedDate: string;
  clinicalIndication: string;
  mriTechnique: string;
  observations: string;
  impression: string;
  recommendations: string;
}

/**
 * Fictional demonstration records only.
 * Never store verification DOB values in localStorage or sessionStorage.
 */
export const DEMO_PATIENT_REPORTS: PatientReportRecord[] = [
  {
    scanId: "SCN-2026-0244",
    verificationDob: "1990-05-14",
    reportStatus: "Finalized",
    patientName: "Natalie Wong",
    patientId: "PT-10468",
    age: 36,
    scanDate: "2026-12-22",
    mriModality: "Brain MRI · T2-FLAIR (3.0T)",
    referringDoctor: "Dr. Thomas Hayes",
    reportId: "RPT-4419",
    reportingRadiologist: "Dr. Elena Vance",
    radiologistCredentials: "MBBS, MD, DM (Neuroradiology)",
    reportCreatedDate: "Dec 23, 2026 · 17:34",
    clinicalIndication:
      "Illustrative demonstration indication only — routine baseline brain MRI evaluation.",
    mriTechnique:
      "Sample multi-planar T1-weighted, T2-weighted, T2-FLAIR, and DWI sequences acquired on a 3.0T MRI system (demo metadata only).",
    observations:
      "Placeholder demonstration text only. No real patient imaging observations or clinical findings are represented in this frontend demonstration.",
    impression:
      "Illustrative sample impression for portal layout verification only. Not an actual medical interpretation or diagnosis.",
    recommendations:
      "Please review finalized reports with your referring physician. (Demonstration placeholder text.)",
  },
  {
    scanId: "SCN-2026-0241",
    verificationDob: "1965-11-02",
    reportStatus: "Finalized",
    patientName: "Kevin Morales",
    patientId: "PT-10452",
    age: 61,
    scanDate: "2026-12-21",
    mriModality: "Brain MRI · T2-Weighted (3.0T)",
    referringDoctor: "Dr. Hannah Brooks",
    reportId: "RPT-4416",
    reportingRadiologist: "Dr. Hannah Lin",
    radiologistCredentials: "MBBS, MD (Diagnostic Radiology)",
    reportCreatedDate: "Dec 22, 2026 · 10:28",
    clinicalIndication:
      "Illustrative demonstration indication only — scheduled follow-up brain imaging.",
    mriTechnique:
      "Sample axial and coronal T2-weighted and FLAIR sequences (demo metadata only).",
    observations:
      "Placeholder demonstration text only. Real clinical findings are never fabricated in this demo environment.",
    impression:
      "Illustrative sample impression for demonstration purposes only. Not clinical advice.",
    recommendations:
      "Discuss any questions with your healthcare provider. (Demonstration placeholder text.)",
  },
  {
    scanId: "SCN-2026-0248",
    verificationDob: "1984-03-22",
    reportStatus: "Pending Review",
    patientName: "Claire Henderson",
    patientId: "PT-10482",
    age: 42,
    scanDate: "2026-12-23",
    mriModality: "Brain MRI · T2-FLAIR",
    referringDoctor: "Dr. Samuel Clark",
    reportId: "RPT-4421",
    reportingRadiologist: "Dr. Priya Nair",
    radiologistCredentials: "MBBS, DNB",
    reportCreatedDate: "—",
    clinicalIndication: "",
    mriTechnique: "",
    observations: "",
    impression: "",
    recommendations: "",
  },
  {
    scanId: "SCN-2026-0243",
    verificationDob: "1977-08-19",
    reportStatus: "Draft",
    patientName: "Jason Patel",
    patientId: "PT-10464",
    age: 49,
    scanDate: "2026-12-22",
    mriModality: "Brain MRI · T2-Weighted",
    referringDoctor: "Dr. Maya Patel",
    reportId: "RPT-4418",
    reportingRadiologist: "Dr. Marcus Reid",
    radiologistCredentials: "MBBS, MD",
    reportCreatedDate: "—",
    clinicalIndication: "",
    mriTechnique: "",
    observations: "",
    impression: "",
    recommendations: "",
  },
];

export const DEMO_ACCESS_HINTS = [
  { scanId: "SCN-2026-0244", dob: "1990-05-14", label: "Finalized" },
  { scanId: "SCN-2026-0248", dob: "1984-03-22", label: "Pending Review" },
  { scanId: "SCN-2026-0243", dob: "1977-08-19", label: "Draft" },
];
