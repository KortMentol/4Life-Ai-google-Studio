import { useNavigation } from "@/App";
import { snapPopVeilOpaque } from "@/components/transitions/PopTransitionOverlay";
import { lenis } from "@/lib/lenis";
import { isCoarseTouchDevice } from "@/utils/devicePerformance/devicePerformance";
import { RefObject, useCallback, useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

declare global {
  interface Window {
    __popTransitionInProgress?: boolean;
    __isRoutingLock?: boolean;
    __isScrollRestorationActive?: boolean;
    __lastPopTimestamp?: number;
  }
}

const STORAGE_KEY = "scroll_positions_v3_keys";
const LAST_ACTIVE_PATH_KEY = "last_active_route_path_v1";

let memoryScrollCache: Record<string, number> | null = null;
let diskFlushTimeout: ReturnType<typeof setTimeout> | null = null;

const initScrollCache = () => {
  if (memoryScrollCache) return;
  try {
    memoryScrollCache = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    memoryScrollCache = {};
  }
};

const flushToDisk = () => {
  diskFlushTimeout = null;
  if (!memoryScrollCache) return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(memoryScrollCache));
  } catch {
    /* ignore storage quota errors */
  }
};

if (typeof window !== "undefined") {
  window.addEventListener("beforeunload", flushToDisk);
  window.addEventListener("pagehide", flushToDisk);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) flushToDisk();
  });
}

const saveScrollPosition = (key: string, path: string, position: number) => {
  initScrollCache();
  const rounded = Math.round(position);

  if (memoryScrollCache) {
    memoryScrollCache[key] = rounded;
    memoryScrollCache[`fallback_${path}`] = rounded;
  }

  // On touch devices, trailing-debounce sessionStorage.setItem until momentum settles (0 disk stalls mid-swipe);
  // Desktop PC retains the original 250ms throttle unchanged.
  if (isCoarseTouchDevice()) {
    if (diskFlushTimeout !== null) {
      clearTimeout(diskFlushTimeout);
    }
    diskFlushTimeout = setTimeout(flushToDisk, 350);
    return;
  }

  // True 250ms throttle: schedule at most 1 pending flush instead of clearTimeout+setTimeout 144x/sec
  if (diskFlushTimeout === null) {
    diskFlushTimeout = setTimeout(flushToDisk, 250);
  }
};

const getScrollPosition = (key: string, path: string): number | null => {
  initScrollCache();
  if (!memoryScrollCache) return null;

  const exactPos = memoryScrollCache[key];
  if (exactPos !== undefined) return exactPos;

  const fallbackPos = memoryScrollCache[`fallback_${path}`];
  if (fallbackPos !== undefined) return fallbackPos;

  return null;
};

interface LenisInternal {
  velocity?: number;
  isScrolling?: boolean;
}

class RestorationController {
  private observer: ResizeObserver | null = null;
  private timeoutId: ReturnType<typeof setTimeout> | null = null;
  private raf1 = 0;
  private raf2 = 0;
  private isRestored = false;

  public start(y: number, onComplete?: () => void, maxWaitMs = 1400) {
    this.cancel();
    this.isRestored = false;
    lenis?.stop();
    window.__isScrollRestorationActive = true;

    const finalizeScroll = () => {
      if (this.isRestored) return;
      this.isRestored = true;
      this.cleanup();

      // 1. Sync sticky curtain top BEFORE ScrollTrigger refresh and scroll jump
      window.dispatchEvent(new CustomEvent("sync-curtain-sticky"));

      // 2. Refresh GSAP triggers & pin spacers behind the opaque veil
      if (window.ScrollTrigger) {
        window.ScrollTrigger.refresh(true);
      }

      // 3. Re-sync sticky curtain top in case pin spacers changed <main> height
      window.dispatchEvent(new CustomEvent("sync-curtain-sticky"));

      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const clampedY = Math.max(0, Math.min(y, maxScroll));

      // 4. Jump synchronously to target scroll
      if (lenis) {
        lenis.resize();
        lenis.scrollTo(clampedY, { immediate: true, force: true });
      }
      window.scrollTo(0, clampedY);

      if (window.ScrollTrigger) {
        window.ScrollTrigger.update();
      }

      // 5. Notify WebGL canvases (Grid3DCanvas) to snap geometry & redraw behind the veil
      window.dispatchEvent(new CustomEvent("scroll-restoration-complete"));

      // 6. Wait 2 clean frames so DOM + WebGL paint the settled frame behind the opaque veil
      this.raf1 = requestAnimationFrame(() => {
        if (lenis) {
          lenis.resize();
          lenis.scrollTo(clampedY, { immediate: true, force: true });
          lenis.start();
        }
        window.scrollTo(0, clampedY);
        if (window.ScrollTrigger) {
          window.ScrollTrigger.update();
        }
        window.dispatchEvent(new CustomEvent("sync-curtain-sticky"));

        this.raf2 = requestAnimationFrame(() => {
          window.__isScrollRestorationActive = false;
          onComplete?.();
        });
      });
    };

    const checkAndScroll = () => {
      if (this.isRestored) return;
      if (lenis) lenis.resize();

      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (y <= 0 || maxScroll >= y - 50) {
        finalizeScroll();
      }
    };

    checkAndScroll();
    if (this.isRestored) return;

    this.observer = new ResizeObserver(() => {
      checkAndScroll();
    });
    this.observer.observe(document.body);

    this.timeoutId = setTimeout(() => {
      finalizeScroll();
    }, maxWaitMs);
  }

