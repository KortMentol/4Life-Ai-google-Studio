import {
  WaveTransition,
  type TransitionHandle as WaveTransitionHandle,
} from "@/components/transitions/WaveTransition";
import {
  getWaveTransitionProfile,
  isSameRouteTarget,
  normalizeRouteTarget,
  type NormalizedRouteTarget,
} from "@/components/transitions/waveTransitionConfig";
import { useEffectsDebug } from "@/hooks/useEffectsDebug";
import { IS_DEBUG_TOOLS_ENABLED } from "@/utils/debugMode";
import { useDeviceProfile } from "@/hooks/usePerformanceTier";
import { lenis } from "@/lib/lenis";
import {
  beginHomeWarmupCycle,
  clearHomeWarmupBarrier,
  getRequiredHomeWarmupKeys,
  waitForHomeWarmupBarrier,
} from "@/utils/homeWarmupBarrier";
import { preloadRouteChunk } from "@/utils/routeChunkPreloader";
import React, { createContext, ReactNode, useCallback, useContext, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

declare global {
  interface Window {
    __isRoutingLock?: boolean;
    __menuTransitionInProgress?: boolean;
    __waveWebglHold?: boolean;
  }
}

interface LenisInternal {
  velocity?: number;
  isScrolling?: boolean;
}

interface NetworkInformationLike {
  readonly saveData?: boolean;
}

interface TransitionContextType {
  transitionTo: (path: string) => void;
}

const TransitionContext = createContext<TransitionContextType | null>(null);

export const useTransition = () => {
  const context = useContext(TransitionContext);
  if (!context) {
    throw new Error("useTransition must be used within a TransitionProvider");
  }
  return context;
};

const isSaveDataEnabled = (): boolean =>
  typeof navigator !== "undefined" &&
  Boolean((navigator as Navigator & { connection?: NetworkInformationLike }).connection?.saveData);

const waitTwoFrames = (): Promise<void> =>
  new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });

