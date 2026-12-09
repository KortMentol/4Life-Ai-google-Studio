import { isCoarseTouchDevice } from "@/utils/devicePerformance/devicePerformance";
import Lenis from "lenis";
import { LenisOptions, LenisScrollToOptions, Lenis as LenisType } from "./lenis.types";

export const DEFAULT_LENIS_LERP = 0.045;
export const DEFAULT_LENIS_WHEEL_MULTIPLIER = 1.05;

const isTouchOnly = () => typeof window !== "undefined" && isCoarseTouchDevice();

let lenisInstance: LenisType | null = null;

if (!isTouchOnly() && typeof window !== "undefined") {
  // Pure physical `lerp` inertia (Locomotive / Immersive Garden feel) WITHOUT conflicting `duration`/`easing`:
  // in lenis@1.3.x setting `duration` silently disables `lerp` and stretches the final 10px into a 1.5s 1px-stepping tail.
  lenisInstance = new Lenis({
    syncTouch: false,
    lerp: DEFAULT_LENIS_LERP,
    wheelMultiplier: DEFAULT_LENIS_WHEEL_MULTIPLIER,
    smoothWheel: true,
  } as LenisOptions) as unknown as LenisType;

  if (document.getElementById("preloader")) {
    lenisInstance.stop();
  }
}

export const lenis = lenisInstance;

export interface LenisTuningOptions {
  lerp?: number;
  wheelMultiplier?: number;
}

/**
 * Live-updates desktop Lenis scroll physics (inertia weight & wheel step) without page reload.
 * Mutates both `lenis.options` and internal `virtualScroll.options` so wheel deltas update immediately.
 */
export const updateLenisTuning = ({ lerp, wheelMultiplier }: LenisTuningOptions): void => {
  if (!lenisInstance) return;

  if (typeof lerp === "number" && Number.isFinite(lerp)) {
    const clampedLerp = Math.min(0.25, Math.max(0.03, Number(lerp.toFixed(3))));
    if (lenisInstance.options) {
      lenisInstance.options.lerp = clampedLerp;
      lenisInstance.options.duration = undefined;
      lenisInstance.options.easing = undefined;
    }
  }

  if (typeof wheelMultiplier === "number" && Number.isFinite(wheelMultiplier)) {
    const clampedWheel = Math.min(2.0, Math.max(0.5, Number(wheelMultiplier.toFixed(2))));
    if (lenisInstance.options) {
      lenisInstance.options.wheelMultiplier = clampedWheel;
    }
    if (lenisInstance.virtualScroll?.options) {
      lenisInstance.virtualScroll.options.wheelMultiplier = clampedWheel;
    }
  }
};

const easeInOutQuint = (t: number): number =>
  t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;

let rafScrollId: number | null = null;

const rafScrollTo = (targetY: number, duration: number): void => {
  if (typeof window === "undefined") return;

  if (rafScrollId !== null) {
    cancelAnimationFrame(rafScrollId);
    rafScrollId = null;
  }

  const startY = window.scrollY;
  const distance = targetY - startY;

  if (Math.abs(distance) < 1) return;

  const startTime = performance.now();
  const durationMs = duration * 1000;

  const cancelOnTouch = () => {
    if (rafScrollId !== null) {
      cancelAnimationFrame(rafScrollId);
      rafScrollId = null;
    }
    window.removeEventListener("touchstart", cancelOnTouch, { capture: true });
  };
  window.addEventListener("touchstart", cancelOnTouch, {
    capture: true,
    passive: true,
  });

  const tick = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / durationMs, 1);
    const easedProgress = easeInOutQuint(progress);

    window.scrollTo(0, startY + distance * easedProgress);

    if (progress < 1) {
      rafScrollId = requestAnimationFrame(tick);
    } else {
      rafScrollId = null;
      window.removeEventListener("touchstart", cancelOnTouch, {
        capture: true,
      });
    }
  };

  rafScrollId = requestAnimationFrame(tick);
};

export const scrollTo = (target: string | HTMLElement | number, options: LenisScrollToOptions = {}) => {
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.5, ...options });
  } else if (typeof window !== "undefined") {
    if (options.immediate) {
      let targetY = 0;
      if (typeof target === "number") {
        targetY = target + (options.offset || 0);
      } else {
        const el = typeof target === "string" ? (document.querySelector(target) as HTMLElement | null) : target;
        if (el) targetY = el.getBoundingClientRect().top + window.scrollY + (options.offset || 0);
      }
      window.scrollTo(0, targetY);
      return;
    }

    let targetY: number | undefined;
    if (typeof target === "number") {
      targetY = target + (options.offset || 0);
    } else {
      const el = typeof target === "string" ? (document.querySelector(target) as HTMLElement | null) : target;
      if (el) targetY = el.getBoundingClientRect().top + window.scrollY + (options.offset || 0);
    }

    if (targetY !== undefined) {
      rafScrollTo(targetY, options.duration ?? 1.2);
    }
  }
};

export const stopScroll = () => lenis?.stop();
export const startScroll = () => lenis?.start();
export const updateScroll = () => lenis?.resize();

export const getScrollState = () => ({
  isScrolling: lenis ? Boolean((lenis as unknown as { isScrolling?: boolean }).isScrolling) : false,
  scroll: lenis ? Number((lenis as unknown as { scroll?: number }).scroll ?? 0) : typeof window !== "undefined" ? window.scrollY : 0,
  velocity: lenis ? Number((lenis as unknown as { velocity?: number }).velocity ?? 0) : 0,
});
