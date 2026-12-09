/**
 * @module src/utils/coldBootWarmup.ts
 * @description Multi-tier browser cold-boot warm-up orchestrator executed under the fullscreen preloader.
 *
 * Strategy (ready for 4-5MB Hero video + 3x 3-4MB Section 2 trailers):
 * - Desktop High/Med (!saveData):
 *     * Prefetches HomePage lazy chunks (`ImmersiveProductShowcase`, `SectionFluidEffect`, `Grid3DCanvas`).
 *     * Waits up to 1200ms for Hero ambient video first-frame (`readyState >= 2`, `"hero-video-ready"`)
 *       so the crystal sculpture is already in motion at t=0ms when the preloader curtain opens.
 *     * Decodes all 11 critical HomePage images off-main-thread (`img.decode()`) in cooperatively yielded
 *       slices (Hero poster, 3 chapter posters, Section 3 backdrop + flagship triad, Section 4 3 dioramas).
 * - Touch & Low Tier (!saveData):
 *     * Strictly skips desktop WebGL chunks & Hero video wait.
 *     * Prefetches `ImmersiveProductShowcase` + decodes all 11 critical HomePage visuals off-main-thread.
 * - Calibrates GSAP `ScrollTrigger.refresh()` once right before signaling `"home-warmup-ready"` so
 *   all scroll trigger rects are locked before the user's first swipe/scroll.
 * - Strictly AFTER `"preloader-outro-start"` (via `requestIdleCallback`, skipped on `saveData`):
 *     * Silently decodes remaining Section 5 goal-tab bottles (`tf-classic`, `energy-go-stix`, `cardio`,
 *       `glucoach`, `protf-chocolate`, `transform-men`) and prefetches the 6 secondary route chunks.
 */

import heroBgMobile from "@/assets/images/backgrounds/HomePage/bg-hero-Mobile.webp";
import heroBgPC from "@/assets/images/backgrounds/HomePage/bg-hero-PC.webp";
import showcaseOpticsMobileImg from "@/assets/images/backgrounds/HomePage/s3-earth-horizon-mobile.webp";
import showcaseOpticsImg from "@/assets/images/backgrounds/HomePage/s3-earth-horizon-pc.webp";
import s4GoldSilkBackdropImg from "@/assets/images/partnership-s4/s4-gold-silk-backdrop.webp";
import s4PortalCenterImg from "@/assets/images/partnership-s4/s4-portal-center.webp";
import s4Tile01Img from "@/assets/images/partnership-s4/s4-tile-01.webp";
import s4Tile02Img from "@/assets/images/partnership-s4/s4-tile-02.webp";
import s4Tile03Img from "@/assets/images/partnership-s4/s4-tile-03.webp";
import cardioImg from "@/assets/images/products/cardio.webp";
import energyGoStixImg from "@/assets/images/products/energy-go-stix.webp";
import glucoachImg from "@/assets/images/products/glucoach.webp";
import protfChocolateImg from "@/assets/images/products/protf-chocolate.webp";
import renuvoImg from "@/assets/images/products/renuvo.webp";
import tfClassicImg from "@/assets/images/products/tf-classic.webp";
import tfPlusImg from "@/assets/images/products/tf-plus.webp";
import tfTrifactorImg from "@/assets/images/products/tf-trifactor.webp";
import transformMenImg from "@/assets/images/products/transform-men.webp";
import chapterQualityImg from "@/assets/images/video_chapter_quality_1795221773477.jpg";
import chapterScienceImg from "@/assets/images/video_chapter_science_1795221772449.jpg";
import chapterVitalityImg from "@/assets/images/video_chapter_vitality_1795221772807.jpg";
import {
  runYieldedWarmupQueue,
  selectColdBootPlan,
  yieldToMain,
  type IdleWarmupAssetId,
  type WarmupAssetId,
  type WarmupChunkId,
} from "@/utils/coldBootWarmupCore";
import {
  calculatePerformanceScore,
  detectDeviceSpecs,
  isCoarseTouchDevice,
} from "@/utils/devicePerformance/devicePerformance";

interface NavigatorWithConnection extends Navigator {
  readonly connection?: {
    readonly saveData?: boolean;
  };
}

interface WarmupWindow extends Window {
  __homeWarmupReady?: boolean;
  __heroVideoReady?: boolean;
  __preloaderFinished?: boolean;
}

const CHUNK_LOADERS: Readonly<Record<WarmupChunkId, () => Promise<unknown>>> = {
  "immersive-showcase": () => import("@/components/ui/ImmersiveProductShowcase"),
  "section-fluid": () => import("@/components/effects/SectionFluidEffect"),
  "grid3d-canvas": () => import("@/components/sections/MorphingVideoSection/components/Grid3DCanvas"),
  "zoom-portal-webgl": () => import("@/components/sections/PartnershipSection/ZoomPortalWebGLStage"),
};

