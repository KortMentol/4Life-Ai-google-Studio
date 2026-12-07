/**
 * @module src/components/sections/PartnershipSection/SwissPillarLedger.tsx
 * @description Act III Part A of Section 4 — Unboxed 3-Column Swiss Architectural Ledger.
 * First & fresh reveal of the 3 core partnership pillars (`70+` / `−25%` / `1 на 1`) separated
 * strictly by 1px architectural hairlines (zero SaaS box-in-box cards).
 *
 * Stability & 6-Bucket Craft:
 * - Uniform upper rhythm (`lg:min-h-[164px]`) aligns all 3 `+` disclosure rails onto one crisp
 *   horizontal baseline so expanding any column's `0fr -> 1fr` accordion NEVER shifts neighbor columns.
 * - `overflow-anchor: none` protects Sticky Curtain Footer stability.
 * - Native CSS `linear()` physical springs on desktop & touch-high/med; instant 140ms `:active` on `touch-low`.
 */

import { type DeviceProfile } from "@/hooks/usePerformanceTier";
import React, { memo, useState } from "react";
import { SWISS_PILLAR_LEDGER, type PillarLedgerSpec } from "./zoomPortalData";

interface SwissPillarLedgerProps {
  profile: DeviceProfile;
}

interface PillarColumnProps {
  pillar: PillarLedgerSpec;
  colIndex: number;
  isTouchLow: boolean;
  enableScrollReveal: boolean;
}

const PillarColumn: React.FC<PillarColumnProps> = memo(
  ({ pillar, colIndex, isTouchLow, enableScrollReveal }) => {
    const [open, setOpen] = useState(false);

    const desktopPadding =
      colIndex === 0
        ? "lg:pr-8 xl:pr-10"
        : colIndex === 1
          ? "lg:px-8 xl:px-10"
          : "lg:pl-8 xl:pl-10";

    return (
      <article
        data-testid={`s4-ledger-pillar-${pillar.index}`}
        className={`flex flex-col py-8 sm:py-9 lg:py-11 ${desktopPadding} ${
          enableScrollReveal ? "s4-zp-ledger-reveal" : ""
        }`}
      >
        {/* Top Coordinate Index & Category */}
        <div className="flex items-center justify-between gap-4 pb-6 border-b border-white/[0.08] text-[10px] sm:text-[10.5px] typography-mono uppercase tracking-[0.18em] select-none">
          <div className="flex items-center gap-2.5">
            <span className="text-[#C9A659] font-medium tabular-nums">{pillar.index}</span>
            <span className="text-white/20" aria-hidden="true">
              ·
            </span>
            <span className="text-[#F0EDE8]/90">{pillar.category}</span>
          </div>
          <span className="text-slate-500 tabular-nums">{pillar.index} / 03</span>
        </div>

        {/* Monumental Champagne-Gold Metric + Unit */}
        <div className="pt-6 pb-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 tabular-nums">
          <span
            data-testid={`s4-ledger-metric-${pillar.index}`}
            className="font-sans text-4xl sm:text-5xl xl:text-[3.75rem] font-light tracking-[-0.04em] leading-none text-[#C9A659]"
          >
            {pillar.metric}
          </span>
          <span className="typography-mono text-[10px] sm:text-[10.5px] uppercase tracking-[0.15em] text-[#F0EDE8]/80">
            {pillar.metricUnit}
          </span>
        </div>

        {/* Fixed-Rhythm Upper Editorial Chamber (aligns all 3 bottom disclosure rails cleanly) */}
        <div className="space-y-3 lg:min-h-[164px]">
          <h3 className="font-sans text-xl sm:text-[1.4rem] font-semibold text-[#F0EDE8] leading-[1.2] tracking-[-0.02em] text-balance">
            {pillar.title}
          </h3>
          <p className="text-sm sm:text-[15px] text-slate-300/95 font-light leading-[1.62] text-pretty">
            {pillar.insight}
          </p>
        </div>

        {/* Interactive Layer-1.5 Proof Accordion (Pure CSS Grid 0fr -> 1fr, zero neighbor shift) */}
        <div className="mt-6 pt-4 border-t border-white/[0.08]">
          <button
            type="button"
            aria-expanded={open}
            data-testid={`s4-ledger-toggle-${pillar.index}`}
            onClick={() => setOpen((prev) => !prev)}
            className={`${
              isTouchLow ? "s4-zp-low-tap-btn" : "s4-zp-spring-btn"
            } group inline-flex items-center gap-2.5 py-1 text-left text-xs font-medium text-[#E8D39E]/90 hover:text-[#F0EDE8] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A659] rounded`}
          >
            <span
              aria-hidden="true"
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#C9A659]/45 text-[#C9A659] transition-transform duration-300"
              style={{
                transform: open ? "rotate(45deg)" : "rotate(0deg)",
              }}
            >
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path
                  d="M5 1.5V8.5M1.5 5H8.5"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span>{pillar.detailLabel}</span>
          </button>

          <div className="s4-zp-grid-accordion" data-open={open ? "true" : "false"}>
            <div className="overflow-hidden">
              <p className="pt-3 text-xs sm:text-[13px] text-slate-400 leading-[1.6] text-pretty">
                {pillar.detailText}
              </p>
            </div>
          </div>
        </div>
      </article>
    );
  },
);

PillarColumn.displayName = "PillarColumn";

const SwissPillarLedger: React.FC<SwissPillarLedgerProps> = ({ profile }) => {
  const reduced = profile.prefersReducedMotion;
  const isTouchLow = profile.bucket === "touch-low";
  const enableScrollReveal = !isTouchLow && !reduced;

  return (
    <div
      data-testid="s4-swiss-pillar-ledger"
      className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-14 md:pt-20 pb-8 md:pb-12"
      style={{ overflowAnchor: "none" }}
    >
      {/* Unboxed 3-Column Swiss Broadsheet Separated Strictly by 1px Hairlines */}
      <div className="border-y border-white/[0.11] grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.09] items-stretch">
        {SWISS_PILLAR_LEDGER.map((pillar, idx) => (
          <PillarColumn
            key={pillar.id}
            pillar={pillar}
            colIndex={idx}
            isTouchLow={isTouchLow}
            enableScrollReveal={enableScrollReveal}
          />
        ))}
      </div>
    </div>
  );
};

export default memo(SwissPillarLedger);
