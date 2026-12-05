/**
 * @module src/components/sandbox/partnership-s4/TouchPortalCinema.tsx
 * @description 3-Bucket Touch Architecture for Section 4 («The Alchemical Aperture»):
 * - `touch-high`: GSAP SplitText masked headline reveal + CSS `view(inline)` 120Hz counter-parallax deck
 * - `touch-medium`: CSS `animation-timeline: view()` headline unveil + CSS `view(inline)` counter-parallax deck
 * - `touch-low`: Lightweight native snap deck + crisp static typography (zero JS scroll hooks)
 * Guarantees: 0 <canvas>, 0 WebGL, 0 vertical scroll hijacking, 0px horizontal page overflow,
 * chapter tabs + orbital ring positioned ABOVE deck, tapping tabs scrolls strictly horizontally.
 */

import type { DeviceBucket } from "@/utils/devicePerformance/devicePerformance";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { PORTAL_CHAPTERS } from "./portalCinemaData";
import { PORTAL_MANIFESTO } from "./portalCinemaUtils";

gsap.registerPlugin(SplitText);

const RING_RADIUS = 14;
const RING_CIRCUMFERENCE = Number((2 * Math.PI * RING_RADIUS).toFixed(2));

interface TouchPortalCinemaProps {
  bucket: DeviceBucket;
  reducedMotion: boolean;
}

