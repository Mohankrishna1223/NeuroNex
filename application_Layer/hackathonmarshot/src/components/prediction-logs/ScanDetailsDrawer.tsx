import { useEffect } from "react";
import { ArrowRight, ScanLine, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type {
  LogProcessingStatus,
  PredictionLogRecord,
} from "@/types/predictionLogs";

interface ScanDetailsDrawerProps {
  scanId: string | null;
  allRecords: PredictionLogRecord[];
  onClose: () => void;
  onSelectPrediction: (record: PredictionLogRecord) => void;
}

const STATUS_VARIANT: Record<
  LogProcessingStatus,
  "success" | "danger" | "warning" | "default"
> = {
  Successful: "success",
  Failed: "danger",
  Pending: "warning",
  Processing: "default",
};

export function ScanDetailsDrawer({
  scanId,
  allRecords,
  onClose,
  onSelectPrediction,
}: ScanDetailsDrawerProps) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!scanId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [scanId, onClose]);

  if (!scanId) return null;

  const history = allRecords
    .filter((r) => r.scanId === scanId)
    .sort((a, b) => b.predictionDateIso.localeCompare(a.predictionDateIso));

  const latest = history[0];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Scan details for ${scanId}`}
    >
      <div
        className="fixed inset-0 bg-[#101D35]/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E5E9F2] px-5 py-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
              <ScanLine className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-mono text-base font-bold text-[#172033]">
                {scanId}
              </h3>
              <p className="text-xs text-[#64748B]">
                Associated scan metadata and AI prediction run history (demo)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scan details drawer"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172033]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {latest ? (
            <>
              <div>
                <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Scan Metadata
                </h4>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <Meta label="Scan ID" value={latest.scanId} mono />
                  <Meta label="Patient ID" value={latest.patientId} mono />
                  <Meta label="Primary Modality" value={latest.scanType} />
                  <Meta
                    label="Slice Count"
                    value={`${latest.totalSlices} slices`}
                  />
                  <Meta label="Facility" value={latest.facility} />
                  <Meta label="Uploaded By" value={latest.uploadedBy} />
                </div>
              </div>

              <div>
                <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Prediction History ({history.length} run
                  {history.length === 1 ? "" : "s"})
                </h4>

                <div className="space-y-2.5">
                  {history.map((item) => (
                    <div
                      key={item.predictionId}
                      className="rounded-xl border border-[#E5E9F2] bg-[#F8FAFC] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#172033]">
                          {item.predictionId}
                        </span>
                        <Badge variant={STATUS_VARIANT[item.processingStatus]}>
                          {item.processingStatus}
                        </Badge>
                      </div>

                      <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11.5px] text-[#5B6B82]">
                        <span>Model: {item.modelVersion}</span>
                        <span>
                          Duration:{" "}
                          {item.processingDurationSec !== null
                            ? `${item.processingDurationSec.toFixed(1)}s`
                            : "—"}
                        </span>
                        <span>Type: {item.scanType}</span>
                        <span>
                          Confidence:{" "}
                          {item.confidenceScore !== null
                            ? `${item.confidenceScore.toFixed(1)}%`
                            : "—"}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between border-t border-[#E5E9F2] pt-2">
                        <span className="tabular-nums text-[11px] text-[#64748B]">
                          {item.predictionDateDisplay}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            onClose();
                            onSelectPrediction(item);
                          }}
                          className="h-7 px-2 text-xs text-[#2563EB] hover:bg-blue-50 hover:text-[#1D4ED8]"
                        >
                          View Prediction Details
                          <ArrowRight className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <p className="text-xs text-[#64748B]">
              No demo metadata found for {scanId}.
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-[#E5E9F2] bg-[#F8FAFC] px-5 py-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onClose();
              navigate("/admin/scan-management", { state: { scanId } });
            }}
          >
            Open Scan Management
          </Button>
          <Button size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

function Meta({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] px-3 py-2">
      <p className="text-[11px] text-[#64748B]">{label}</p>
      <p
        className={`mt-0.5 font-semibold text-[#172033] ${mono ? "font-mono" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}
