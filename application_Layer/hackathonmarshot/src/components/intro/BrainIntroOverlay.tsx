import { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { BrainIntroFallback } from "@/components/intro/BrainIntroFallback";
import { BrainIntroScene } from "@/components/intro/BrainIntroScene";
import {
  createInitialIntroValues,
  type IntroTimelineValues,
} from "@/components/intro/introTypes";

interface BrainIntroOverlayProps {
  onComplete: () => void;
}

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

export function BrainIntroOverlay({ onComplete }: BrainIntroOverlayProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const titleGroupRef = useRef<HTMLDivElement | null>(null);
  const subtitleRef = useRef<HTMLParagraphElement | null>(null);
  const valuesRef = useRef<IntroTimelineValues>(createInitialIntroValues());
  const completedRef = useRef(false);

  const supportsWebGL = useMemo(() => detectWebGLSupport(), []);
  const prefersReducedMotion = useMemo(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const finishIntro = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  useEffect(() => {
    const v = valuesRef.current;

    const tl = gsap.timeline({
      onComplete: finishIntro,
    });

    // Respect prefers-reduced-motion or WebGL fallback with a calm, quick reveal
    if (prefersReducedMotion || !supportsWebGL) {
      tl.fromTo(
        titleGroupRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" }
      )
        .fromTo(
          subtitleRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.5, ease: "power2.out" },
          "-=0.25"
        )
        .to(overlayRef.current, {
          opacity: 0,
          duration: 0.65,
          delay: 0.9,
          ease: "power2.inOut",
        });

      return () => {
        tl.kill();
      };
    }

    // Full 5-Phase Cinematic 7.2-Second Opening Sequence
    // Phase 1 – Initialization (0.0s – 1.8s)
    tl.to(
      v,
      {
        particlesOpacity: 1,
        duration: 1.4,
        ease: "power2.out",
      },
      0.15
    )
      .to(
        v,
        {
          brainReveal: 1,
          brainScale: 1,
          duration: 1.7,
          ease: "power3.out",
        },
        0.35
      )
      // Phase 2 – Neural Activation (1.5s – 3.4s)
      .to(
        v,
        {
          outlineIntensity: 1,
          duration: 1.4,
          ease: "power2.inOut",
        },
        1.5
      )
      .to(
        v,
        {
          coreIntensity: 1,
          duration: 1.1,
          ease: "power2.out",
        },
        1.9
      )
      .to(
        v,
        {
          pulseIntensity: 1,
          duration: 1.1,
          ease: "power2.out",
        },
        2.15
      )
      // Phase 3 – MRI Scanning (3.0s – 5.1s)
      .to(
        v,
        {
          ringReveal: 1,
          duration: 1.15,
          ease: "power3.out",
        },
        3.0
      )
      .to(
        v,
        {
          scanBeamIntensity: 1,
          duration: 0.9,
          ease: "power2.out",
        },
        3.35
      )
      .to(
        v,
        {
          wavesOpacity: 1,
          duration: 1.4,
          ease: "power2.out",
        },
        3.15
      )
      // Phase 4 – Final Reveal (4.7s – 6.2s)
      .to(
        v,
        {
          finalBoost: 1,
          duration: 0.9,
          ease: "power2.out",
        },
        4.65
      )
      .fromTo(
        titleGroupRef.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.85, ease: "power3.out" },
        4.75
      )
      .fromTo(
        subtitleRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" },
        5.15
      )
      // Phase 5 – Smooth Fade-Out Transition into Login Page (6.35s – 7.25s)
      .to(
        overlayRef.current,
        {
          opacity: 0,
          duration: 0.9,
          ease: "power2.inOut",
        },
        6.35
      );

    // Optional keyboard escape to skip cleanly without adding UI clutter
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        tl.kill();
        gsap.to(overlayRef.current, {
          opacity: 0,
          duration: 0.35,
          ease: "power2.out",
          onComplete: finishIntro,
        });
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      tl.kill();
    };
  }, [prefersReducedMotion, supportsWebGL]);

  return (
    <div
      ref={overlayRef}
      role="presentation"
      aria-label="Brain MRI Review Assistant opening animation"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-end overflow-hidden bg-[#040A18] select-none"
    >
      {/* Full-Screen 3D Scene (or WebGL/Reduced-Motion Fallback) */}
      <div className="absolute inset-0">
        {supportsWebGL && !prefersReducedMotion ? (
          <BrainIntroScene
            valuesRef={valuesRef}
            fallback={<BrainIntroFallback />}
          />
        ) : (
          <BrainIntroFallback />
        )}
      </div>

      {/* Subtle Atmospheric Vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 42%, rgba(4,10,24,0) 32%, rgba(4,10,24,0.62) 100%)",
        }}
      />

      {/* Phase 4 Title Reveal */}
      <div
        ref={titleGroupRef}
        className="pointer-events-none relative z-10 mb-14 px-6 text-center opacity-0 sm:mb-16"
      >
        <h1 className="text-2xl font-semibold tracking-tight text-white drop-shadow-[0_2px_20px_rgba(34,211,238,0.35)] sm:text-4xl">
          Brain MRI Review Assistant
        </h1>
        <p
          ref={subtitleRef}
          className="mt-2 text-xs font-medium tracking-[0.22em] text-cyan-200/85 opacity-0 uppercase sm:text-sm"
        >
          Intelligent Imaging. Informed Decisions.
        </p>
      </div>
    </div>
  );
}
