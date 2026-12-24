import { cn } from "@/lib/utils";
import type { AiFlaggedRegion } from "@/types/mri";

interface AIOverlayProps {
  regions: AiFlaggedRegion[];
  visible: boolean;
  selectedRegionId: string | null;
  onSelectRegion: (region: AiFlaggedRegion) => void;
}

export function AIOverlay({
  regions,
  visible,
  selectedRegionId,
  onSelectRegion,
}: AIOverlayProps) {
  if (!visible || regions.length === 0) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0"
      aria-label="Illustrative preliminary AI suggestion overlay"
    >
      {regions.map((region) => {
        const isSelected = region.id === selectedRegionId;
        return (
          <button
            key={region.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectRegion(region);
            }}
            title={`${region.label} — Illustrative suggestion only (${region.illustrativeScore}% score). Click for note.`}
            style={{
              left: `${region.x}%`,
              top: `${region.y}%`,
              width: `${region.width}%`,
              height: `${region.height}%`,
            }}
            className={cn(
              "pointer-events-auto absolute rounded border-2 border-dashed transition-colors focus:outline-none focus:ring-2 focus:ring-amber-300",
              isSelected
                ? "border-rose-400 bg-rose-500/20"
                : "border-amber-400 bg-amber-400/15 hover:bg-amber-400/25"
            )}
          >
            <span
              className={cn(
                "absolute -top-5 left-0 whitespace-nowrap rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wide",
                isSelected
                  ? "bg-rose-600 text-white"
                  : "bg-amber-500 text-slate-950"
              )}
            >
              {region.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