  private cleanup() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    if (this.raf1) {
      cancelAnimationFrame(this.raf1);
      this.raf1 = 0;
    }
    if (this.raf2) {
      cancelAnimationFrame(this.raf2);
      this.raf2 = 0;
    }
  }

  public cancel() {
    this.cleanup();
    this.isRestored = true;
  }
}

const restorationController = new RestorationController();

interface PendingPopState {
  targetScroll: number;
  targetPathname: string;
}

interface RouteChangeHandlerProps {
  isMenuActionRef: RefObject<boolean>;
  wasMenuOpenRef: RefObject<boolean>;
}

const RouteChangeHandler = ({ isMenuActionRef, wasMenuOpenRef }: RouteChangeHandlerProps) => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const isFirstLoad = useRef(true);
  const { setIsPopping } = useNavigation();
  const isHandlingPop = useRef(false);
  const prevPathnameRef = useRef(location.pathname);
  const committedPathnameRef = useRef(location.pathname);
  const pendingPopRef = useRef<PendingPopState | null>(null);
  const failSafeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const locationKeyRef = useRef(location.key);

  useEffect(() => {
    locationKeyRef.current = location.key;
    committedPathnameRef.current = location.pathname;
  }, [location.key, location.pathname]);

  const finishPopTransition = useCallback(() => {
    if (failSafeTimerRef.current) {
      clearTimeout(failSafeTimerRef.current);
      failSafeTimerRef.current = null;
    }
    pendingPopRef.current = null;

    if (!isHandlingPop.current) return;

    isHandlingPop.current = false;
    window.__popTransitionInProgress = false;
    window.__isRoutingLock = false;
    window.__isScrollRestorationActive = false;
    window.__lastPopTimestamp = performance.now();

    lenis?.start();
    setIsPopping(false);
    window.dispatchEvent(new CustomEvent("pop-transition-complete"));
  }, [setIsPopping]);

  // Passive scroll tracker (saves per-history-key scroll position)
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (
        ticking ||
        isHandlingPop.current ||
        isFirstLoad.current ||
        window.__isRoutingLock ||
        window.__isScrollRestorationActive
      ) {
        return;
      }

      ticking = true;
      requestAnimationFrame(() => {
        if (!isHandlingPop.current && !window.__isRoutingLock && !window.__isScrollRestorationActive) {
          const currentPath = location.pathname + location.search;
          saveScrollPosition(locationKeyRef.current, currentPath, window.scrollY);
        }
        ticking = false;
      });
    };

    const emergencySave = () => {
      if (isHandlingPop.current || isFirstLoad.current) return;
      saveScrollPosition(locationKeyRef.current, location.pathname + location.search, window.scrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("beforeunload", emergencySave);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("beforeunload", emergencySave);
    };
  }, [location.pathname, location.search]);

  // Synchronous browser Back / Forward (POP) interceptor
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (lenis) {
        lenis.stop();
        const internal = lenis as unknown as LenisInternal;
        internal.velocity = 0;
        internal.isScrolling = false;
      }

      if (isMenuActionRef.current) return;
      if (wasMenuOpenRef.current && !event.state?.menuOpen) return;
      if (event.state?.menuOpen === true) return;

      const targetPathname = window.location.pathname;
      if (targetPathname === prevPathnameRef.current) {
        lenis?.start();
        return;
      }

      // 1. Cover viewport synchronously BEFORE the browser paints even 1 intermediate frame
      snapPopVeilOpaque();

      if (failSafeTimerRef.current) {
        clearTimeout(failSafeTimerRef.current);
        failSafeTimerRef.current = null;
      }
      restorationController.cancel();

      prevPathnameRef.current = targetPathname;
      isHandlingPop.current = true;
      window.__popTransitionInProgress = true;
      window.__isRoutingLock = true;
      window.__lastPopTimestamp = performance.now();

      setIsPopping(true);
      window.dispatchEvent(new CustomEvent("pop-transition-start"));

      const targetKey = (event.state?.key as string | undefined) || "default";
      const targetPath =
        (event.state?.path as string | undefined) || window.location.pathname + window.location.search;
      const targetScroll = getScrollPosition(targetKey, targetPath) ?? 0;

      // Hard safety net so the opaque veil can never remain stuck even on slow/failed lazy routes
      failSafeTimerRef.current = setTimeout(() => {
        restorationController.cancel();
        finishPopTransition();
      }, 1800);

      // If React Router already committed the target route synchronously, begin restoration on next frame;
      // otherwise hand off to the route-commit effect below.
      if (committedPathnameRef.current === targetPathname) {
        pendingPopRef.current = null;
        requestAnimationFrame(() => {
          restorationController.start(targetScroll, finishPopTransition);
        });
      } else {
        pendingPopRef.current = {
          targetScroll,
          targetPathname,
        };
      }
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      restorationController.cancel();
      finishPopTransition();
    };
  }, [setIsPopping, isMenuActionRef, wasMenuOpenRef, finishPopTransition]);

  // Route-commit scroll & POP restoration orchestrator
  useEffect(() => {
    const currentPath = location.pathname + location.search;
    let cleanup: (() => void) | undefined = undefined;

    if (isFirstLoad.current) {
      let lastActivePath: string | null = null;
      try {
        lastActivePath = sessionStorage.getItem(LAST_ACTIVE_PATH_KEY);
      } catch {
        lastActivePath = null;
      }

      // Only restore saved scroll on genuine reload of the SAME route.
      // If a preview/iframe reload resets URL back to '/' while user was on another route, start cleanly at top (0).
      const isSameRouteReload = lastActivePath === null || lastActivePath === currentPath;
      const savedY = isSameRouteReload ? getScrollPosition(location.key, currentPath) : 0;

      const performRestore = () => {
        if (savedY !== null && savedY > 0) {
          restorationController.start(savedY);
        } else {
          window.dispatchEvent(new CustomEvent("sync-curtain-sticky"));
          if (lenis) {
            lenis.scrollTo(0, { immediate: true, force: true });
            lenis.start();
          } else {
            window.scrollTo(0, 0);
          }
        }
        setTimeout(() => {
          isFirstLoad.current = false;
        }, 300);
      };

      const preloader = document.getElementById("preloader");
      if (preloader) {
        let failSafeTimeout: ReturnType<typeof setTimeout>;

        const handlePreloaderOutro = () => {
          clearTimeout(failSafeTimeout);
          performRestore();
          window.removeEventListener("preloader-outro-start", handlePreloaderOutro);
        };
        window.addEventListener("preloader-outro-start", handlePreloaderOutro);

        failSafeTimeout = setTimeout(() => {
          handlePreloaderOutro();
        }, 4000);

        cleanup = () => {
          window.removeEventListener("preloader-outro-start", handlePreloaderOutro);
          clearTimeout(failSafeTimeout);
        };
      } else {
        performRestore();
      }
    }

    // Complete pending POP transition right after React commits the target route
    if (pendingPopRef.current && pendingPopRef.current.targetPathname === location.pathname) {
      const { targetScroll } = pendingPopRef.current;
      pendingPopRef.current = null;
      window.dispatchEvent(new CustomEvent("sync-curtain-sticky"));
      restorationController.start(targetScroll, finishPopTransition);
      return cleanup;
    }

    if (navigationType === "POP" || isHandlingPop.current) {
      return cleanup;
    }

    const isPathChanged = location.pathname !== prevPathnameRef.current;
    prevPathnameRef.current = location.pathname;

    if (!isPathChanged) {
      return cleanup;
    }

    saveScrollPosition(location.key, currentPath, 0);
    window.dispatchEvent(new CustomEvent("force-header-show"));

    // When a WaveTransition or TheodoreMenu black-screen handoff is active, it owns the
    // single authoritative scrollTo(0) + sync-curtain-sticky + ScrollTrigger.refresh pass.
    if (window.__menuTransitionInProgress) {
      return cleanup;
    }

    window.dispatchEvent(new CustomEvent("sync-curtain-sticky"));
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
      lenis.start();
    } else {
      window.scrollTo(0, 0);
    }

    return cleanup;
  }, [location.pathname, location.search, navigationType, location.key, finishPopTransition]);

  useEffect(() => {
    const currentPath = location.pathname + location.search;
    try {
      sessionStorage.setItem(LAST_ACTIVE_PATH_KEY, currentPath);
    } catch {
      /* ignore storage errors */
    }
    if (window.history.state?.path !== currentPath || window.history.state?.key !== location.key) {
      window.history.replaceState({ ...window.history.state, path: currentPath, key: location.key }, "", currentPath);
    }
  }, [location.pathname, location.search, location.key]);

  return null;
};

export default RouteChangeHandler;
