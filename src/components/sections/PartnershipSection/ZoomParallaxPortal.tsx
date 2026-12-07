/**
 * @module src/components/sections/PartnershipSection/ZoomParallaxPortal.tsx
 * @description Act II of Section 4 — Editorial Gold 2D Frontal Zoom-Parallax Portal.
 * Implements anti-blur full-bleed center scaling (`0.25 -> 1.01` desktop / `0.42 -> 1.01` mobile),
 * 2x-rasterized satellite tiles (4 visual + 3 atmospheric typographic markers on desktop;
 * 3 visual + 2 typographic/photo balanced 5-tile mosaic on portrait mobile), and 3 adaptive modes:
 * - `gsap`: Desktop High & Medium (1:1 Lenis sync via GSAP ScrollTrigger `scrub: true`).
 * - `css-native`: Desktop Low, Touch High & Touch Medium (0 KB JS scroll, 120Hz ProMotion via
 *   outer `view-timeline-name: --s4-zoom-track` with `contain 0%..100%`).
 * - `static-editorial`: Touch Low, Reduced Motion, or legacy browsers without CSS Scroll-Driven Animations.
 */

import { useMediaQuery } from "@/hooks";
import { type DeviceProfile } from "@/hooks/usePerformanceTier";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React, { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  computeAntiBlurCssBox,
  STATIC_LOW_MEDIA,
  ZOOM_PORTAL_VEIL_COPY,
  ZOOM_TILES,
  type ZoomTileAsset,
} from "./zoomPortalData";

gsap.registerPlugin(ScrollTrigger);

export type ZoomPortalMode = "gsap" | "css-native" | "static-editorial";

interface ZoomParallaxPortalProps {
  profile: DeviceProfile;
}

function detectCssScrollDrivenSupport(): boolean {
  if (
    typeof window === "undefined" ||
    typeof CSS === "undefined" ||
    typeof CSS.supports !== "function"
  ) {
    return false;
  }
  return (
    CSS.supports("animation-timeline", "view()") &&
    CSS.supports("animation-range", "contain 0% contain 100%") &&
    CSS.supports("view-timeline-name", "--s4-zoom-track")
  );
}

/**
 * Curated Static Editorial Spread for `touch-low`, `prefers-reduced-motion`,
 * and legacy engines (iOS 17–18 / Firefox ESR) lacking CSS Scroll-Driven Animations.
 * Zero sticky tracks, zero `will-change`, locked 60 FPS.
 */