const ASSET_URLS: Readonly<Record<WarmupAssetId, string>> = {
  "hero-pc": heroBgPC,
  "hero-mobile": heroBgMobile,
  "chapter-science": chapterScienceImg,
  "chapter-quality": chapterQualityImg,
  "chapter-vitality": chapterVitalityImg,
  "showcase-bg": showcaseOpticsImg,
  "tf-trifactor": tfTrifactorImg,
  "tf-plus": tfPlusImg,
  renuvo: renuvoImg,
  "partnership-factory": s4GoldSilkBackdropImg,
  "partnership-mentor": s4PortalCenterImg,
  "partnership-network": s4Tile01Img,
  "partnership-tile-02": s4Tile02Img,
  "partnership-tile-03": s4Tile03Img,
};

const IDLE_ASSET_URLS: Readonly<Record<IdleWarmupAssetId, string>> = {
  "tf-classic": tfClassicImg,
  "energy-go-stix": energyGoStixImg,
  cardio: cardioImg,
  glucoach: glucoachImg,
  "protf-chocolate": protfChocolateImg,
  "transform-men": transformMenImg,
};

const SECONDARY_ROUTE_LOADERS: readonly (() => Promise<unknown>)[] = [
  () => import("@/pages/ProductsPage"),
  () => import("@/pages/PartnershipPage"),
  () => import("@/pages/HowToBuyPage"),
  () => import("@/pages/AboutPage"),
  () => import("@/pages/AboutMePage"),
  () => import("@/pages/ContactPage"),
];

let pendingIdleAssets: readonly IdleWarmupAssetId[] = [];

/**
 * Module-level strong reference cache for decoded HomePage warmup images.
 * Prevents Chrome/Blink GC from evicting decoded image bitmaps before the user scrolls down.
 */
const MAX_RETAINED_WARMUP_IMAGES = 24;
const retainedWarmupImages = new Map<string, HTMLImageElement>();

/**
 * Returns an already-decoded `HTMLImageElement` from the cold-boot cache if present.
 * Allows WebGL2 stages (e.g. Section 4 OGL photo pass) to upload textures in <1ms with zero extra fetch.
 */
export const getRetainedWarmupImage = (src: string): HTMLImageElement | undefined => {
  const cached = retainedWarmupImages.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return cached;
  }
  return undefined;
};

/**
 * Decodes an image off the main thread via `HTMLImageElement.decode()` with a strict timeout
 * and retains its reference in `retainedWarmupImages` so Chrome's image decode cache stays warm.
 * Never throws so broken/slow images can never abort the warmup queue.
 */
export const decodeImageWithTimeout = (src: string, timeoutMs = 1100): Promise<void> => {
  if (typeof window === "undefined" || !src) {
    return Promise.resolve();
  }

  const existing = retainedWarmupImages.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (retainImg?: HTMLImageElement) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timerId);
      if (retainImg && retainImg.naturalWidth > 0) {
        if (retainedWarmupImages.size >= MAX_RETAINED_WARMUP_IMAGES) {
          const oldestKey = retainedWarmupImages.keys().next().value;
          if (oldestKey !== undefined) retainedWarmupImages.delete(oldestKey);
        }
        retainedWarmupImages.set(src, retainImg);
      }
      resolve();
    };

    const timerId = window.setTimeout(() => finish(), timeoutMs);

    try {
      const img = new Image();
      img.decoding = "async";
      img.src = src;

      if (typeof img.decode === "function") {
        img.decode().then(
          () => finish(img),
          () => finish(),
        );
      } else if (img.complete) {
        finish(img);
      } else {
        img.onload = () => finish(img);
        img.onerror = () => finish();
      }
    } catch {
      finish();
    }
  });
};

/**
 * Waits for the Hero ambient video to buffer its first frame (`readyState >= 2`),
 * bounded by a strict ceiling so slower connections fall back cleanly to the decoded Hero poster.
 */
const waitForHeroVideoFirstFrame = (timeoutMs = 1200): Promise<void> => {
  if (typeof window === "undefined") return Promise.resolve();
  const win = window as WarmupWindow;
  if (win.__heroVideoReady) return Promise.resolve();

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timerId);
      window.removeEventListener("hero-video-ready", finish);
      resolve();
    };

    const timerId = window.setTimeout(finish, timeoutMs);
    window.addEventListener("hero-video-ready", finish, { once: true });
  });
};

const readSaveDataFlag = (): boolean => {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as NavigatorWithConnection;
  return Boolean(nav.connection?.saveData);
};

const readIsTouchDevice = (): boolean => isCoarseTouchDevice();

