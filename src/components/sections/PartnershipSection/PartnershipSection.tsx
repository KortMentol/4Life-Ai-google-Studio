/**
 * @module src/components/sections/PartnershipSection/PartnershipSection.tsx
 * @description Scene 04 — Awwwards SOTY 2026+ Z-Depth Obsidian-Gold Portal +
 * Unboxed Swiss Architectural RF Partner Scale Ledger.
 *
 * Strictly adheres to the 90/8/2 Scoped Accent Law:
 * - Clinical Obsidian (#03050a) + Editorial Gold (#B9974A / #C9A659) + Warm Cream (#F0EDE8)
 *   + subtle Royal Blue (#1644F8). ZERO Cyan mixing anywhere in Scene 04.
 * - ZERO generic AI-slop stock photos (no sterile factories, cities, or hotel desks).
 *   Uses a single Hiroshi Sugimoto–inspired optical obsidian-gold ripple plate paired with
 *   a custom real-time OGL WebGL2 specular interference shader (`GoldAbyssPortalCanvas`).
 *
 * 3-Tier PC + 3-Tier Touch Adaptive Architecture:
 * - Desktop HIGH / MEDIUM:
 *     * Act I: 270vh Z-Depth Zoom-Dive Portal (`100svh sticky`), driven 1:1 by GSAP ScrollTrigger
 *       via `computePortalDiveFrame()`. Imperatively animates aperture `clip-path`, ripple plate
 *       Z-scale, 3 concentric optical hairline rings, OGL shader `uProgress`, and 3 non-overlapping
 *       narrative acts (`01 / 02 / 03` clickable detent rail with ≥48px targets).
 *     * Act II: Unboxed 12-col architectural Scale Ledger + live Canvas 2D `PartnerConstellationCanvas`.
 * - Touch HIGH / MEDIUM (zero scroll-jacking, native 120Hz inertia):
 *     * Framed obsidian-gold ripple visual with Baseline 2026 CSS `animation-timeline: view()`
 *       (`.sda-portal-breath`) + spacious unboxed 3-act architectural broadsheet (`.sda-depth-emerge`)
 *       + crisp SVG constellation Scale Ledger.
 * - LOW Tier (PC & Touch):
 *     * Zero WebGL, zero Canvas 2D, zero `.sda-*` classes — instant Swiss Print Luxury at 60 FPS.
 */

import s4GoldRipplesImg from "@/assets/images/s4-gold-ripples-pc.webp";
import { Button, KineticHeading } from "@/components/ui";
import { useIsMobile, usePerformanceTier } from "@/hooks";
import { scrollTo as lenisScrollTo } from "@/lib/lenis";
import "@/styles/components/spatial-sections.css";
import { formatRub } from "@/utils/catalogHelpers";
import {
  PARTNER_SCALE_PRESETS,
  simulateHomePartnerScale,
  type PartnerScaleStageId,
} from "@/utils/homeExperienceData";
import { Icons } from "@/utils/icons";
import { computePortalDiveFrame, PORTAL_ACT_DETENTS } from "@/utils/spatialPortalMath";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getPalette } from "./constants";
import GoldAbyssPortalCanvas from "./GoldAbyssPortalCanvas";
import PartnerConstellationCanvas from "./PartnerConstellationCanvas";
import Ticker from "./ui/Ticker";

gsap.registerPlugin(ScrollTrigger);

interface PortalActContent {
  readonly index: string;
  readonly railLabel: string;
  readonly kicker: string;
  readonly figure: string;
  readonly figureSuffix?: string;
  readonly title: string;
  readonly body: string;
  readonly footnote: string;
}

