/**
 * @module src/components/sections/PartnershipSection/ZoomManifestoHeader.tsx
 * @description Act I of Section 4 — Serene Exhale Manifesto framed over static pre-rendered
 * `s4-gold-silk-backdrop.webp` (0 WebGL contexts, zero flat-black Paint void).
 *
 * 6-Bucket Parity:
 * - `desktop-high`: `document.fonts.ready`-gated GSAP SplitText (`lines, words`) + horizontal-only counter-drift + gold meridian draw.
 * - `desktop-medium`: `document.fonts.ready`-gated GSAP SplitText (`lines`, auto-revert) + horizontal counter-drift + meridian.
 * - `touch-high`: `document.fonts.ready`-gated GSAP SplitText (`lines`, auto-revert) + CSS `view()` meridian.
 * - `desktop-low` & `touch-medium`: Native GPU Compositor CSS `clip-path: inset()` unveil via `animation-timeline: view()`.
 * - `touch-low`: Lightweight single IntersectionObserver 360ms fade-up (`once: true`, 0 scroll listeners).
 */

import { type DeviceProfile } from "@/hooks/usePerformanceTier";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { memo, useEffect, useRef, useState } from "react";
import { ACT_SILK_BACKDROP_SRC, ZOOM_MANIFESTO_COPY } from "./zoomPortalData";

gsap.registerPlugin(ScrollTrigger, SplitText);

interface ZoomManifestoHeaderProps {
  profile: DeviceProfile;
}

