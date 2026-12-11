/**
 * @module src/components/sections/PartnershipSection/PartnershipSection.tsx
 * @description Master 6-Bucket Orchestrator for Section 4 («Editorial Gold Zoom-Parallax Portal»).
 * Architecture:
 * - Act I (`ZoomManifestoHeader`): Open Swiss manifesto over static pre-rendered `.webp` gold silk (0 WebGL).
 * - Act II (`ZoomParallaxPortal`): 2D Frontal Anti-Blur Zoom-Parallax Portal (`gsap` / `css-native` 120Hz / `static-editorial`).
 * - Act III (`SwissPillarLedger` + `EngravedExitMonolith`): Unboxed 3-column Swiss ledger + zero-cyan gold exit
 *   monolith over a shared static `.webp` gold silk atmosphere (zero flat-black Paint void, 0 WebGL).
 */

import { useDeviceProfile, useMediaQuery } from "@/hooks";
import { type DeviceProfile } from "@/hooks/usePerformanceTier";
import React, { memo, useMemo } from "react";
import EngravedExitMonolith from "./EngravedExitMonolith";
import SwissPillarLedger from "./SwissPillarLedger";
import ZoomManifestoHeader from "./ZoomManifestoHeader";
import ZoomParallaxPortal from "./ZoomParallaxPortal";
import { ACT_SILK_BACKDROP_SRC } from "./zoomPortalData";
import "./zoom-portal.css";

export const PartnershipSection: React.FC = () => {
  const rawProfile = useDeviceProfile();
  const isCompactViewport = useMediaQuery("(max-width: 1023px)");

  const effectiveProfile = useMemo<DeviceProfile>(() => {
    if (rawProfile.inputClass === "touch" || !isCompactViewport) return rawProfile;
    return {
      ...rawProfile,
      inputClass: "touch",
      bucket: `touch-${rawProfile.tier}` as DeviceProfile["bucket"],
      canHover: false,
      maxCanvasDpr:
        rawProfile.tier === "low"
          ? 0
          : rawProfile.tier === "high"
            ? Math.min(rawProfile.pixelRatio, 1.5)
            : 1,
    };
  }, [rawProfile, isCompactViewport]);

  return (
    <section
      id="partnership"
      data-s4-bucket={effectiveProfile.bucket}
      aria-label="Партнёрство 4Life в России и Евразии"
      className="relative overflow-x-clip bg-[#03050a] text-[#F0EDE8]"
    >
      {/* Act I — Open Swiss Exhale Manifesto over Static Obsidian-Gold Silk */}
      <ZoomManifestoHeader profile={effectiveProfile} />

      {/* Act II — Signature 2D Frontal Anti-Blur Zoom-Parallax Portal (0 WebGL, 120Hz native on Touch/Low) */}
      <ZoomParallaxPortal profile={effectiveProfile} />

      {/* Act III — Shared Static Obsidian-Gold Silk Chamber: 3-Pillar Swiss Ledger + Engraved Exit Monolith */}
      <div className="relative overflow-x-clip bg-[#03050a]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <img
            src={ACT_SILK_BACKDROP_SRC}
            alt=""
            width={1600}
            height={900}
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover object-center opacity-45"
          />
          <div
            className="absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage:
                "radial-gradient(rgba(201, 166, 89, 0.34) 1px, transparent 1px)",
              backgroundSize: "34px 34px",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 84% 72% at 50% 48%, rgba(3,5,10,0.42) 0%, rgba(3,5,10,0.88) 100%), linear-gradient(180deg, #03050a 0%, rgba(3,5,10,0.22) 18%, rgba(3,5,10,0.22) 82%, #03050a 100%)",
            }}
          />
        </div>

        <SwissPillarLedger profile={effectiveProfile} />
        <EngravedExitMonolith profile={effectiveProfile} />
      </div>
    </section>
  );
};

export default memo(PartnershipSection);
