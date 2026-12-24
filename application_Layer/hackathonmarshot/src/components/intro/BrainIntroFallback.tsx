import { Brain } from "lucide-react";

/**
 * Lightweight CSS fallback rendered when WebGL is unavailable or
 * prefers-reduced-motion is enabled.
 */
export function BrainIntroFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#040A18]">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(37,99,235,0.22), rgba(147,51,234,0.14) 36%, rgba(4,10,24,0) 70%)",
        }}
      />
      <div className="relative flex h-44 w-44 items-center justify-center rounded-full border border-cyan-400/40 bg-[#0A1730]/70 shadow-[0_0_80px_rgba(34,211,238,0.25)]">
        <div className="h-32 w-32 rounded-full border border-purple-400/35 flex items-center justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-orange-400/15 shadow-[0_0_40px_rgba(251,146,60,0.45)]">
            <Brain className="h-11 w-11 text-cyan-300" />
          </div>
        </div>
      </div>
    </div>
  );
}
