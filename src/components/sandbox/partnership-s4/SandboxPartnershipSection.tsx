/**
 * @module src/components/sandbox/partnership-s4/SandboxPartnershipSection.tsx
 * @description 6-Bucket Adaptive Orchestrator for Section 4 («The Alchemical Aperture») in `/test`.
 * Routes cleanly across:
 * - `desktop-high` / `desktop-medium`: 310vh Pinned Optical Aperture + 1-Draw-Call OGL Prism Engine
 * - `desktop-low`: Zero-WebGL Swiss Print Luxury CSS `view()` Aperture + Opaque Shutter
 * - `touch-high` / `touch-medium` / `touch-low`: Native 120Hz Touch Deck with Zero Scroll Hijack
 */

import { useDeviceProfile, useMediaQuery } from "@/hooks";
import React, { memo } from "react";
import DesktopPortalCinema from "./DesktopPortalCinema";
import PortalExitThreshold from "./PortalExitThreshold";
import TouchPortalCinema from "./TouchPortalCinema";
import "./portal-cinema.css";

const SandboxPartnershipSection: React.FC = () => {
  const profile = useDeviceProfile();
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const isCompactViewport = useMediaQuery("(max-width: 1023px)");

  const useTouchStage = profile.inputClass === "touch" || isCompactViewport;
  const effectiveTouchBucket = `touch-${profile.tier}` as const;

  return (
    <section
      id="sandbox-partnership-s4"
      data-perf-bucket={useTouchStage ? effectiveTouchBucket : profile.bucket}
      data-input-class={useTouchStage ? "touch" : profile.inputClass}
      aria-label="Партнёрство 4Life в России и Евразии"
      className="relative overflow-x-clip bg-[#03050a] text-[#F0EDE8]"
    >
      {/* Subtle Top Fade-to-Void Seam (0px seam when placed beneath Section 3) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-28"
        style={{
          backgroundImage:
            "linear-gradient(180deg, #03050a 0%, rgba(3,5,10,0.68) 48%, transparent 100%)",
        }}
      />

      {/* Active 6-Bucket Movement I + II Stage */}
      <div className="relative z-10">
        {useTouchStage ? (
          <TouchPortalCinema bucket={effectiveTouchBucket} reducedMotion={reducedMotion} />
        ) : (
          <DesktopPortalCinema
            bucket={profile.bucket}
            maxCanvasDpr={profile.maxCanvasDpr}
            reducedMotion={reducedMotion}
          />
        )}

        {/* Movement III: Unboxed Coordinates & Champagne-Gold Portal Exit */}
        <PortalExitThreshold bucket={profile.bucket} reducedMotion={reducedMotion} />
      </div>

      {/* Subtle Bottom Fade-to-Void Seam into Sticky Curtain Footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-36"
        style={{
          backgroundImage:
            "linear-gradient(0deg, #03050a 0%, rgba(3,5,10,0.68) 48%, transparent 100%)",
        }}
      />
    </section>
  );
};

export default memo(SandboxPartnershipSection);
