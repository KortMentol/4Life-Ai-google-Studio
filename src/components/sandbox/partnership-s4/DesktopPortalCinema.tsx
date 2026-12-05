/**
 * @module src/components/sandbox/partnership-s4/DesktopPortalCinema.tsx
 * @description Desktop Movements I & II for Section 4 («The Alchemical Aperture»):
 * - `desktop-high` & `desktop-medium`: 310vh pinned track with expanding champagne-gold viewfinder slit,
 *   GSAP SplitText manifesto unveil, 1-draw-call OGL Liquid-Prism Photo Engine, orbital SVG chronometer,
 *   and clickable chapter detents (01 / 02 / 03).
 * - `desktop-low` (or prefers-reduced-motion): Zero-WebGL Swiss Print Luxury edition with native GPU CSS
 *   `animation-timeline: view()` portal opening and opaque `clip-path` shutter tabs (ΔH = 0px).
 */

import { scrollTo as lenisScrollTo } from "@/lib/lenis";
import type { DeviceBucket } from "@/utils/devicePerformance/devicePerformance";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import PrismCinemaWebGL, { type PrismLiveState } from "./PrismCinemaWebGL";
import { PORTAL_CHAPTERS } from "./portalCinemaData";
import {
  CHAPTER_SCROLL_DETENTS,
  PORTAL_MANIFESTO,
  computePortalTimelineState,
} from "./portalCinemaUtils";

gsap.registerPlugin(ScrollTrigger, SplitText);

const RING_RADIUS = 17;
const RING_CIRCUMFERENCE = Number((2 * Math.PI * RING_RADIUS).toFixed(2));

interface DesktopPortalCinemaProps {
  bucket: DeviceBucket;
  maxCanvasDpr: number;
  reducedMotion: boolean;
}

/**
 * Desktop-Low / Reduced-Motion Swiss Editorial Aperture:
 * 0 <canvas>, 0 WebGL, 0 backdrop-filter, 0 CSS filter on plates, ΔH = 0px on tab switching.
 */
