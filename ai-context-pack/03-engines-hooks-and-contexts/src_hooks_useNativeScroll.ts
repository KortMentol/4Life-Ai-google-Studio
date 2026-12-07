import { rafLoop } from "@/lib/rafLoop";
import { useCallback, useEffect, useRef } from "react";
import { useIsMobile } from "./useIsMobile";

const HEADER_HEIGHT = 110;
const DAMP_LAMBDA_DESKTOP = 7.5;

const snapToDevicePixel = (value: number): number => {
  const dpr = typeof window !== "undefined" ? Math.max(1, window.devicePixelRatio || 1) : 1;
  return Math.round(value * dpr) / dpr;
};

export function useNativeScroll({ disabled = false }: { disabled?: boolean }) {
  const isMobile = useIsMobile();
  const headerRef = useRef<HTMLElement | null>(null);

  const targetYRef = useRef(0);
  const displayYRef = useRef(0);
  const lastSnappedYRef = useRef<number | null>(null);
  const prevScrollRef = useRef(0);

  const isPreloaderActiveRef = useRef(true);

  const getCachedHeader = (): HTMLElement | null => {
    if (!headerRef.current) {
      headerRef.current = document.querySelector(".header-premium");
    }
    return headerRef.current;
  };

  const applyHeaderY = useCallback((rawY: number, force = false) => {
    const snapped = snapToDevicePixel(rawY);
    if (!force && lastSnappedYRef.current === snapped) return;
    lastSnappedYRef.current = snapped;

    const h = getCachedHeader();
    if (h) {
      h.style.transition = "none";
      h.style.transform = `translate3d(0, ${snapped}px, 0)`;
    }
  }, []);

  const showHeader = useCallback(() => {
    targetYRef.current = 0;
    displayYRef.current = 0;
    prevScrollRef.current = window.scrollY;
    applyHeaderY(0, true);
  }, [applyHeaderY]);

  const hideHeader = useCallback(() => {
    targetYRef.current = -HEADER_HEIGHT;
    displayYRef.current = -HEADER_HEIGHT;
    prevScrollRef.current = window.scrollY;
    applyHeaderY(-HEADER_HEIGHT, true);
  }, [applyHeaderY]);

  useEffect(() => {
    headerRef.current = null;
    lastSnappedYRef.current = null;

    let attempts = 0;
    const maxAttempts = 10;

    const tryShowHeader = () => {
      const h = getCachedHeader();
      if (h) {
        applyHeaderY(0, true);
      } else if (attempts < maxAttempts) {
        attempts++;
        setTimeout(tryShowHeader, 50);
      }
    };

    tryShowHeader();
  }, [applyHeaderY]);

  useEffect(() => {
    window.addEventListener("force-header-show", showHeader);
    return () => window.removeEventListener("force-header-show", showHeader);
  }, [showHeader]);

  useEffect(() => {
    if (isMobile) return;

    const handlePopComplete = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY < 200) {
        showHeader();
      } else {
        hideHeader();
      }
    };

    window.addEventListener("pop-transition-complete", handlePopComplete);
    return () => window.removeEventListener("pop-transition-complete", handlePopComplete);
  }, [isMobile, showHeader, hideHeader]);

  useEffect(() => {
    isPreloaderActiveRef.current = document.getElementById("preloader") !== null;

    const handlePreloaderOutro = () => {
      isPreloaderActiveRef.current = false;
    };

    window.addEventListener("preloader-outro-start", handlePreloaderOutro);
    return () => {
      window.removeEventListener("preloader-outro-start", handlePreloaderOutro);
    };
  }, []);

  useEffect(() => {
    if (disabled) return;

    const header = getCachedHeader();
    if (!header) return;

    applyHeaderY(displayYRef.current, true);

    prevScrollRef.current = window.scrollY;

    if (isMobile) {
      applyHeaderY(0, true);
      return () => {};
    }

    let isFirstTick = true;
    let lastTs = performance.now();

    const unsub = rafLoop.subscribe((scroll) => {
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (isFirstTick) {
        prevScrollRef.current = scroll;
        isFirstTick = false;
        return;
      }

      if (
        window.__isRoutingLock ||
        window.__popTransitionInProgress ||
        window.__isScrollRestorationActive ||
        isPreloaderActiveRef.current
      ) {
        prevScrollRef.current = scroll;
        return;
      }

      const delta = scroll - prevScrollRef.current;
      prevScrollRef.current = scroll;

      if (Math.abs(delta) > 150) {
        // Skip large scroll jumps
      } else if (Math.abs(delta) > 1) {
        targetYRef.current = delta > 0 ? -HEADER_HEIGHT : 0;
      }

      const diff = targetYRef.current - displayYRef.current;
      if (Math.abs(diff) > 0.12) {
        const factor = 1 - Math.exp(-DAMP_LAMBDA_DESKTOP * dt);
        displayYRef.current += diff * factor;
        applyHeaderY(displayYRef.current);
      } else if (displayYRef.current !== targetYRef.current) {
        displayYRef.current = targetYRef.current;
        applyHeaderY(displayYRef.current, true);
      }
    });

    return unsub;
  }, [disabled, isMobile, applyHeaderY]);

  return { showHeader };
}
