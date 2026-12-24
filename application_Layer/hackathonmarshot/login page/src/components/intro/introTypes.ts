export interface IntroTimelineValues {
  /** Phase 1: Atmospheric blue particles fading in (0 -> 1) */
  particlesOpacity: number;
  /** Phase 1: Glass anatomical brain emerging from darkness (0 -> 1) */
  brainReveal: number;
  /** Phase 2: Cyan-blue & purple Fresnel neural outlines intensity (0 -> 1) */
  outlineIntensity: number;
  /** Phase 2: Central bright orange-yellow activation core glow (0 -> 1) */
  coreIntensity: number;
  /** Phase 2: Electrical pulses traveling along pathways (0 -> 1) */
  pulseIntensity: number;
  /** Phase 3: Rotating 3D MRI scanning ring visibility & scale-in (0 -> 1) */
  ringReveal: number;
  /** Phase 3: Active vertical MRI scanning beam strength (0 -> 1) */
  scanBeamIntensity: number;
  /** Phase 3: Flowing digital waves at bottom of scene (0 -> 1) */
  wavesOpacity: number;
  /** Phase 4: Synchronized peak energy multiplier (0 -> 1) */
  finalBoost: number;
  /** Brain scale reveal */
  brainScale: number;
}

export function createInitialIntroValues(): IntroTimelineValues {
  return {
    particlesOpacity: 0,
    brainReveal: 0,
    outlineIntensity: 0,
    coreIntensity: 0,
    pulseIntensity: 0,
    ringReveal: 0,
    scanBeamIntensity: 0,
    wavesOpacity: 0,
    finalBoost: 0,
    brainScale: 0.88,
  };
}

/**
 * Full-intensity steady state used when rendering the 3D brain scene
 * continuously behind the login page.
 */
export function createSteadyIntroValues(): IntroTimelineValues {
  return {
    particlesOpacity: 0.75,
    brainReveal: 0.85,
    outlineIntensity: 0.78,
    coreIntensity: 0.55,
    pulseIntensity: 0.8,
    ringReveal: 1,
    scanBeamIntensity: 0.25,
    wavesOpacity: 0.85,
    finalBoost: 0,
    brainScale: 1,
  };
}
