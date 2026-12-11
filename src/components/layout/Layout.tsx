/**
 * @module src/components/layout/Layout.tsx
 * @description Root application shell paired with the canonical Olivier Larose
 * CSS `clip-path + fixed` Curtain Reveal Footer (`Footer.tsx`).
 *
 * `<main id="main-content">` stays 100% normal `position: relative` document flow across
 * all 6 hardware buckets (zero giant 15,000px `position: sticky` subtree on Android Chrome,
 * zero ResizeObserver churn on `<main>`, and zero nested sticky-inside-sticky with Section 4).
 */

import { ScrollToTopButton } from "@/components/ui";
import { updateScroll } from "@/lib/lenis";
import React, { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import CustomScrollbar from "../ui/CustomScrollbar";
import Footer from "./Footer";

const Layout: React.FC = () => {
  const location = useLocation();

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
        id="main-content"
        className="site-curtain-main relative z-10 flex-grow min-h-[100svh] bg-[#03050a]"
      >
        <Outlet />
      </main>
      <Footer />
      <ScrollToTopButton />
    </div>
  );
};

export default React.memo(Layout);
