/**
 * @module src/components/sections/PartnershipSection/ZoomParallaxPortal.tsx
 * @description Act II of Section 4 — Editorial Gold 2D Frontal Zoom-Parallax Portal.
 * Implements anti-blur full-bleed center scaling (`0.25 -> 1.01` desktop / `0.42 -> 1.01` mobile),
 * 2x-rasterized satellite tiles (4 visual + 3 atmospheric typographic markers on desktop;
 * 3 visual + 2 typographic balanced 5-tile mosaic on portrait mobile), and 6-bucket adaptive parity:
 * - `desktop-high` / `desktop-medium`: Hybrid OGL WebGL2 (4 photo plates with analytic `fwidth()` SDF
 *   champagne-gold frames, render-on-scroll 0% idle GPU) + DOM/GSAP (3 obsidian typo monoliths) synced
 *   1:1 to fractional `lenis.animatedScroll`.
 * - `desktop-low`: 0 WebGL, 0 blur shadows, lightweight DOM/GSAP over CSS sticky (avoids Firefox
 *   `css-native` scale(0.5) text raster pixelation while staying locked at 60 FPS).
 * - `touch-high` / `touch-medium` / `touch-low`: 120Hz/60Hz native CSS `animation-timeline: view()`
 *   with restored crisp champagne-gold frames (0 JS scroll, 0 WebGL; `touch-low` strips heavy blur shadows).
 * - `static-editorial`: automatic fallback strictly for `prefers-reduced-motion`, `touch-low` + `Save-Data`,
 *   or legacy browsers lacking CSS Scroll-Driven Animations.
 */

import { useMediaQuery } from "@/hooks";
import { type DeviceProfile } from "@/hooks/usePerformanceTier";
import { lenis } from "@/lib/lenis";
import { type LenisScrollCallback } from "@/lib/lenis.types";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React, { lazy, memo, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  computeAntiBlurCssBox,
  shapePortalDiveProgress,
  STATIC_LOW_MEDIA,
  ZOOM_PORTAL_VEIL_COPY,
  ZOOM_TILES,
  type ZoomTileAsset,
} from "./zoomPortalData";
import type {
  ZoomPortalWebGLHandle,
  ZoomPortalWebGLTileEntry,
} from "./ZoomPortalWebGLStage";

