import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  ImageOff,
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AnalysisPlane, AnalysisPlaneData } from "@/types/aiAnalysis";

interface AIAnalysisViewerProps {
  patientId: string;
  scanId: string;
  activePlane: AnalysisPlane;
  planeData: AnalysisPlaneData;
  currentIndex: number;
  onSelectPlane: (plane: AnalysisPlane) => void;
  onChangeSlice: (index: number) => void;
  showOverlay: boolean;
  onToggleOverlay: () => void;
  loading?: boolean;
}

const PLANES: Array<{ id: AnalysisPlane; label: string }> = [
  { id: "axial", label: "Axial" },
  { id: "coronal", label: "Coronal" },
  { id: "sagittal", label: "Sagittal" },
];

export function AIAnalysisViewer({
  patientId,
  scanId,
  activePlane,
  planeData,
  currentIndex,
  onSelectPlane,
  onChangeSlice,
  showOverlay,
  onToggleOverlay,
  loading = false,
}: AIAnalysisViewerProps) {
  const viewerRef = useRef<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const slice = planeData.slices[currentIndex] ?? planeData.slices[0];

  useEffect(() => {
    setImageError(false);
  }, [slice.imageUrl]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && viewerRef.current) {
        await viewerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial silently
    }
  };

  return (
    <div
      ref={viewerRef}
      className="flex h-full flex-col overflow-hidden rounded-xl border border-[#1E293B] bg-[#06090F] shadow-card"
    >
      {/* Top Viewer Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800 bg-[#111827] px-3.5 py-2.5">
        <div
          className="inline-flex rounded-lg border border-slate-700 bg-[#0F172A] p-0.5"
          role="tablist"
          aria-label="Analysis MRI plane"
        >
          {PLANES.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={activePlane === p.id}
              onClick={() => onSelectPlane(p.id)}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                activePlane === p.id
                  ? "bg-[#2563EB] text-white"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex items-center rounded-lg border border-slate-700 bg-[#0F172A] p-0.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))}
              disabled={zoom <= 0.6}
              title="Zoom out"
              aria-label="Zoom out"
              className="rounded p-1.5 text-slate-300 hover:bg-white/10 disabled:opacity-40"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[42px] text-center font-mono text-[11px] tabular-nums text-slate-200">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.2).toFixed(1)))}
              disabled={zoom >= 2.4}
              title="Zoom in"
              aria-label="Zoom in"
              className="rounded p-1.5 text-slate-300 hover:bg-white/10 disabled:opacity-40"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              title="Reset zoom"
              aria-label="Reset zoom"
              className="rounded p-1.5 text-slate-300 hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleOverlay}
            aria-pressed={showOverlay}
            title="Toggle illustrative AI overlay"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
              showOverlay
                ? "border-amber-500/60 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"
                : "border-slate-700 bg-[#0F172A] text-slate-300 hover:bg-white/10"
            )}
          >
            {showOverlay ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">AI Overlay</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            title={isFullscreen ? "Exit fullscreen" : "Fullscreen view"}
            aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen view"}
            className="rounded-lg border border-slate-700 bg-[#0F172A] p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Main Grayscale Canvas */}
      <div className="relative flex min-h-[340px] flex-1 items-center justify-center overflow-hidden bg-black p-4 sm:min-h-[420px]">
        {loading ? (
          <div className="h-[280px] w-[280px] animate-pulse rounded-full bg-slate-800/70" />
        ) : imageError ? (
          <div className="flex flex-col items-center text-center text-slate-400">
            <ImageOff className="h-8 w-8" />
            <p className="mt-2 text-xs font-medium text-white">
              Slice image unavailable
            </p>
            <p className="font-mono text-[11px]">{slice.imageUrl}</p>
          </div>
        ) : (
          <div
            className="relative aspect-square w-full max-w-[390px] transition-transform duration-150"
            style={{ transform: `scale(${zoom})` }}
          >
            <img
              src={slice.imageUrl}
              alt={`${planeData.label} brain MRI slice ${slice.sliceNumber}`}
              onError={() => setImageError(true)}
              className="h-full w-full select-none object-contain grayscale"
              draggable={false}
            />

            {showOverlay &&
              slice.overlays.map((ov) => (
                <div
                  key={ov.id}
                  style={{
                    left: `${ov.x}%`,
                    top: `${ov.y}%`,
                    width: `${ov.width}%`,
                    height: `${ov.height}%`,
                  }}
                  title={`${ov.label} — Illustrative sample marker (${ov.score}% model score)`}
                  className="pointer-events-none absolute rounded border-2 border-dashed border-amber-400 bg-amber-400/15"
                >
                  <span className="absolute -top-5 left-0 whitespace-nowrap rounded bg-amber-500 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-slate-950">
                    {ov.label}
                  </span>
                </div>
              ))}
          </div>
        )}

        {/* Orientation Labels */}
        <span className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 font-mono text-[11px] text-slate-400">
          {planeData.orientation.top}
        </span>
        <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 font-mono text-[11px] text-slate-400">
          {planeData.orientation.bottom}
        </span>
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-slate-400">
          {planeData.orientation.left}
        </span>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-slate-400">
          {planeData.orientation.right}
        </span>

        {/* Readouts */}
        <div className="pointer-events-none absolute left-3.5 top-2.5 font-mono text-[10px] leading-snug text-slate-300">
          <p className="font-semibold text-white">{patientId}</p>
          <p className="text-slate-400">{scanId}</p>
          <p className="text-slate-400">{planeData.label.toUpperCase()}</p>
        </div>

        <div className="pointer-events-none absolute right-3.5 top-2.5 text-right font-mono text-[10px] leading-snug text-slate-300">
          <p>Est. Score: {slice.confidenceScore}%</p>
          <p className="text-slate-400">
            Pos: {slice.positionMm >= 0 ? `+${slice.positionMm}` : slice.positionMm} mm
          </p>
          <p className="text-amber-300/90">Demo Data</p>
        </div>

        {showOverlay && slice.overlays.length > 0 && (
          <div className="pointer-events-none absolute bottom-2.5 right-3 rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[9.5px] font-medium text-amber-200 ring-1 ring-amber-400/40">
            Illustrative Sample Overlay
          </div>
        )}
      </div>

      {/* Bottom Slice Navigation */}
      <div className="flex flex-col gap-2.5 border-t border-slate-800 bg-[#111827] px-3.5 py-3 text-slate-200 sm:flex-row sm:items-center sm:gap-3.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentIndex <= 0}
            onClick={() => onChangeSlice(currentIndex - 1)}
            className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-700 bg-[#0F172A] px-2.5 text-xs hover:bg-white/10 disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>
          <button
            type="button"
            disabled={currentIndex >= planeData.slices.length - 1}
            onClick={() => onChangeSlice(currentIndex + 1)}
            className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-700 bg-[#0F172A] px-2.5 text-xs hover:bg-white/10 disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <input
          type="range"
          min={0}
          max={Math.max(0, planeData.slices.length - 1)}
          value={currentIndex}
          onChange={(e) => onChangeSlice(Number(e.target.value))}
          aria-label="Slice navigation slider"
          className="h-1.5 flex-1 cursor-pointer accent-[#2563EB]"
        />

        <span className="whitespace-nowrap font-mono text-xs font-medium tabular-nums text-white">
          Current Slice: {currentIndex + 1} / {planeData.slices.length}
        </span>
      </div>
    </div>
  );
}
