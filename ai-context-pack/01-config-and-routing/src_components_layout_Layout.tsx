/**
 * @module src/components/layout/Layout.tsx
 * @description Root application shell implementing the true Awwwards Sticky Curtain Reveal Footer:
 * A lightweight ResizeObserver keeps <main>'s CSS sticky top at min(0, vh - mainHeight).
 * As soon as the bottom of <main> reaches the bottom of the viewport, the entire page locks in place
 * while <Footer /> (relative z-30) glides smoothly over top of it across all 3 tiers & touch devices.
 */

import { ScrollToTopButton } from "@/components/ui";
import { updateScroll } from "@/lib/lenis";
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
  // Runs in useLayoutEffect so --curtain-sticky-top updates synchronously BEFORE paint
  // and BEFORE child useEffect hooks (Grid3DCanvas, SectionFluidEffect, ScrollTrigger).
  useLayoutEffect(() => {
    const mainEl = mainRef.current;
    if (!mainEl) return;

    let lastStickyTop: number | null = null;

    const syncStickyOffset = () => {
      const vh = window.innerHeight;
      const mainH = mainEl.offsetHeight;
      const stickyTop = Math.min(0, vh - mainH);
      if (stickyTop === lastStickyTop) return;
      lastStickyTop = stickyTop;
      mainEl.style.setProperty("--curtain-sticky-top", `${stickyTop}px`);
    };

    syncStickyOffset();

    const ro = new ResizeObserver(syncStickyOffset);
    ro.observe(mainEl);
    window.addEventListener("resize", syncStickyOffset, { passive: true });
    window.addEventListener("sync-curtain-sticky", syncStickyOffset);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", syncStickyOffset);
      window.removeEventListener("sync-curtain-sticky", syncStickyOffset);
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