const ZoomPortalWebGLStage = lazy(() => import("./ZoomPortalWebGLStage"));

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
    CSS.supports("animation-range", "contain 0% exit 100%") &&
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

  const isSaveData = useMemo(() => {
    if (typeof navigator === "undefined") return false;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    return Boolean(nav.connection?.saveData);
  }, []);

  const isTouchBucket = profile.inputClass === "touch" || isPortraitMobile;
  const isLow = profile.tier === "low";

  const zoomMode: ZoomPortalMode = useMemo(() => {
    if (profile.prefersReducedMotion) {
      return "static-editorial";
    }
    if (!isTouchBucket) {
      return "gsap";
    }
    if (isLow && isSaveData) {
      return "static-editorial";
    }
    return supportsCssSDA ? "css-native" : "static-editorial";
  }, [profile.prefersReducedMotion, isTouchBucket, isLow, isSaveData, supportsCssSDA]);

  const useWebGLPhotos = !isTouchBucket && !isLow && zoomMode === "gsap";
  const webglSsaaDpr = profile.bucket === "desktop-high" ? 2.0 : 1.5;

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

  const webglTiles = useMemo<readonly ZoomPortalWebGLTileEntry[]>(
    () => activeTiles,
    [activeTiles],
  );

  const trackRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const veilRef = useRef<HTMLDivElement>(null);
  const centerBezelRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const webglRef = useRef<ZoomPortalWebGLHandle>(null);
  const progressRef = useRef<number>(0);

  const [isNearForWebGL, setIsNearForWebGL] = useState(false);
  const [isWebGLReady, setIsWebGLReady] = useState(false);
  const isWebGLActiveRef = useRef(false);
  isWebGLActiveRef.current = useWebGLPhotos && isWebGLReady;

  const handleWebGLReadyChange = useCallback((ready: boolean) => {
    setIsWebGLReady(ready);
  }, []);

  useEffect(() => {
    if (!useWebGLPhotos) {
      setIsNearForWebGL(false);
      setIsWebGLReady(false);
      return undefined;
    }

    // Mount event-driven OGL WebGL2 stage (0.0% idle GPU) immediately under the preloader
    // instead of firing a mid-scroll IntersectionObserver right on top of Section 3 (`#products`).
    // This completely eliminates the 70-80ms D3D11 WebGL2 context + HLSL compile jank at Section 3.
    let cancelled = false;
    const rafId = requestAnimationFrame(() => {
      if (!cancelled) setIsNearForWebGL(true);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [useWebGLPhotos]);

  // Desktop High / Medium / Low: subpixel Lenis animatedScroll -> synchronous GSAP + OGL draw
  // (eliminates integer window.scrollY ticks on Lenis's lerp: 0.07 tail & keeps OGL + DOM locked with 0 frames drift).
  useLayoutEffect(() => {
    if (zoomMode !== "gsap") return undefined;
    const track = trackRef.current;
    if (!track) return undefined;

    let handleLenisScroll: LenisScrollCallback | null = null;

    const ctx = gsap.context(() => {
      const domTl = gsap.timeline({ paused: true });
      const overlayTl = gsap.timeline({ paused: true });

      activeTiles.forEach((entry, idx) => {
        const layerEl = layerRefs.current[idx];
        if (!layerEl) return;
        domTl.fromTo(
          layerEl,
          { scale: entry.box.startScale, force3D: true },
          { scale: entry.box.endScale, ease: "none", force3D: true, duration: 1 },
          0,
        );
      });

      // Fade central golden viewfinder bezel out gently as center approaches full-bleed
      if (centerBezelRef.current) {
        overlayTl.fromTo(
          centerBezelRef.current,
          { opacity: 1 },
          { opacity: 0, ease: "none", duration: 0.25 },
          0.62,
        );
      }

      // Reveal static 1.0x obsidian veil & bridge manifesto in the final third of the dive
      if (veilRef.current) {
        overlayTl.fromTo(
          veilRef.current,
          { opacity: 0 },
          { opacity: 1, ease: "none", duration: 0.26 },
          0.7,
        );
      }

      if (progressBarRef.current) {
        overlayTl.fromTo(
          progressBarRef.current,
          { scaleX: 0.06, force3D: true },
          { scaleX: 1, ease: "none", force3D: true, duration: 1 },
          0,
        );
      }

      let lastRawProgress = -1;

      const syncFromScroll = (stInstance: ScrollTrigger, rawY: number, force = false) => {
        const span = stInstance.end - stInstance.start;
        const rawProgress =
          span > 0 ? Math.min(1, Math.max(0, (rawY - stInstance.start) / span)) : 0;
        if (force || Math.abs(rawProgress - lastRawProgress) > 1e-6) {
          lastRawProgress = rawProgress;
          const shapedProgress = shapePortalDiveProgress(rawProgress);
          progressRef.current = shapedProgress;
          overlayTl.progress(shapedProgress);
          // Skip scrubbing the 7 visibility:hidden DOM layers while unified OGL WebGL2 owns rendering
          if (!isWebGLActiveRef.current) {
            domTl.progress(shapedProgress);
          }
          webglRef.current?.setProgress(shapedProgress);
        }
      };

      const readSubpixelScrollY = (stInstance: ScrollTrigger): number => {
        if (lenis && typeof lenis.animatedScroll === "number") {
          return lenis.animatedScroll;
        }
        return stInstance.scroll();
      };

      // ScrollTrigger stays authoritative for st.start / st.end across pins, resizes & route restores
      const st = ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        invalidateOnRefresh: true,
        onRefresh: (self) => {
          syncFromScroll(self, readSubpixelScrollY(self), true);
        },
        onUpdate: (self) => {
          if (!lenis) {
            syncFromScroll(self, self.scroll());
          }
        },
      });

      syncFromScroll(st, readSubpixelScrollY(st), true);

      if (lenis) {
        handleLenisScroll = (scrollInfo) => {
          const rawY =
            typeof scrollInfo.animatedScroll === "number"
              ? scrollInfo.animatedScroll
              : scrollInfo.scroll;
          syncFromScroll(st, rawY);
        };
        lenis.on("scroll", handleLenisScroll);
      }
    }, track);

    return () => {
      if (lenis && handleLenisScroll) {
        lenis.off("scroll", handleLenisScroll);
      }
      ctx.revert();
    };
  }, [zoomMode, activeTiles]);

  // Touch-only 900px pre-warm IO toggling `data-warm` (0 setState) so all touch tiers incl. touch-low
  // upload GPU zoom layers well ahead of entering the sticky track (eliminates entry-frame stall).
  useEffect(() => {
    if (zoomMode !== "css-native") return undefined;
    const track = trackRef.current;
    if (!track || typeof IntersectionObserver === "undefined") return undefined;

    const io = new IntersectionObserver(
      (entries) => {
        track.dataset.warm = entries[0]?.isIntersecting ? "true" : "false";
      },
      { threshold: 0, rootMargin: "900px 0px 900px 0px" },
    );
    io.observe(track);
    return () => io.disconnect();
  }, [zoomMode]);

  if (zoomMode === "static-editorial") {
    return <StaticEditorialSpread reducedMotion={profile.prefersReducedMotion} />;
  }

  const isWebGLActive = useWebGLPhotos && isNearForWebGL && isWebGLReady;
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
      data-tier={profile.tier}
      data-warm="false"
      data-webgl-photos={isWebGLActive ? "active" : "off"}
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

        {/* Desktop High & Medium: Lazy Event-Driven OGL WebGL2 Stage (ALL 7 mipmapped tiles + Linear-RGB SDF gold frames, 2x/1.5x SSAA, 0% Idle GPU) */}
        {useWebGLPhotos && isNearForWebGL && (
          <Suspense fallback={null}>
            <ZoomPortalWebGLStage
              ref={webglRef}
              tiles={webglTiles}
              ssaaDpr={webglSsaaDpr}
              initialProgressRef={progressRef}
              onReadyChange={handleWebGLReadyChange}
            />
          </Suspense>
        )}

        {/* Semantic accessibility copy when all 7 tiles are rendered via WebGL2 mipmapped textures */}
        {isWebGLActive && (
          <div className="sr-only">
            {activeTiles
              .filter(({ tile }) => tile.kind === "typo")
              .map(({ tile }) => (
                <p key={tile.id}>
                  {tile.typoEyebrow} {tile.typoDisplay} {tile.typoCaption}
                </p>
              ))}
          </div>
        )}

        {/* 7 Desktop / 5 Portrait Mobile Anti-Blur Zoom Layers (hidden behind unified OGL stage on High/Med) */}
        {activeTiles.map(({ tile, box }, idx) => {
          const isCenter = tile.kind === "portal-center";
          const isTypo = tile.kind === "typo";
          const hiddenBehindWebGL = isWebGLActive;

          const layerStyle = {
            zIndex: isCenter ? 10 : 20,
            transform: `scale3d(${box.startScale}, ${box.startScale}, 1)`,
            "--zp-start-scale": String(box.startScale),
            "--zp-end-scale": String(box.endScale),
            ...(hiddenBehindWebGL ? { visibility: "hidden" as const, opacity: 0, willChange: "auto" as const } : {}),
          } as React.CSSProperties;

          const frameStyle: React.CSSProperties = {
            left: `calc(50% + ${box.rawLeftVw}vw)`,
            top: isPortraitMobile
              ? `calc(50svh + ${box.rawTopSvh}svh)`
              : `calc(50% + ${box.rawTopSvh}svh)`,
            width: `${box.rawWidthVw}vw`,
            height: `${box.rawHeightSvh}svh`,
            transform: "translate3d(-50%, -50%, 0)",
            ...(isTouchBucket ? { contain: "layout style paint" as const } : {}),
          };

          // Touch buckets keep crisp gold borders with ZERO 48–120px Gaussian blur box-shadows
          // (black shadow over #03050a obsidian is near-invisible yet stalls mobile TBDR GPUs to 10–20 FPS on entry).
          // Desktop High/Med render ALL 7 tiles inside OGL WebGL2 (DOM remains ready as instant fallback).
          const frameBoxClasses = isCenter
            ? isTouchBucket || isLow
              ? "rounded-[32px] bg-[#050811]"
              : "rounded-[32px] bg-[#050811] shadow-[0_40px_120px_rgba(0,0,0,0.88)]"
            : isTouchBucket
              ? "rounded-[24px] bg-[#050811] border-2 border-[#C9A659]/30"
              : isLow
                ? "rounded-[24px] bg-[#050811]"
                : "rounded-[24px] bg-[#050811] shadow-[0_28px_80px_rgba(0,0,0,0.84)]";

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
                className={`absolute overflow-hidden ${frameBoxClasses}`}
              >
                {isTypo ? (
                  /* Sculpted Architectural Obsidian-Gold Typographic Marker (2x sized for crisp 0.5x start) */
                  <div
                    className={`relative flex h-full w-full flex-col justify-between p-7 md:p-10 select-none ${
                      !isTouchBucket && isLow ? "bg-[#070c18]" : "bg-[#060a14]"
                    }`}
                  >
                    {/* Omit thin 2px DOM hairline on desktop-low (prevents Firefox WebRender 144Hz strobe on slow scale);
                        Touch buckets (2x-3x Retina) keep crisp hairline, Desktop High/Med render it via OGL Linear-RGB */}
                    {isTouchBucket && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
                        style={{
                          backgroundImage:
                            "linear-gradient(90deg, transparent 8%, rgba(232,211,158,0.84) 50%, transparent 92%)",
                        }}
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        backgroundImage:
                          !isTouchBucket && isLow
                            ? "radial-gradient(ellipse 84% 62% at 32% 0%, rgba(201,166,89,0.16) 0%, transparent 74%)"
                            : "radial-gradient(ellipse 80% 60% at 30% 0%, rgba(201,166,89,0.12) 0%, transparent 72%)",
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
                  /* Crisp WebP Visual Plate (clean obsidian vignette, zero yellow haze) */
                  <div className="relative h-full w-full bg-[#04070e]">
                    {tile.imageSrc && (
                      <img
                        src={tile.imageSrc}
                        alt={tile.alt ?? ""}
                        width={tile.imgWidth}
                        height={tile.imgHeight}
                        loading="eager"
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
                    {isCenter && isTouchBucket && (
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
          className="s4-portal-veil pointer-events-none absolute inset-0 z-30"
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

          <div
            className={`relative z-10 flex w-full items-center justify-center px-6 sm:px-10 text-center ${
              isPortraitMobile ? "h-[100svh]" : "h-full"
            }`}
          >
            <div className="max-w-3xl space-y-4 sm:space-y-5">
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