const PORTAL_ACTS: readonly [PortalActContent, PortalActContent, PortalActContent] = [
  {
    index: "01",
    railLabel: "Результат",
    kicker: "Первый круг · Без закупок и склада дома",
    figure: "−25%",
    title: "Своё дело начинается с личного опыта, а не с продаж",
    body: "Вам не нужно хранить коробки дома или кого-то уговаривать. Вы делитесь партнёрским ID 12299550: человек сам оформляет заказ на официальном складе в Москве со скидкой 25% уже с первой упаковки, а система закрепляет рекомендацию за вами.",
    footnote: "ID 12299550 · Официальный склад РЦ 67 Москва · Доставка СДЭК в 89 регионов",
  },
  {
    index: "02",
    railLabel: "Волна",
    kicker: "Эффект волны · Экономика Life Rewards",
    figure: "до 64%",
    title: "Главная отдача приходит со второго круга рекомендаций",
    body: "В обычных продажах доход заканчивается на личной сделке. Здесь до 64% оборота возвращается партнёрам: 25% с первых заказов и 12% с повторных покупок знакомых ваших клиентов — когда рекомендация начинает работать самостоятельно.",
    footnote: "2% первый уровень · 12% второй уровень · 5% третий · премия Строителя до $800 / мес",
  },
  {
    index: "03",
    railLabel: "Опора",
    kicker: "Живая опора · Свободный ритм по РФ",
    figure: "89",
    figureSuffix: "регионов",
    title: "Готовая логистика 4Life и личный наставник с первого дня",
    body: "Партнёрство спокойно совмещается с основной профессией, семьёй или частной практикой. С вами напрямую работает Александр Тощев: проверенные схемы подбора формул, понятные ответы для клиентов и официальный вывод средств в России.",
    footnote: "Товарный бонус РЦ 67 · Самозанятость НПД 6% · Расчётный счёт ИП УСН 6%",
  },
];

const IS_TOUCH_ENV =
  typeof window !== "undefined" ? "ontouchstart" in window || navigator.maxTouchPoints > 0 : false;