const markHomeWarmupReady = (): void => {
  if (typeof window === "undefined") return;
  const win = window as WarmupWindow;
  if (win.__homeWarmupReady) return;
  win.__homeWarmupReady = true;
  window.dispatchEvent(new CustomEvent("home-warmup-ready"));
};

/**
 * Runs the hardware-adapted HomePage cold-boot warm-up under the preloader.
 * Always emits `"home-warmup-ready"` within the strict budget (default 2100ms).
 */
export const runHomeColdBootWarmup = async (budgetMs = 2100): Promise<void> => {
  if (typeof window === "undefined") return;

  try {
    const specs = detectDeviceSpecs();
    const { tier } = calculatePerformanceScore(specs);
    const plan = selectColdBootPlan({
      pathname: window.location.pathname,
      tier,
      isTouchDevice: readIsTouchDevice(),
      saveData: readSaveDataFlag(),
    });

    pendingIdleAssets = plan.idleAssets;

    if (!plan.shouldRunHomeWarmup) {
      markHomeWarmupReady();
      return;
    }

    const tasks: (() => Promise<unknown>)[] = [];

    // 1. Prefetch critical lazy chunks in parallelized micro-steps
    for (const chunkId of plan.chunks) {
      const loader = CHUNK_LOADERS[chunkId];
      tasks.push(() => loader().catch(() => undefined));
    }

    // 2. Decode deduplicated critical HomePage imagery off-main-thread in parallel batches of 3
    const preferMobileShowcase = readIsTouchDevice() || window.innerWidth < 768;
    const uniqueAssetUrls = Array.from(
      new Set(
        plan.assets
          .map((assetId) =>
            assetId === "showcase-bg" && preferMobileShowcase
              ? showcaseOpticsMobileImg
              : ASSET_URLS[assetId],
          )
          .filter(Boolean),
      ),
    );
    if (uniqueAssetUrls.length > 0) {
      for (let i = 0; i < uniqueAssetUrls.length; i += 3) {
        const batch = uniqueAssetUrls.slice(i, i + 3);
        tasks.push(() => Promise.all(batch.map((src) => decodeImageWithTimeout(src, 1000))));
      }
    }

    // 3. Run Hero first-frame wait in parallel with chunk+image warmup on Mid/High Desktop so a 4-5MB Hero video starts moving at t=0ms
    const heroVideoPromise = plan.shouldWaitForHeroVideo
      ? waitForHeroVideoFirstFrame(1200)
      : Promise.resolve();

    await Promise.all([
      runYieldedWarmupQueue(tasks, budgetMs, yieldToMain),
      heroVideoPromise,
    ]);

    // 4. Calibrate GSAP ScrollTrigger positions once right before opening the preloader curtain
    await yieldToMain();
    try {
      (window as WarmupWindow).ScrollTrigger?.refresh(true);
    } catch {
      // Ignore if ScrollTrigger is not attached yet
    }
  } catch {
    // Never block preloader completion on unexpected hardware/probe errors
  } finally {
    markHomeWarmupReady();
  }
};

/**
 * Defers secondary route chunk prefetching & Section 5 idle goal-tab bottle decoding until AFTER
 * the preloader curtain begins opening so initial boot remains 100% dedicated to the active view.
 */
export const scheduleSecondaryRoutePrefetch = (): void => {
  if (typeof window === "undefined" || readSaveDataFlag()) return;

  let started = false;

  const startIdleQueue = () => {
    if (started || readSaveDataFlag()) return;
    started = true;

    const runQueue = async () => {
      // Phase A: Quietly decode deduplicated secondary Section 5 workbench bottles so tab switching is 0ms instant
      const uniqueIdleUrls = Array.from(
        new Set(pendingIdleAssets.map((assetId) => IDLE_ASSET_URLS[assetId]).filter(Boolean)),
      );
      for (let i = 0; i < uniqueIdleUrls.length; i += 2) {
        const batch = uniqueIdleUrls.slice(i, i + 2);
        await Promise.all(batch.map((src) => decodeImageWithTimeout(src, 1000)));
        await yieldToMain();
      }

      // Phase B: Prefetch secondary route JS chunks cleanly in idle slices
      for (let i = 0; i < SECONDARY_ROUTE_LOADERS.length; i++) {
        const load = SECONDARY_ROUTE_LOADERS[i];
        if (!load) continue;
        try {
          await load();
        } catch {
          // Ignore transient offline prefetch failures
        }
        await yieldToMain();
      }
    };

    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(
        () => {
          void runQueue();
        },
        { timeout: 3000 },
      );
    } else {
      window.setTimeout(() => {
        void runQueue();
      }, 900);
    }
  };

  const win = window as WarmupWindow;
  if (win.__preloaderFinished) {
    startIdleQueue();
    return;
  }

  window.addEventListener("preloader-outro-start", startIdleQueue, { once: true });
};
