/**
 * @module src/utils/soundWavePhysics.ts
 * @description Pure, refresh-rate-independent (60Hz-240Hz+) 5-bar acoustic equalizer physics
 * for SoundWaveToggle, calibrated to the meditative ~6-second swell of backgroundSound.mp3.
 */

import type { ResolvedAudioMode } from "@/utils/audioDucking";

export const BAR_COUNT = 5;
export const BAR_WIDTH = 1.65;
export const BAR_RADIUS = 0.825;
export const BAR_CENTER_Y = 9;
export const BAR_CENTERS_X = [3, 6.5, 10, 13.5, 17] as const;

/** Calm symmetric acoustic crest when paused & idle (0% CPU). */
export const IDLE_BAR_HEIGHTS = [4, 7, 11, 7, 4] as const;

export const MIN_PLAYING_BAR_HEIGHT = 3.5;
export const MAX_PLAYING_BAR_HEIGHT = 14.5;

const BAR_PHASE_OFFSETS = [0.0, 1.15, 2.35, 3.55, 4.7] as const;
const BAR_FREQ_MULTS = [0.92, 1.08, 1.24, 1.04, 0.88] as const;
const BAR_WEIGHTS = [0.76, 0.94, 1.0, 0.94, 0.76] as const;

export interface EqualizerPhysicsState {
  phase: number;
  energy: number;
  heights: [number, number, number, number, number];
}

export interface EqualizerPhysicsInput {
  dt: number;
  nowMs: number;
  isPlaying: boolean;
  isHovered: boolean;
  duckMode: ResolvedAudioMode;
  duckAmplitude: number;
}

export interface EqualizerPhysicsStepResult {
  phase: number;
  energy: number;
  heights: [number, number, number, number, number];
  isSettled: boolean;
}

const ENERGY_DAMP_LAMBDA = 6.2;
const HEIGHT_DAMP_LAMBDA = 9.5;
const SETTLE_EPSILON = 0.045;
const MAX_DUCK_AMPLITUDE = 4.2;

export function createInitialEqualizerState(): EqualizerPhysicsState {
  return {
    phase: 0,
    energy: 0,
    heights: [
      IDLE_BAR_HEIGHTS[0],
      IDLE_BAR_HEIGHTS[1],
      IDLE_BAR_HEIGHTS[2],
      IDLE_BAR_HEIGHTS[3],
      IDLE_BAR_HEIGHTS[4],
    ],
  };
}

/**
 * Advances 5-bar acoustic equalizer phase, energy envelope, and per-bar heights
 * using exponential damping so visual cadence is identical on 60Hz, 120Hz, 144Hz, and 240Hz displays.
 *
 * States:
 * 1. Paused + idle -> returns smoothly (~0.5s) to [4, 7, 11, 7, 4] and signals isSettled = true (0% CPU).
 * 2. Paused + hover -> continuous soft acoustic breath at 45% amplitude.
 * 3. Playing -> deep flowing organic waves (3.5px..14.5px) modulated by a 6s breath envelope & modal ducking.
 */
export function stepEqualizerPhysics(
  state: EqualizerPhysicsState,
  input: EqualizerPhysicsInput,
): EqualizerPhysicsStepResult {
  const dt = Math.min(0.05, Math.max(0.001, input.dt));
  const energyDamp = 1 - Math.exp(-ENERGY_DAMP_LAMBDA * dt);
  const heightDamp = 1 - Math.exp(-HEIGHT_DAMP_LAMBDA * dt);

  let nextPhase = state.phase;
  let targetEnergy = 0;

  if (input.isPlaying) {
    const phaseRate =
      input.duckMode === "mute" ? 0.85 : input.duckMode === "soft" ? 1.75 : 2.55;
    nextPhase += dt * phaseRate;
    const duckScale = Math.max(0.18, Math.min(1, input.duckAmplitude / MAX_DUCK_AMPLITUDE));
    targetEnergy = duckScale;
  } else if (input.isHovered) {
    nextPhase += dt * 1.95;
    targetEnergy = 0.45;
  } else if (state.energy > 0.01) {
    nextPhase += dt * 1.1;
    targetEnergy = 0;
  }

  const nextEnergy = state.energy + (targetEnergy - state.energy) * energyDamp;

  // 6-second meditative breath envelope (2*PI / 6000ms ≈ 0.001047 rad/ms)
  const breath = 0.72 + 0.28 * Math.sin(input.nowMs * 0.0010472);

  const nextHeights: [number, number, number, number, number] = [
    state.heights[0],
    state.heights[1],
    state.heights[2],
    state.heights[3],
    state.heights[4],
  ];

  let maxIdleDelta = 0;

  for (let i = 0; i < BAR_COUNT; i++) {
    const idleH = IDLE_BAR_HEIGHTS[i]!;
    const offset = BAR_PHASE_OFFSETS[i]!;
    const freq = BAR_FREQ_MULTS[i]!;
    const weight = BAR_WEIGHTS[i]!;

    // Dual-harmonic wave normalized to [0..1]
    const primary = Math.sin(nextPhase * freq + offset);
    const secondary = Math.sin(nextPhase * (freq * 1.62) - offset * 0.75);
    const normalized = 0.5 + 0.5 * (primary * 0.68 + secondary * 0.32);

    let targetH: number;
    if (input.isPlaying) {
      const span = MAX_PLAYING_BAR_HEIGHT - MIN_PLAYING_BAR_HEIGHT;
      const dynamicH =
        MIN_PLAYING_BAR_HEIGHT + span * (0.14 + 0.86 * normalized * breath * weight);
      targetH = idleH + (dynamicH - idleH) * nextEnergy;
    } else if (input.isHovered) {
      // Soft 45% amplitude continuous breathing around idle crest
      const modulation = (normalized - 0.5) * 9.5 * nextEnergy * weight;
      targetH = idleH + modulation;
    } else {
      targetH = idleH;
    }

    const clampedTarget = Math.max(
      MIN_PLAYING_BAR_HEIGHT,
      Math.min(MAX_PLAYING_BAR_HEIGHT, targetH),
    );
    const h = state.heights[i]! + (clampedTarget - state.heights[i]!) * heightDamp;
    nextHeights[i] = h;
    maxIdleDelta = Math.max(maxIdleDelta, Math.abs(h - idleH));
  }

  const isSettled =
    !input.isPlaying &&
    !input.isHovered &&
    nextEnergy < 0.018 &&
    maxIdleDelta < SETTLE_EPSILON;

  if (isSettled) {
    return {
      phase: nextPhase,
      energy: 0,
      heights: [
        IDLE_BAR_HEIGHTS[0],
        IDLE_BAR_HEIGHTS[1],
        IDLE_BAR_HEIGHTS[2],
        IDLE_BAR_HEIGHTS[3],
        IDLE_BAR_HEIGHTS[4],
      ],
      isSettled: true,
    };
  }

  return {
    phase: nextPhase,
    energy: nextEnergy,
    heights: nextHeights,
    isSettled: false,
  };
}