const StaticEditorialSpread: React.FC<{ reducedMotion: boolean }> = memo(({ reducedMotion }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<boolean>(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return undefined;
    }
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion]);

  return (
    <div
      ref={rootRef}
      data-testid="s4-zoom-static-editorial"
      className={`mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-8 sm:py-12 space-y-4 sm:space-y-5 ${
        reducedMotion ? "" : `s4-zp-low-enter ${visible ? "is-visible" : ""}`
      }`}
    >
      {/* Primary Architectural Portal Frame with Embedded Manifesto */}
      <div className="relative aspect-[16/10] sm:aspect-[21/9] w-full overflow-hidden rounded-[1.5rem] border border-[#C9A659]/30 bg-[#050811]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px"
          style={{
            backgroundImage:
              "linear-gradient(90deg, transparent 8%, rgba(232,211,158,0.75) 50%, transparent 92%)",
          }}
        />
        <img
          src={STATIC_LOW_MEDIA.heroSrc}
          alt={STATIC_LOW_MEDIA.heroAlt}
          width={STATIC_LOW_MEDIA.heroWidth}
          height={STATIC_LOW_MEDIA.heroHeight}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(3,5,10,0.22) 0%, rgba(3,5,10,0.48) 54%, rgba(3,5,10,0.92) 100%)",
          }}
        />
        <div className="absolute inset-x-5 sm:inset-x-8 bottom-5 sm:bottom-8 z-20 max-w-2xl space-y-2">
          <span className="block typography-mono text-[10px] sm:text-[10.5px] uppercase tracking-[0.18em] text-[#C9A659]">
            {ZOOM_PORTAL_VEIL_COPY.eyebrow}
          </span>
          <p className="font-sans text-xl sm:text-3xl font-semibold text-[#F0EDE8] leading-[1.15] tracking-[-0.022em] text-balance">
            {ZOOM_PORTAL_VEIL_COPY.headline}
          </p>
        </div>
      </div>

      {/* Curated 2-Column Asymmetric Companion Frames */}
      <div className="grid grid-cols-12 gap-3.5 sm:gap-5">
        <div className="col-span-7 relative aspect-[4/3] overflow-hidden rounded-[1.25rem] border border-white/[0.1] bg-[#050811]">
          <img
            src={STATIC_LOW_MEDIA.secondary1Src}
            alt={STATIC_LOW_MEDIA.secondary1Alt}
            width={STATIC_LOW_MEDIA.tileWidth}
            height={STATIC_LOW_MEDIA.tileHeight}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(180deg, transparent 45%, rgba(3,5,10,0.72) 100%)",
            }}
          />
        </div>

        <div className="col-span-5 relative aspect-[4/3] sm:aspect-auto overflow-hidden rounded-[1.25rem] border border-[#C9A659]/24 bg-[#060a14] p-4 sm:p-6 flex flex-col justify-between">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px"
            style={{
              backgroundImage:
                "linear-gradient(90deg, transparent 10%, rgba(201,166,89,0.68) 50%, transparent 90%)",
            }}
          />
          <span className="typography-mono text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.18em] text-[#C9A659]">
            04 · Глава
          </span>
          <div className="space-y-1">
            <span className="block font-sans text-2xl sm:text-4xl font-light tracking-[-0.04em] text-[#F0EDE8] tabular-nums">
              1998
            </span>
            <span className="block typography-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.14em] text-slate-400">
              РФ · ЕАЭС
            </span>
          </div>
        </div>
      </div>
    </div>
  );
});

StaticEditorialSpread.displayName = "StaticEditorialSpread";

