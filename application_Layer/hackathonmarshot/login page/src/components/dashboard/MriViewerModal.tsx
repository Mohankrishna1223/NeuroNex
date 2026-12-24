import { useEffect, useState } from "react";
import {
  CheckCircle2,
  RotateCcw,
  ScanEye,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import mriAxialFlair from "@/assets/mri-axial-flair.jpg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatClinicalDate } from "@/lib/utils";
import type { MriScanRecord, ReviewStatus } from "@/types/dashboard";

interface MriViewerModalProps {
  scan: MriScanRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdateReviewStatus: (scanId: string, nextStatus: ReviewStatus) => void;
}

export function MriViewerModal({
  scan,
  open,
  onOpenChange,
  onUpdateReviewStatus,
}: MriViewerModalProps) {
  const [slice, setSlice] = useState(24);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(108);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (scan) {
      setSlice(Math.ceil(scan.sliceCount / 2));
      setBrightness(scan.imageVariant === "t1c" ? 106 : 100);
      setContrast(scan.imageVariant === "t1c" ? 118 : 108);
      setZoom(1);
    }
  }, [scan]);

  if (!scan) return null;

  // Gentle simulated axial slice scale factor across slices so scrubbing feels responsive
  const normalizedPos =
    scan.sliceCount > 1 ? (slice - 1) / (scan.sliceCount - 1) : 0.5;
  const anatomicalScale = 0.86 + Math.sin(normalizedPos * Math.PI) * 0.16;

  const handleResetControls = () => {
    setBrightness(scan.imageVariant === "t1c" ? 106 : 100);
    setContrast(scan.imageVariant === "t1c" ? 118 : 108);
    setZoom(1);
    setSlice(Math.ceil(scan.sliceCount / 2));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto p-0">
        <DialogHeader className="border-b border-[#E5E9F2] px-6 py-4">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <DialogTitle className="flex items-center gap-2 text-base">
              <ScanEye className="h-5 w-5 text-[#2563EB]" />
              {scan.scanId} — {scan.scanType}
            </DialogTitle>
            <Badge
              variant={
                scan.aiStatus === "Flagged"
                  ? "danger"
                  : scan.aiStatus === "Normal"
                    ? "success"
                    : "default"
              }
            >
              AI: {scan.aiStatus}
            </Badge>
            <Badge
              variant={
                scan.reviewStatus === "Completed"
                  ? "success"
                  : scan.reviewStatus === "In Review"
                    ? "default"
                    : "warning"
              }
            >
              {scan.reviewStatus}
            </Badge>
          </div>
          <DialogDescription>
            {scan.patientName} ({scan.patientId}) · {scan.patientAge}y{" "}
            {scan.patientSex} · {formatClinicalDate(scan.scanDate)} ·{" "}
            {scan.modalityFieldStrength} MRI
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-0 md:grid-cols-12">
          {/* Left: Interactive Grayscale MRI Viewer */}
          <div className="flex flex-col bg-[#0A0F1A] p-4 md:col-span-7">
            <div className="relative flex aspect-square max-h-[390px] w-full items-center justify-center overflow-hidden rounded-lg border border-slate-800 bg-black">
              <img
                src={mriAxialFlair}
                alt={`Brain MRI slice ${slice} for ${scan.scanId}`}
                className="h-full w-full object-contain transition-transform duration-150"
                style={{
                  filter: `grayscale(100%) brightness(${brightness}%) contrast(${contrast}%)`,
                  transform: `scale(${zoom * anatomicalScale})`,
                }}
              />

              {/* Subtle orientation markers */}
              <span className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 font-mono text-[11px] text-slate-400">
                A
              </span>
              <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 font-mono text-[11px] text-slate-400">
                P
              </span>
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-slate-400">
                R
              </span>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-slate-400">
                L
              </span>

              <div className="pointer-events-none absolute left-3 top-2.5 font-mono text-[10px] leading-snug text-slate-300">
                <p>{scan.patientId}</p>
                <p className="text-slate-400">{scan.scanId}</p>
              </div>
              <div className="pointer-events-none absolute bottom-2.5 right-3 text-right font-mono text-[10px] leading-snug text-slate-300">
                <p>
                  IM: {slice}/{scan.sliceCount}
                </p>
                <p className="text-slate-400">
                  Z: {zoom.toFixed(1)}x · C: {contrast}%
                </p>
              </div>
            </div>

            {/* Viewer Controls */}
            <div className="mt-3 space-y-2.5 rounded-lg border border-slate-800 bg-[#101A2C] p-3 text-xs text-slate-200">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-medium text-slate-300">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Viewer Adjustments
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.8, +(z - 0.1).toFixed(1)))}
                    className="rounded p-1 text-slate-300 hover:bg-white/10"
                    aria-label="Zoom out"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(2.0, +(z + 0.1).toFixed(1)))}
                    className="rounded p-1 text-slate-300 hover:bg-white/10"
                    aria-label="Zoom in"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleResetControls}
                    className="ml-1 inline-flex items-center gap-1 rounded px-1.5 py-1 text-[11px] text-slate-300 hover:bg-white/10"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <label className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Slice</span>
                    <span className="tabular-nums text-slate-200">
                      {slice}/{scan.sliceCount}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={scan.sliceCount}
                    value={slice}
                    onChange={(e) => setSlice(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[#2563EB]"
                  />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Brightness</span>
                    <span className="tabular-nums text-slate-200">
                      {brightness}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={150}
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[#2563EB]"
                  />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Contrast</span>
                    <span className="tabular-nums text-slate-200">
                      {contrast}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={70}
                    max={180}
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[#2563EB]"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Right: Clinical Details & Frontend Actions */}
          <div className="flex flex-col justify-between gap-4 p-5 md:col-span-5">
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Clinical Indication
                </h4>
                <p className="mt-1 text-sm leading-relaxed text-[#172033]">
                  {scan.clinicalIndication}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#E5E9F2] bg-[#F8FAFC] p-3 text-xs">
                <div>
                  <span className="text-[#64748B]">Referring Physician</span>
                  <p className="mt-0.5 font-medium text-[#172033]">
                    {scan.referringPhysician}
                  </p>
                </div>
                <div>
                  <span className="text-[#64748B]">Priority</span>
                  <p className="mt-0.5 font-semibold text-[#172033]">
                    {scan.priority}
                  </p>
                </div>
                <div>
                  <span className="text-[#64748B]">Flagged Slices</span>
                  <p className="mt-0.5 font-semibold tabular-nums text-[#172033]">
                    {scan.flaggedSlices} of {scan.sliceCount}
                  </p>
                </div>
                <div>
                  <span className="text-[#64748B]">AI Confidence</span>
                  <p className="mt-0.5 font-semibold tabular-nums text-[#172033]">
                    {scan.aiConfidence !== null
                      ? `${scan.aiConfidence}%`
                      : "Pending"}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Automated AI Summary
                </h4>
                <div className="mt-1.5 rounded-lg border border-[#E5E9F2] bg-white p-3 text-xs leading-relaxed text-[#334155]">
                  {scan.aiSummary}
                </div>
                <p className="mt-1.5 text-[11px] text-[#94A3B8]">
                  Demo data only. All diagnostic findings require licensed
                  radiologist verification.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-[#EDF1F7] pt-4">
              {scan.reviewStatus === "Pending" && (
                <Button
                  variant="outline"
                  onClick={() => onUpdateReviewStatus(scan.id, "In Review")}
                  className="w-full"
                >
                  Start Scan Review
                </Button>
              )}
              {scan.reviewStatus !== "Completed" ? (
                <Button
                  onClick={() => {
                    onUpdateReviewStatus(scan.id, "Completed");
                    onOpenChange(false);
                  }}
                  className="w-full"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Mark Report Completed
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => onUpdateReviewStatus(scan.id, "In Review")}
                  className="w-full"
                >
                  Reopen for Review
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
