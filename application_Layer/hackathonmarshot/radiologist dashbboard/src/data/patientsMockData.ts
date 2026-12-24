import { RADIOLOGIST_PROFILE } from "@/data/mockData";
import type { Patient } from "@/types/patient";

/**
 * Demonstration KPI overview figures requested for the Patients Management module.
 */
export const PATIENTS_DEMO_KPIS = {
  totalPatients: 156,
  activePatients: 42,
  patientsWithMriScans: 98,
  reportsPending: 12,
};

/**
 * 12 richly connected mock patient records. Every scan, AI analysis, report,
 * and activity item is linked by consistent IDs so selecting any patient
 * always renders strictly that patient's associated history.
 * Phone numbers are permanently masked in demonstration data.
 */
export const INITIAL_PATIENTS_DATA: Patient[] = [
  {
    id: "pat-01",
    patientId: "PT-10482",
    fullName: "Rohan Deshmukh",
    age: 58,
    gender: "Male",
    dateOfBirth: "1968-04-14",
    maskedContact: "+91 ••••••4821",
    registrationDate: "2026-12-23",
    isActive: true,
    scanStatus: "Under Review",
    reportStatus: "Draft",
    medicalHistory: {
      clinicalHistory: "Sample entry: Referred for routine brain MRI evaluation.",
      referringPhysician: "Dr. S. Kulkarni (Neurology)",
      medicalNotes: "Demonstration record — not an official patient chart.",
      previousMriHistory: "Prior sample baseline study dated 2025-06-12.",
    },
    scans: [
      {
        scanId: "MRI-2026-0891",
        scanType: "Brain MRI",
        scanDate: "2026-12-23",
        modality: "MRI",
        slices: 48,
        aiStatus: "Completed",
        reviewStatus: "In Progress",
      },
      {
        scanId: "MRI-2025-0412",
        scanType: "Contrast MRI",
        scanDate: "2025-06-12",
        modality: "MRI",
        slices: 60,
        aiStatus: "Completed",
        reviewStatus: "Reviewed",
      },
    ],
    analyses: [
      {
        analysisId: "AI-2026-0891",
        scanId: "MRI-2026-0891",
        analysisDate: "2026-12-23",
        modelName: "BrainMRI-TriageNet (Demo)",
        modelVersion: "v2.4.1-demo",
        flaggedSlices: 5,
        analysisStatus: "Completed — Demo",
        verificationStatus: "Pending",
      },
      {
        analysisId: "AI-2025-0412",
        scanId: "MRI-2025-0412",
        analysisDate: "2025-06-12",
        modelName: "BrainMRI-TriageNet (Demo)",
        modelVersion: "v2.1.0-demo",
        flaggedSlices: 0,
        analysisStatus: "Completed — Demo",
        verificationStatus: "Verified",
      },
    ],
    reports: [
      {
        reportId: "RPT-2026-1048",
        scanId: "MRI-2026-0891",
        reportDate: "2026-12-23",
        reportStatus: "Draft",
        radiologist: RADIOLOGIST_PROFILE.name,
      },
      {
        reportId: "RPT-2025-0519",
        scanId: "MRI-2025-0412",
        reportDate: "2025-06-14",
        reportStatus: "Finalized",
        radiologist: RADIOLOGIST_PROFILE.name,
      },
    ],
    activities: [
      { id: "pa-1a", title: "Radiologist Review Started", date: "2026-12-23 · 13:45", description: "Opened MRI-2026-0891 for independent inspection.", type: "review" },
      { id: "pa-1b", title: "AI Analysis Completed", date: "2026-12-23 · 13:38", description: "Demo triage completed with illustrative markers.", type: "ai" },
      { id: "pa-1c", title: "MRI Scan Uploaded", date: "2026-12-23 · 12:20", description: "Brain MRI (MRI-2026-0891) added to mock queue.", type: "uploaded" },
      { id: "pa-1d", title: "Patient Registered", date: "2025-06-10 · 09:15", description: "Sample patient profile created.", type: "registered" },
    ],
  },
  {
    id: "pat-02",
    patientId: "PT-10479",
    fullName: "Neha Sharma",
    age: 42,
    gender: "Female",
    dateOfBirth: "1984-09-03",
    maskedContact: "+91 ••••••9104",
    registrationDate: "2026-12-23",
    isActive: true,
    scanStatus: "Under Review",
    reportStatus: "Pending Review",
    medicalHistory: {
      clinicalHistory: "Sample entry: Scheduled follow-up contrast MRI study.",
      referringPhysician: "Dr. R. Iyer (Neurology)",
      medicalNotes: "Compare prior study date before final sign-off (demo note).",
      previousMriHistory: "Prior sample scan dated 2025-11-04.",
    },
    scans: [
      { scanId: "MRI-2026-0890", scanType: "Contrast MRI", scanDate: "2026-12-23", modality: "MRI", slices: 64, aiStatus: "Completed", reviewStatus: "In Progress" },
    ],
    analyses: [
      { analysisId: "AI-2026-0890", scanId: "MRI-2026-0890", analysisDate: "2026-12-23", modelName: "BrainMRI-TriageNet (Demo)", modelVersion: "v2.4.1-demo", flaggedSlices: 3, analysisStatus: "Completed — Demo", verificationStatus: "Pending" },
    ],
    reports: [
      { reportId: "RPT-2026-1047", scanId: "MRI-2026-0890", reportDate: "2026-12-23", reportStatus: "Pending Review", radiologist: RADIOLOGIST_PROFILE.name },
    ],
    activities: [
      { id: "pa-2a", title: "Radiologist Review Started", date: "2026-12-23 · 13:20", description: "Contrast MRI review initiated.", type: "review" },
      { id: "pa-2b", title: "AI Analysis Completed", date: "2026-12-23 · 13:18", description: "Illustrative screening finished.", type: "ai" },
      { id: "pa-2c", title: "MRI Scan Uploaded", date: "2026-12-23 · 10:15", description: "MRI-2026-0890 uploaded (demo).", type: "uploaded" },
      { id: "pa-2d", title: "Patient Registered", date: "2026-12-23 · 09:40", description: "Sample patient registered.", type: "registered" },
    ],
  },
  {
    id: "pat-03",
    patientId: "PT-10474",
    fullName: "David Miller",
    age: 67,
    gender: "Male",
    dateOfBirth: "1959-01-22",
    maskedContact: "+1 ••••••0474",
    registrationDate: "2026-12-22",
    isActive: true,
    scanStatus: "Uploaded",
    reportStatus: "Draft",
    medicalHistory: {
      clinicalHistory: "Sample entry: Referred by Emergency Dept for imaging.",
      referringPhysician: "Dr. M. Nair (Emergency)",
      medicalNotes: "Demo placeholder chart notes.",
      previousMriHistory: "No prior MRI studies in demo dataset.",
    },
    scans: [
      { scanId: "MRI-2026-0889", scanType: "Brain MRI", scanDate: "2026-12-22", modality: "MRI", slices: 42, aiStatus: "Completed", reviewStatus: "Pending" },
    ],
    analyses: [
      { analysisId: "AI-2026-0889", scanId: "MRI-2026-0889", analysisDate: "2026-12-23", modelName: "BrainMRI-TriageNet (Demo)", modelVersion: "v2.4.1-demo", flaggedSlices: 4, analysisStatus: "Completed — Demo", verificationStatus: "Pending" },
    ],
    reports: [
      { reportId: "RPT-2026-1046", scanId: "MRI-2026-0889", reportDate: "2026-12-23", reportStatus: "Draft", radiologist: RADIOLOGIST_PROFILE.name },
    ],
    activities: [
      { id: "pa-3a", title: "AI Analysis Completed", date: "2026-12-23 · 09:34", description: "Sample triage note recorded.", type: "ai" },
      { id: "pa-3b", title: "MRI Scan Uploaded", date: "2026-12-22 · 20:10", description: "MRI-2026-0889 added.", type: "uploaded" },
      { id: "pa-3c", title: "Patient Registered", date: "2026-12-22 · 19:50", description: "Mock registration completed.", type: "registered" },
    ],
  },
  {
    id: "pat-04",
    patientId: "PT-10468",
    fullName: "Priya Menon",
    age: 34,
    gender: "Female",
    dateOfBirth: "1992-07-19",
    maskedContact: "+91 ••••••3318",
    registrationDate: "2026-12-22",
    isActive: true,
    scanStatus: "Under Review",
    reportStatus: "Pending Review",
    medicalHistory: {
      clinicalHistory: "Sample entry: Functional MRI mapping referral.",
      referringPhysician: "Dr. K. Verma (Neurology)",
      medicalNotes: "Demonstration record for workflow testing.",
      previousMriHistory: "Prior sample non-contrast MRI dated 2024-08-05.",
    },
    scans: [
      { scanId: "MRI-2026-0887", scanType: "Functional MRI", scanDate: "2026-12-22", modality: "MRI", slices: 52, aiStatus: "Completed", reviewStatus: "In Progress" },
      { scanId: "MRI-2024-0311", scanType: "Brain MRI", scanDate: "2024-08-05", modality: "MRI", slices: 44, aiStatus: "Completed", reviewStatus: "Reviewed" },
    ],
    analyses: [
      { analysisId: "AI-2026-0887", scanId: "MRI-2026-0887", analysisDate: "2026-12-22", modelName: "BrainMRI-TriageNet (Demo)", modelVersion: "v2.4.1-demo", flaggedSlices: 3, analysisStatus: "Completed — Demo", verificationStatus: "Pending" },
    ],
    reports: [
      { reportId: "RPT-2026-1045", scanId: "MRI-2026-0887", reportDate: "2026-12-22", reportStatus: "Pending Review", radiologist: RADIOLOGIST_PROFILE.name },
      { reportId: "RPT-2024-0402", scanId: "MRI-2024-0311", reportDate: "2024-08-06", reportStatus: "Finalized", radiologist: RADIOLOGIST_PROFILE.name },
    ],
    activities: [
      { id: "pa-4a", title: "Radiologist Review Started", date: "2026-12-22 · 16:40", description: "Reviewing MRI-2026-0887.", type: "review" },
      { id: "pa-4b", title: "AI Analysis Completed", date: "2026-12-22 · 15:10", description: "Demo run completed.", type: "ai" },
      { id: "pa-4c", title: "MRI Scan Uploaded", date: "2026-12-22 · 14:00", description: "Functional MRI study uploaded.", type: "uploaded" },
    ],
  },
  {
    id: "pat-05",
    patientId: "PT-10465",
    fullName: "Arjun Patel",
    age: 51,
    gender: "Male",
    dateOfBirth: "1975-11-30",
    maskedContact: "+91 ••••••7720",
    registrationDate: "2026-12-21",
    isActive: true,
    scanStatus: "Uploaded",
    reportStatus: "Not Started",
    medicalHistory: {
      clinicalHistory: "Sample entry: Referred for routine brain MRI workup.",
      referringPhysician: "Dr. P. Rao (Internal Medicine)",
      medicalNotes: "Awaiting automated demo processing.",
      previousMriHistory: "None recorded in mock data.",
    },
    scans: [
      { scanId: "MRI-2026-0885", scanType: "Brain MRI", scanDate: "2026-12-21", modality: "MRI", slices: 46, aiStatus: "Not Started", reviewStatus: "Pending" },
    ],
    analyses: [
      { analysisId: "AI-2026-0885", scanId: "MRI-2026-0885", analysisDate: "2026-12-22", modelName: "BrainMRI-TriageNet (Demo)", modelVersion: "v2.4.1-demo", flaggedSlices: 0, analysisStatus: "Pending", verificationStatus: "Pending" },
    ],
    reports: [],
    activities: [
      { id: "pa-5a", title: "MRI Scan Uploaded", date: "2026-12-21 · 18:10", description: "MRI-2026-0885 uploaded to demo archive.", type: "uploaded" },
      { id: "pa-5b", title: "Patient Registered", date: "2026-12-21 · 17:45", description: "Sample patient created.", type: "registered" },
    ],
  },
  {
    id: "pat-06",
    patientId: "PT-10461",
    fullName: "Sarah Jenkins",
    age: 29,
    gender: "Female",
    dateOfBirth: "1997-02-11",
    maskedContact: "+1 ••••••6284",
    registrationDate: "2026-12-21",
    isActive: false,
    scanStatus: "Completed",
    reportStatus: "Finalized",
    medicalHistory: {
      clinicalHistory: "Sample entry: Outpatient ENT referral.",
      referringPhysician: "Dr. A. Kapoor (ENT)",
      medicalNotes: "All demonstration workflow steps completed.",
      previousMriHistory: "None recorded.",
    },
    scans: [
      { scanId: "MRI-2026-0884", scanType: "Brain MRI", scanDate: "2026-12-21", modality: "MRI", slices: 36, aiStatus: "Completed", reviewStatus: "Reviewed" },
    ],
    analyses: [
      { analysisId: "AI-2026-0884", scanId: "MRI-2026-0884", analysisDate: "2026-12-21", modelName: "BrainMRI-TriageNet (Demo)", modelVersion: "v2.4.1-demo", flaggedSlices: 0, analysisStatus: "Completed — Demo", verificationStatus: "Verified" },
    ],
    reports: [
      { reportId: "RPT-2026-1043", scanId: "MRI-2026-0884", reportDate: "2026-12-21", reportStatus: "Finalized", radiologist: RADIOLOGIST_PROFILE.name },
    ],
    activities: [
      { id: "pa-6a", title: "Report Finalized", date: "2026-12-21 · 15:20", description: "RPT-2026-1043 finalized (demo).", type: "report" },
      { id: "pa-6b", title: "AI Analysis Completed", date: "2026-12-21 · 11:05", description: "Demo analysis completed.", type: "ai" },
      { id: "pa-6c", title: "MRI Scan Uploaded", date: "2026-12-21 · 10:12", description: "MRI-2026-0884 uploaded.", type: "uploaded" },
    ],
  },
  {
    id: "pat-07",
    patientId: "PT-10457",
    fullName: "Vikram Joshi",
    age: 63,
    gender: "Male",
    dateOfBirth: "1963-06-28",
    maskedContact: "+91 ••••••1942",
    registrationDate: "2026-12-20",
    isActive: true,
    scanStatus: "Under Review",
    reportStatus: "Pending Review",
    medicalHistory: {
      clinicalHistory: "Sample entry: Routine screening contrast study.",
      referringPhysician: "Dr. S. Kulkarni (Neurology)",
      medicalNotes: "Demonstration record only.",
      previousMriHistory: "Prior sample scan dated 2024-12-01.",
    },
    scans: [
      { scanId: "MRI-2026-0882", scanType: "Contrast MRI", scanDate: "2026-12-20", modality: "MRI", slices: 58, aiStatus: "Completed", reviewStatus: "In Progress" },
    ],
    analyses: [
      { analysisId: "AI-2026-0882", scanId: "MRI-2026-0882", analysisDate: "2026-12-21", modelName: "BrainMRI-TriageNet (Demo)", modelVersion: "v2.4.0-demo", flaggedSlices: 0, analysisStatus: "Completed — Demo", verificationStatus: "Verified" },
    ],
    reports: [
      { reportId: "RPT-2026-1042", scanId: "MRI-2026-0882", reportDate: "2026-12-21", reportStatus: "Pending Review", radiologist: RADIOLOGIST_PROFILE.name },
    ],
    activities: [
      { id: "pa-7a", title: "Radiologist Review Started", date: "2026-12-21 · 10:30", description: "Opened MRI-2026-0882.", type: "review" },
      { id: "pa-7b", title: "MRI Scan Uploaded", date: "2026-12-20 · 15:40", description: "Contrast study uploaded.", type: "uploaded" },
    ],
  },
  {
    id: "pat-08",
    patientId: "PT-10453",
    fullName: "Emily Carter",
    age: 46,
    gender: "Female",
    dateOfBirth: "1980-03-09",
    maskedContact: "+1 ••••••5519",
    registrationDate: "2026-12-20",
    isActive: false,
    scanStatus: "Completed",
    reportStatus: "Finalized",
    medicalHistory: {
      clinicalHistory: "Sample entry: Outpatient baseline imaging.",
      referringPhysician: "Dr. R. Iyer (Neurology)",
      medicalNotes: "Completed sample workflow.",
      previousMriHistory: "None recorded.",
    },
    scans: [
      { scanId: "MRI-2026-0880", scanType: "Brain MRI", scanDate: "2026-12-20", modality: "MRI", slices: 40, aiStatus: "Completed", reviewStatus: "Reviewed" },
    ],
    analyses: [
      { analysisId: "AI-2026-0880", scanId: "MRI-2026-0880", analysisDate: "2026-12-20", modelName: "BrainMRI-TriageNet (Demo)", modelVersion: "v2.4.0-demo", flaggedSlices: 0, analysisStatus: "Completed — Demo", verificationStatus: "Verified" },
    ],
    reports: [
      { reportId: "RPT-2026-1041", scanId: "MRI-2026-0880", reportDate: "2026-12-20", reportStatus: "Finalized", radiologist: RADIOLOGIST_PROFILE.name },
    ],
    activities: [
      { id: "pa-8a", title: "Report Finalized", date: "2026-12-20 · 16:05", description: "RPT-2026-1041 completed (demo).", type: "report" },
      { id: "pa-8b", title: "MRI Scan Uploaded", date: "2026-12-20 · 11:22", description: "MRI-2026-0880 uploaded.", type: "uploaded" },
    ],
  },
  {
    id: "pat-09",
    patientId: "PT-10449",
    fullName: "Aarav Nair",
    age: 15,
    gender: "Male",
    dateOfBirth: "2011-08-17",
    maskedContact: "+91 ••••••2280",
    registrationDate: "2026-12-19",
    isActive: true,
    scanStatus: "Uploaded",
    reportStatus: "Not Started",
    medicalHistory: {
      clinicalHistory: "Sample entry: Pediatric outpatient MRI referral (demo).",
      referringPhysician: "Dr. N. Bose (Pediatrics)",
      medicalNotes: "Representative under-18 mock patient record.",
      previousMriHistory: "None recorded.",
    },
    scans: [
      { scanId: "MRI-2026-0879", scanType: "Brain MRI", scanDate: "2026-12-19", modality: "MRI", slices: 44, aiStatus: "Not Started", reviewStatus: "Pending" },
    ],
    analyses: [],
    reports: [],
    activities: [
      { id: "pa-9a", title: "MRI Scan Uploaded", date: "2026-12-19 · 14:15", description: "Pediatric sample scan added.", type: "uploaded" },
      { id: "pa-9b", title: "Patient Registered", date: "2026-12-19 · 13:50", description: "Guardian contact masked in UI.", type: "registered" },
    ],
  },
  {
    id: "pat-10",
    patientId: "PT-10446",
    fullName: "Kavita Rao",
    age: 38,
    gender: "Female",
    dateOfBirth: "1988-12-05",
    maskedContact: "+91 ••••••6603",
    registrationDate: "2026-12-19",
    isActive: false,
    scanStatus: "Completed",
    reportStatus: "Finalized",
    medicalHistory: {
      clinicalHistory: "Sample entry: Follow-up ENT evaluation.",
      referringPhysician: "Dr. A. Kapoor (ENT)",
      medicalNotes: "Completed demo case.",
      previousMriHistory: "None recorded.",
    },
    scans: [
      { scanId: "MRI-2026-0877", scanType: "Contrast MRI", scanDate: "2026-12-19", modality: "MRI", slices: 60, aiStatus: "Completed", reviewStatus: "Reviewed" },
    ],
    analyses: [
      { analysisId: "AI-2026-0877", scanId: "MRI-2026-0877", analysisDate: "2026-12-19", modelName: "BrainMRI-TriageNet (Demo)", modelVersion: "v2.4.0-demo", flaggedSlices: 0, analysisStatus: "Completed — Demo", verificationStatus: "Verified" },
    ],
    reports: [
      { reportId: "RPT-2026-1039", scanId: "MRI-2026-0877", reportDate: "2026-12-19", reportStatus: "Finalized", radiologist: RADIOLOGIST_PROFILE.name },
    ],
    activities: [
      { id: "pa-10a", title: "Report Finalized", date: "2026-12-19 · 17:10", description: "Mock report finalized.", type: "report" },
      { id: "pa-10b", title: "AI Analysis Completed", date: "2026-12-19 · 14:40", description: "Demo analysis finished.", type: "ai" },
    ],
  },
  {
    id: "pat-11",
    patientId: "PT-10441",
    fullName: "Samira Patel",
    age: 31,
    gender: "Other",
    dateOfBirth: "1995-05-27",
    maskedContact: "+1 ••••••8092",
    registrationDate: "2026-12-18",
    isActive: true,
    scanStatus: "Completed",
    reportStatus: "Draft",
    medicalHistory: {
      clinicalHistory: "Sample entry: Functional MRI research-style demo referral.",
      referringPhysician: "Dr. K. Verma (Neurology)",
      medicalNotes: "Representative mock profile.",
      previousMriHistory: "None recorded.",
    },
    scans: [
      { scanId: "MRI-2026-0875", scanType: "Functional MRI", scanDate: "2026-12-18", modality: "MRI", slices: 48, aiStatus: "Completed", reviewStatus: "Reviewed" },
    ],
    analyses: [
      { analysisId: "AI-2026-0875", scanId: "MRI-2026-0875", analysisDate: "2026-12-18", modelName: "BrainMRI-TriageNet (Demo)", modelVersion: "v2.4.0-demo", flaggedSlices: 0, analysisStatus: "Completed — Demo", verificationStatus: "Verified" },
    ],
    reports: [
      { reportId: "RPT-2026-1038", scanId: "MRI-2026-0875", reportDate: "2026-12-18", reportStatus: "Draft", radiologist: RADIOLOGIST_PROFILE.name },
    ],
    activities: [
      { id: "pa-11a", title: "AI Analysis Completed", date: "2026-12-18 · 16:05", description: "Completed demo run.", type: "ai" },
      { id: "pa-11b", title: "MRI Scan Uploaded", date: "2026-12-18 · 13:20", description: "MRI-2026-0875 uploaded.", type: "uploaded" },
    ],
  },
  {
    id: "pat-12",
    patientId: "PT-10432",
    fullName: "Sanjay Gupta",
    age: 71,
    gender: "Male",
    dateOfBirth: "1955-10-12",
    maskedContact: "+91 ••••••4405",
    registrationDate: "2026-12-17",
    isActive: false,
    scanStatus: "Completed",
    reportStatus: "Finalized",
    medicalHistory: {
      clinicalHistory: "Sample entry: Completed emergency outpatient screening.",
      referringPhysician: "Dr. M. Nair (Emergency)",
      medicalNotes: "Archive demonstration profile.",
      previousMriHistory: "Prior sample MRI dated 2023-09-18.",
    },
    scans: [
      { scanId: "MRI-2026-0871", scanType: "Brain MRI", scanDate: "2026-12-17", modality: "MRI", slices: 44, aiStatus: "Completed", reviewStatus: "Reviewed" },
      { scanId: "MRI-2023-0205", scanType: "Brain MRI", scanDate: "2023-09-18", modality: "MRI", slices: 40, aiStatus: "Completed", reviewStatus: "Reviewed" },
    ],
    analyses: [
      { analysisId: "AI-2026-0871", scanId: "MRI-2026-0871", analysisDate: "2026-12-17", modelName: "BrainMRI-TriageNet (Demo)", modelVersion: "v2.4.0-demo", flaggedSlices: 0, analysisStatus: "Completed — Demo", verificationStatus: "Verified" },
    ],
    reports: [
      { reportId: "RPT-2026-1035", scanId: "MRI-2026-0871", reportDate: "2026-12-17", reportStatus: "Finalized", radiologist: RADIOLOGIST_PROFILE.name },
      { reportId: "RPT-2023-0299", scanId: "MRI-2023-0205", reportDate: "2023-09-19", reportStatus: "Finalized", radiologist: RADIOLOGIST_PROFILE.name },
    ],
    activities: [
      { id: "pa-12a", title: "Report Finalized", date: "2026-12-17 · 18:05", description: "RPT-2026-1035 finalized (demo).", type: "report" },
      { id: "pa-12b", title: "Patient Registered", date: "2023-09-17 · 08:30", description: "Initial mock record created.", type: "registered" },
    ],
  },
];
