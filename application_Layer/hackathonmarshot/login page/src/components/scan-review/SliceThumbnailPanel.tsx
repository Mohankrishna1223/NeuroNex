import { useEffect, useRef } from "react";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MriSliceItem } from "@/types/mri";

interface SliceThumbnailPanelProps {
  planeLabel: string;
  slices: MriSliceItem[];
  currentIndex: number;
  onSelectSlice: (index: number) => void;
}

export function SliceThumbnailPanel({
  planeLabel,
  slices,
  currentIndex,
  onSelectSlice,
}: SliceThumbnailPanelProps) {
  const activeThumbRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    activeThumbRef.current?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: "smooth",
    });
  }, [currentIndex]);

  const flaggedCount = slices.filter((s) => s.isFlagged).length;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-[#E5E9F2] bg-white shadow-card">
      <div className="flex items-center justify-between gap-2 border-b border-[#EDF1F7] px-3.5 py-2.5">
        <div>
          <h3 className="text-xs font-semibold text-[#172033]">
            {planeLabel} Slices
          </h3>
          <p className="text-[10px] text-[#64748B]">
            {slices.length} slices · {flaggedCount} flagged
          </p>
        </div>
        <span className="rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums text-[#475569]">
          #{currentIndex + 1}
        </span>
      </div>

      {/* Horizontal scroll on mobile/tablet, vertical scroll on xl desktop */}
      <div className="flex gap-2 overflow-x-auto p-2.5 xl:max-h-[540px] xl:flex-col xl:overflow-x-hidden xl:overflow-y-auto">
        {slices.map((slice, idx) => {
          const isSelected = idx === currentIndex;
          return (
            <button
              key={slice.imageUrl}
              ref={isSelected ? activeThumbRef : null}
              type="button"
              onClick={() => onSelectSlice(idx)}
              aria-current={isSelected ? "true" : undefined}
              title={`Slice ${slice.sliceNumber} (${slice.positionMm >= 0 ? "+" : ""}${slice.positionMm} mm)${slice.isFlagged ? " — AI-flagged sample slice" : ""}`}
              className={cn(
                "group relative shrink-0 overflow-hidden rounded-lg border bg-black p-1 text-left transition-all xl:w-full",
                isSelected
                  ? "border-[#2563EB] ring-2 ring-[#2563EB]/30"
                  : "border-[#CBD5E1] hover:border-[#64748B]"
              )}
            >
              <div className="relative h-16 w-16 overflow-hidden rounded bg-black xl:h-20 xl:w-full">
                <img
                  src={slice.thumbnailUrl}
                  alt={`${planeLabel} slice ${slice.sliceNumber} thumbnail`}
                  loading="lazy"
                  className="h-full w-full object-contain grayscale"
                />

                {slice.isFlagged && (
                  <span
                    className="absolute right-1 top-1 inline-flex items-center gap-0.5 rounded bg-amber-500 px-1 py-0.5 text-[9px] font-bold text-slate-950 shadow-sm"
                    title="Illustrative AI-flagged slice"
                  >
                    <AlertTriangle className="h-2.5 w-2.5" />
                  </span>
                )}
              </div>

              <div className="mt-1 flex items-center justify-between px-0.5 font-mono text-[10px]">
                <span
                  className={cn(
                    "font-semibold tabular-nums",
                    isSelected ? "text-[#93C5FD]" : "text-slate-300"
                  )}
                >
                  {slice.sliceNumber}/{slices.length}
                </span>
                <span className="hidden text-slate-400 xl:inline">
                  {slice.positionMm >= 0 ? `+${slice.positionMm}` : slice.positionMm}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
