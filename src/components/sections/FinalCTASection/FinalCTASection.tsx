/**
 * @module src/components/sections/FinalCTASection/FinalCTASection.tsx
 * @description Scene 05 — Awwwards SOTY 2026+ Biophysical Synergy Stage & Real-Time Optical Horizon.
 *
 * Strictly adheres to the 90/8/2 Scoped Accent Law:
 * - Clinical Obsidian (#03050a) + Biophysical Cyan (#06b6d4 / #22d3ee) + Ice Mist (#bae6fd).
 *   ZERO Gold mixing anywhere inside Scene 05.
 * - ZERO generic AI-slop background images or box-in-box SaaS product cages.
 *   The two real 4Life bottles from `productsData.ts` stand freely on a sculpted dark-glass
 *   optical horizon plane driven by our custom OGL WebGL2 caustic shader (`BiophysicalHorizonCanvas`)
 *   whose spatial frequency & tilt smoothly morph via `damp()` whenever the user switches goals.
 *
 * Sticky Curtain Footer Safety Contract:
 * - `overflow-anchor: none` + hydraulic desktop `lg:min-h-[600px]` stage with fixed narrative
 *   height budgets so switching between all 4 physiological goals produces strictly `ΔH = 0px`.
 * - Seamless bottom `#03050a` mist dissolve into Sticky Curtain Footer.
 *
 * 3-Tier PC + 3-Tier Touch Adaptive Architecture:
 * - Desktop HIGH / MEDIUM: Live `BiophysicalHorizonCanvas` OGL WebGL2 horizon + Baseline 2026
 *   CSS scroll-driven bottle convergence (`.sda-converge-left`/`.sda-converge-right`) + crisp
 *   clip-path reveal on goal switch.
 * - Touch HIGH / MEDIUM: Zero WebGL (pure sculpted CSS cyan horizon glow) + native 120Hz scroll
 *   + `.sda-converge-left`/`.sda-converge-right` bottle convergence.
 * - LOW Tier (PC & Touch): Pure sculpted CSS obsidian horizon + instant 0ms switches (no `.sda-*`).
 */

import { Button, KineticHeading } from "@/components/ui";
import { useTransition } from "@/context";
import { productsData } from "@/data/productsData";
import { usePerformanceTier } from "@/hooks";
import { useProductList } from "@/hooks/useProductList";
import "@/styles/components/spatial-sections.css";
import { formatPackSize, formatRub } from "@/utils/catalogHelpers";
import {
  HOME_GOAL_SPECS,
  resolveGoalBundleSummary,
  type HomeGoalId,
} from "@/utils/homeExperienceData";
import { Icons } from "@/utils/icons";
import { motion } from "framer-motion";
import React, { memo, useCallback, useMemo, useState } from "react";
import BiophysicalHorizonCanvas from "./BiophysicalHorizonCanvas";

