/**
 * @module src/utils/homeWarmupBarrier.ts
 * @description Deterministic black-screen readiness barrier for HomePage (`/`) SPA returns.
 *
 * Moves heavy Desktop Mid/High initialization (WebGL Fluid shader compilation + FBO warm-up,
 * OGL Grid3DCanvas WebGL2 context + cached texture bind, Hero <video> first-frame decode)
 * strictly INSIDE the opaque `#03050a` black curtain between Wave `in` and Wave `out`:
 * - Wave `out` runs at pure 60-240Hz lockstep (zero mid-wave shader/reflow/video spikes).
 * - Immediate aggressive scroll down into Section 2 has 0ms cold-compile jank because
 *   both WebGL engines are already compiled and warmed under the black cover.
 * - Touch & Low tiers skip WebGL/video keys completely (0ms overhead).
 */

import type { PerformanceTier } from "@/utils/devicePerformance/devicePerformance";

export type HomeWarmupKey = "fluid" | "grid3d" | "heroVideo";

export interface HomeWarmupRequirementsInput {
  readonly tier: PerformanceTier;
  readonly isTouch: boolean;
  readonly prefersReducedMotion: boolean;
  readonly saveData: boolean;
  readonly webglFluidEnabled: boolean;
  readonly grid3dEnabled: boolean;
  readonly isDesktopGridViewport: boolean;
}

/**
 * Pure helper computing which subsystems must finish warming under the black curtain
 * for a given hardware bucket & runtime flags.
 */
export const getRequiredHomeWarmupKeys = (input: HomeWarmupRequirementsInput): readonly HomeWarmupKey[] => {
  if (input.isTouch || input.tier === "low" || input.prefersReducedMotion) {
    return [];
  }

  const keys: HomeWarmupKey[] = [];
  if (!input.saveData) {
    keys.push("heroVideo");
  }
  if (input.webglFluidEnabled) {
    keys.push("fluid");
  }
  if (input.grid3dEnabled && input.isDesktopGridViewport) {
    keys.push("grid3d");
  }
  return keys;
};

interface ActiveBarrier {
  readonly required: Set<HomeWarmupKey>;
  readonly arrived: Set<HomeWarmupKey>;
  readonly waiters: Set<() => void>;
}

let activeBarrier: ActiveBarrier | null = null;

/**
 * Starts a fresh black-screen warmup cycle BEFORE `navigate("/")` is called.
 * Any subsystem that mounts synchronously or on RAF immediately registers via `markHomeWarmupReady`.
 */
export const beginHomeWarmupCycle = (requiredKeys: readonly HomeWarmupKey[]): void => {
  if (requiredKeys.length === 0) {
    activeBarrier = null;
    return;
  }
  activeBarrier = {
    required: new Set(requiredKeys),
    arrived: new Set(),
    waiters: new Set(),
  };
};

/**
 * Called by `SectionFluidEffect`, `Grid3DCanvas`, and `HomeHeroSection` once their
 * one-time GPU/video warm-up is complete and idle.
 */
export const markHomeWarmupReady = (key: HomeWarmupKey): void => {
  const barrier = activeBarrier;
  if (!barrier || !barrier.required.has(key)) return;
  barrier.arrived.add(key);

  if (barrier.arrived.size >= barrier.required.size) {
    const callbacks = Array.from(barrier.waiters);
    barrier.waiters.clear();
    activeBarrier = null;
    for (let i = 0; i < callbacks.length; i++) {
      callbacks[i]?.();
    }
  }
};

/**
 * Awaits all required HomePage warmup signals under the opaque black screen,
 * strictly bounded by `maxWaitMs` so transitions never stall on slow drivers/networks.
 */
export const waitForHomeWarmupBarrier = (maxWaitMs = 280): Promise<void> => {
  const barrier = activeBarrier;
  if (!barrier || barrier.required.size === 0 || barrier.arrived.size >= barrier.required.size) {
    activeBarrier = null;
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timerId);
      barrier.waiters.delete(finish);
      resolve();
    };

    const timerId = setTimeout(() => {
      if (activeBarrier === barrier) {
        activeBarrier = null;
      }
      finish();
    }, maxWaitMs);

    barrier.waiters.add(finish);
  });
};

/**
 * Cancels any pending barrier (e.g. on mid-transition `popstate` abort or fail-safe).
 */
export const clearHomeWarmupBarrier = (): void => {
  const barrier = activeBarrier;
  activeBarrier = null;
  if (!barrier) return;
  const callbacks = Array.from(barrier.waiters);
  barrier.waiters.clear();
  for (let i = 0; i < callbacks.length; i++) {
    callbacks[i]?.();
  }
};
