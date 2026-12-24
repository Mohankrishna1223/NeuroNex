export type ScanAiStatus = "Pending" | "Completed" | "Flagged";

export type ScanReviewStatus = "Pending" | "In Progress" | "Completed";

export type ScanPriority = "Low" | "Medium" | "High" | "Critical";

export type SortDirection = "desc" | "asc";

export interface AssignedScanRecord {
  id: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  patientSex: "M" | "F";
  scanId: string;
  scanType: string;
  protocol: string;
  scanDate: string; // YYYY-MM-DD
  assignedDate: string; // YYYY-MM-DD
  mriFileFormat: "DICOM (.dcm)" | "NIfTI (.nii.gz)" | "DICOM Series (.dcm)";
  sliceCount: number;
  fieldStrength: "1.5T" | "3.0T";
  aiStatus: ScanAiStatus;
  reviewStatus: ScanReviewStatus;
  priority: ScanPriority;
  assignedRadiologist: string;
  referringDepartment: string;
  clinicalIndication: string;
}

export interface ScanFiltersState {
  searchQuery: string;
  reviewStatus: ScanReviewStatus | "All";
  aiStatus: ScanAiStatus | "All";
  priority: ScanPriority | "All";
  scanDate: string; // "" for all dates, or YYYY-MM-DD
}