const ZoomManifestoHeader: React.FC<ZoomManifestoHeaderProps> = ({ profile }) => {
  const rootRef = useRef<HTMLElement>(null);
  const drift1Ref = useRef<HTMLSpanElement>(null);
  const drift2Ref = useRef<HTMLSpanElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const meridianRef = useRef<HTMLDivElement>(null);

  const reduced = profile.prefersReducedMotion;
  const isDesktopHigh = profile.bucket === "desktop-high" && !reduced;
  const isDesktopMed = profile.bucket === "desktop-medium" && !reduced;
  const isTouchHigh = profile.bucket === "touch-high" && !reduced;
  const isCssViewReveal =
    (profile.bucket === "desktop-low" || profile.bucket === "touch-medium") && !reduced;
  const isTouchLow = profile.bucket === "touch-low" && !reduced;

  const useSplitText = isDesktopHigh || isDesktopMed || isTouchHigh;
  const useDesktopDrift = isDesktopHigh || isDesktopMed;

  const [lowVisible, setLowVisible] = useState<boolean>(reduced || !isTouchLow);

  // 1. GSAP SplitText strictly AFTER document.fonts.ready + horizontal-only counter-drift
  useEffect(() => {
    if (!useSplitText) return undefined;
    const root = rootRef.current;
    const l1 = line1Ref.current;
    const l2 = line2Ref.current;
    if (!root || !l1 || !l2) return undefined;

    let cancelled = false;
    let ctx: gsap.Context | null = null;
    const splits: SplitText[] = [];

    const setup = () => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        const lineEls = [l1, l2];
        lineEls.forEach((lineEl, lineIdx) => {
          try {
            const split = SplitText.create(lineEl, {
              type: isDesktopHigh ? "lines, words" : "lines",
              mask: "lines",
              autoSplit: true,
              aria: "auto",
              onSplit(self) {
                const targets = isDesktopHigh ? self.words : self.lines;
                return gsap.from(targets, {
                  yPercent: 112,
                  opacity: 0.001,
                  duration: isTouchHigh ? 0.84 : 0.96,
                  delay: lineIdx * 0.08,
                  stagger: isDesktopHigh ? 0.036 : 0.08,
                  ease: "expo.out",
                  force3D: true,
                  scrollTrigger: {
                    trigger: root,
                    start: "top 84%",
                    once: true,
                  },
                  onComplete: () => {
                    if (!isDesktopHigh) {
                      self.revert();
                    }
                  },
                });
              },
            });
            splits.push(split);
          } catch {
            /* graceful fallback keeps visible text */
          }
        });

        // Horizontal-only counter-drift on outer wrapper spans (never detached by SplitText revert, 0 Firefox Y jitter)
        if (useDesktopDrift && drift1Ref.current && drift2Ref.current) {
          gsap.fromTo(
            drift1Ref.current,
            { x: 14 },
            {
              x: -22,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: root,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            },
          );
          gsap.fromTo(
            drift2Ref.current,
            { x: -14 },
            {
              x: 22,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: root,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            },
          );
        }

        if (useDesktopDrift && meridianRef.current) {
          gsap.fromTo(
            meridianRef.current,
            { scaleX: 0.08 },
            {
              scaleX: 1,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: root,
                start: "top 82%",
                end: "bottom 28%",
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        }
      }, root);
    };

    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(setup);
    } else {
      setup();
    }

    return () => {
      cancelled = true;
      splits.forEach((s) => s.revert());
      ctx?.revert();
    };
  }, [useSplitText, useDesktopDrift, isDesktopHigh, isTouchHigh]);

  // 2. Touch-Low lightweight single IntersectionObserver entrance
  useEffect(() => {
    if (!isTouchLow) return undefined;
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") {
      setLowVisible(true);
      return undefined;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setLowVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    io.observe(root);
    return () => io.disconnect();
  }, [isTouchLow]);

  return (
    <header
      ref={rootRef}
      data-testid="s4-manifesto-header"
      className="relative z-10 overflow-hidden bg-[#03050a]"
    >
      {/* Sculpted Static Obsidian-Gold Silk Backdrop (0 WebGL contexts, zero flat-black Paint void) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <img
          src={ACT_SILK_BACKDROP_SRC}
          alt=""
          width={1600}
          height={900}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-center opacity-55"
        />
        <div
          className="absolute inset-0 opacity-[0.13]"
          style={{
            backgroundImage: "radial-gradient(rgba(201, 166, 89, 0.36) 1px, transparent 1px)",
            backgroundSize: "34px 34px",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 80% 70% at 50% 45%, rgba(3,5,10,0.38) 0%, rgba(3,5,10,0.88) 100%), linear-gradient(180deg, #03050a 0%, rgba(3,5,10,0.18) 24%, rgba(3,5,10,0.18) 76%, #03050a 100%)",
          }}
        />
      </div>

      {/* Open Swiss Editorial Content (≥45% sculpted breathing atmosphere) */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-20 md:pt-28 lg:pt-32 pb-14 md:pb-20">
        {/* Top Architectural Coordinate Rail */}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-4 border-b border-white/[0.1] text-[10px] sm:text-[11px] typography-mono uppercase tracking-[0.18em]">
          <div className="flex items-center gap-3 text-[#C9A659]">
            <span className="inline-block w-6 sm:w-8 h-px bg-[#C9A659]" aria-hidden="true" />
            <span>{ZOOM_MANIFESTO_COPY.eyebrow}</span>
          </div>

          <span className="hidden lg:inline text-slate-400/90">
            {ZOOM_MANIFESTO_COPY.coordinateCenter}
          </span>

          <span className="text-[#F0EDE8]/85 tabular-nums">
            {ZOOM_MANIFESTO_COPY.coordinateRight}
          </span>
        </div>

        {/* Monumental Display Manifesto */}
        <div className="pt-10 md:pt-14 lg:pt-16 pb-8 md:pb-12">
          <h2
            data-testid="s4-manifesto-headline"
            className={`m-0 select-none font-sans font-semibold text-[#F0EDE8] tracking-[-0.032em] leading-[1.03] text-[clamp(2.15rem,5.7vw,5.35rem)] ${
              isCssViewReveal
                ? "s4-zp-clip-reveal"
                : isTouchLow
                  ? `s4-zp-low-enter ${lowVisible ? "is-visible" : ""}`
                  : ""
            }`}
          >
            <span ref={drift1Ref} className="block">
              <span ref={line1Ref} className="block">
                {ZOOM_MANIFESTO_COPY.headlineLine1}
              </span>
            </span>
            <span ref={drift2Ref} className="block md:pl-[5%] lg:pl-[9%] pt-1">
              <span
                ref={line2Ref}
                className="block typography-editorial-italic font-normal text-[#E8D39E]"
              >
                {ZOOM_MANIFESTO_COPY.headlineLine2Italic}
              </span>
            </span>
          </h2>
        </div>

        {/* Asymmetric Lead + Quiet Spatial Affordance */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
          <div className="hidden lg:flex lg:col-span-5 items-center gap-3 pb-1 text-[10.5px] typography-mono uppercase tracking-[0.18em] text-slate-400">
            <span
              aria-hidden="true"
              className="inline-block w-1.5 h-1.5 rounded-full bg-[#C9A659]"
            />
            <span>{ZOOM_MANIFESTO_COPY.scrollCue}</span>
          </div>

          <div className="lg:col-span-7">
            <p className="text-[15.5px] sm:text-lg md:text-[1.2rem] text-slate-200/92 font-light leading-[1.6] text-pretty max-w-2xl">
              {ZOOM_MANIFESTO_COPY.lead}
            </p>
          </div>
        </div>

        {/* Gold Meridian Hairline Leading Directly Into the Zoom-Parallax Portal */}
        <div
          aria-hidden="true"
          className="mt-10 md:mt-14 h-px w-full bg-white/[0.09] overflow-hidden"
        >
          <div
            ref={meridianRef}
            className={`h-full w-full origin-left ${
              !useDesktopDrift && !isTouchLow && !reduced ? "s4-zp-meridian-grow" : ""
            }`}
            style={{
              backgroundImage:
                "linear-gradient(90deg, rgba(185,151,74,0.35), #C9A659 55%, #F0EDE8 100%)",
            }}
          />
        </div>
      </div>
    </header>
  );
};

export default memo(ZoomManifestoHeader);