const DesktopLowPortalCinema: React.FC = memo(() => {
  const [activeIndex, setActiveIndex] = useState<0 | 1 | 2>(0);
  const activeChapter = PORTAL_CHAPTERS[activeIndex] ?? PORTAL_CHAPTERS[0];
  const ringOffset = RING_CIRCUMFERENCE * (1 - (activeIndex + 1) / 3);

  return (
    <div
      data-testid="s4-desktop-low-stage"
      className="mx-auto max-w-[1440px] px-8 lg:px-12 pt-10 lg:pt-14 pb-10"
    >
      {/* Monumental Manifesto Header — parent <h2> sets display clamp so .typography-editorial-italic inherits cleanly */}
      <header className="max-w-4xl mb-12 lg:mb-16">
        <span className="block typography-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A659] mb-5">
          {PORTAL_MANIFESTO.eyebrow}
        </span>

        <h2
          data-testid="s4-manifesto-headline"
          className="font-sans font-semibold text-[#F0EDE8] text-[clamp(2.65rem,5.2vw,5.15rem)] leading-[1.03] tracking-[-0.036em] text-balance"
        >
          <span className="block">{PORTAL_MANIFESTO.displayLine1}</span>
          <span className="block typography-editorial-italic text-[#E8D39E] mt-1">
            {PORTAL_MANIFESTO.displayLine2Italic}
          </span>
        </h2>

        <p className="mt-6 max-w-2xl typography-lead text-slate-300/90">
          {PORTAL_MANIFESTO.lead}
        </p>
      </header>

      {/* Architectural Aperture Frame with Native CSS view() Portal Expansion & Opaque Shutter */}
      <div className="s4-css-portal-aperture relative overflow-clip rounded-[20px] border border-[#C9A659]/35 bg-[#060912]">
        {/* Top Chapter Navigation Rail & Orbital Chronometer */}
        <div className="flex items-center justify-between gap-6 px-6 lg:px-8 py-4 border-b border-white/[0.08] bg-[#050811]">
          <div role="tablist" aria-label="Главы партнёрства 4Life" className="flex items-center gap-2 lg:gap-3">
            {PORTAL_CHAPTERS.map((chapter, idx) => {
              const typedIdx = idx as 0 | 1 | 2;
              const isSelected = activeIndex === typedIdx;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveIndex(typedIdx)}
                  className={`s4-tab-btn inline-flex items-center gap-2.5 px-4 py-2 rounded-full border text-xs font-medium cursor-pointer select-none ${
                    isSelected
                      ? "border-[#C9A659]/70 bg-[#C9A659]/12 text-[#F0EDE8]"
                      : "border-white/[0.09] bg-transparent text-slate-400 hover:border-[#C9A659]/35 hover:text-[#F0EDE8]"
                  }`}
                >
                  <span className="typography-mono text-[11px] text-[#C9A659] tabular-nums">
                    {chapter.index}
                  </span>
                  <span>{chapter.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 shrink-0 select-none">
            <span className="typography-mono text-[11px] tracking-[0.16em] text-slate-400 tabular-nums">
              {activeChapter.index} / 03
            </span>
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              aria-hidden="true"
              className="-rotate-90"
            >
              <circle
                cx="20"
                cy="20"
                r={RING_RADIUS}
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1.25"
              />
              <circle
                cx="20"
                cy="20"
                r={RING_RADIUS}
                fill="none"
                stroke="#C9A659"
                strokeWidth="1.5"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={ringOffset}
                strokeLinecap="round"
                className="transition-[stroke-dashoffset] duration-500 ease-out"
              />
            </svg>
          </div>
        </div>

        {/* Fixed-Height Opaque Shutter Stage (0px height jump between chapters) */}
        <div className="relative aspect-[16/9] max-h-[68vh] w-full overflow-hidden bg-[#03050a]">
          {PORTAL_CHAPTERS.map((chapter, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <div
                key={chapter.id}
                aria-hidden={!isSelected}
                className="s4-shutter-plate absolute inset-0"
                style={{
                  clipPath: isSelected ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 0% 100%)",
                  opacity: isSelected ? 1 : 0,
                  zIndex: isSelected ? 2 : 1,
                }}
              >
                <img
                  src={chapter.imageSrc}
                  alt={chapter.alt}
                  width={chapter.width}
                  height={chapter.height}
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            );
          })}

          {/* Crisp Obsidian Editorial Gradient Veil (Zero backdrop-filter) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              backgroundImage:
                "linear-gradient(12deg, rgba(3,5,10,0.92) 0%, rgba(3,5,10,0.68) 44%, rgba(3,5,10,0.12) 100%)",
            }}
          />

          {/* Bottom-Left Editorial Caption Chamber */}
          <div className="absolute inset-x-0 bottom-0 z-20 p-7 lg:p-10">
            <div className="max-w-2xl">
              <span className="block typography-mono text-[11px] uppercase tracking-[0.2em] text-[#C9A659] mb-2.5">
                {activeChapter.eyebrow}
              </span>
              <h3 className="typography-h2 text-[#F0EDE8] mb-3">{activeChapter.title}</h3>
              <p className="typography-body text-slate-200/90 max-w-xl">{activeChapter.lead}</p>
              <span className="mt-4 inline-block typography-mono text-[10.5px] uppercase tracking-[0.16em] text-slate-400 border-t border-white/[0.12] pt-3">
                {activeChapter.coordinate}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

DesktopLowPortalCinema.displayName = "DesktopLowPortalCinema";

/**
 * Desktop High / Medium Pinned 310vh Alchemical Aperture:
 * Scroll-locked champagne-gold slit opening -> 1-draw-call OGL Liquid-Prism transitions -> orbital chronometer.
 */
const DesktopPinnedPortalCinema: React.FC<{
  enableLens: boolean;
  maxCanvasDpr: number;
}> = memo(({ enableLens, maxCanvasDpr }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const apertureRef = useRef<HTMLDivElement>(null);
  const bezelRectRef = useRef<SVGRectElement>(null);
  const manifestoOverlayRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const chromeTopRef = useRef<HTMLDivElement>(null);
  const captionBoxRef = useRef<HTMLDivElement>(null);
  const ringCircleRef = useRef<SVGCircleElement>(null);

  const isVisibleRef = useRef(true);
  const kickRenderRef = useRef<(() => void) | null>(null);
  const stageBoundsRef = useRef<{ left: number; top: number; width: number; height: number } | null>(
    null,
  );
  const liveStateRef = useRef<PrismLiveState>({
    fromIndex: 0,
    toIndex: 0,
    wipeProgress: 0,
    apertureOpen: 0,
    pointerX: 0.5,
    pointerY: 0.5,
    pointerStrength: 0,
  });

  const activeIndexRef = useRef<0 | 1 | 2>(0);
  const [activeChapterIndex, setActiveChapterIndex] = useState<0 | 1 | 2>(0);

  const applyTimelineState = useCallback((rawProgress: number) => {
    const s = computePortalTimelineState(rawProgress);

    // Sync WebGL live ref & trigger burst render
    const live = liveStateRef.current;
    const changed =
      live.fromIndex !== s.fromIndex ||
      live.toIndex !== s.toIndex ||
      Math.abs(live.wipeProgress - s.wipeProgress) > 0.0004 ||
      Math.abs(live.apertureOpen - s.apertureOpen) > 0.0004;

    live.fromIndex = s.fromIndex;
    live.toIndex = s.toIndex;
    live.wipeProgress = s.wipeProgress;
    live.apertureOpen = s.apertureOpen;
    if (changed) {
      kickRenderRef.current?.();
    }

    // Direct DOM compositor updates (zero React re-renders per frame)
    if (apertureRef.current) {
      apertureRef.current.style.clipPath = `inset(${s.clipInsetTop}% ${s.clipInsetX}% ${s.clipInsetBottom}% ${s.clipInsetX}% round ${s.clipRadiusPx}px)`;
    }

    if (bezelRectRef.current) {
      const xPct = s.clipInsetX;
      const yPct = s.clipInsetTop;
      const wPct = Math.max(0.5, 100 - s.clipInsetX * 2);
      const hPct = Math.max(0.5, 100 - s.clipInsetTop - s.clipInsetBottom);
      bezelRectRef.current.setAttribute("x", `${xPct}%`);
      bezelRectRef.current.setAttribute("y", `${yPct}%`);
      bezelRectRef.current.setAttribute("width", `${wPct}%`);
      bezelRectRef.current.setAttribute("height", `${hPct}%`);
      bezelRectRef.current.setAttribute("rx", `${s.clipRadiusPx}`);
      bezelRectRef.current.setAttribute("ry", `${s.clipRadiusPx}`);
    }

    if (manifestoOverlayRef.current) {
      manifestoOverlayRef.current.style.opacity = String(s.headlineOpacity);
      manifestoOverlayRef.current.style.transform = `translate3d(0, ${s.headlineShiftY}px, 0)`;
      manifestoOverlayRef.current.style.pointerEvents = s.headlineOpacity < 0.08 ? "none" : "auto";
    }

    if (chromeTopRef.current) {
      chromeTopRef.current.style.opacity = String(s.chromeOpacity);
      chromeTopRef.current.style.pointerEvents = s.chromeOpacity < 0.2 ? "none" : "auto";
    }

    if (captionBoxRef.current) {
      captionBoxRef.current.style.opacity = String(s.captionOpacity);
    }

    if (ringCircleRef.current) {
      const dashOffset = RING_CIRCUMFERENCE * (1 - s.ringProgress);
      ringCircleRef.current.style.strokeDashoffset = String(dashOffset);
    }

    if (activeIndexRef.current !== s.activeChapterIndex) {
      activeIndexRef.current = s.activeChapterIndex;
      setActiveChapterIndex(s.activeChapterIndex);
    }
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return undefined;

    // Apply clean initial Phase 0 state immediately before first paint
    applyTimelineState(0);

    // Pause WebGL completely when off-screen
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const visible = Boolean(entry?.isIntersecting);
        isVisibleRef.current = visible;
        if (visible) {
          kickRenderRef.current?.();
        }
      },
      { rootMargin: "140px 0px" },
    );
    io.observe(track);

    const ctx = gsap.context(() => {
      // SplitText masked line reveal on monumental headline
      if (headlineRef.current) {
        SplitText.create(headlineRef.current, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          aria: "auto",
          onSplit: (self) => {
            gsap.fromTo(
              self.lines,
              { yPercent: 105, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.95,
                stagger: 0.09,
                ease: "power3.out",
                clearProps: "transform",
              },
            );
          },
        });
      }

      ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          applyTimelineState(self.progress);
        },
      });
    }, track);

    return () => {
      io.disconnect();
      ctx.revert();
    };
  }, [applyTimelineState]);

  const handleJumpToChapter = useCallback((idx: 0 | 1 | 2) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const trackTop = rect.top + window.scrollY;
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    const detent = CHAPTER_SCROLL_DETENTS[idx] ?? 0.34;
    const targetY = Math.round(trackTop + maxScroll * detent);
    lenisScrollTo(targetY, { duration: 1.05 });
  }, []);

  // Zero getBoundingClientRect() inside pointermove — cache rect on pointerenter only
  const handlePointerEnter = useCallback(() => {
    if (!enableLens || !stageRef.current) return;
    const r = stageRef.current.getBoundingClientRect();
    stageBoundsRef.current = { left: r.left, top: r.top, width: r.width, height: r.height };
    liveStateRef.current.pointerStrength = 1;
    kickRenderRef.current?.();
  }, [enableLens]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!enableLens) return;
      const b = stageBoundsRef.current;
      if (!b || b.width <= 0 || b.height <= 0) return;
      const nx = Math.max(0, Math.min(1, (e.clientX - b.left) / b.width));
      const ny = Math.max(0, Math.min(1, 1 - (e.clientY - b.top) / b.height));
      liveStateRef.current.pointerX = nx;
      liveStateRef.current.pointerY = ny;
      liveStateRef.current.pointerStrength = 1;
      kickRenderRef.current?.();
    },
    [enableLens],
  );

  const handlePointerLeave = useCallback(() => {
    if (!enableLens) return;
    stageBoundsRef.current = null;
    liveStateRef.current.pointerStrength = 0;
    kickRenderRef.current?.();
  }, [enableLens]);

  const activeChapter = PORTAL_CHAPTERS[activeChapterIndex] ?? PORTAL_CHAPTERS[0];

  return (
    <div
      ref={trackRef}
      data-testid="s4-desktop-pinned-track"
      className="relative h-[310vh] w-full"
    >
      <div
        ref={stageRef}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="sticky top-0 h-[100svh] w-full overflow-clip bg-[#03050a]"
      >
        <div className="relative h-full w-full max-w-[1440px] mx-auto px-6 lg:px-10 pt-24 pb-6 lg:pb-8">
          <div className="relative h-full w-full">
            {/* Expanding Clipped Aperture Plate */}
            <div
              ref={apertureRef}
              data-testid="s4-aperture-plate"
              className="absolute inset-0 overflow-hidden bg-[#03050a]"
              style={{ clipPath: "inset(45% 24% 15% 24% round 26px)" }}
            >
              <PrismCinemaWebGL
                liveStateRef={liveStateRef}
                kickRenderRef={kickRenderRef}
                isVisibleRef={isVisibleRef}
                enableLens={enableLens}
                maxDpr={maxCanvasDpr}
                fallbackChapterIndex={activeChapterIndex}
              />
            </div>

            {/* Synchronized 1px Champagne-Gold Viewfinder Bezel (non-scaling-stroke) */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
            >
              <rect
                ref={bezelRectRef}
                x="24%"
                y="45%"
                width="52%"
                height="40%"
                rx="26"
                ry="26"
                fill="none"
                stroke="rgba(201, 166, 89, 0.56)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {/* Phase 0 Monumental Manifesto Overlay (pure obsidian surround, dissolves smoothly into slit) */}
            <div
              ref={manifestoOverlayRef}
              className="absolute inset-0 z-20 flex flex-col justify-between px-4 lg:px-8 pt-2 pb-1 select-none"
            >
              <div className="max-w-4xl">
                <span className="block typography-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A659] mb-3.5">
                  {PORTAL_MANIFESTO.eyebrow}
                </span>

                {/* Parent <h2> carries display clamp so .typography-editorial-italic scales cleanly at 1.09em */}
                <h2
                  ref={headlineRef}
                  data-testid="s4-manifesto-headline"
                  className="font-sans font-semibold text-[#F0EDE8] text-[clamp(2.65rem,5.2vw,4.9rem)] leading-[1.03] tracking-[-0.036em] text-balance"
                >
                  <span className="block">{PORTAL_MANIFESTO.displayLine1}</span>
                  <span className="block typography-editorial-italic text-[#E8D39E] mt-1">
                    {PORTAL_MANIFESTO.displayLine2Italic}
                  </span>
                </h2>
              </div>

              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <p className="max-w-xl text-sm lg:text-[15.5px] leading-relaxed text-slate-300/90 text-pretty">
                  {PORTAL_MANIFESTO.lead}
                </p>

                <div className="flex items-center gap-3 typography-mono text-[10.5px] uppercase tracking-[0.2em] text-[#C9A659] shrink-0">
                  <span className="h-px w-10 bg-[#C9A659]/55" aria-hidden="true" />
                  <span>{PORTAL_MANIFESTO.scrollCue}</span>
                </div>
              </div>
            </div>

            {/* Phase 1–2 Top Chapter Detents + Orbital Chronometer HUD (clears Header.tsx via parent pt-24) */}
            <div
              ref={chromeTopRef}
              style={{ opacity: 0, pointerEvents: "none" }}
              className="absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-6 p-6 lg:p-8"
            >
              <nav
                aria-label="Навигация по главам партнёрства"
                className="flex items-center gap-2.5"
              >
                {PORTAL_CHAPTERS.map((chapter, idx) => {
                  const typedIdx = idx as 0 | 1 | 2;
                  const isActive = activeChapterIndex === typedIdx;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      aria-current={isActive ? "step" : undefined}
                      onClick={() => handleJumpToChapter(typedIdx)}
                      className={`s4-tab-btn inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-medium cursor-pointer select-none ${
                        isActive
                          ? "border-[#C9A659]/75 bg-[#070b14]/90 text-[#F0EDE8]"
                          : "border-white/[0.14] bg-[#03050a]/72 text-slate-300 hover:border-[#C9A659]/45 hover:text-[#F0EDE8]"
                      }`}
                    >
                      <span className="typography-mono text-[11px] text-[#C9A659] tabular-nums">
                        {chapter.index}
                      </span>
                      <span>{chapter.shortLabel}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="flex items-center gap-3 shrink-0 px-3.5 py-1.5 rounded-full border border-white/[0.12] bg-[#03050a]/75 select-none">
                <span
                  data-testid="s4-chapter-counter"
                  className="typography-mono text-[11px] tracking-[0.16em] text-[#F0EDE8] tabular-nums"
                >
                  {activeChapter.index} / 03
                </span>
                <svg
                  width="36"
                  height="36"
                  viewBox="0 0 40 40"
                  aria-hidden="true"
                  className="-rotate-90"
                >
                  <circle
                    cx="20"
                    cy="20"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="1.25"
                  />
                  <circle
                    ref={ringCircleRef}
                    cx="20"
                    cy="20"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="#C9A659"
                    strokeWidth="1.6"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={RING_CIRCUMFERENCE}
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            {/* Phase 1–2 Bottom-Left Editorial Caption Chamber */}
            <div
              ref={captionBoxRef}
              style={{ opacity: 0 }}
              className="pointer-events-none absolute inset-x-0 bottom-0 z-30 p-7 lg:p-10"
            >
              <div className="max-w-2xl">
                <span className="block typography-mono text-[11px] uppercase tracking-[0.2em] text-[#C9A659] mb-2.5">
                  {activeChapter.eyebrow}
                </span>
                <h3
                  data-testid="s4-active-chapter-title"
                  className="typography-h2 text-[#F0EDE8] mb-3"
                >
                  {activeChapter.title}
                </h3>
                <p className="typography-body text-slate-200/92 max-w-xl">{activeChapter.lead}</p>
                <span className="mt-4 inline-block typography-mono text-[10.5px] uppercase tracking-[0.16em] text-slate-300/80 border-t border-white/[0.14] pt-3">
                  {activeChapter.coordinate}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

DesktopPinnedPortalCinema.displayName = "DesktopPinnedPortalCinema";

const DesktopPortalCinema: React.FC<DesktopPortalCinemaProps> = ({
  bucket,
  maxCanvasDpr,
  reducedMotion,
}) => {
  if (reducedMotion || bucket === "desktop-low" || maxCanvasDpr <= 0) {
    return <DesktopLowPortalCinema />;
  }

  return (
    <DesktopPinnedPortalCinema
      enableLens={bucket === "desktop-high"}
      maxCanvasDpr={maxCanvasDpr}
    />
  );
};

export default memo(DesktopPortalCinema);