export const PartnershipSection: React.FC = () => {
  const tier = usePerformanceTier();
  const isMobile = useIsMobile();
  const palette = useMemo(() => getPalette(), []);

  const isLow = tier === "low";
  const enableZPortal = !isLow && !isMobile && !IS_TOUCH_ENV;
  const enableTouchSda = !isLow && !enableZPortal;

  // Part A: Imperative Z-Depth Zoom-Dive Portal refs (0 React re-renders per scroll frame)
  const portalTrackRef = useRef<HTMLDivElement>(null);
  const apertureRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLImageElement>(null);
  const ring0Ref = useRef<HTMLDivElement>(null);
  const ring1Ref = useRef<HTMLDivElement>(null);
  const ring2Ref = useRef<HTMLDivElement>(null);
  const act0Ref = useRef<HTMLDivElement>(null);
  const act1Ref = useRef<HTMLDivElement>(null);
  const act2Ref = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<number>(0);

  const [activeActIdx, setActiveActIdx] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    if (!enableZPortal) return;
    const track = portalTrackRef.current;
    if (!track) return;

    const ringNodes = [ring0Ref.current, ring1Ref.current, ring2Ref.current];
    const actNodes = [act0Ref.current, act1Ref.current, act2Ref.current];

    const applyDiveProgress = (rawP: number) => {
      const frame = computePortalDiveFrame(rawP);
      progressRef.current = frame.progress;

      if (apertureRef.current) {
        apertureRef.current.style.clipPath = `inset(${frame.apertureInsetY}% ${frame.apertureInsetX}% ${frame.apertureInsetY}% ${frame.apertureInsetX}% round ${frame.apertureRadiusPx}px)`;
      }

      if (plateRef.current) {
        plateRef.current.style.transform = `scale(${frame.plateScale}) translateZ(0)`;
      }

      for (let i = 0; i < 3; i++) {
        const ringEl = ringNodes[i];
        const scale = frame.ringScales[i];
        const opacity = frame.ringOpacities[i];
        if (ringEl && scale !== undefined && opacity !== undefined) {
          ringEl.style.transform = `translate3d(-50%, -50%, 0) scale(${scale})`;
          ringEl.style.opacity = String(opacity);
        }
      }

      for (let i = 0; i < 3; i++) {
        const actEl = actNodes[i];
        const actState = frame.acts[i];
        if (actEl && actState) {
          actEl.style.opacity = String(actState.opacity);
          actEl.style.transform = `translate3d(0, ${actState.translateY}px, 0) scale(${actState.scale})`;
          actEl.style.pointerEvents = actState.pointerEvents;
        }
      }

      if (progressBarRef.current) {
        const sx = 0.05 + frame.progress * 0.95;
        progressBarRef.current.style.transform = `scaleX(${sx.toFixed(4)})`;
      }

      setActiveActIdx((prev) => (prev === frame.activeActIndex ? prev : frame.activeActIndex));
    };

    applyDiveProgress(0);

    const st = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => applyDiveProgress(self.progress),
    });

    return () => {
      st.kill();
    };
  }, [enableZPortal]);

  const scrollToPortalAct = useCallback((idx: 0 | 1 | 2) => {
    const track = portalTrackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const trackTop = rect.top + window.scrollY;
    const scrollable = Math.max(0, track.offsetHeight - window.innerHeight);
    const ratio = PORTAL_ACT_DETENTS[idx] ?? 0.06;
    lenisScrollTo(trackTop + scrollable * ratio, { duration: 1.05 });
  }, []);

  // Part B: Unboxed Architectural Scale Ledger state
  const [scaleValue, setScaleValue] = useState<number>(12);
  const simulation = useMemo(() => simulateHomePartnerScale(scaleValue), [scaleValue]);

  const handleSelectStage = useCallback((stageId: PartnerScaleStageId) => {
    const preset = PARTNER_SCALE_PRESETS.find((p) => p.id === stageId);
    if (preset) {
      setScaleValue(preset.defaultScale);
    }
  }, []);

  const sliderFillPercent = ((scaleValue - 3) / (24 - 3)) * 100;

  return (
    <section
      id="partnership"
      aria-label="Партнёрство 4Life в России"
      className="relative overflow-x-clip bg-[#03050a]"
    >
      {/* Calibrated Editorial Gold & Midnight Sapphire atmospheric light field (strictly ZERO Cyan) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 56% 30% at 18% 12%, rgba(185, 151, 74, 0.095), transparent 68%), radial-gradient(ellipse 48% 30% at 84% 72%, rgba(22, 68, 248, 0.075), transparent 72%)",
        }}
      />

      {/* Seamless top dissolve from Scene 03 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-32 z-[2]"
        style={{
          backgroundImage: "linear-gradient(to bottom, #03050a 0%, rgba(3,5,10,0) 100%)",
        }}
      />

      {/* Architectural Rank Ticker */}
      <div className="relative z-10 border-t border-white/[0.06]">
        <Ticker tier={tier} palette={palette} />
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          OPENING EDITORIAL STATEMENT (Serene Architectural Exhale, ≥45% open space)
         ═══════════════════════════════════════════════════════════════════════ */}
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 pt-20 md:pt-28 pb-12 md:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-end pb-12 md:pb-14 border-b border-white/[0.09]">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-8 h-px" style={{ backgroundColor: palette.gold }} aria-hidden="true" />
              <span className="typography-label" style={{ color: palette.gold }}>
                Партнёрство 4Life · Россия
              </span>
            </div>

            <KineticHeading
              as="h2"
              variant="statement"
              className="typography-h1 leading-[1.03]"
              style={{ color: palette.cream }}
            >
              Личный результат,
              <span className="block typography-editorial-italic mt-1.5 font-normal" style={{ color: palette.gold }}>
                который становится делом
              </span>
            </KineticHeading>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <p className="typography-lead text-slate-300/95 text-pretty">
              Люди чувствуют, когда вы советуете то, чем пользуетесь сами. Вы открываете близким прямой доступ к цене
              склада −25% с первой упаковки, а завод в Юте, сертификацию ЕАЭС и доставку по России берёт на себя
              компания.
            </p>

            <div className="grid grid-cols-3 gap-4 pt-5 border-t border-white/[0.09]">
              <div>
                <span
                  className="font-sans text-2xl md:text-3xl font-semibold tabular-nums tracking-tight block"
                  style={{ color: palette.cream }}
                >
                  70+
                </span>
                <span className="text-xs text-slate-400">стран работы</span>
              </div>
              <div>
                <span
                  className="font-sans text-2xl md:text-3xl font-semibold tabular-nums tracking-tight block"
                  style={{ color: palette.gold }}
                >
                  до 64%
                </span>
                <span className="text-xs text-slate-400">оборота в сеть</span>
              </div>
              <div>
                <span
                  className="font-sans text-2xl md:text-3xl font-semibold tabular-nums tracking-tight block"
                  style={{ color: palette.cream }}
                >
                  −25%
                </span>
                <span className="text-xs text-slate-400">от 1 упаковки</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          ACT I: Z-DEPTH ZOOM-DIVE PORTAL (Desktop High/Med)
          OR SWISS ARCHITECTURAL BROADSHEET (Touch & Low Tier — zero scroll-jacking)
         ═══════════════════════════════════════════════════════════════════════ */}
      {enableZPortal ? (
        <div ref={portalTrackRef} className="relative z-10 h-[270vh] w-full">
          <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center justify-center">
            {/* Expanding Architectural Aperture Frame (framed monolith -> full-bleed immersion -> graceful re-frame) */}
            <div
              ref={apertureRef}
              className="relative h-full w-full overflow-hidden bg-[#03050a]"
              style={{
                clipPath: "inset(5.5% 7.5% 5.5% 7.5% round 28px)",
                willChange: "clip-path",
              }}
            >
              {/* Layer 0: Minimalist Obsidian-Gold Ripple Optical Plate (forward Z-zoom on scroll) */}
              <img
                ref={plateRef}
                src={s4GoldRipplesImg}
                alt="Концентрические золотые волны на чёрной обсидиановой поверхности"
                width={1376}
                height={768}
                loading="eager"
                decoding="async"
                className="pointer-events-none absolute inset-0 z-[1] h-full w-full object-cover object-center opacity-75"
                style={{
                  transform: "scale(0.96) translateZ(0)",
                  willChange: "transform",
                }}
              />

              {/* Layer 1: Live OGL WebGL2 Volumetric Specular Interference Shader */}
              <GoldAbyssPortalCanvas progressRef={progressRef} />

              {/* Layer 2: Measured Radial Museum Vignette ensuring >11:1 contrast for centered typography */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[3]"
                style={{
                  backgroundImage:
                    "radial-gradient(ellipse 68% 62% at 50% 48%, rgba(3,5,10,0.68) 0%, rgba(3,5,10,0.44) 55%, rgba(3,5,10,0.88) 100%), linear-gradient(180deg, rgba(3,5,10,0.72) 0%, rgba(3,5,10,0.12) 24%, rgba(3,5,10,0.18) 74%, rgba(3,5,10,0.94) 100%)",
                }}
              />

              {/* Layer 3: Three Concentric Optical Z-Depth Hairline Rings rushing toward viewer */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[4] overflow-hidden">
                <div
                  ref={ring0Ref}
                  className="absolute left-1/2 top-1/2 h-[54vmin] w-[54vmin] rounded-full border border-[#C9A659]/35"
                  style={{ opacity: 0, willChange: "transform, opacity" }}
                />
                <div
                  ref={ring1Ref}
                  className="absolute left-1/2 top-1/2 h-[54vmin] w-[54vmin] rounded-full border border-[#F0EDE8]/25"
                  style={{ opacity: 0, willChange: "transform, opacity" }}
                />
                <div
                  ref={ring2Ref}
                  className="absolute left-1/2 top-1/2 h-[54vmin] w-[54vmin] rounded-full border border-[#B9974A]/30"
                  style={{ opacity: 0, willChange: "transform, opacity" }}
                />
              </div>

              {/* Layer 4: Subtle Top Anodized Aperture Hairline */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-px"
                style={{
                  backgroundImage:
                    "linear-gradient(90deg, transparent 10%, rgba(201,166,89,0.45) 50%, transparent 90%)",
                }}
              />

              {/* Layer 5: Three Non-Overlapping Z-Depth Narrative Acts */}
              <div className="relative z-[6] mx-auto flex h-full max-w-5xl flex-col justify-between px-8 pt-24 pb-10">
                {/* Top Minimal Telemetry Strip */}
                <div className="flex items-center justify-between text-xs border-b border-white/[0.09] pb-4">
                  <span className="typography-label" style={{ color: palette.gold }}>
                    Механика партнёрства · 4Life Евразия
                  </span>
                  <span className="typography-mono text-xs text-slate-300/80 tabular-nums">
                    Акт {PORTAL_ACTS[activeActIdx]?.index ?? "01"} / 03
                  </span>
                </div>

                {/* Centered Spatial Stage for Acts 01 / 02 / 03 */}
                <div className="relative flex-1 flex items-center justify-center my-4">
                  {PORTAL_ACTS.map((act, idx) => {
                    const actRef = idx === 0 ? act0Ref : idx === 1 ? act1Ref : act2Ref;
                    return (
                      <div
                        key={act.index}
                        ref={actRef}
                        data-portal-act={idx}
                        aria-hidden={activeActIdx !== idx}
                        className="absolute inset-x-0 mx-auto max-w-3xl text-center space-y-5"
                        style={{
                          opacity: idx === 0 ? 1 : 0,
                          pointerEvents: idx === 0 ? "auto" : "none",
                          willChange: "transform, opacity",
                        }}
                      >
                        <span className="typography-label block" style={{ color: palette.gold }}>
                          {act.index} · {act.kicker}
                        </span>

                        <div className="flex items-baseline justify-center gap-3 tabular-nums">
                          <span
                            className="font-sans text-6xl xl:text-7xl font-semibold tracking-tight leading-none"
                            style={{ color: palette.cream }}
                          >
                            {act.figure}
                          </span>
                          {act.figureSuffix && (
                            <span className="text-3xl xl:text-4xl leading-none" style={{ color: palette.gold }}>
                              <span className="typography-editorial-italic font-normal">{act.figureSuffix}</span>
                            </span>
                          )}
                        </div>

                        <h3 className="typography-h2 text-white leading-[1.12] max-w-2xl mx-auto">
                          {act.title}
                        </h3>

                        <p className="typography-lead text-slate-200/95 max-w-2xl mx-auto leading-relaxed text-pretty">
                          {act.body}
                        </p>

                        <p className="pt-4 border-t border-white/[0.12] typography-mono text-xs tracking-[0.06em] text-slate-300/85 max-w-3xl mx-auto">
                          {act.footnote}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Bottom Accessible 01 / 02 / 03 Detent Navigation Rail (≥48px click targets) */}
                <div className="space-y-3">
                  <div className="h-px w-full bg-white/[0.12] overflow-hidden">
                    <div
                      ref={progressBarRef}
                      className="h-full w-full origin-left"
                      style={{
                        transform: "scaleX(0.05)",
                        backgroundColor: palette.gold,
                        willChange: "transform",
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    {PORTAL_ACTS.map((act, idx) => {
                      const typedIdx = idx as 0 | 1 | 2;
                      const isActive = activeActIdx === typedIdx;
                      return (
                        <button
                          key={act.index}
                          type="button"
                          onClick={() => scrollToPortalAct(typedIdx)}
                          aria-current={isActive ? "step" : undefined}
                          className="group min-h-[48px] flex items-center justify-center sm:justify-start gap-3 text-left transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B9974A]"
                        >
                          <span
                            className="typography-mono text-xs font-medium tabular-nums transition-colors duration-200"
                            style={{ color: isActive ? palette.gold : "rgba(240,237,232,0.42)" }}
                          >
                            {act.index}
                          </span>
                          <span
                            className="text-sm font-medium transition-colors duration-200"
                            style={{ color: isActive ? palette.cream : "rgba(240,237,232,0.5)" }}
                          >
                            {act.railLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Touch High/Med (Baseline 2026 CSS View Timeline) & Low Tier (Instant Swiss Print Luxury) */
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 pb-16 space-y-12">
          {/* Unboxed Full-Width Obsidian-Gold Ripple Horizon Plate */}
          <div className="relative overflow-hidden rounded-[1.5rem] border border-[#B9974A]/20 bg-[#050811] aspect-[16/10] sm:aspect-[21/9]">
            <img
              src={s4GoldRipplesImg}
              alt="Концентрические золотые волны на чёрной обсидиановой поверхности"
              width={1376}
              height={768}
              loading="lazy"
              decoding="async"
              className={`h-full w-full object-cover object-center opacity-85 ${
                enableTouchSda ? "sda-portal-breath" : ""
              }`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  "linear-gradient(180deg, rgba(3,5,10,0.18) 0%, rgba(3,5,10,0.1) 48%, rgba(3,5,10,0.88) 100%)",
              }}
            />
            <div className="absolute bottom-4 left-5 right-5 flex items-baseline justify-between gap-4">
              <span className="typography-label" style={{ color: palette.gold }}>
                От личного результата — к системе
              </span>
              <span className="typography-mono text-xs tabular-nums text-slate-300/85">01 — 03</span>
            </div>
          </div>

          {/* Unboxed Swiss Architectural Broadsheet (3 chapters divided purely by 1px hairlines) */}
          <div className="border-y border-white/[0.09] divide-y divide-white/[0.09]">
            {PORTAL_ACTS.map((act) => (
              <article
                key={act.index}
                className={`py-9 sm:py-11 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-10 items-baseline ${
                  enableTouchSda ? "sda-depth-emerge" : ""
                }`}
              >
                <div className="md:col-span-4 space-y-2">
                  <span className="typography-label block" style={{ color: palette.gold }}>
                    {act.index} · {act.railLabel}
                  </span>
                  <div className="flex items-baseline gap-2.5 tabular-nums">
                    <span
                      className="font-sans text-4xl sm:text-5xl font-semibold tracking-tight leading-none"
                      style={{ color: palette.cream }}
                    >
                      {act.figure}
                    </span>
                    {act.figureSuffix && (
                      <span className="text-2xl leading-none" style={{ color: palette.gold }}>
                        <span className="typography-editorial-italic font-normal">{act.figureSuffix}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="md:col-span-8 space-y-3.5 min-w-0">
                  <h3 className="typography-h3 text-white leading-snug">{act.title}</h3>
                  <p className="typography-body text-slate-300/95 leading-relaxed text-pretty">{act.body}</p>
                  <p className="pt-3 border-t border-white/[0.07] typography-mono text-[11px] leading-relaxed text-slate-400">
                    {act.footnote}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          ACT II: UNBOXED ARCHITECTURAL RF PARTNER SCALE LEDGER
          (Zero nested box-in-box cages — pure Swiss hairlines + live constellation)
         ═══════════════════════════════════════════════════════════════════════ */}
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 pt-12 md:pt-24 pb-24 md:pb-36">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-14">
          <div className="space-y-3 max-w-2xl">
            <span className="typography-label block" style={{ color: palette.gold }}>
              Живая модель масштаба · РФ
            </span>
            <h3 className="typography-h2 text-white">
              Посмотрите, как растёт структура{" "}
              <span className="typography-editorial-italic font-normal" style={{ color: palette.gold }}>
                и вознаграждение
              </span>
            </h3>
          </div>
          <p className="text-sm sm:text-base text-slate-400 max-w-md text-pretty leading-relaxed">
            Двигайте масштаб — расчёт идёт по действующему плану 4Life Евразия и показывает живую динамику трёх
            уровней рекомендаций.
          </p>
        </div>

        {/* Full-Width Unboxed Swiss Architectural Split (border-y + divide-x, zero card cages) */}
        <div className="border-y border-white/[0.1] grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.09]">
          {/* Left 6 cols: Monumental Economic Readout + Tactile Controls */}
          <div className="lg:col-span-6 py-8 sm:py-10 lg:py-12 lg:pr-12 flex flex-col justify-between gap-9 min-w-0">
            <div className="space-y-8">
              {/* Hairline 3-Stage Preset Selector (Width-Invariant, ≥48px targets, Zero Pills) */}
              <div
                role="tablist"
                aria-label="Сценарий масштаба партнёрства"
                className="grid grid-cols-3 border-b border-white/[0.09]"
              >
                {PARTNER_SCALE_PRESETS.map((preset) => {
                  const isActive = simulation.stageId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectStage(preset.id)}
                      data-partner-stage={preset.id}
                      className="relative min-h-[50px] px-2 pb-3 pt-2 text-center transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B9974A] active:scale-[0.98]"
                      style={{ color: isActive ? palette.cream : "rgba(148,163,184,0.78)" }}
                    >
                      <span className="sm:hidden block text-xs font-medium whitespace-nowrap">
                        {preset.shortLabel}
                      </span>
                      <span className="hidden sm:block text-sm font-medium whitespace-nowrap">
                        {preset.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-2 bottom-0 h-[2px] transition-opacity duration-200"
                        style={{
                          backgroundColor: palette.gold,
                          opacity: isActive ? 1 : 0,
                        }}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Monumental Unboxed Tabular Monthly Readout */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <span className="text-xs sm:text-sm text-slate-400">Ориентировочный бонус в месяц</span>
                  <span
                    className="typography-mono text-[11px] tracking-[0.12em] uppercase"
                    style={{ color: palette.gold }}
                  >
                    {simulation.russianRankTitle}
                  </span>
                </div>

                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 tabular-nums">
                  <span
                    data-partner-rub-output="true"
                    className="font-sans text-4xl sm:text-5xl font-semibold tracking-tight leading-none"
                    style={{ color: palette.cream }}
                  >
                    ≈ {formatRub(simulation.economics.totalEstimatedRub)}
                  </span>
                  <span className="typography-mono text-sm text-slate-400">
                    (${simulation.economics.totalEstimatedUsd.toLocaleString("ru-RU")})
                  </span>
                </div>
              </div>

              {/* Tactile 48px-tall Continuous Scale Scrubber */}
              <div className="space-y-3 pt-2">
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor="home-partner-scale-slider" className="text-sm font-medium text-slate-200">
                    Активный масштаб структуры
                  </label>
                  <span
                    className="typography-mono text-sm font-semibold tabular-nums"
                    style={{ color: palette.gold }}
                  >
                    {simulation.totalActivePeople} чел. в 3 уровнях
                  </span>
                </div>

                <div className="relative flex items-center min-h-[48px]">
                  <div className="pointer-events-none absolute inset-x-0 h-[2px] bg-white/[0.12] overflow-hidden">
                    <div
                      className="h-full"
                      style={{
                        width: `${sliderFillPercent}%`,
                        backgroundImage: `linear-gradient(90deg, ${palette.gold}, #F0EDE8)`,
                      }}
                    />
                  </div>
                  <input
                    id="home-partner-scale-slider"
                    data-partner-slider="true"
                    type="range"
                    min={3}
                    max={24}
                    step={1}
                    value={scaleValue}
                    onChange={(e) => setScaleValue(Number(e.target.value))}
                    aria-label="Активный масштаб партнёрской структуры"
                    className="relative z-10 w-full h-12 appearance-none bg-transparent cursor-pointer accent-[#C9A659]"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/[0.07] tabular-nums">
                  <div>
                    <span className="block text-[11px] text-slate-400 whitespace-nowrap">1-й уровень</span>
                    <span className="typography-mono text-sm text-white font-medium whitespace-nowrap">
                      {simulation.level1Count} чел.
                    </span>
                  </div>
                  <div className="text-center">
                    <span className="block text-[11px] text-slate-400 whitespace-nowrap">2-й уровень</span>
                    <span className="typography-mono text-sm font-medium whitespace-nowrap" style={{ color: palette.gold }}>
                      {simulation.level2Count} чел.
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[11px] text-slate-400 whitespace-nowrap">3-й уровень</span>
                    <span className="typography-mono text-sm text-white font-medium whitespace-nowrap">
                      {simulation.level3Count} чел.
                    </span>
                  </div>
                </div>
              </div>

              {/* Plain-Russian Economic Context & Official RF Payouts */}
              <div className="space-y-2.5 pt-5 border-t border-white/[0.08] text-sm">
                <p className="text-slate-100 font-medium text-pretty">{simulation.builderBonusNote}</p>
                <p className="text-slate-400 text-pretty">{simulation.payoutFormat}</p>
                <p className="pt-1 text-slate-300/90 leading-relaxed text-pretty">{simulation.humanSummary}</p>
              </div>
            </div>

            <div className="pt-2">
              <Button
                to="/partnership"
                variant="primary"
                size="lg"
                className="justify-center rounded-full btn-special-fill w-full sm:w-auto min-h-[52px]"
                style={
                  {
                    "--btn-fill-1": palette.gold,
                    "--btn-fill-2": palette.blue,
                  } as React.CSSProperties
                }
                icon={<Icons.ArrowRight className="w-5 h-5" />}
              >
                Подробный калькулятор и условия
              </Button>
            </div>
          </div>

          {/* Right 6 cols: Open Obsidian Orbital Constellation Stage */}
          <div className="lg:col-span-6 py-8 sm:py-10 lg:py-12 lg:pl-12 flex flex-col justify-between gap-6 min-w-0">
            <div className="flex items-center justify-between gap-4 text-xs">
              <span className="typography-label" style={{ color: palette.gold }}>
                Орбитальная схема уровней
              </span>
              <span className="typography-mono text-xs text-slate-400 tabular-nums">2% · 12% · 5%</span>
            </div>

            <PartnerConstellationCanvas
              level1Count={simulation.level1Count}
              level2Count={simulation.level2Count}
              level3Count={simulation.level3Count}
              builderBonusTier={simulation.economics.builderBonusTier}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-white/[0.08] text-xs">
              <div>
                <span className="block typography-mono text-[10px] uppercase tracking-[0.12em] text-slate-400">
                  1-й уровень · 2% + 25%
                </span>
                <span className="text-slate-200 font-medium">Первые и повторные заказы</span>
              </div>
              <div>
                <span
                  className="block typography-mono text-[10px] uppercase tracking-[0.12em]"
                  style={{ color: palette.gold }}
                >
                  2-й уровень · 12%
                </span>
                <span className="text-slate-200 font-medium">Ключевой мультипликатор</span>
              </div>
              <div>
                <span className="block typography-mono text-[10px] uppercase tracking-[0.12em] text-blue-300/85">
                  3-й уровень · 5%
                </span>
                <span className="text-slate-200 font-medium">Глубина и премия до $800</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Seamless 180px bottom dissolve into pure Clinical Obsidian (#03050a) -> 0px seam with Scene 05 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-44 z-[2]"
        style={{
          backgroundImage: "linear-gradient(to top, #03050a 0%, rgba(3,5,10,0.86) 40%, rgba(3,5,10,0) 100%)",
        }}
      />
    </section>
  );
};

export default memo(PartnershipSection);
