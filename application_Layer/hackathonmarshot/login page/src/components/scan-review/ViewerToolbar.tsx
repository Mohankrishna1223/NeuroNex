import {
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { ViewSelector } from "@/components/scan-review/ViewSelector";
import { cn } from "@/lib/utils";
import type { MriViewPlane } from "@/types/mri";

interface ViewerToolbarProps {
  activePlane: MriViewPlane;
  onSelectPlane: (plane: MriViewPlane) => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  rotation: number;
  onRotate: () => void;
  showAiOverlay: boolean;
  onToggleAiOverlay: () => void;
  hasFlaggedRegionsOnSlice: boolean;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export function ViewerToolbar({
  activePlane,
  onSelectPlane,
  zoom,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  rotation,
  onRotate,
  showAiOverlay,
  onToggleAiOverlay,
  hasFlaggedRegionsOnSlice,
  isFullscreen,
  onToggleFullscreen,
}: ViewerToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800 bg-[#111827] px-3 py-2.5 sm:px-4">
      {/* Plane Selector */}
      <ViewSelector activePlane={activePlane} onSelectPlane={onSelectPlane} />

      {/* Imaging Controls */}
      <div className="flex flex-wrap items-center gap-1.5">
        <div className="inline-flex items-center rounded-lg border border-slate-700/80 bg-[#0F172A] p-0.5">
          <button
            type="button"
            onClick={onZoomOut}
            disabled={zoom <= 0.6}
            title="Zoom out (-)"
            aria-label="Zoom out"
            className="rounded-md p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-40"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span
            className="min-w-[44px] px-1 text-center font-mono text-[11px] font-medium tabular-nums text-slate-200"
            title="Current zoom level"
          >
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={onZoomIn}
            disabled={zoom >= 2.5}
            title="Zoom in (+)"
            aria-label="Zoom in"
            className="rounded-md p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-40"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onResetZoom}
            title="Reset zoom and rotation (R)"
            aria-label="Reset zoom"
            className="rounded-md p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onRotate}
          title={`Rotate 90° clockwise (current: ${rotation}°)`}
          aria-label="Rotate image 90 degrees"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#0F172A] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <RotateCw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Rotate</span>
        </button>

        <button
          type="button"
          onClick={onToggleAiOverlay}
          aria-pressed={showAiOverlay}
          title={
            showAiOverlay
              ? "Hide illustrative AI suggestion overlay"
              : "Show illustrative AI suggestion overlay"
          }
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
            showAiOverlay
              ? "border-amber-500/60 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"
              : "border-slate-700/80 bg-[#0F172A] text-slate-300 hover:bg-white/10 hover:text-white"
          )}
        >
          {showAiOverlay ? (
            <Eye className="h-3.5 w-3.5" />
          ) : (
            <EyeOff className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">AI Overlay</span>
          {hasFlaggedRegionsOnSlice && (
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen view"}
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          className="inline-flex items-center justify-center rounded-lg border border-slate-700/80 bg-[#0F172A] p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          {isFullscreen ? (
            <Minimize2 className="h-4 w-4" />
          ) : (
            <Maximize2 className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}