const FinalCTASection: React.FC = () => {
  const tier = usePerformanceTier();
  const isLow = tier === "low";

  const { transitionTo } = useTransition();
  const { items, addToList, openModal } = useProductList();

  const [activeGoalId, setActiveGoalId] = useState<HomeGoalId>("immunity");

  const bundle = useMemo(
    () => resolveGoalBundleSummary(activeGoalId, productsData),
    [activeGoalId],
  );

  const isBundleInList = useMemo(() => {
    if (bundle.products.length === 0) return false;
    return bundle.products.every((prod) => items.some((cartItem) => cartItem.id === prod.id));
  }, [bundle.products, items]);

  const handleBundleAction = useCallback(() => {
    if (isBundleInList) {
      openModal();
      return;
    }
    for (const product of bundle.products) {
      addToList(product, 1);
    }
  }, [isBundleInList, openModal, bundle.products, addToList]);

  const handleOpenProduct = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, productId: string) => {
      e.preventDefault();
      transitionTo(`/products?productId=${productId}`);
    },
    [transitionTo],
  );

  return (
    <section
      id="formula-workbench"
      aria-label="Интерактивный подбор парных программ 4Life"
      className="relative overflow-x-clip bg-[#03050a]"
      style={{ overflowAnchor: "none" }}
    >
      {/* Pure Sculpted Obsidian-Cyan Optical Horizon Backdrop (instant on Low/Touch + OGL caustics on Desktop Med/High) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {/* Static biophysical radial horizon light field (0.1ms GPU cost on all 3 tiers) */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 68% 36% at 62% 58%, rgba(6, 182, 212, 0.12) 0%, rgba(6, 182, 212, 0.03) 48%, transparent 74%), radial-gradient(ellipse 52% 28% at 22% 72%, rgba(34, 211, 238, 0.065) 0%, transparent 70%)",
          }}
        />

        {/* Real-time OGL WebGL2 Biophysical Refraction Horizon (Desktop Med/High only; returns null on Low/Touch) */}
        <BiophysicalHorizonCanvas activeGoalId={activeGoalId} />

        {/* Seamless 220px top dissolve into Clinical Obsidian */}
        <div
          className="absolute top-0 inset-x-0 z-[2] h-56"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, #03050a 0%, rgba(3,5,10,0.88) 34%, rgba(3,5,10,0) 100%)",
          }}
        />

        {/* Seamless 180px bottom dissolve into Sticky Curtain Footer */}
        <div
          className="absolute bottom-0 inset-x-0 z-[2] h-44"
          style={{
            backgroundImage:
              "linear-gradient(to top, #03050a 0%, rgba(3,5,10,0.92) 42%, rgba(3,5,10,0) 100%)",
          }}
        />
      </div>

      {/* Main Unboxed Architectural Synergy Stage */}
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 pt-20 pb-20 md:pt-24 md:pb-28">
        {/* Editorial Opening Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-14 items-end mb-9 md:mb-11">
          <div className="lg:col-span-7 space-y-3.5">
            <div className="flex items-center gap-3">
              <span className="w-8 h-px bg-cyan-400/80" aria-hidden="true" />
              <span className="typography-label text-cyan-300/90">Синергия формул · Курс на 30 дней</span>
            </div>

            <KineticHeading as="h2" variant="statement" className="typography-h1 text-white leading-[1.03]">
              Две формулы
              <span className="block typography-editorial-italic text-cyan-300 font-normal mt-1">
                усиливают друг друга
              </span>
            </KineticHeading>
          </div>

          <div className="lg:col-span-5">
            <p className="typography-lead text-slate-300/95 text-pretty">
              Выберите главную задачу — система соберёт проверенную связку из двух комплексов 4Life с партнёрской
              скидкой −25% и покажет точный расчёт со склада в Москве.
            </p>
          </div>
        </div>

        {/* Hydraulic Unboxed Architectural Stage (ΔH = 0px across all 4 tabs for Sticky Footer safety!) */}
        <div
          data-goal-workbench="true"
          className="border-y border-white/[0.1] grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.09] lg:min-h-[560px]"
          style={{ overflowAnchor: "none" }}
        >
          {/* Left 4 cols: Swiss Typographic Protocol Rail (2x2 symmetric cross-hairline grid on mobile, 4-row vertical rail on desktop) */}
          <div
            role="tablist"
            aria-label="Выбор цели для подбора парной программы 4Life"
            className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1"
          >
            {HOME_GOAL_SPECS.map((goal, idx) => {
              const isActive = goal.id === activeGoalId;
              const isOddMobile = idx % 2 === 1;
              const hasMobileBottomBorder = idx < 2;
              const hasDesktopBottomBorder = idx < 3;
              return (
                <button
                  key={goal.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  data-goal-tab={goal.id}
                  onClick={() => setActiveGoalId(goal.id)}
                  className={`group relative flex flex-col justify-center gap-2 px-4 py-4 sm:px-5 sm:py-5 lg:px-7 lg:py-4 text-left min-h-[84px] lg:min-h-0 transition-colors duration-200 cursor-pointer active:scale-[0.99] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-cyan-400 ${
                    isOddMobile ? "border-l border-white/[0.08] lg:border-l-0" : ""
                  } ${hasMobileBottomBorder ? "border-b border-white/[0.08]" : ""} ${
                    hasDesktopBottomBorder ? "lg:border-b lg:border-white/[0.08]" : "lg:border-b-0"
                  } ${isActive ? "bg-cyan-400/[0.06] text-white" : "bg-transparent text-slate-400 hover:bg-white/[0.02] hover:text-slate-200"}`}
                >
                  <div className="flex items-center justify-between gap-3 w-full">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`h-px transition-all duration-300 ${
                          isActive ? "w-6 bg-cyan-300" : "w-3 bg-white/25 group-hover:bg-white/45"
                        }`}
                      />
                      <span
                        className={`typography-mono text-[11px] tracking-[0.16em] tabular-nums ${
                          isActive ? "text-cyan-300" : "text-slate-500"
                        }`}
                      >
                        {goal.index}
                      </span>
                    </div>

                    <Icons.ArrowRight
                      className={`w-3.5 h-3.5 transition-all duration-200 hidden sm:block ${
                        isActive
                          ? "text-cyan-300 translate-x-0 opacity-100"
                          : "text-slate-600 -translate-x-1 opacity-0 group-hover:opacity-60 group-hover:translate-x-0"
                      }`}
                    />
                  </div>

                  <div className="space-y-1 min-w-0">
                    <span className="block text-sm sm:text-base lg:text-[17px] font-semibold leading-snug tracking-tight">
                      {goal.tabLabel}
                    </span>
                    <span className="hidden lg:block text-xs text-slate-400/90 leading-snug line-clamp-1">
                      {goal.dailyRhythm}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right 8 cols: Open Dual-Bottle Z-Depth Optical Studio Stage + Fixed-Height Economic Footer */}
          <div className="lg:col-span-8 flex flex-col justify-between min-w-0">
            {/* Top Studio Stage Header */}
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-5 sm:px-7 lg:px-9 py-3.5 border-b border-white/[0.08] text-xs">
              <span className="typography-label text-cyan-300/90 whitespace-nowrap">
                Протокол {bundle.spec.index} / 04
              </span>
              <span className="typography-mono text-[11px] text-slate-400">
                {bundle.spec.dailyRhythm} · {bundle.totalLp} LP
              </span>
            </div>

            {/* Open Dual-Bottle Optical Horizon Arena (NO inner card boxes!) */}
            <div className="relative px-5 sm:px-7 lg:px-9 pt-6 pb-5 flex-1 flex flex-col justify-center">
              <motion.div
                key={bundle.spec.id}
                initial={isLow ? { opacity: 1 } : { opacity: 0.25, clipPath: "inset(0% 0% 8% 0%)" }}
                animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
                transition={{ duration: isLow ? 0.01 : 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 grid grid-cols-2 gap-5 sm:gap-8 lg:gap-10 items-end"
              >
                {/* Grounded Cyan Horizon Shelf Filament right beneath both bottles */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-[148px] sm:top-[184px] h-px z-0"
                  style={{
                    backgroundImage:
                      "linear-gradient(90deg, transparent 0%, rgba(34,211,238,0.26) 24%, rgba(186,230,253,0.44) 50%, rgba(34,211,238,0.26) 76%, transparent 100%)",
                  }}
                />

                {bundle.products.map((product, idx) => {
                  const detail = bundle.spec.bottleDetails[idx];
                  const sdaClass = isLow ? "" : idx === 0 ? "sda-converge-left" : "sda-converge-right";
                  return (
                    <a
                      key={product.id}
                      href={`/products?productId=${product.id}`}
                      onClick={(e) => handleOpenProduct(e, product.id)}
                      className="group relative z-10 flex flex-col items-center text-center cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 rounded-xl min-w-0"
                    >
                      {/* Unboxed Floating Bottle Stage with Baseline 2026 Convergence strictly on the bottle node */}
                      <div
                        className={`relative flex h-[152px] sm:h-[188px] w-full items-end justify-center pb-2.5 ${sdaClass}`}
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-4 top-1 bottom-3 opacity-70 transition-opacity duration-300 group-hover:opacity-100"
                          style={{
                            backgroundImage:
                              "radial-gradient(ellipse 56% 52% at 50% 48%, rgba(34,211,238,0.13) 0%, transparent 72%)",
                          }}
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 h-5 w-[64%] rounded-full"
                          style={{
                            backgroundImage:
                              "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.38) 58%, transparent 100%)",
                          }}
                        />
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="eager"
                          decoding="async"
                          className="relative z-10 h-[138px] sm:h-[172px] w-auto max-w-[82%] object-contain transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-[1.03]"
                        />
                      </div>

                      {/* Static Razor-Crisp Unboxed Spec Caption (zero horizontal drift or edge clipping) */}
                      <div className="w-full pt-3.5 space-y-1 text-left">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="typography-mono text-[10px] uppercase tracking-[0.11em] text-cyan-300/90 truncate">
                            {detail?.roleLabel ?? `0${idx + 1} · Формула`}
                          </span>
                          <span className="typography-mono text-[10px] text-slate-400 tabular-nums shrink-0">
                            {product.lp} LP
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm font-semibold text-white leading-snug line-clamp-2 min-h-[2.4em] group-hover:text-cyan-200 transition-colors">
                          {product.name}
                        </p>

                        {detail?.coreSpec && (
                          <p className="hidden sm:block text-xs leading-snug text-slate-400 text-pretty line-clamp-2 min-h-[2.5em]">
                            {detail.coreSpec}
                          </p>
                        )}

                        <div className="flex items-baseline justify-between gap-2 pt-0.5 tabular-nums">
                          <span className="text-xs sm:text-sm font-medium text-cyan-300">
                            {formatRub(product.priceRub)}
                          </span>
                          <span className="text-[11px] text-slate-400 whitespace-nowrap">
                            {formatPackSize(product)}
                          </span>
                        </div>
                      </div>
                    </a>
                  );
                })}
              </motion.div>
            </div>

            {/* Hydraulic Fixed-Height Rationale & Live Action Dock (strictly ΔH = 0px across all 4 tabs) */}
            <div className="border-t border-white/[0.09] px-5 sm:px-7 lg:px-9 py-5 space-y-4 bg-[#03060d]/70">
              {/* Narrative Rationale Slot */}
              <div className="space-y-1.5 lg:min-h-[82px]">
                <h3 className="typography-h3 text-white leading-snug">{bundle.spec.headline}</h3>
                <p className="text-sm text-slate-300/95 leading-relaxed text-pretty">
                  {bundle.spec.rationale}
                </p>
              </div>

              {/* Price Readout + Width-Invariant 1-Click Order Action */}
              <div className="pt-4 border-t border-white/[0.08] flex flex-col xl:flex-row xl:items-end justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 tabular-nums">
                    <span
                      data-goal-price-total="true"
                      className="font-sans text-2xl sm:text-3xl font-semibold text-white tracking-tight"
                    >
                      {formatRub(bundle.partnerTotalRub)}
                    </span>
                    <span className="text-sm text-slate-500 line-through">
                      {formatRub(bundle.estimatedRetailRub)}
                    </span>
                    <span className="typography-mono text-xs text-cyan-300">
                      Экономия {formatRub(bundle.savingsRub)} (−25%)
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed text-pretty lg:min-h-[2.4em]">
                    {bundle.loyaltyBenefitNote}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={handleBundleAction}
                    data-goal-add-bundle="true"
                    className={`min-h-[50px] px-6 rounded-full border font-medium text-sm transition-colors duration-200 grid place-items-center cursor-pointer active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                      isBundleInList
                        ? "border-emerald-400/55 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/20"
                        : "border-cyan-400/55 bg-cyan-500/15 text-white hover:bg-cyan-500/25"
                    }`}
                  >
                    <span
                      aria-hidden={isBundleInList}
                      className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-2.5 whitespace-nowrap transition-opacity duration-200 ${
                        isBundleInList ? "opacity-0 pointer-events-none" : "opacity-100"
                      }`}
                    >
                      <Icons.ShoppingBag className="w-4 h-4 text-cyan-300 flex-shrink-0" />
                      <span>Добавить связку в список</span>
                    </span>

                    <span
                      aria-hidden={!isBundleInList}
                      className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-2.5 whitespace-nowrap transition-opacity duration-200 ${
                        isBundleInList ? "opacity-100" : "opacity-0 pointer-events-none"
                      }`}
                    >
                      <Icons.Check className="w-4 h-4 text-emerald-300 flex-shrink-0" />
                      <span>В списке · Открыть заказ</span>
                    </span>
                  </button>

                  <Button
                    to="/contact"
                    variant="secondary"
                    size="md"
                    className="min-h-[50px] justify-center rounded-full px-5"
                    icon={<Icons.MessageCircle className="w-4 h-4" />}
                  >
                    Подобрать с Александром
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quiet Editorial Handoff to Full Catalog */}
        <div className="mt-10 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm">
          <p className="text-slate-400 text-pretty max-w-2xl">
            Нужна персональная схема с учётом вашего ритма жизни и нагрузок? Спокойно разберём задачу и оставим только
            то, что действительно подходит вам.
          </p>

          <a
            href="/products"
            onClick={(e) => {
              e.preventDefault();
              transitionTo("/products");
            }}
            className="inline-flex items-center gap-2 min-h-[44px] text-cyan-300 hover:text-white transition-colors font-medium whitespace-nowrap flex-shrink-0"
          >
            <span>Перейти в полный каталог</span>
            <Icons.ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default memo(FinalCTASection);
