/**
 * @module src/components/sandbox/partnership-s4/PortalExitThreshold.tsx
 * @description Movement III of Section 4 («The Alchemical Aperture»):
 * 3 unboxed architectural coordinate columns + magnetic champagne-gold portal CTA into `/partnership`
 * (0% cyan border/glow leak) + direct Telegram dialogue link to Alexander Toshchev.
 */

import { Button } from "@/components/ui";
import { siteConfig } from "@/site-config/site";
import type { DeviceBucket } from "@/utils/devicePerformance/devicePerformance";
import { Icons } from "@/utils/icons";
import { gsap } from "gsap";
import React, { memo, useCallback, useEffect, useRef } from "react";
import { PORTAL_EXIT_COORDINATES, PORTAL_EXIT_COPY } from "./portalCinemaUtils";

interface PortalExitThresholdProps {
  bucket: DeviceBucket;
  reducedMotion: boolean;
}

const PortalExitThreshold: React.FC<PortalExitThresholdProps> = ({ bucket, reducedMotion }) => {
  const enableMagnetic =
    !reducedMotion && (bucket === "desktop-high" || bucket === "desktop-medium");

  const magneticWrapRef = useRef<HTMLDivElement>(null);
  const boundsRef = useRef<{ left: number; top: number; width: number; height: number } | null>(
    null,
  );
  const quickXRef = useRef<gsap.QuickToFunc | null>(null);
  const quickYRef = useRef<gsap.QuickToFunc | null>(null);

  useEffect(() => {
    const el = magneticWrapRef.current;
    if (!el || !enableMagnetic) {
      quickXRef.current = null;
      quickYRef.current = null;
      if (el) {
        gsap.set(el, { clearProps: "transform" });
      }
      return undefined;
    }

    quickXRef.current = gsap.quickTo(el, "x", { duration: 0.42, ease: "power3.out" });
    quickYRef.current = gsap.quickTo(el, "y", { duration: 0.42, ease: "power3.out" });

    return () => {
      quickXRef.current = null;
      quickYRef.current = null;
      gsap.set(el, { clearProps: "transform" });
    };
  }, [enableMagnetic]);

  // Cache rect strictly on pointerenter (zero getBoundingClientRect inside pointermove)
  const handlePointerEnter = useCallback(() => {
    if (!enableMagnetic || !magneticWrapRef.current) return;
    const rect = magneticWrapRef.current.getBoundingClientRect();
    boundsRef.current = {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    };
  }, [enableMagnetic]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!enableMagnetic || !boundsRef.current) return;
      const b = boundsRef.current;
      const relX = (e.clientX - (b.left + b.width * 0.5)) / Math.max(b.width * 0.5, 1);
      const relY = (e.clientY - (b.top + b.height * 0.5)) / Math.max(b.height * 0.5, 1);
      quickXRef.current?.(Math.max(-1, Math.min(1, relX)) * 10);
      quickYRef.current?.(Math.max(-1, Math.min(1, relY)) * 6);
    },
    [enableMagnetic],
  );

  const handlePointerLeave = useCallback(() => {
    boundsRef.current = null;
    quickXRef.current?.(0);
    quickYRef.current?.(0);
  }, []);

  const telegramHref = siteConfig.contact.telegram;
  const isExternalTelegram = telegramHref.startsWith("http");

  return (
    <div
      data-testid="s4-exit-threshold"
      className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-12 md:pt-16 pb-28 md:pb-32 lg:pb-36"
    >
      {/* 3 Unboxed Architectural Coordinate Columns */}
      <div className="border-y border-white/[0.09] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/[0.09]">
        {PORTAL_EXIT_COORDINATES.map((item, idx) => (
          <div
            key={item.index}
            className={`py-6 md:py-7 ${
              idx === 0 ? "md:pr-8" : idx === 1 ? "md:px-8" : "md:pl-8"
            }`}
          >
            <div className="flex items-baseline gap-2.5">
              <span className="typography-mono text-[11px] text-[#C9A659] tabular-nums">
                {item.index}
              </span>
              <span className="typography-mono text-[10.5px] uppercase tracking-[0.16em] text-slate-400">
                {item.label}
              </span>
            </div>
            <p className="mt-2 text-sm sm:text-[15px] font-medium text-[#F0EDE8]/95 leading-snug text-pretty">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Asymmetric Portal Threshold Into /partnership */}
      <div className="pt-12 md:pt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-7 space-y-3">
          <span className="block typography-mono text-[10.5px] uppercase tracking-[0.18em] text-[#C9A659]">
            {PORTAL_EXIT_COPY.eyebrow}
          </span>
          <p className="font-sans text-xl sm:text-2xl lg:text-[1.65rem] font-medium text-[#F0EDE8] leading-[1.3] tracking-[-0.02em] text-balance max-w-2xl">
            {PORTAL_EXIT_COPY.statement}
          </p>
        </div>

        <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center lg:items-end xl:items-center lg:justify-end gap-4 sm:gap-6">
          <div
            ref={magneticWrapRef}
            onPointerEnter={handlePointerEnter}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="inline-block"
          >
            <Button
              to="/partnership"
              variant="gold"
              size="lg"
              className="s4-gold-cta-btn rounded-full btn-special-fill justify-center shrink-0"
              style={
                {
                  "--btn-fill-1": "#B9974A",
                  "--btn-fill-2": "#1644F8",
                } as React.CSSProperties
              }
              icon={<Icons.ArrowRight className="w-4 h-4" />}
            >
              {PORTAL_EXIT_COPY.primaryCta}
            </Button>
          </div>

          {isExternalTelegram ? (
            <a
              href={telegramHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 py-2.5 text-xs sm:text-sm font-medium text-slate-300 hover:text-[#F0EDE8] transition-colors whitespace-nowrap"
            >
              <span>{PORTAL_EXIT_COPY.secondaryCta}</span>
              <span
                aria-hidden="true"
                className="text-[#C9A659] transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </a>
          ) : (
            <Button to="/contact" variant="secondary" size="md" className="rounded-full shrink-0">
              {PORTAL_EXIT_COPY.secondaryCta}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(PortalExitThreshold);
