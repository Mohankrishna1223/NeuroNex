import { useMemo, useRef } from "react";
import { Brain, Info, X } from "lucide-react";
import { Navigate } from "react-router-dom";
import { LoginForm } from "@/components/auth/LoginForm";
import { BrainIntroFallback } from "@/components/intro/BrainIntroFallback";
import { BrainIntroScene } from "@/components/intro/BrainIntroScene";
import {
  createSteadyIntroValues,
  type IntroTimelineValues,
} from "@/components/intro/introTypes";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { ROLE_DASHBOARD_PATHS } from "@/data/mockAuthData";

function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export default function LoginPage() {
  const { user, isAuthenticated, loginNotice, clearLoginNotice } = useAuth();
  const steadyValuesRef = useRef<IntroTimelineValues>(createSteadyIntroValues());

  const supportsWebGL = useMemo(() => detectWebGLSupport(), []);
  const prefersReducedMotion = useMemo(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  if (isAuthenticated && user) {
    return <Navigate to={ROLE_DASHBOARD_PATHS[user.role]} replace />;
  }

  return (
    <div className="relative flex min-h-[100dvh] flex-col overflow-x-hidden bg-[#040A18] sm:items-center sm:justify-center sm:px-6 sm:py-10">
      {/* Live 3D Anatomical Brain Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {supportsWebGL && !prefersReducedMotion ? (
          <BrainIntroScene
            valuesRef={steadyValuesRef}
            fallback={<BrainIntroFallback />}
          />
        ) : (
          <BrainIntroFallback />
        )}
      </div>

      {/* Subtle dark-navy vignette for contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1]"
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(4,10,24,0.08) 0%, rgba(4,10,24,0.42) 60%, rgba(4,10,24,0.82) 100%)",
        }}
      />

      {/* Foreground Content */}
      <div className="relative z-10 flex w-full flex-1 flex-col justify-between sm:flex-none sm:items-center sm:justify-center">
        {/* Transparent Mobile App-Style Brand Header over 3D Scene */}
        <div className="safe-pt px-6 pb-4 pt-10 text-center text-white sm:hidden">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/35 bg-[#0A1E3D]/90 shadow-lg shadow-black/40">
            <Brain className="h-7 w-7 text-cyan-300" />
          </div>
          <p className="mt-3 text-lg font-semibold tracking-tight text-white">
            Brain MRI Review Assistant
          </p>
          <p className="mt-0.5 text-[11px] font-medium tracking-[0.14em] text-cyan-200/85 uppercase">
            Intelligent Imaging. Informed Decisions.
          </p>
        </div>

        <div className="mx-auto w-full max-w-[440px] space-y-4 px-4 pb-8 pt-2 sm:px-0 sm:pb-0 sm:pt-0">
          {/* Compact Brand Header on Tablet & Desktop */}
          <div className="hidden flex-col items-center text-center sm:flex">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/35 bg-[#0A1E3D]/90 text-cyan-300 shadow-lg shadow-black/40">
              <Brain className="h-6 w-6" />
            </div>
            <p className="mt-3 text-lg font-semibold tracking-tight text-white">
              Brain MRI Review Assistant
            </p>
            <p className="mt-0.5 text-[11px] font-medium tracking-[0.16em] text-cyan-200/85 uppercase">
              Intelligent Imaging. Informed Decisions.
            </p>
          </div>

          {loginNotice && (
            <div
              role="status"
              className="flex items-center justify-between gap-2 rounded-xl border border-cyan-400/30 bg-[#0A1D38]/92 px-3.5 py-2.5 text-xs font-medium text-cyan-100"
            >
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 shrink-0 text-cyan-300" />
                <span>{loginNotice}</span>
              </div>
              <button
                type="button"
                onClick={clearLoginNotice}
                className="rounded p-0.5 text-cyan-200 hover:bg-cyan-400/15"
                aria-label="Dismiss notice"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <Card className="rounded-2xl border border-cyan-400/20 bg-[#050E1E]/90 p-5 text-white shadow-[0_24px_60px_rgba(0,0,0,0.65)] sm:p-7">
            <div className="mb-5">
              <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                Welcome Back
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-slate-300/90">
                Sign in with your email or User ID to go directly to your
                dashboard.
              </p>
            </div>

            <LoginForm />
          </Card>

          <p className="safe-pb px-2 text-center text-[11px] leading-relaxed text-slate-300/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
            <strong className="font-semibold text-white">
              Brain MRI Review Assistant
            </strong>{" "}
            — Frontend demonstration environment only. No real authentication
            backend or clinical data is used.
          </p>
        </div>
      </div>
    </div>
  );
}
