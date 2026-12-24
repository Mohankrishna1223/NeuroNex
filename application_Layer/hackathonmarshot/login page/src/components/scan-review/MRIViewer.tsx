import { useEffect, useRef, useState } from "react";
import { ImageOff } from "lucide-react";
import { AIOverlay } from "@/components/scan-review/AIOverlay";
import { SliceNavigator } from "@/components/scan-review/SliceNavigator";
import { ViewerToolbar } from "@/components/scan-review/ViewerToolbar";
import type {
  AiFlaggedRegion,
  MriPlaneSeries,
  MriStudyRecord,
  MriViewPlane,
} from "@/types/mri";

interface MRIViewerProps {
  study: MriStudyRecord;
  activePlane: MriViewPlane;
  series: MriPlaneSeries;
  currentIndex: number;
  onSelectPlane: (plane: MriViewPlane) => void;
  onChangeSlice: (index: number) => void;
  showAiOverlay: boolean;
  onToggleAiOverlay: () => void;
  selectedRegion: AiFlaggedRegion | null;
  onSelectRegion: (region: AiFlaggedRegion | null) => void;
  loading?: boolean;
}

export function MRIViewer({
  study,
  activePlane,
  series,
  currentIndex,
  onSelectPlane,
  onChangeSlice,
  showAiOverlay,
  onToggleAiOverlay,
  selectedRegion,
  onSelectRegion,
  loading = false,
}: MRIViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const activeSlice = series.slices[currentIndex] ?? series.slices[0];

  // Clear error state whenever slice changes
  useEffect(() => {
    setImageError(false);
  }, [activeSlice.imageUrl]);

  // Keep fullscreen state synced with browser Escape exit
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  // Keyboard shortcuts for fast clinical slice scrolling
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        onChangeSlice(Math.max(0, currentIndex - 1));
      } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        onChangeSlice(Math.min(series.slices.length - 1, currentIndex + 1));
      } else if (event.key === "+" || event.key === "=") {
        setZoom((z) => Math.min(2.5, +(z + 0.2).toFixed(1)));
      } else if (event.key === "-") {
        setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)));
      } else if (event.key.toLowerCase() === "r") {
        setZoom(1);
        setRotation(0);
      } else if (event.key === "1") {
        onSelectPlane("axial");
      } else if (event.key === "2") {
        onSelectPlane("coronal");
      } else if (event.key === "3") {
        onSelectPlane("sagittal");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, series.slices.length, onChangeSlice, onSelectPlane]);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback: ignore silently if browser blocks fullscreen API
    }
  };

  const handleZoomIn = () => setZoom((z) => Math.min(2.5, +(z + 0.2).toFixed(1)));
  const handleZoomOut = () => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)));
  const handleReset = () => {
    setZoom(1);
    setRotation(0);
  };
  const handleRotate = () => setRotation((deg) => (deg + 90) % 360);

  return (
    <div
      ref={containerRef}
      className="flex flex-col overflow-hidden rounded-xl border border-[#1E293B] bg-[#06090F] shadow-card"
    >
      {/* Top PACS Toolbar */}
      <ViewerToolbar
        activePlane={activePlane}
        onSelectPlane={onSelectPlane}
        zoom={zoom}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onResetZoom={handleReset}
        rotation={rotation}
        onRotate={handleRotate}
        showAiOverlay={showAiOverlay}
        onToggleAiOverlay={onToggleAiOverlay}
        hasFlaggedRegionsOnSlice={activeSlice.flaggedRegions.length > 0}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
      />

      {/* Dark Imaging Canvas */}
      <div
        className="relative flex min-h-[380px] flex-1 items-center justify-center overflow-hidden bg-black p-4 sm:min-h-[460px] lg:min-h-[500px]"
        onClick={() => onSelectRegion(null)}
      >
        {loading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="h-[280px] w-[280px] animate-pulse rounded-full bg-slate-800/70 sm:h-[360px] sm:w-[360px]" />
            <p className="font-mono text-xs text-slate-400">
              Loading MRI series...
            </p>
          </div>
        ) : imageError ? (
          <div className="flex max-w-xs flex-col items-center rounded-xl border border-slate-800 bg-[#0F172A] px-6 py-8 text-center">
            <ImageOff className="h-9 w-9 text-slate-400" />
            <h3 className="mt-3 text-sm font-semibold text-white">
              Sample MRI image unavailable
            </h3>
            <p className="mt-1 font-mono text-[11px] text-slate-400">
              {activeSlice.imageUrl}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Confirm local slice assets exist in{" "}
              <code className="text-slate-300">public/images/mri/</code>.
            </p>
          </div>
        ) : (
          <div
            className="relative aspect-square w-full max-w-[440px] transition-transform duration-150 ease-out"
            style={{
              transform: `scale(${zoom}) rotate(${rotation}deg)`,
            }}
          >
            <img
              src={activeSlice.imageUrl}
              alt={`${series.label} brain MRI slice ${activeSlice.sliceNumber} of ${series.slices.length}`}
              onError={() => setImageError(true)}
              className="h-full w-full select-none object-contain grayscale"
              draggable={false}
            />

            <AIOverlay
              regions={activeSlice.flaggedRegions}
              visible={showAiOverlay}
              selectedRegionId={selectedRegion?.id ?? null}
              onSelectRegion={(region) => onSelectRegion(region)}
            />
          </div>
        )}

        {/* Radiological Orientation Markers */}
        <span className="pointer-events-none absolute left-1/2 top-2.5 -translate-x-1/2 font-mono text-xs font-semibold tracking-widest text-slate-300">
          {series.orientationMarkers.top}
        </span>
        <span className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 font-mono text-xs font-semibold tracking-widest text-slate-300">
          {series.orientationMarkers.bottom}
        </span>
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs font-semibold text-slate-300">
          {series.orientationMarkers.left}
        </span>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs font-semibold text-slate-300">
          {series.orientationMarkers.right}
        </span>

        {/* Top-left DICOM-style info readout */}
        <div className="pointer-events-none absolute left-3.5 top-3 space-y-0.5 font-mono text-[10px] leading-snug text-slate-300/95">
          <p className="font-semibold text-white">{study.patientId}</p>
          <p>{study.scanId}</p>
          <p className="text-slate-400">
            {study.scanModality} · {study.fieldStrength}
          </p>
          <p className="text-slate-400">{series.label.toUpperCase()} VIEW</p>
        </div>

        {/* Top-right technical readout */}
        <div className="pointer-events-none absolute right-3.5 top-3 space-y-0.5 text-right font-mono text-[10px] leading-snug text-slate-300/95">
          <p>{activeSlice.dimensions}</p>
          <p className="text-slate-400">
            THK: {series.sliceThicknessMm.toFixed(1)} mm
          </p>
          <p className="text-slate-400">ROT: {rotation}°</p>
          <p className="text-slate-400">ZOOM: {Math.round(zoom * 100)}%</p>
        </div>

        {/* Bottom-left slice info & keyboard hint */}
        <div className="pointer-events-none absolute bottom-3 left-3.5 space-y-0.5 font-mono text-[10px] text-slate-400">
          <p className="text-slate-200">
            IM: {activeSlice.sliceNumber}/{series.slices.length}
          </p>
          <p>
            SL: {activeSlice.positionMm >= 0 ? `+${activeSlice.positionMm}` : activeSlice.positionMm} mm
          </p>
        </div>

        {/* Bottom-right overlay disclaimer when AI overlay is visible */}
        {showAiOverlay && activeSlice.flaggedRegions.length > 0 && (
          <div className="pointer-events-none absolute bottom-3 right-3.5 rounded bg-amber-500/20 px-2 py-1 font-mono text-[9.5px] font-medium text-amber-200 ring-1 ring-amber-400/40">
            Illustrative AI Overlay — Not Diagnostic
          </div>
        )}

        {/* Selected region quick callout */}
        {showAiOverlay && selectedRegion && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-12 left-1/2 z-10 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-lg border border-amber-400/50 bg-[#0F172A]/95 px-3.5 py-2.5 text-xs text-slate-200 shadow-lg"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-amber-300">
                {selectedRegion.label} (Illustrative)
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                Score: {selectedRegion.illustrativeScore}% (demo)
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-snug text-slate-300">
              {selectedRegion.regionNote}
            </p>
          </div>
        )}
      </div>

      {/* Bottom Slice Navigation Bar */}
      <SliceNavigator
        currentIndex={currentIndex}
        totalSlices={series.slices.length}
        positionMm={activeSlice.positionMm}
        isFlagged={activeSlice.isFlagged}
        onChangeIndex={onChangeSlice}
      />

      {/* Compact Keyboard Shortcut Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 bg-[#0A0F1A] px-4 py-1.5 font-mono text-[10px] text-slate-400">
        <span>
          Keys: <kbd className="text-slate-200">←/→</kbd> Slice ·{" "}
          <kbd className="text-slate-200">1/2/3</kbd> Plane ·{" "}
          <kbd className="text-slate-200">+/-</kbd> Zoom ·{" "}
          <kbd className="text-slate-200">R</kbd> Reset
        </span>
        <span className="text-slate-500">{series.description}</span>
      </div>
    </div>
  );
}
