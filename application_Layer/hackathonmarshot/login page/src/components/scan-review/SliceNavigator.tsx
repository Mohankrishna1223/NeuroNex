import { ChevronLeft, ChevronRight } from "lucide-react";

interface SliceNavigatorProps {
  currentIndex: number; // 0-indexed
  totalSlices: number;
  positionMm: number;
  isFlagged: boolean;
  onChangeIndex: (index: number) => void;
}

export function SliceNavigator({
  currentIndex,
  totalSlices,
  positionMm,
  isFlagged,
  onChangeIndex,
}: SliceNavigatorProps) {
  const canPrev = currentIndex > 0;
  const canNext = currentIndex < totalSlices - 1;

  return (
    <div className="flex flex-col gap-2.5 border-t border-slate-800 bg-[#111827] px-3 py-3 text-slate-200 sm:flex-row sm:items-center sm:gap-4 sm:px-4">
      {/* Prev / Next Controls */}
      <div className="flex items-center justify-between gap-2 sm:justify-start">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => onChangeIndex(currentIndex - 1)}
            title="Previous slice (← or ↑ arrow key)"
            aria-label="Previous slice"
            className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-700 bg-[#0F172A] px-2.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </button>
          <button
            type="button"
            disabled={!canNext}
            onClick={() => onChangeIndex(currentIndex + 1)}
            title="Next slice (→ or ↓ arrow key)"
            aria-label="Next slice"
            className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-700 bg-[#0F172A] px-2.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <span className="font-mono text-xs text-slate-300 sm:hidden">
          {currentIndex + 1} / {totalSlices}
        </span>
      </div>

      {/* Slice Navigation Slider */}
      <div className="flex flex-1 items-center gap-3">
        <input
          type="range"
          min={0}
          max={Math.max(0, totalSlices - 1)}
          value={currentIndex}
          onChange={(e) => onChangeIndex(Number(e.target.value))}
          aria-label="Navigate MRI slices"
          className="h-1.5 flex-1 cursor-pointer accent-[#2563EB]"
        />
      </div>

      {/* Slice Indicator */}
      <div className="hidden items-center gap-2.5 sm:flex">
        {isFlagged && (
          <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300">
            AI Flagged
          </span>
        )}
        <span className="whitespace-nowrap font-mono text-xs font-medium tabular-nums text-white">
          Current Slice: {currentIndex + 1} / {totalSlices}
        </span>
        <span className="whitespace-nowrap font-mono text-[11px] tabular-nums text-slate-400">
          Pos: {positionMm >= 0 ? `+${positionMm}` : positionMm} mm
        </span>
      </div>
    </div>
  );
}
