/**
 * @module src/components/sections/PartnershipSection/EngravedExitMonolith.tsx
 * @description Act III Part B of Section 4 — Illuminated Obsidian-Gold Exit Monolith.
 *
 * Engineering Fixes & 6-Bucket Parity:
 * - Uses native `<Button variant="gold">` (`.btn-gold-obsidian`) -> 0% cyan hover glow leak.
 * - Zero `mask-image` pointermove repaints (eliminated GPU mask thrashing).
 * - `desktop-high`: Zero-Paint `1px` perimeter gold orb via GPU `translate3d` (rect cached once on
 *   `pointerenter`, throttled 1×/RAF) + magnetic `gsap.quickTo()` CTA (`±10px`).
 * - `desktop-medium`: Clean anodized static `1px` gold crown rim + subtle magnetic CTA (`±6px`).
 * - `desktop-low` & `touch-high/medium/low`: Zero pointer listeners, zero idle `will-change`,
 *   crisp `1px` anodized champagne-gold crown rim + native `linear()` / `140ms` tactile feedback.
 */

import { Button } from "@/components/ui";
import { type DeviceProfile } from "@/hooks/usePerformanceTier";
import { siteConfig } from "@/site-config/site";
import { Icons } from "@/utils/icons";
import { gsap } from "gsap";
import React, { memo, useCallback, useEffect, useId, useRef } from "react";
import { ZOOM_EXIT_COORDINATES, ZOOM_EXIT_COPY } from "./zoomPortalData";

interface EngravedExitMonolithProps {
  profile: DeviceProfile;
}

const EngravedLifeRewardsWordmark: React.FC<{ enableScrollReveal: boolean }> = memo(
  ({ enableScrollReveal }) => {
    const baseGradId = useId();

    return (
      <div
        data-s4-engraved-wordmark="true"
        className={`relative w-full select-none pt-3 ${
          enableScrollReveal ? "s4-zp-engraved-reveal" : ""
        }`}
      >
        <svg
          viewBox="0 0 1120 96"
          fill="none"
          aria-hidden="true"
          focusable="false"
          className="block w-full h-auto overflow-visible"
        >
          <defs>
            <linearGradient
              id={baseGradId}
              x1="0"
              y1="6"
              x2="0"
              y2="92"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#F0EDE8" stopOpacity="0.22" />
              <stop offset="52%" stopColor="#C9A659" stopOpacity="0.13" />
              <stop offset="100%" stopColor="#B9974A" stopOpacity="0.04" />
            </linearGradient>
          </defs>
          <text
            x="560"
            y="82"
            textAnchor="middle"
            fontSize="88"
            textLength="1104"
            lengthAdjust="spacing"
            fill={`url(#${baseGradId})`}
            className="s4-zp-engraved-svg-text font-sans font-extrabold tracking-[-0.032em]"
          >
            {ZOOM_EXIT_COPY.watermark}
          </text>
        </svg>
      </div>
    );
  },
);

EngravedLifeRewardsWordmark.displayName = "EngravedLifeRewardsWordmark";

