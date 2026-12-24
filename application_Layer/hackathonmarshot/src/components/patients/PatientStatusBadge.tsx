import { Badge } from "@/components/ui/badge";
import type {
  PatientReportStatus,
  PatientScanStatus,
} from "@/types/patient";

const SCAN_STATUS_VARIANT: Record<
  PatientScanStatus,
  "default" | "warning" | "success"
> = {
  Uploaded: "default",
  "Under Review": "warning",
  Completed: "success",
};

export function PatientScanStatusBadge({
  status,
}: {
  status: PatientScanStatus;
}) {
  return <Badge variant={SCAN_STATUS_VARIANT[status]}>{status}</Badge>;
}

const REPORT_STATUS_VARIANT: Record<
  PatientReportStatus,
  "outline" | "secondary" | "warning" | "success"
> = {
  "Not Started": "outline",
  Draft: "secondary",
  "Pending Review": "warning",
  Finalized: "success",
};

export function PatientReportStatusBadge({
  status,
}: {
  status: PatientReportStatus;
}) {
  return <Badge variant={REPORT_STATUS_VARIANT[status]}>{status}</Badge>;
}
