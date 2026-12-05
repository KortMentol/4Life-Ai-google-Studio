/**
 * @module src/utils/organicDissolveMath
 * @description Pure deterministic math for:
 *  1. Immersive-Garden-style threshold hysteresis state machine:
 *     - Triggers smooth time-driven mist emergence when element rises into lower-middle reading zone
 *     - Stays 100% solid when scrolling DOWN past center/top (zero exit chaos while next card enters)
 *     - Smoothly reverses back into mist ONLY when scrolling back UP above the section,
 *       allowing clean infinite replay on every subsequent downward pass
 *  2. Time-driven visibility integrator (100% decoupled from scroll wheel speed)
 *  3. 4-octave multi-scale 2D atmospheric mist noise field (Immersive Garden aesthetic)
 *  4. 1:1 synchronized word-reveal timing math locked to ScrollNumber completion
 */

export interface DissolveTriggerConfig {
  /** Viewport Y ratio (0 = top, 1 = bottom) where downward scroll triggers mist bloom */
  enterRatio: number;
  /** Viewport Y ratio where scrolling back UP pushes element below reading zone and reverses dissolve */
  resetRatio: number;
}

/**
 * Calibrated for all desktop & mobile viewports (ratio of viewport height, 0 = top, 1 = bottom):
 * - At 0.78 (just below viewport center): the element has clearly entered the viewer's gaze;
 *   time-driven 1.38s mist bloom starts so letters arrive at full crisp clarity right at center (0.50).
 * - Stays revealed (true) across center, upper viewport, and off-screen top (centerRatio < 0).
 * - At >= 0.92 (scrolling back UP above Section 2): gently reverses back into mist (0.72s)
 *   so scrolling down again replays the entrance cleanly every single time.
 */
export const DEFAULT_DISSOLVE_TRIGGER: Readonly<DissolveTriggerConfig> = {
  enterRatio: 0.78,
  resetRatio: 0.92,
};

export interface DissolveCurveConfig {
  enterStart: number;
  enterFull: number;
  exitStart: number;
  exitEnd: number;
}

export const DEFAULT_DISSOLVE_CURVE: Readonly<DissolveCurveConfig> = {
  enterStart: 0.86,
  enterFull: 0.58,
  exitStart: 0.34,
  exitEnd: 0.12,
};

export function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function smoothstep01(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

/** Soft cinematic ease-out curve for time-driven mist bloom (gentle start, delicate landing) */
export function easeMistBloom(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 2.4);
}

/**
 * Hysteresis state machine for IG-style repeatable one-way-down entrance:
 * - Above section (centerRatio > enterRatio): false
 * - Scroll down past enterRatio (centerRatio <= enterRatio): transitions to true
 * - Keep scrolling down (centerRatio -> 0.5 -> 0 -> -0.5): STAYS true (never fades out upward!)
 * - Scroll back up past resetRatio (centerRatio >= resetRatio): transitions back to false
 */
export function evaluateDissolveTriggerState(
  centerRatio: number,
  currentlyRevealed: boolean,
  config: DissolveTriggerConfig = DEFAULT_DISSOLVE_TRIGGER,
): boolean {
  if (!currentlyRevealed) {
    return centerRatio <= config.enterRatio;
  }
  if (centerRatio >= config.resetRatio) {
    return false;
  }
  return true;
}

/**
 * Advances normalized linear timeline progress in [0, 1] strictly by wall-clock `dtSeconds`,
 * completely independent of how fast or slow the user spins the scroll wheel.
 */
export function stepTimeDrivenProgress(
  currentProgress: number,
  revealed: boolean,
  dtSeconds: number,
  enterDurationSec = 1.38,
  exitDurationSec = 0.72,
): number {
  const safeDt = Math.max(0, Math.min(0.08, dtSeconds));
  if (revealed) {
    const rate = 1 / Math.max(0.1, enterDurationSec);
    return clamp01(currentProgress + safeDt * rate);
  }
  const rate = 1 / Math.max(0.1, exitDurationSec);
  return clamp01(currentProgress - safeDt * rate);
}

/** Legacy bidirectional scroll visibility curve (preserved for compatibility) */
export function computeDissolveVisibility(
  centerRatio: number,
  config: DissolveCurveConfig = DEFAULT_DISSOLVE_CURVE,
): number {
  if (centerRatio >= config.enterStart || centerRatio <= config.exitEnd) {
    return 0;
  }
  if (centerRatio <= config.enterFull && centerRatio >= config.exitStart) {
    return 1;
  }
  if (centerRatio > config.enterFull) {
    const t = (config.enterStart - centerRatio) / (config.enterStart - config.enterFull);
    return smoothstep01(t);
  }
  const t = (centerRatio - config.exitEnd) / (config.exitStart - config.exitEnd);
  return smoothstep01(t);
}

/** Deterministic 2D hash returning [0, 1] */
function hash2D(ix: number, iy: number, seed: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/** Smooth 2D value noise with quintic interpolation */
function valueNoise2D(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;

  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);

  const a = hash2D(ix, iy, seed);
  const b = hash2D(ix + 1, iy, seed);
  const c = hash2D(ix, iy + 1, seed);
  const d = hash2D(ix + 1, iy + 1, seed);

  const top = a + (b - a) * ux;
  const bottom = c + (d - c) * ux;
  return top + (bottom - top) * uy;
}

