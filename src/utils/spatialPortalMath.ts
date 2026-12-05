/**
 * @module src/utils/spatialPortalMath.ts
 * @description Pure, deterministic spatial mathematics for HomePage Scene 04 (Olivier Larose Z-Depth
 * Zoom-Dive Portal) and Scene 05 (Biophysical Optical Horizon refraction signatures).
 * Zero React/DOM dependencies — 100% unit-testable via `node:test`.
 */

import type { HomeGoalId } from "./homeExperienceData";

export interface PortalActFrame {
  readonly opacity: number;
  readonly scale: number;
  readonly translateY: number;
  readonly pointerEvents: "auto" | "none";
}

export interface PortalDiveFrame {
  readonly progress: number;
  readonly activeActIndex: 0 | 1 | 2;
  /** Aperture clip inset percentages [topBottom, leftRight] and border radius px */
  readonly apertureInsetY: number;
  readonly apertureInsetX: number;
  readonly apertureRadiusPx: number;
  /** Forward Z-dive scale of the obsidian gold ripple plate */
  readonly plateScale: number;
  /** Three concentric optical Z-depth ring scales rushing smoothly toward camera */
  readonly ringScales: readonly [number, number, number];
  readonly ringOpacities: readonly [number, number, number];
  /** Individual opacity/scale/Y states for the 3 narrative acts */
  readonly acts: readonly [PortalActFrame, PortalActFrame, PortalActFrame];
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Computes a single narrative act's smooth Z-depth emergence & recession envelope
 * across its window [inStart..inEnd] -> plateau -> [outStart..outEnd].
 */
function computeActEnvelope(
  p: number,
  inStart: number,
  inEnd: number,
  outStart: number,
  outEnd: number,
  isFirst: boolean,
  isLast: boolean,
): PortalActFrame {
  const enter = isFirst ? 1 : smoothstep(inStart, inEnd, p);
  const exit = isLast ? 1 : 1 - smoothstep(outStart, outEnd, p);
  const opacity = clamp01(Math.min(enter, exit));

  // Forward Z-motion: enters slightly recessed (0.94) -> 1.00 -> glides past (1.05)
  const enterScale = isFirst ? 1 : 0.94 + 0.06 * enter;
  const exitScale = isLast ? 1 : 1 + 0.05 * (1 - exit);
  const scale = Number((enterScale * exitScale).toFixed(4));

  // Subtle vertical optical settle without subpixel jitter on rest plateau
  const enterY = isFirst ? 0 : (1 - enter) * 26;
  const exitY = isLast ? 0 : -(1 - exit) * 22;
  const translateY = Number((enterY + exitY).toFixed(2));

  return {
    opacity: Number(opacity.toFixed(4)),
    scale,
    translateY,
    pointerEvents: opacity > 0.55 ? "auto" : "none",
  };
}

/**
 * Computes all GPU-compositor transforms for the Scene 04 Z-Depth Zoom-Dive Portal
 * at normalized ScrollTrigger progress p ∈ [0, 1].
 */
export function computePortalDiveFrame(rawProgress: number): PortalDiveFrame {
  const p = clamp01(rawProgress);

  // Aperture expands from a framed architectural monolith (p=0) -> full-bleed immersion (p=0.22..0.82) -> graceful re-frame (p=1)
  const openFactor = smoothstep(0.0, 0.22, p);
  const closeFactor = smoothstep(0.84, 1.0, p);
  const frameTightness = Math.max(1 - openFactor, closeFactor * 0.55);

  const apertureInsetY = Number((frameTightness * 5.5).toFixed(2));
  const apertureInsetX = Number((frameTightness * 7.5).toFixed(2));
  const apertureRadiusPx = Number((frameTightness * 28).toFixed(1));

  // Continuous forward dive into the obsidian golden ripples
  const plateScale = Number((0.96 + p * 0.36).toFixed(4));

  // Three staggered concentric optical Z-depth rings rushing forward toward the viewer
  const r1Phase = (p * 1.45) % 1;
  const r2Phase = (p * 1.45 + 0.33) % 1;
  const r3Phase = (p * 1.45 + 0.66) % 1;

  const ringScales: readonly [number, number, number] = [
    Number((0.42 + r1Phase * 1.35).toFixed(4)),
    Number((0.42 + r2Phase * 1.35).toFixed(4)),
    Number((0.42 + r3Phase * 1.35).toFixed(4)),
  ];
  const ringOpacities: readonly [number, number, number] = [
    Number((Math.sin(r1Phase * Math.PI) * 0.34).toFixed(4)),
    Number((Math.sin(r2Phase * Math.PI) * 0.34).toFixed(4)),
    Number((Math.sin(r3Phase * Math.PI) * 0.34).toFixed(4)),
  ];

  // Crisp non-overlapping 3-act choreography across [0..1]
  const act1 = computeActEnvelope(p, 0.0, 0.05, 0.27, 0.34, true, false);
  const act2 = computeActEnvelope(p, 0.33, 0.41, 0.63, 0.70, false, false);
  const act3 = computeActEnvelope(p, 0.69, 0.77, 0.96, 1.0, false, true);

  const activeActIndex: 0 | 1 | 2 = p >= 0.67 ? 2 : p >= 0.31 ? 1 : 0;

  return {
    progress: p,
    activeActIndex,
    apertureInsetY,
    apertureInsetX,
    apertureRadiusPx,
    plateScale,
    ringScales,
    ringOpacities,
    acts: [act1, act2, act3],
  };
}

/**
 * Exact scroll detent ratios for direct click navigation (`01 / 02 / 03`) inside Scene 04.
 */
export const PORTAL_ACT_DETENTS: readonly [number, number, number] = [0.06, 0.50, 0.88];

// ============================================================================
// SCENE 05: BIOPHYSICAL OPTICAL HORIZON SHADER SIGNATURES
// ============================================================================

export interface GoalShaderSignature {
  /** Caustic wave spatial frequency */
  readonly frequency: number;
  /** Subtle horizon tilt angle in radians */
  readonly tilt: number;
  /** Cyan-to-ice-sapphire tint balance [0..1] (strictly within Biophysical Cyan family, zero Gold) */
  readonly iceMix: number;
  /** Luminous caustic intensity multiplier */
  readonly intensity: number;
}

const GOAL_SHADER_MAP: Readonly<Record<HomeGoalId, GoalShaderSignature>> = {
  immunity: { frequency: 2.4, tilt: 0.0, iceMix: 0.18, intensity: 1.0 },
  energy: { frequency: 3.1, tilt: 0.08, iceMix: 0.42, intensity: 1.12 },
  cardio: { frequency: 1.9, tilt: -0.06, iceMix: 0.08, intensity: 0.96 },
  recovery: { frequency: 2.75, tilt: 0.04, iceMix: 0.32, intensity: 1.05 },
};

export function getGoalShaderSignature(goalId: HomeGoalId): GoalShaderSignature {
  return GOAL_SHADER_MAP[goalId] ?? GOAL_SHADER_MAP.immunity;
}