const EngravedExitMonolith: React.FC<EngravedExitMonolithProps> = ({ profile }) => {
  const reduced = profile.prefersReducedMotion;
  const enablePerimeterOrb =
    profile.bucket === "desktop-high" && profile.canHover && !reduced;
  const enableMagnet =
    profile.inputClass === "desktop" &&
    profile.canHover &&
    profile.tier !== "low" &&
    !reduced;
  const magnetStrength = profile.bucket === "desktop-high" ? 10 : 6;
  const enableWordmarkScrollReveal = profile.bucket !== "touch-low" && !reduced;
  const isTouchLow = profile.bucket === "touch-low";
  const isTouchEnv = profile.inputClass === "touch";

  // Zero-Paint 1px perimeter specular orb refs (`desktop-high` ONLY)
  const shellRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const shellRectRef = useRef<{ left: number; topAbs: number } | null>(null);
  const pendingOrbPointRef = useRef<{ x: number; y: number } | null>(null);
  const orbRafRef = useRef<number>(0);

  // Magnetic CTA refs (`desktop-high` / `desktop-medium`)
  const magnetRef = useRef<HTMLDivElement>(null);
  const magnetRectRef = useRef<DOMRect | null>(null);
  const quickXRef = useRef<gsap.QuickToFunc | null>(null);
  const quickYRef = useRef<gsap.QuickToFunc | null>(null);

  useEffect(() => {
    return () => {
      if (orbRafRef.current !== 0) {
        cancelAnimationFrame(orbRafRef.current);
        orbRafRef.current = 0;
      }
    };
  }, []);

  const handleShellPointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!enablePerimeterOrb || e.pointerType !== "mouse" || !shellRef.current) return;
      const r = shellRef.current.getBoundingClientRect();
      shellRectRef.current = { left: r.left, topAbs: r.top + window.scrollY };
      if (orbRef.current) orbRef.current.style.opacity = "1";
    },
    [enablePerimeterOrb],
  );

  const handleShellPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!enablePerimeterOrb || e.pointerType !== "mouse") return;
      const cache = shellRectRef.current;
      if (!cache) return;
      pendingOrbPointRef.current = {
        x: e.clientX - cache.left,
        y: e.clientY - (cache.topAbs - window.scrollY),
      };
      if (orbRafRef.current === 0) {
        orbRafRef.current = requestAnimationFrame(() => {
          orbRafRef.current = 0;
          const pt = pendingOrbPointRef.current;
          if (pt && orbRef.current) {
            orbRef.current.style.transform = `translate3d(${(pt.x - 220).toFixed(1)}px, ${(pt.y - 220).toFixed(1)}px, 0)`;
          }
        });
      }
    },
    [enablePerimeterOrb],
  );

  const handleShellPointerLeave = useCallback(() => {
    shellRectRef.current = null;
    if (orbRef.current) orbRef.current.style.opacity = "0";
  }, []);

  useEffect(() => {
    const el = magnetRef.current;
    if (!enableMagnet || !el) {
      quickXRef.current = null;
      quickYRef.current = null;
      return undefined;
    }

    quickXRef.current = gsap.quickTo(el, "x", { duration: 0.44, ease: "power3.out" });
    quickYRef.current = gsap.quickTo(el, "y", { duration: 0.44, ease: "power3.out" });

    return () => {
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: "transform" });
      quickXRef.current = null;
      quickYRef.current = null;
    };
  }, [enableMagnet]);

  const handleMagnetEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!enableMagnet || e.pointerType !== "mouse" || !magnetRef.current) return;
      magnetRectRef.current = magnetRef.current.getBoundingClientRect();
    },
    [enableMagnet],
  );

  const handleMagnetMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!enableMagnet || e.pointerType !== "mouse") return;
      const rect = magnetRectRef.current;
      if (!rect || !quickXRef.current || !quickYRef.current) return;
      const relX = (e.clientX - (rect.left + rect.width * 0.5)) / Math.max(1, rect.width * 0.5);
      const relY = (e.clientY - (rect.top + rect.height * 0.5)) / Math.max(1, rect.height * 0.5);
      quickXRef.current(Math.max(-1, Math.min(1, relX)) * magnetStrength);
      quickYRef.current(Math.max(-1, Math.min(1, relY)) * magnetStrength);
    },
    [enableMagnet, magnetStrength],
  );

  const handleMagnetLeave = useCallback(() => {
    magnetRectRef.current = null;
    if (!enableMagnet || !magnetRef.current) return;
    gsap.to(magnetRef.current, {
      x: 0,
      y: 0,
      duration: 0.62,
      ease: "elastic.out(1, 0.55)",
      overwrite: "auto",
    });
  }, [enableMagnet]);

  const telegramHref =
    ("contact" in siteConfig &&
      siteConfig.contact &&
      "telegram" in siteConfig.contact &&
      typeof siteConfig.contact.telegram === "string" &&
      siteConfig.contact.telegram) ||
    ("links" in siteConfig &&
      siteConfig.links &&
      "telegram" in siteConfig.links &&
      typeof siteConfig.links.telegram === "string" &&
      siteConfig.links.telegram) ||
    "/contact";

  const isExternalTelegram = telegramHref.startsWith("http");

  return (
    <div
      data-testid="s4-exit-monolith"
      className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-4 md:pt-8 pb-28 sm:pb-32 lg:pb-36"
    >
      {/* 1px Specular Shell (Zero-Paint orb moves strictly via GPU translate3d on desktop-high) */}
      <div
        ref={shellRef}
        onPointerEnter={enablePerimeterOrb ? handleShellPointerEnter : undefined}
        onPointerMove={enablePerimeterOrb ? handleShellPointerMove : undefined}
        onPointerLeave={enablePerimeterOrb ? handleShellPointerLeave : undefined}
        className={`relative rounded-[1.5rem] lg:rounded-[1.75rem] p-px overflow-hidden bg-[#C9A659]/25 ${
          isTouchEnv
            ? "shadow-[0_12px_32px_rgba(0,0,0,0.72)]"
            : "shadow-[0_36px_96px_rgba(0,0,0,0.88)]"
        }`}
      >
        {enablePerimeterOrb && (
          <div
            ref={orbRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 z-0 h-[440px] w-[440px] rounded-full opacity-0 transition-opacity duration-300"
            style={{
              backgroundImage:
                "radial-gradient(circle, rgba(232,211,158,0.85) 0%, rgba(201,166,89,0.42) 34%, transparent 68%)",
            }}
          />
        )}

        {/* Opaque Inner Obsidian-Gold Monolith Slab */}
        <div className="relative z-10 rounded-[calc(1.5rem-1px)] lg:rounded-[calc(1.75rem-1px)] overflow-hidden bg-[#060a14]">
          {/* Top 1px Champagne-Gold Specular Seam */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px"
            style={{
              backgroundImage:
                "linear-gradient(90deg, transparent 5%, rgba(232,211,158,0.75) 50%, transparent 95%)",
            }}
          />

          {/* Overhead Golden Zenith Light Cone */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 68% 48% at 50% 0%, rgba(201,166,89,0.12) 0%, rgba(22,68,248,0.032) 56%, transparent 78%)",
            }}
          />

          {/* Subtle Gold Coordinate Micro-Grid Inside Monolith (omits extra alpha mask pass on touch TBDR GPUs) */}
          {!isTouchEnv && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 opacity-[0.15]"
              style={{
                backgroundImage: "radial-gradient(rgba(201,166,89,0.38) 1px, transparent 1px)",
                backgroundSize: "28px 28px",
                maskImage:
                  "linear-gradient(180deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.16) 60%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(180deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.16) 60%, transparent 100%)",
              }}
            />
          )}

          <div className="relative z-10 px-6 sm:px-8 lg:px-11 pt-7 sm:pt-9 lg:pt-11 pb-5 sm:pb-6">
            {/* Upper 3 Architectural Coordinate Columns */}
            <div className="border-b border-white/[0.09] pb-7 md:pb-9 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/[0.09]">
              {ZOOM_EXIT_COORDINATES.map((item, idx) => (
                <div
                  key={item.index}
                  className={`py-4 first:pt-0 last:pb-0 md:py-0 ${
                    idx === 0 ? "md:pr-8" : idx === 1 ? "md:px-8" : "md:pl-8"
                  }`}
                >
                  <div className="flex items-baseline gap-2.5">
                    <span className="typography-mono text-[11px] text-[#C9A659] tabular-nums">
                      {item.index}
                    </span>
                    <span className="typography-mono text-[10px] sm:text-[10.5px] uppercase tracking-[0.16em] text-slate-400">
                      {item.label}
                    </span>
                  </div>
                  <p className="mt-2 text-sm sm:text-[15px] font-medium text-[#F0EDE8]/95 leading-snug text-pretty">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Center Asymmetric Portal Action Threshold */}
            <div className="py-8 md:py-11 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
              <div className="lg:col-span-7 space-y-2.5">
                <span className="block typography-mono text-[10px] sm:text-[10.5px] uppercase tracking-[0.18em] text-[#C9A659]">
                  {ZOOM_EXIT_COPY.eyebrow}
                </span>
                <p className="font-sans text-xl sm:text-2xl lg:text-[1.65rem] font-medium text-[#F0EDE8] leading-[1.3] tracking-[-0.02em] text-balance max-w-2xl">
                  {ZOOM_EXIT_COPY.statement}
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center lg:items-end xl:items-center lg:justify-end gap-4 sm:gap-6">
                <div
                  ref={magnetRef}
                  onPointerEnter={enableMagnet ? handleMagnetEnter : undefined}
                  onPointerMove={enableMagnet ? handleMagnetMove : undefined}
                  onPointerLeave={enableMagnet ? handleMagnetLeave : undefined}
                  className="inline-block max-w-full"
                >
                  <Button
                    to="/partnership"
                    variant="gold"
                    size="lg"
                    className={`s4-zp-gold-cta-btn ${
                      isTouchLow ? "s4-zp-low-tap-btn" : "s4-zp-spring-btn"
                    } max-w-full !px-5 sm:!px-8 text-[13.5px] sm:text-base rounded-full justify-center shrink-0`}
                    icon={<Icons.ArrowRight className="w-4 h-4 shrink-0" />}
                  >
                    {ZOOM_EXIT_COPY.primaryCta}
                  </Button>
                </div>

                {isExternalTelegram ? (
                  <a
                    href={telegramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${
                      isTouchLow ? "s4-zp-low-tap-btn" : "s4-zp-spring-btn"
                    } group inline-flex items-center gap-2 py-2 text-xs sm:text-sm font-medium text-slate-300 hover:text-[#F0EDE8] transition-colors whitespace-nowrap`}
                  >
                    <span>{ZOOM_EXIT_COPY.secondaryCta}</span>
                    <span
                      aria-hidden="true"
                      className="text-[#C9A659] transition-transform duration-300 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </a>
                ) : (
                  <Button
                    to="/contact"
                    variant="secondary"
                    size="md"
                    className="rounded-full shrink-0"
                  >
                    {ZOOM_EXIT_COPY.secondaryCta}
                  </Button>
                )}
              </div>
            </div>

            {/* Lower Full-Bleed Anodized Champagne-Gold Wordmark (Zero mask-image pointermove repaint) */}
            <div className="border-t border-white/[0.07] pt-3">
              <EngravedLifeRewardsWordmark
                enableScrollReveal={enableWordmarkScrollReveal}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(EngravedExitMonolith);
