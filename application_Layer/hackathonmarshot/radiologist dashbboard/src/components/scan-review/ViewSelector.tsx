import { cn } from "@/lib/utils";
import type { MriViewPlane } from "@/types/mri";

interface ViewSelectorProps {
  activePlane: MriViewPlane;
  onSelectPlane: (plane: MriViewPlane) => void;
}

const PLANES: Array<{ id: MriViewPlane; label: string; hint: string }> = [
  { id: "axial", label: "Axial", hint: "Horizontal view (key: 1)" },
  { id: "coronal", label: "Coronal", hint: "Frontal view (key: 2)" },
  { id: "sagittal", label: "Sagittal", hint: "Lateral view (key: 3)" },
];

export function ViewSelector({
  activePlane,
  onSelectPlane,
}: ViewSelectorProps) {
  return (
    <div
      className="inline-flex items-center rounded-lg border border-slate-700/80 bg-[#0F172A] p-0.5"
      role="tablist"
      aria-label="MRI viewing plane"
    >
      {PLANES.map((plane) => {
        const isActive = activePlane === plane.id;
        return (
          <button
            key={plane.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            title={plane.hint}
            onClick={() => onSelectPlane(plane.id)}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              isActive
                ? "bg-[#2563EB] text-white shadow-sm"
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            )}
          >
            {plane.label}
          </button>
        );
      })}
    </div>
  );
}