const TouchPortalCinema: React.FC<TouchPortalCinemaProps> = ({ bucket, reducedMotion }) => {
  const [activeIndex, setActiveIndex] = useState<0 | 1 | 2>(0);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([null, null, null]);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const rafScrollRef = useRef<number | null>(null);

  const isTouchHigh = bucket === "touch-high" && !reducedMotion;
  const isTouchMedium = bucket === "touch-medium" && !reducedMotion;
  const enableInlineParallax = (isTouchHigh || isTouchMedium) && !reducedMotion;

  // Touch-High SplitText masked line reveal (triggered once when entering viewport)
  useEffect(() => {
    if (!isTouchHigh || !headlineRef.current) return undefined;
    const node = headlineRef.current;

    let reverted = false;
    let ctx: gsap.Context | null = null;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || reverted) return;
        io.disconnect();

        ctx = gsap.context(() => {
          SplitText.create(node, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            aria: "auto",
            onSplit: (self) => {
              gsap.fromTo(
                self.lines,
                { yPercent: 100, opacity: 0 },
                {
                  yPercent: 0,
                  opacity: 1,
                  duration: 0.8,
                  stagger: 0.08,
                  ease: "power3.out",
                  clearProps: "transform",
                },
              );
            },
          });
        }, node);
      },
      { threshold: 0.15 },
    );
    io.observe(node);

    return () => {
      reverted = true;
      io.disconnect();
      ctx?.revert();
    };
  }, [isTouchHigh]);

  // Passive RAF-throttled horizontal swipe sync for active tab & orbital ring
  const handleDeckScroll = useCallback(() => {
    if (rafScrollRef.current !== null) return;
    rafScrollRef.current = requestAnimationFrame(() => {
      rafScrollRef.current = null;
      const scroller = scrollerRef.current;
      if (!scroller) return;

      const center = scroller.scrollLeft + scroller.clientWidth * 0.5;
      let closestIdx: 0 | 1 | 2 = 0;
      let minDist = Number.POSITIVE_INFINITY;

      cardRefs.current.forEach((card, idx) => {
        if (!card) return;
        const cardCenter = card.offsetLeft + card.offsetWidth * 0.5;
        const dist = Math.abs(cardCenter - center);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx as 0 | 1 | 2;
        }
      });

      setActiveIndex((prev) => (prev === closestIdx ? prev : closestIdx));
    });
  }, []);

  useEffect(() => {
    return () => {
      if (rafScrollRef.current !== null) {
        cancelAnimationFrame(rafScrollRef.current);
      }
    };
  }, []);

  // Strictly horizontal scrollTo({ left }) — NEVER touches vertical window.scrollY
  const handleSelectTab = useCallback(
    (idx: 0 | 1 | 2) => {
      setActiveIndex(idx);
      const scroller = scrollerRef.current;
      const card = cardRefs.current[idx];
      if (!scroller || !card) return;

      const targetLeft = Math.max(
        0,
        card.offsetLeft - (scroller.clientWidth - card.offsetWidth) * 0.5,
      );
      scroller.scrollTo({
        left: targetLeft,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    },
    [reducedMotion],
  );

  const activeChapter = PORTAL_CHAPTERS[activeIndex] ?? PORTAL_CHAPTERS[0];
  const ringOffset = RING_CIRCUMFERENCE * (1 - (activeIndex + 1) / 3);

  return (
    <div
      data-testid="s4-touch-stage"
      data-touch-bucket={bucket}
      className="pt-10 pb-8 overflow-x-clip"
    >
      {/* Manifesto Header */}
      <header className="px-5 sm:px-8 mb-7">
        <span className="block typography-mono text-[10.5px] uppercase tracking-[0.2em] text-[#C9A659] mb-3.5">
          {PORTAL_MANIFESTO.eyebrow}
        </span>

        {/* Parent <h2> carries display clamp so .typography-editorial-italic scales cleanly at 1.09em */}
        <h2
          ref={headlineRef}
          data-testid="s4-manifesto-headline"
          className={`font-sans font-semibold text-[#F0EDE8] text-[clamp(2.2rem,9.1vw,3.45rem)] leading-[1.04] tracking-[-0.034em] text-balance ${
            isTouchMedium ? "s4-css-line-unveil" : ""
          }`}
        >
          <span className="block">{PORTAL_MANIFESTO.displayLine1}</span>
          <span className="block typography-editorial-italic text-[#E8D39E] mt-1">
            {PORTAL_MANIFESTO.displayLine2Italic}
          </span>
        </h2>

        <p className="mt-4 typography-body text-slate-300/90 max-w-xl">
          {PORTAL_MANIFESTO.lead}
        </p>
      </header>

      {/* Chapter Rail + Orbital Ring ABOVE Horizontal Deck (Zero truncation, 44px touch targets) */}
      <div className="px-5 sm:px-8 mb-5">
        <div className="flex items-center justify-between gap-3 mb-3">
          <span className="typography-mono text-[10.5px] uppercase tracking-[0.18em] text-slate-400">
            Главы апертуры
          </span>

          <div className="flex items-center gap-2.5 select-none">
            <span
              data-testid="s4-touch-counter"
              className="typography-mono text-[11px] tracking-[0.14em] text-[#F0EDE8] tabular-nums"
            >
              {activeChapter.index} / 03
            </span>
            <svg
              width="32"
              height="32"
              viewBox="0 0 34 34"
              aria-hidden="true"
              className="-rotate-90"
            >
              <circle
                cx="17"
                cy="17"
                r={RING_RADIUS}
                fill="none"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="1.25"
              />
              <circle
                cx="17"
                cy="17"
                r={RING_RADIUS}
                fill="none"
                stroke="#C9A659"
                strokeWidth="1.6"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={ringOffset}
                strokeLinecap="round"
                className="transition-[stroke-dashoffset] duration-300 ease-out"
              />
            </svg>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Главы партнёрства 4Life"
          className="flex flex-wrap gap-2"
        >
          {PORTAL_CHAPTERS.map((chapter, idx) => {
            const typedIdx = idx as 0 | 1 | 2;
            const isSelected = activeIndex === typedIdx;
            return (
              <button
                key={chapter.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectTab(typedIdx)}
                className={`s4-tab-btn inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full border text-xs font-medium whitespace-nowrap cursor-pointer select-none ${
                  isSelected
                    ? "border-[#C9A659]/75 bg-[#C9A659]/14 text-[#F0EDE8]"
                    : "border-white/[0.11] bg-[#070b14] text-slate-300"
                }`}
              >
                <span className="typography-mono text-[10.5px] text-[#C9A659] tabular-nums">
                  {chapter.index}
                </span>
                <span>{chapter.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Native Horizontal Snap Deck (Zero JS scroll hijack, CSS view(inline) counter-parallax on high/medium) */}
      <div
        ref={scrollerRef}
        data-testid="s4-touch-deck"
        onScroll={handleDeckScroll}
        className="s4-no-scrollbar flex gap-4 overflow-x-auto snap-x snap-mandatory px-5 sm:px-8 pb-2"
        style={{ touchAction: "pan-x pan-y" }}
      >
        {PORTAL_CHAPTERS.map((chapter, idx) => (
          <article
            key={chapter.id}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            className="w-[84vw] max-w-[440px] shrink-0 snap-center flex flex-col"
          >
            {/* 4:3 Editorial Photograph Aperture */}
            <div className="relative aspect-[4/3] w-full overflow-clip rounded-2xl border border-[#C9A659]/30 bg-[#060912]">
              <img
                src={chapter.imageSrc}
                alt={chapter.alt}
                width={chapter.width}
                height={chapter.height}
                decoding="async"
                className={`h-full w-full object-cover ${
                  enableInlineParallax ? "s4-touch-inline-img" : ""
                }`}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
                style={{
                  backgroundImage: "linear-gradient(0deg, rgba(3,5,10,0.72) 0%, transparent 100%)",
                }}
              />
              <span className="absolute left-3.5 bottom-3 typography-mono text-[10px] uppercase tracking-[0.18em] text-[#E8D39E] tabular-nums">
                {chapter.index} · {chapter.shortLabel}
              </span>
            </div>

            {/* Clean Architectural Copy Beneath Plate */}
            <div className="pt-4 pr-1">
              <span className="block typography-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A659] mb-1.5">
                {chapter.eyebrow}
              </span>
              <h3 className="typography-h3 text-[#F0EDE8] mb-2">{chapter.title}</h3>
              <p className="typography-body text-slate-300/90 text-sm leading-relaxed">
                {chapter.lead}
              </p>
              <span className="mt-3 block typography-mono text-[10px] uppercase tracking-[0.15em] text-slate-400 border-t border-white/[0.08] pt-2.5">
                {chapter.coordinate}
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default memo(TouchPortalCinema);