const ZoomParallaxPortal: React.FC<ZoomParallaxPortalProps> = ({ profile }) => {
  const isPortraitMobile = useMediaQuery("(max-width: 767px)");
  const [supportsCssSDA] = useState<boolean>(() => detectCssScrollDrivenSupport());

  const zoomMode: ZoomPortalMode = useMemo(() => {
    if (profile.prefersReducedMotion || profile.bucket === "touch-low") {
      return "static-editorial";
    }
    if (
      (profile.bucket === "desktop-high" || profile.bucket === "desktop-medium") &&
      !isPortraitMobile
    ) {
      return "gsap";
    }
    return supportsCssSDA ? "css-native" : "static-editorial";
  }, [profile.bucket, profile.prefersReducedMotion, isPortraitMobile, supportsCssSDA]);

  const activeTiles = useMemo<
    readonly {
      readonly tile: ZoomTileAsset;
      readonly box: ReturnType<typeof computeAntiBlurCssBox>;
    }[]
  >(() => {
    const filtered: {
      tile: ZoomTileAsset;
      box: ReturnType<typeof computeAntiBlurCssBox>;
    }[] = [];
    for (const tile of ZOOM_TILES) {
      const placement = isPortraitMobile ? tile.mobile : tile.desktop;
      if (!placement) continue;
      filtered.push({
        tile,
        box: computeAntiBlurCssBox(placement),
      });
    }
    return filtered;
  }, [isPortraitMobile]);

  const trackRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const veilRef = useRef<HTMLDivElement>(null);
  const centerBezelRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  // Desktop High & Medium: GSAP ScrollTrigger 1:1 synced with Lenis (zero double-inertia lag)
  useLayoutEffect(() => {
    if (zoomMode !== "gsap") return undefined;
    const track = trackRef.current;
    if (!track) return undefined;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      activeTiles.forEach((entry, idx) => {
        const layerEl = layerRefs.current[idx];
        if (!layerEl) return;
        tl.fromTo(
          layerEl,
          { scale: entry.box.startScale, force3D: true },
          { scale: entry.box.endScale, ease: "none", force3D: true, duration: 1 },
          0,
        );
      });

      // Fade central golden viewfinder bezel out gently as center approaches full-bleed
      if (centerBezelRef.current) {
        tl.fromTo(
          centerBezelRef.current,
          { opacity: 1 },
          { opacity: 0, ease: "none", duration: 0.25 },
          0.62,
        );
      }

      // Reveal static 1.0x obsidian veil & bridge manifesto in the final third of the dive
      if (veilRef.current) {
        tl.fromTo(
          veilRef.current,
          { opacity: 0 },
          { opacity: 1, ease: "none", duration: 0.26 },
          0.7,
        );
      }

      if (progressBarRef.current) {
        tl.fromTo(
          progressBarRef.current,
          { scaleX: 0.06, force3D: true },
          { scaleX: 1, ease: "none", force3D: true, duration: 1 },
          0,
        );
      }
    }, track);

    return () => {
      ctx.revert();
    };
  }, [zoomMode, activeTiles]);

  if (zoomMode === "static-editorial") {
    return <StaticEditorialSpread reducedMotion={profile.prefersReducedMotion} />;
  }

  const trackDensity = isPortraitMobile
    ? "mobile"
    : profile.bucket === "desktop-high"
      ? "high"
      : "medium";

  return (
    <div
      ref={trackRef}
      data-testid="s4-zoom-track"
      data-zoom-mode={zoomMode}
      data-track-density={trackDensity}
      className="s4-zoom-track relative w-full bg-[#03050a]"
    >
      <div className="s4-zoom-sticky sticky top-0 w-full overflow-clip bg-[#03050a]">
        {/* Restrained Radial Studio Warmth Behind Initial Mosaic */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 62% 52% at 50% 50%, rgba(201,166,89,0.09) 0%, rgba(22,68,248,0.03) 48%, transparent 74%)",
          }}
        />

        {/* 7 Desktop / 5 Portrait Mobile Anti-Blur Zoom Layers */}
        {activeTiles.map(({ tile, box }, idx) => {
          const isCenter = tile.kind === "portal-center";
          const layerStyle = {
            zIndex: isCenter ? 10 : 20,
            transform: `scale3d(${box.startScale}, ${box.startScale}, 1)`,
            "--zp-start-scale": String(box.startScale),
            "--zp-end-scale": String(box.endScale),
          } as React.CSSProperties;

          const frameStyle: React.CSSProperties = {
            left: `calc(50% + ${box.rawLeftVw}vw)`,
            top: `calc(50% + ${box.rawTopSvh}svh)`,
            width: `${box.rawWidthVw}vw`,
            height: `${box.rawHeightSvh}svh`,
            transform: "translate3d(-50%, -50%, 0)",
          };

          return (
            <div
              key={tile.id}
              ref={(el) => {
                layerRefs.current[idx] = el;
              }}
              data-s4-zoom-tile={tile.id}
              className="s4-zoom-layer pointer-events-none absolute inset-0"
              style={layerStyle}
            >
              <div
                style={frameStyle}
                className={`absolute overflow-hidden bg-[#050811] ${
                  isCenter
                    ? "rounded-[32px] shadow-[0_40px_120px_rgba(0,0,0,0.88)]"
                    : "rounded-[24px] border-2 border-[#C9A659]/28 shadow-[0_28px_80px_rgba(0,0,0,0.82)]"
                }`}
              >
                {tile.kind === "typo" ? (
                  /* Sculpted Architectural Obsidian-Gold Typographic Marker (2x sized for crisp 0.5x start) */
                  <div className="relative flex h-full w-full flex-col justify-between bg-[#060a14] p-7 md:p-10 select-none">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
                      style={{
                        backgroundImage:
                          "linear-gradient(90deg, transparent 8%, rgba(232,211,158,0.82) 50%, transparent 92%)",
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        backgroundImage:
                          "radial-gradient(ellipse 80% 60% at 30% 0%, rgba(201,166,89,0.12) 0%, transparent 72%)",
                      }}
                    />

                    <span className="relative z-10 typography-mono text-[18px] md:text-[21px] uppercase tracking-[0.2em] text-[#C9A659]">
                      {tile.typoEyebrow}
                    </span>

                    <div className="relative z-10 space-y-2">
                      <span className="block font-sans text-[2.5rem] sm:text-[3.1rem] md:text-[clamp(3.6rem,5.4vw,5.4rem)] font-light leading-none tracking-[-0.04em] text-[#F0EDE8] tabular-nums">
                        {tile.typoDisplay}
                      </span>
                      <span className="block typography-mono text-[17px] md:text-[19px] uppercase tracking-[0.16em] text-slate-400">
                        {isPortraitMobile
                          ? (tile.typoMobileCaption ?? tile.typoCaption)
                          : tile.typoCaption}
                      </span>
                    </div>
                  </div>
                ) : (
                  /* Crisp WebP Visual Plate (zero CSS filters on moving layers) */
                  <div className="relative h-full w-full bg-[#04070e]">
                    {tile.imageSrc && (
                      <img
                        src={tile.imageSrc}
                        alt={tile.alt ?? ""}
                        width={tile.imgWidth}
                        height={tile.imgHeight}
                        loading={isCenter ? "eager" : "lazy"}
                        decoding="async"
                        className="h-full w-full object-cover"
                        style={{ objectPosition: tile.focalPosition ?? "50% 50%" }}
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        backgroundImage: isCenter
                          ? "linear-gradient(180deg, rgba(3,5,10,0.28) 0%, rgba(3,5,10,0.06) 45%, rgba(3,5,10,0.45) 100%)"
                          : "linear-gradient(180deg, rgba(3,5,10,0.18) 0%, rgba(3,5,10,0.05) 50%, rgba(3,5,10,0.52) 100%)",
                      }}
                    />
                    {isCenter && (
                      <div
                        ref={centerBezelRef}
                        aria-hidden="true"
                        className="s4-portal-bezel pointer-events-none absolute inset-0 rounded-[32px]"
                        style={{
                          boxShadow: "inset 0 0 0 3px rgba(201, 166, 89, 0.58)",
                        }}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Static 1.0x Sibling Obsidian Veil & Manifesto Bridge (Zero Y-parallax -> 0 Firefox glyph jitter!) */}
        <div
          ref={veilRef}
          data-testid="s4-portal-veil"
          className="s4-portal-veil pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-6 sm:px-10 text-center"
          style={{ opacity: 0 }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 74% 64% at 50% 50%, rgba(3,5,10,0.72) 0%, rgba(3,5,10,0.45) 58%, rgba(3,5,10,0.88) 100%), linear-gradient(180deg, rgba(3,5,10,0.75) 0%, transparent 22%, transparent 78%, #03050a 100%)",
            }}
          />

          <div className="relative z-10 max-w-3xl space-y-4 sm:space-y-5">
            <span className="block typography-mono text-[10.5px] sm:text-xs uppercase tracking-[0.22em] text-[#C9A659]">
              {ZOOM_PORTAL_VEIL_COPY.eyebrow}
            </span>
            <h3 className="font-sans text-2xl sm:text-4xl lg:text-[3.1rem] font-semibold text-[#F0EDE8] leading-[1.1] tracking-[-0.028em] text-balance">
              {ZOOM_PORTAL_VEIL_COPY.headline}
            </h3>
            <p className="typography-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-slate-300/85 pt-2">
              {ZOOM_PORTAL_VEIL_COPY.caption}
            </p>
          </div>
        </div>

        {/* Quiet 1px Gold Dive Progress Hairline Along Bottom Edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-40 h-[2px] bg-white/[0.06]"
        >
          <div
            ref={progressBarRef}
            className="s4-portal-progress-bar h-full w-full origin-left"
            style={{
              transform: "scaleX(0.06)",
              backgroundImage: "linear-gradient(90deg, #B9974A, #E8D39E, #F0EDE8)",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default memo(ZoomParallaxPortal);