/**
 * Generates a normalized [0, 1] 4-octave domain-warped atmospheric mist field.
 * Tuned to Immersive Garden's multi-spot emergence:
 * - Multiple delicate mist pockets across the paragraph emerge organically at staggered moments
 * - Fine 3rd & 4th octaves create silky calligraphic wisps along serif strokes rather than chunky blobs
 * - Very gentle left-center warmth bias keeps reading rhythm effortless
 */
export function buildOrganicNoiseField(
  width: number,
  height: number,
  seed = 42,
): Float32Array {
  const safeW = Math.max(1, Math.floor(width));
  const safeH = Math.max(1, Math.floor(height));
  const field = new Float32Array(safeW * safeH);

  let minVal = Infinity;
  let maxVal = -Infinity;

  // Higher multi-scale frequencies create delicate IG mist islands across words & strokes
  const freqX = 5.8;
  const freqY = 3.2;

  for (let y = 0; y < safeH; y++) {
    const ny = safeH > 1 ? y / (safeH - 1) : 0.5;
    for (let x = 0; x < safeW; x++) {
      const nx = safeW > 1 ? x / (safeW - 1) : 0.5;

      // Silky fluid domain warp
      const warpX = valueNoise2D(nx * 2.8 + 4.1, ny * 2.1 + 1.9, seed + 17) * 0.42;
      const warpY = valueNoise2D(nx * 2.8 + 9.3, ny * 2.1 + 5.7, seed + 31) * 0.42;

      const o1 = valueNoise2D((nx + warpX) * freqX, (ny + warpY) * freqY, seed);
      const o2 = valueNoise2D((nx + warpX) * freqX * 2.15, (ny + warpY) * freqY * 2.15, seed + 7);
      const o3 = valueNoise2D(nx * freqX * 4.4, ny * freqY * 4.4, seed + 19);
      const o4 = valueNoise2D(nx * freqX * 8.2, ny * freqY * 8.2, seed + 43);

      // Subtle organic diagonal drift so emergence feels alive rather than mechanical
      const flowBias = (nx * 0.22 + ny * 0.14) * 0.18;

      const raw = o1 * 0.5 + o2 * 0.25 + o3 * 0.14 + o4 * 0.06 + flowBias;
      const idx = y * safeW + x;
      field[idx] = raw;

      if (raw < minVal) minVal = raw;
      if (raw > maxVal) maxVal = raw;
    }
  }

  const span = maxVal - minVal;
  if (span > 1e-6) {
    for (let i = 0; i < field.length; i++) {
      field[i] = clamp01(((field[i] ?? 0) - minVal) / span);
    }
  }

  return field;
}

/**
 * Converts a [0, 1] visibility value + atmospheric mist field into 0..255 alpha bytes
 * with a wide, silky mist feather (`feather = 0.42`) so edges glide smoothly through fog
 * instead of clipping sharply.
 */
export function fillDissolveAlphaChannel(
  noiseField: Float32Array,
  rgbaBuffer: Uint8ClampedArray,
  visibility: number,
  feather = 0.42,
): void {
  const v = clamp01(visibility);
  const len = noiseField.length;

  if (v <= 0.0005) {
    for (let i = 0; i < len; i++) {
      rgbaBuffer[i * 4 + 3] = 0;
    }
    return;
  }

  if (v >= 0.9995) {
    for (let i = 0; i < len; i++) {
      rgbaBuffer[i * 4 + 3] = 255;
    }
    return;
  }

  // Sweep threshold from -feather*0.5 to 1 + feather*0.5 for seamless 0 -> 1 boundaries
  const threshold = v * (1 + feather) - feather * 0.5;
  const invFeather = 1 / Math.max(0.05, feather);

  for (let i = 0; i < len; i++) {
    const n = noiseField[i] ?? 0;
    const raw = (threshold - n) * invFeather + 0.5;
    const clamped = raw <= 0 ? 0 : raw >= 1 ? 1 : raw;
    // Quintic smoothstep for ultra-soft mist transitions without hard ring banding
    const eased = clamped * clamped * clamped * (clamped * (clamped * 6 - 15) + 10);
    rgbaBuffer[i * 4 + 3] = Math.round(eased * 255);
  }
}

/**
 * Computes exact normalized [start, end] window in [0, 1] for word `index` of `totalWords`
 * so word 0 starts immediately at scroll progress 0.0 and the final word finishes
 * at EXACT scroll progress 1.0 (1:1 lockstep with ScrollNumber reaching 100% fill).
 */
export function computeSyncedWordWindow(
  index: number,
  totalWords: number,
  wordSpanRatio = 0.24,
): readonly [number, number] {
  if (totalWords <= 1) {
    return [0, 1];
  }
  const safeSpan = Math.min(0.6, Math.max(0.08, wordSpanRatio));
  const clampedIndex = Math.max(0, Math.min(totalWords - 1, index));
  const startRange = 1 - safeSpan;
  const start = (clampedIndex / (totalWords - 1)) * startRange;
  const end = Math.min(1, start + safeSpan);
  return [start, end];
}
