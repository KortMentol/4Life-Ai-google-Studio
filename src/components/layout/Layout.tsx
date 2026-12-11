/**
 * @module src/components/layout/Layout.tsx
 * @description Root application shell implementing the true Awwwards Sticky Curtain Reveal Footer:
 * A lightweight ResizeObserver keeps <main>'s CSS sticky top at min(0, vh - mainHeight).
 * As soon as the bottom of <main> reaches the bottom of the viewport, the entire page locks in place
 * while <Footer /> (relative z-30) glides smoothly over top of it across all 3 tiers & touch devices.
 */

import { ScrollToTopButton } from "@/components/ui";
import { updateScroll } from "@/lib/lenis";
import { isCoarseTouchDevice } from "@/utils/devicePerformance/devicePerformance";
import React, { useEffect, useLayoutEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import CustomScrollbar from "../ui/CustomScrollbar";
import Footer from "./Footer";

const Layout: React.FC = () => {
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const updateScrollAfterRender = () => {
      requestAnimationFrame(() => {
        updateScroll();
      });
    };
    updateScrollAfterRender();
    window.addEventListener("load", updateScrollAfterRender);
    return () => {
      window.removeEventListener("load", updateScrollAfterRender);
    };
  }, [location.pathname]);

  // Pure compositor Sticky Curtain math: top = min(0, viewportHeight - mainHeight)
  // On coarse touch devices, ignores vertical-only mobile URL-bar resize chatter so <main>
  // never triggers mid-swipe layout/sticky thrashing when Chrome/Safari toggles its address bar.
  useLayoutEffect(() => {
    const mainEl = mainRef.current;
    if (!mainEl) return;

    const isTouch = isCoarseTouchDevice();
    let lastStickyTop: number | null = null;
    let lastWidth = window.innerWidth;
    let maxTouchVh = window.innerHeight;

    const syncStickyOffset = (allowHeightOnlyOnTouch = false) => {
      const currentW = window.innerWidth;
      if (isTouch && !allowHeightOnlyOnTouch && currentW === lastWidth) {
        return;
      }
      lastWidth = currentW;
      if (isTouch) {
        maxTouchVh = Math.max(maxTouchVh, window.innerHeight);
      }
      const vh = isTouch ? maxTouchVh : window.innerHeight;
      const mainH = mainEl.offsetHeight;
      const stickyTop = Math.min(0, vh - mainH);
      if (stickyTop === lastStickyTop) return;
      lastStickyTop = stickyTop;
      mainEl.style.setProperty("--curtain-sticky-top", `${stickyTop}px`);
    };

    syncStickyOffset(true);

    const onResize = () => syncStickyOffset(false);
    const onForceSync = () => syncStickyOffset(true);

    const ro = new ResizeObserver(() => syncStickyOffset(true));
    ro.observe(mainEl);
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("sync-curtain-sticky", onForceSync);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("sync-curtain-sticky", onForceSync);
    };
  }, [location.pathname]);

  return (
    <div className="site-curtain-shell relative flex flex-col min-h-[100svh] bg-[#03050a]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[2000] focus:rounded-full focus:bg-[#060b15] focus:px-5 focus:py-2.5 focus:text-sm focus:font-medium focus:text-white focus:border focus:border-cyan-400/70 focus:outline-none"
      >
        Перейти к содержанию
      </a>
      <CustomScrollbar />
      <main
        ref={mainRef}
        id="main-content"
        style={{
          position: "sticky",
          top: "var(--curtain-sticky-top, 0px)",
        }}
        className="site-curtain-main sticky z-10 flex-grow min-h-[100svh] bg-[#03050a]"
      >
        <Outlet />
      </main>
      <Footer />
      <ScrollToTopButton />
    </div>
  );
};

export default React.memo(Layout);
