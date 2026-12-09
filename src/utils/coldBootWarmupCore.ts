/**
 * @module src/utils/coldBootWarmupCore.ts
 * @description Pure, environment-agnostic planner & cooperative yielding engine for
 * cold-boot warm-up under the fullscreen preloader across all 3 hardware tiers + Touch.
 *
 * Kept 100% free of Vite asset imports so it can be unit-tested directly under Node/tsx.
 */

import type { PerformanceTier } from "@/utils/devicePerformance/devicePerformance";

export type WarmupChunkId =
  | "immersive-showcase"
  | "section-fluid"
  | "grid3d-canvas"
  | "zoom-portal-webgl";

export type WarmupAssetId =
  | "hero-pc"
  | "hero-mobile"
  | "chapter-science"
  | "chapter-quality"
  | "chapter-vitality"
  | "showcase-bg"
  | "tf-trifactor"
  | "tf-plus"
  | "renuvo"
  | "partnership-factory"
  | "partnership-mentor"
  | "partnership-network"
  | "partnership-tile-02"
  | "partnership-tile-03";

export type IdleWarmupAssetId =
  | "tf-classic"
  | "energy-go-stix"
  | "cardio"
  | "glucoach"
  | "protf-chocolate"
  | "transform-men";

export interface ColdBootPlanInput {
  readonly pathname: string;
  readonly tier: PerformanceTier;
  readonly isTouchDevice: boolean;
  readonly saveData: boolean;
}

export interface ColdBootPlan {
  readonly shouldRunHomeWarmup: boolean;
  readonly shouldWaitForHeroVideo: boolean;
  readonly chunks: readonly WarmupChunkId[];
  readonly assets: readonly WarmupAssetId[];
  readonly idleAssets: readonly IdleWarmupAssetId[];
  readonly allowSecondaryRoutePrefetch: boolean;
}

interface SchedulerWithYield {
  yield?: () => Promise<void>;
}

const CRITICAL_SHARED_ASSETS: readonly WarmupAssetId[] = [
  "chapter-science",
  "chapter-quality",
  "chapter-vitality",
  "showcase-bg",
  "tf-trifactor",
  "tf-plus",
  "renuvo",
  "partnership-factory",
  "partnership-mentor",
  "partnership-network",
  "partnership-tile-02",
  "partnership-tile-03",
];

const POST_BOOT_IDLE_BOTTLES: readonly IdleWarmupAssetId[] = [
  "tf-classic",
  "energy-go-stix",
  "cardio",
  "glucoach",
  "protf-chocolate",
  "transform-men",
];

/**
 * Yields control back to the browser event loop & compositor between warmup tasks.
 * Uses 2026 baseline `scheduler.yield()` when supported, falling back to a zero-clamp
 * `MessageChannel` macrotask (or `setTimeout(0)` in non-browser/test environments).
 */
export const yieldToMain = (): Promise<void> => {
  const globalWithScheduler = globalThis as typeof globalThis & {
    scheduler?: SchedulerWithYield;
  };

  if (typeof globalWithScheduler.scheduler?.yield === "function") {
    return globalWithScheduler.scheduler.yield().catch(() => undefined);
  }

  if (typeof MessageChannel !== "undefined") {
    return new Promise((resolve) => {
      const channel = new MessageChannel();
      channel.port1.onmessage = () => resolve();
      channel.port2.postMessage(null);
    });
  }

  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
};

/**
 * Deterministically computes which JS chunks, critical images, Hero video first-frame wait,
 * and post-boot idle bottles should be warmed up for a given initial route, hardware tier,
 * pointer type, and Save-Data preference.
 *
 * Core invariants:
 * - Touch devices (phones & tablets) and Low-tier PCs NEVER prefetch desktop WebGL chunks or wait on Hero video.
 * - Desktop Mid/High (non-saveData) waits for Hero video first-frame readiness (ready for future 4-5MB 20s video)
 *   AND decodes all 11 critical HomePage visuals (Hero poster, 3 chapter posters, Section 3 showcase + bottles,
 *   Section 4 3 dioramas) off-main-thread under the preloader.
 * - Section 2's 3 future 3-4MB trailers are NOT downloaded upfront under the preloader — they pre-buffer
 *   individually ~1.2 viewports ahead via VideoBlock / MobileChapterStage IntersectionObserver.
 * - `saveData: true` disables background image/video pre-decoding and secondary route prefetches.
 * - Non-home initial routes (`/products`, `/about`, `/test`, etc.) skip HomePage-only warmup cleanly.
 */
export const selectColdBootPlan = ({
  pathname,
  tier,
  isTouchDevice,
  saveData,
}: ColdBootPlanInput): ColdBootPlan => {
  const normalizedPath = pathname === "" ? "/" : pathname.replace(/\/+$/, "") || "/";
  const isHomeRoute = normalizedPath === "/";
  const allowSecondaryRoutePrefetch = !saveData;

  if (!isHomeRoute) {
    return {
      shouldRunHomeWarmup: false,
      shouldWaitForHeroVideo: false,
      chunks: [],
      assets: [],
      idleAssets: [],
      allowSecondaryRoutePrefetch,
    };
  }

  const isMidOrHighDesktop = !isTouchDevice && tier !== "low";

  const chunks: WarmupChunkId[] = isMidOrHighDesktop
    ? ["immersive-showcase", "section-fluid", "grid3d-canvas", "zoom-portal-webgl"]
    : ["immersive-showcase"];

  if (saveData) {
    return {
      shouldRunHomeWarmup: true,
      shouldWaitForHeroVideo: false,
      chunks,
      assets: [],
      idleAssets: [],
      allowSecondaryRoutePrefetch: false,
    };
  }

  const heroPoster: WarmupAssetId = isTouchDevice ? "hero-mobile" : "hero-pc";
  const assets: WarmupAssetId[] = [heroPoster, ...CRITICAL_SHARED_ASSETS];

  return {
    shouldRunHomeWarmup: true,
    shouldWaitForHeroVideo: isMidOrHighDesktop,
    chunks,
    assets,
    idleAssets: POST_BOOT_IDLE_BOTTLES,
    allowSecondaryRoutePrefetch: true,
  };
};

export interface WarmupQueueResult {
  readonly completed: number;
  readonly failed: number;
  readonly timedOut: boolean;
}

/**
 * Executes async warmup tasks sequentially with cooperative yielding between every step
 * and an absolute timeout ceiling so a stalled network request can never block preloader exit.
 */
export const runYieldedWarmupQueue = async (
  tasks: readonly (() => Promise<unknown>)[],
  timeoutMs: number,
  yieldFn: () => Promise<void> = yieldToMain,
): Promise<WarmupQueueResult> => {
  if (tasks.length === 0) {
    return { completed: 0, failed: 0, timedOut: false };
  }

  let completed = 0;
  let failed = 0;
  let timedOut = false;
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  const deadlinePromise = new Promise<void>((resolve) => {
    timeoutId = setTimeout(() => {
      timedOut = true;
      resolve();
    }, Math.max(1, timeoutMs));
  });

  const runnerPromise = (async () => {
    for (let i = 0; i < tasks.length; i++) {
      if (timedOut) break;
      const task = tasks[i];
      if (!task) continue;
      try {
        await task();
        if (!timedOut) {
          completed += 1;
        }
      } catch {
        if (!timedOut) {
          failed += 1;
        }
      }
      if (!timedOut && i < tasks.length - 1) {
        await yieldFn();
      }
    }
  })();

  await Promise.race([runnerPromise, deadlinePromise]);

  if (timeoutId !== null) {
    clearTimeout(timeoutId);
  }

  return { completed, failed, timedOut };
};
