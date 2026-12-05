/**
 * @module src/utils/telegramVaporize.ts
 * @description Pure physics, erosion timing, and pixel-sampling palette helpers
 * for the Telegram-style 1-to-1 cart row vaporize effect.
 */

export type VaporizeTier = "low" | "medium" | "high";

export const VAPORIZE_EROSION_MS = 580;
export const VAPORIZE_REMOVE_DELAY_MS = 620;
export const VAPORIZE_MIN_LIFE_MS = 680;
export const VAPORIZE_MAX_LIFE_MS = 950;

export interface TelegramParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  /** Starts negative (-spawnDelayMs); particle activates and draws once age >= 0. */
  age: number;
  life: number;
  seed: number;
}

export interface ZoneRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export const TEXT_ZONE_COLORS = ["#f8fafc", "#cbd5e1", "#22d3ee", "#67e8f9"] as const;
export const CONTROLS_ZONE_COLORS = ["#e2e8f0", "#94a3b8", "#fb7185", "#fda4af"] as const;
export const BOTTLE_FALLBACK_COLORS = ["#e2e8f0", "#38bdf8", "#22d3ee", "#60a5fa", "#f8fafc"] as const;

export function getVaporizeParticleCount(tier: VaporizeTier): number {
  if (tier === "high") return 1600;
  if (tier === "medium") return 800;
  return 0;
}

/**
 * Right-to-left erosion wave spawn delay:
 * Particles at the right edge (normX = 1, near trash button) detach immediately (0ms);
 * particles at the left edge (normX = 0, bottle thumbnail) detach at ~580ms.
 */
export function computeErosionSpawnDelayMs(
  normX: number,
  jitter: number,
  erosionMs = VAPORIZE_EROSION_MS,
): number {
  const clampedNormX = Math.max(0, Math.min(1, normX));
  const waveDelay = (1 - clampedNormX) * erosionMs;
  return Math.max(0, waveDelay + (jitter - 0.5) * 48);
}

/**
 * Non-linear fade curve `1 - Math.pow(progress, 1.6)` matching Telegram's crisp
 * micro-grain dissolution (holds visibility early, vanishes sharply at tail).
 */
export function computeVaporizeFade(progress: number): number {
  const clamped = Math.max(0, Math.min(1, progress));
  return Math.max(0, 1 - Math.pow(clamped, 1.6));
}

export interface CreateParticleParams {
  x: number;
  y: number;
  normX: number;
  color: string;
  randA: number;
  randB: number;
  randC: number;
  randD: number;
  randE: number;
  extraDelayMs?: number;
}

export function createTelegramParticle(params: CreateParticleParams): TelegramParticle {
  const spawnDelay =
    computeErosionSpawnDelayMs(params.normX, params.randA) + (params.extraDelayMs ?? 0);
  const life =
    VAPORIZE_MIN_LIFE_MS + params.randB * (VAPORIZE_MAX_LIFE_MS - VAPORIZE_MIN_LIFE_MS);

  return {
    x: params.x,
    y: params.y,
    vx: 20 + params.randC * 90, // +20..+110 px/s up-right wind
    vy: -(25 + params.randD * 70), // -25..-95 px/s upward drift
    size: 1.3 + params.randE * 0.9, // 1.3px..2.2px micro-grains
    color: params.color,
    alpha: 0.8 + params.randA * 0.2,
    age: -spawnDelay,
    life,
    seed: params.randB * Math.PI * 2 + params.randC * 13.7,
  };
}

/**
 * Advances all Telegram vaporize particles in-place for a frame (dtMs clamped to 8..40ms)
 * and compacts dead particles without extra allocations per particle.
 * Returns the new active/pending count.
 */
export function stepTelegramParticles(
  particles: TelegramParticle[],
  dtMs: number,
): TelegramParticle[] {
  const clampedDtMs = Math.min(40, Math.max(4, dtMs));
  const dtSec = clampedDtMs / 1000;
  const alive: TelegramParticle[] = [];

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i]!;
    p.age += clampedDtMs;

    if (p.age >= p.life) {
      continue;
    }

    if (p.age >= 0) {
      // Telegram curl-turbulence wind physics
      const curl = Math.sin(p.age * 0.012 + p.seed) * 28;
      const cosCurl = Math.cos(p.age * 0.009 + p.seed) * 14;
      p.x += (p.vx + cosCurl) * dtSec;
      p.y += (p.vy + curl) * dtSec;
      p.vx += 16 * dtSec;
      p.vy -= 12 * dtSec;
    }

    alive.push(p);
  }

  return alive;
}

/**
 * Extracts visible RGB hex/rgb strings from a 32x32 ImageData buffer,
 * skipping transparent or near-black background pixels so bottle label colors pop.
 */
export function extractPaletteFromRgba(data: Uint8ClampedArray): string[] {
  const colors: string[] = [];
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] ?? 0;
    const g = data[i + 1] ?? 0;
    const b = data[i + 2] ?? 0;
    const a = data[i + 3] ?? 0;
    if (a < 90) continue;
    // Skip very dark obsidian margins
    if (r + g + b < 45) continue;
    colors.push(`rgb(${r},${g},${b})`);
  }
  return colors;
}
