import { useEffect } from "react";
import {
  Calendar,
  FileType2,
  ScanEye,
  Stethoscope,
  User,
  UserCheck,
  X,
} from "lucide-react";
import { PriorityBadge } from "@/components/assigned-scans/PriorityBadge";
import {
  AiStatusBadge,
  ReviewStatusBadge,
} from "@/components/assigned-scans/ScanStatusBadge";
import { Button } from "@/components/ui/button";
import { formatClinicalDate } from "@/lib/utils";
import type { AssignedScanRecord } from "@/types/scan";

interface ScanDetailsDrawerProps {
  scan: AssignedScanRecord | null;
  open: boolean;
  onClose: () => void;
  onViewMriScan: (scan: AssignedScanRecord) => void;
}

export function ScanDetailsDrawer({
  scan,
  open,
  onClose,
  onViewMriScan,
}: ScanDetailsDrawerProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open || !scan) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scan-details-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#101D35]/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Right-Side Slide-Over Drawer */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E5E9F2] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E5E9F2] px-6 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[#2563EB]">
                {scan.scanId}
              </span>
              <PriorityBadge priority={scan.priority} />
            </div>
            <h2
              id="scan-details-title"
              className="mt-1 truncate text-lg font-semibold text-[#172033]"
            >
              Scan Assignment Details
            </h2>
            <p className="text-xs text-[#64748B]">
              {scan.scanType} · {scan.protocol}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#172033]"
            aria-label="Close scan details drawer"
            title="Close drawer (Esc)"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Patient & Study Status Banner */}
          <div className="rounded-xl border border-[#E5E9F2] bg-[#F8FAFC] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#101D35] text-white">
                <User className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#172033]">
                  {scan.patientName}
                </p>
                <p className="text-xs text-[#64748B]">
                  <span className="font-mono font-medium text-[#334155]">
                    {scan.patientId}
                  </span>{" "}
                  · {scan.patientAge} yrs · {scan.patientSex === "M" ? "Male" : "Female"}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#E5E9F2] pt-3">
              <div>
                <p className="text-[11px] font-medium text-[#64748B]">
                  Scan Status
                </p>
                <div className="mt-1">
                  <ReviewStatusBadge status={scan.reviewStatus} />
                </div>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#64748B]">
                  AI Analysis Status
                </p>
                <div className="mt-1">
                  <AiStatusBadge status={scan.aiStatus} />
                </div>
              </div>
            </div>
          </div>

          {/* Core Metadata Grid */}
          <div>
            <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Study Information
            </h3>
            <dl className="divide-y divide-[#EDF1F7] rounded-xl border border-[#E5E9F2] bg-white text-xs">
              <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                <dt className="text-[#64748B]">Patient ID</dt>
                <dd className="font-mono font-semibold text-[#172033]">
                  {scan.patientId}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                <dt className="text-[#64748B]">Patient Name</dt>
                <dd className="font-medium text-[#172033]">
                  {scan.patientName}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                <dt className="text-[#64748B]">Scan ID</dt>
                <dd className="font-mono font-semibold text-[#2563EB]">
                  {scan.scanId}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                <dt className="text-[#64748B]">Scan Type</dt>
                <dd className="font-medium text-[#172033]">
                  {scan.scanType} ({scan.fieldStrength})
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                <dt className="flex items-center gap-1.5 text-[#64748B]">
                  <Calendar className="h-3.5 w-3.5" />
                  Scan Date
                </dt>
                <dd className="font-medium tabular-nums text-[#172033]">
                  {formatClinicalDate(scan.scanDate)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                <dt className="flex items-center gap-1.5 text-[#64748B]">
                  <FileType2 className="h-3.5 w-3.5" />
                  MRI File Format
                </dt>
                <dd className="font-mono font-medium text-[#172033]">
                  {scan.mriFileFormat}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                <dt className="text-[#64748B]">Priority</dt>
                <dd>
                  <PriorityBadge priority={scan.priority} />
                </dd>
              </div>
            </dl>
          </div>

          {/* Assignment Information */}
          <div>
            <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Assignment Details
            </h3>
            <dl className="divide-y divide-[#EDF1F7] rounded-xl border border-[#E5E9F2] bg-white text-xs">
              <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                <dt className="flex items-center gap-1.5 text-[#64748B]">
                  <UserCheck className="h-3.5 w-3.5 text-[#2563EB]" />
                  Radiologist
                </dt>
                <dd className="text-right font-medium text-[#172033]">
                  {scan.assignedRadiologist}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                <dt className="flex items-center gap-1.5 text-[#64748B]">
                  <Calendar className="h-3.5 w-3.5" />
                  Assigned Date
                </dt>
                <dd className="font-medium tabular-nums text-[#172033]">
                  {formatClinicalDate(scan.assignedDate)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                <dt className="flex items-center gap-1.5 text-[#64748B]">
                  <Stethoscope className="h-3.5 w-3.5" />
                  Referring Dept
                </dt>
                <dd className="font-medium text-[#172033]">
                  {scan.referringDepartment}
                </dd>
              </div>
            </dl>
          </div>

          {/* Clinical Indication Note */}
          <div className="rounded-xl border border-[#E5E9F2] bg-[#FAFBFD] p-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Clinical Indication (Mock Record)
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#334155]">
              {scan.clinicalIndication}
            </p>
            <p className="mt-2 text-[11px] text-[#94A3B8]">
              {scan.sliceCount} axial slices · Sample assignment metadata only.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center gap-2.5 border-t border-[#E5E9F2] bg-[#FAFBFD] px-6 py-4">
          <Button
            type="button"
            onClick={() => onViewMriScan(scan)}
            className="flex-1 gap-2"
          >
            <ScanEye className="h-4 w-4" />
            View MRI Scan
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </aside>
    </div>
  );
}