export const TransitionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const deviceProfile = useDeviceProfile();
  const efxFlags = useEffectsDebug();

  const waveOverlayRef = useRef<WaveTransitionHandle>(null);
  const isTransitioningRef = useRef(false);
  const pendingTargetRef = useRef<NormalizedRouteTarget | null>(null);
  const commitResolverRef = useRef<(() => void) | null>(null);
  const failSafeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const locationRef = useRef({ pathname: location.pathname, search: location.search });
  locationRef.current = { pathname: location.pathname, search: location.search };

  const deviceRef = useRef(deviceProfile);
  deviceRef.current = deviceProfile;

  const efxFlagsRef = useRef(efxFlags);
  efxFlagsRef.current = efxFlags;

  // Resolve pending route-commit promise the instant React commits the target route
  useEffect(() => {
    const pending = pendingTargetRef.current;
    if (!pending) return;
    if (location.pathname === pending.pathname && location.search === pending.search) {
      pendingTargetRef.current = null;
      const resolver = commitResolverRef.current;
      commitResolverRef.current = null;
      resolver?.();
    }
  }, [location.pathname, location.search]);

  const releaseWebglHold = useCallback(() => {
    if (window.__waveWebglHold) {
      window.__waveWebglHold = false;
      window.dispatchEvent(new CustomEvent("wave-transition-finished"));
    }
  }, []);

  const clearFailSafe = useCallback(() => {
    if (failSafeTimerRef.current) {
      clearTimeout(failSafeTimerRef.current);
      failSafeTimerRef.current = null;
    }
  }, []);

  const forceAbortTransition = useCallback(() => {
    clearFailSafe();
    clearHomeWarmupBarrier();
    pendingTargetRef.current = null;
    const resolver = commitResolverRef.current;
    commitResolverRef.current = null;
    resolver?.();

    waveOverlayRef.current?.forceHide();
    isTransitioningRef.current = false;
    window.__isRoutingLock = false;
    window.__menuTransitionInProgress = false;
    lenis?.start();
    releaseWebglHold();
    window.dispatchEvent(new CustomEvent("menu-transition-complete"));
  }, [clearFailSafe, releaseWebglHold]);

  const abortForPopState = useCallback(() => {
    if (!isTransitioningRef.current) return;
    clearFailSafe();
    clearHomeWarmupBarrier();
    pendingTargetRef.current = null;
    const resolver = commitResolverRef.current;
    commitResolverRef.current = null;
    resolver?.();

    waveOverlayRef.current?.forceHide();
    isTransitioningRef.current = false;
    window.__menuTransitionInProgress = false;
    releaseWebglHold();

    // Only unlock routing/Lenis if RouteChangeHandler has not taken over with a POP veil
    if (!window.__popTransitionInProgress) {
      window.__isRoutingLock = false;
      lenis?.start();
    }
  }, [clearFailSafe, releaseWebglHold]);

  useEffect(() => {
    window.addEventListener("popstate", abortForPopState);
    return () => {
      window.removeEventListener("popstate", abortForPopState);
      clearFailSafe();
      clearHomeWarmupBarrier();
      releaseWebglHold();
    };
  }, [abortForPopState, clearFailSafe, releaseWebglHold]);

  const transitionTo = useCallback(
    (rawPath: string) => {
      const current = locationRef.current;
      if (isTransitioningRef.current || isSameRouteTarget(current.pathname, current.search, rawPath)) {
        return;
      }

      const target = normalizeRouteTarget(rawPath);
      const overlay = waveOverlayRef.current;
      if (!overlay) {
        navigate(target.fullPath);
        return;
      }

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const tier = deviceRef.current.tier;
      const isTouch = deviceRef.current.inputClass === "touch";

      const profile = getWaveTransitionProfile({
        tier,
        isTouch,
        prefersReducedMotion,
        premiumTransitions: efxFlagsRef.current.premiumTransitions,
      });

      // 1. Freeze scroll inertia immediately so wheel momentum cannot corrupt saved scrollY
      if (lenis) {
        lenis.stop();
        const internal = lenis as unknown as LenisInternal;
        internal.velocity = 0;
        internal.isScrolling = false;
      }

      isTransitioningRef.current = true;
      window.__isRoutingLock = true;
      window.__menuTransitionInProgress = true;
      window.__waveWebglHold = true;
      window.dispatchEvent(new CustomEvent("menu-transition-start"));

      // Hard safety net: screen can never remain black even on unexpected errors
      clearFailSafe();
      failSafeTimerRef.current = setTimeout(() => {
        if (isTransitioningRef.current) {
          forceAbortTransition();
        }
      }, 4200);

      const run = async () => {
        try {
          // 2. Wave IN: 100% pure motion — zero JS chunk parsing or React renders while wave moves
          await overlay.play("in", profile);
          if (!isTransitioningRef.current) return;

          // 3. Full opaque obsidian cover: execute ALL heavy route/WebGL/layout work deterministically
          window.dispatchEvent(new CustomEvent("menu-transition-covered"));

          // 3a. Ensure target lazy route + hardware-gated sub-chunks are loaded & parsed in darkness
          await preloadRouteChunk(target.pathname, 1400, { tier, isTouch });
          if (!isTransitioningRef.current) return;

          // 3b. Arm deterministic HomePage WebGL/video warmup barrier BEFORE React mounts `/`
          if (target.pathname === "/") {
            const flags = efxFlagsRef.current;
            const requiredWarmupKeys = getRequiredHomeWarmupKeys({
              tier,
              isTouch,
              prefersReducedMotion,
              saveData: isSaveDataEnabled(),
              webglFluidEnabled: IS_DEBUG_TOOLS_ENABLED ? flags.webglFluid : tier !== "low",
              grid3dEnabled: IS_DEBUG_TOOLS_ENABLED ? flags.grid3d : tier !== "low",
              isDesktopGridViewport: typeof window !== "undefined" && window.innerWidth >= 1024,
            });
            beginHomeWarmupCycle(requiredWarmupKeys);
          }

          // 3c. Navigate and await actual React route commit (bounded by 600ms safety ceiling)
          const routeCommitPromise = new Promise<void>((resolve) => {
            let done = false;
            const finish = () => {
              if (done) return;
              done = true;
              window.clearTimeout(fallbackTimer);
              if (commitResolverRef.current === finish) {
                commitResolverRef.current = null;
              }
              pendingTargetRef.current = null;
              resolve();
            };
            const fallbackTimer = window.setTimeout(finish, 600);
            pendingTargetRef.current = target;
            commitResolverRef.current = finish;
          });

          navigate(target.fullPath);
          await routeCommitPromise;
          if (!isTransitioningRef.current) return;

          // 3d. On HomePage Desktop Mid/High, finish WebGL shader/FBO warmup + Hero video first frame
          // strictly behind the opaque black curtain (0ms on Touch/Low/secondary routes)
          if (target.pathname === "/") {
            await waitForHomeWarmupBarrier(280);
            if (!isTransitioningRef.current) return;
          }

          // 3e. Reset scroll to 0, sync Sticky Curtain height & refresh ScrollTrigger in darkness
          // (Note: SectionFluidEffect already clears residual dye on `menu-transition-covered`
          // without destroying & double-compiling its WebGL context.)
          if (lenis) {
            lenis.resize();
            lenis.scrollTo(0, { immediate: true, force: true });
          }
          window.scrollTo(0, 0);

          window.dispatchEvent(new CustomEvent("sync-curtain-sticky"));
          if (window.ScrollTrigger) {
            window.ScrollTrigger.refresh(true);
          }
          window.dispatchEvent(new CustomEvent("sync-curtain-sticky"));
          window.dispatchEvent(new CustomEvent("scroll-restoration-complete"));

          // 3f. Let DOM + sticky offsets + warmed GPU buffers settle behind the opaque curtain
          await waitTwoFrames();
          if (!isTransitioningRef.current) return;

          // 4. Wave OUT: 100% pure motion — WebGL engines stay warm & paused until wave clears
          // (or wake instantaneously in <0.4ms if user aggressively scrolls past y=150 mid-wave)
          lenis?.start();
          window.__isRoutingLock = false;
          window.__menuTransitionInProgress = false;
          window.dispatchEvent(
            new CustomEvent("menu-transition-complete", {
              detail: { entranceDelayMs: profile.entranceDelayMs },
            }),
          );

          await overlay.play("out", profile);
          clearFailSafe();
          isTransitioningRef.current = false;
          releaseWebglHold();
        } catch {
          forceAbortTransition();
        }
      };

      void run();
    },
    [navigate, clearFailSafe, forceAbortTransition, releaseWebglHold],
  );

  return (
    <TransitionContext.Provider value={{ transitionTo }}>
      {children}
      <WaveTransition ref={waveOverlayRef} />
    </TransitionContext.Provider>
  );
};
