/**
 * @module src/components/sections/HomeHero/HomeHeroSection.tsx
 * @description Section 1 — 2026+ Awwwards SOTY "Open Optical Stage" Hero for HomePage.
 *
 * Design & Craft Architecture:
 * - Unobstructed Cinema Centerpiece: Leaves the center/upper ~55% of the viewport open air so the
 *   3D luminous crystal sculpture in the ambient video breathes like a luxury film opening.
 * - Asymmetric Lower-Third Editorial Composition:
 *     * Bottom-Left (lg:col-span-7): Calm eyebrow + monumental left-aligned Manrope display H1
 *       with refined ice-silver Cormorant Garamond Italic nuance (never loud neon cyan).
 *     * Bottom-Right (lg:col-span-5): Single clear, human 2-line intrigue sentence (zero warehouse/
 *       SDEC/Honest-Sign brochure dump) + clear 1-primary-action hierarchy.
 * - Zero-Paint Interactive Optical Depth (High Desktop only):
 *     * Self-stopping RAF with Hz-independent `damp()` shifts the background aperture (±10px) and
 *       glides a pre-baked static radial studio caustic via GPU `translate3d` (0% idle CPU/GPU).
 * - 3-Tier + Touch Discipline:
 *     * High Desktop: smooth video + optical depth parallax + caustic light + O(N) BioFieldCanvas
 *     * Medium Desktop: smooth video + scroll parallax + light BioFieldCanvas (zero pointer loop)
 *     * Low / Mobile / Touch: crisp responsive photography, zero canvas, zero scroll-jacking, 100svh.
 */

import heroBgMobile from "@/assets/images/backgrounds/HomePage/bg-hero-Mobile.webp";
import heroBgPC from "@/assets/images/backgrounds/HomePage/bg-hero-PC.webp";
import { why4LifeVideo } from "@/assets/mediaAssets";
import { PageEntrance } from "@/components/transitions/PageEntrance";
import { Button } from "@/components/ui";
import { useDeviceProfile, useEffectsDebug, useIsMobile } from "@/hooks";
import { scrollTo as lenisScrollTo } from "@/lib/lenis";
import { damp } from "@/utils/homeExperienceData";
import { markHomeWarmupReady } from "@/utils/homeWarmupBarrier";
import { Icons } from "@/utils/icons";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import BioFieldCanvas from "./BioFieldCanvas";

gsap.registerPlugin(ScrollTrigger);

const HomeHeroSection: React.FC = () => {
  const { tier, inputClass, prefersReducedMotion, saveData: saveDataEnabled } = useDeviceProfile();
  const isMobile = useIsMobile();
  const efxFlags = useEffectsDebug();

  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaScrollRef = useRef<HTMLDivElement>(null);
  const stageScrollRef = useRef<HTMLDivElement>(null);
  const apertureShiftRef = useRef<HTMLDivElement>(null);
  const causticOrbRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLSpanElement>(null);

  const [isVideoReady, setIsVideoReady] = useState(false);
  const [isHeroInView, setIsHeroInView] = useState(true);

  const isLow = tier === "low";
  const isTouchEnv = inputClass === "touch";
  const shouldPlayVideo = !isMobile && !isTouchEnv && !isLow && !prefersReducedMotion && !saveDataEnabled;
  const isHighDesktop = tier === "high" && !isMobile && !isTouchEnv && !prefersReducedMotion;
  const shouldScrollParallax = !isLow && !isTouchEnv && !prefersReducedMotion && efxFlags.heroScrollAnimation;
  const shouldDriftPoster = !isLow && !isTouchEnv && !prefersReducedMotion && isHeroInView && (!shouldPlayVideo || !isVideoReady);

  // Sync hero scroll parallax 1:1 with Lenis via GSAP ScrollTrigger (0 frames phase lag in Firefox & Chrome)
  useEffect(() => {
    const section = sectionRef.current;
    const mediaEl = mediaScrollRef.current;
    const stageEl = stageScrollRef.current;
    if (!section || !mediaEl || !stageEl) return;

    if (!shouldScrollParallax) {
      gsap.set([mediaEl, stageEl], { clearProps: "transform,opacity" });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        mediaEl,
        { yPercent: 0, scale: 1 },
        {
          yPercent: 12,
          scale: 1.06,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );

      // Zero y-transform on readable Hero text (eliminates Firefox WebRender subpixel glyph snapping on Lenis tail)
      gsap.fromTo(
        stageEl,
        { opacity: 1 },
        {
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "78% top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    }, section);

    return () => ctx.revert();
  }, [shouldScrollParallax]);

  // Reset video ready flag when video unmounts (e.g. tier switch to low / mobile resize)
  useEffect(() => {
    if (!shouldPlayVideo) {
      setIsVideoReady(false);
      markHomeWarmupReady("heroVideo");
      return;
    }
    const video = videoRef.current;
    if (video && video.readyState >= 2) {
      setIsVideoReady(true);
      markHomeWarmupReady("heroVideo");
      const win = window as Window & { __heroVideoReady?: boolean };
      if (!win.__heroVideoReady) {
        win.__heroVideoReady = true;
        window.dispatchEvent(new CustomEvent("hero-video-ready"));
      }
    }
  }, [shouldPlayVideo]);

  // Pre-fire 220px IntersectionObserver: 0% off-screen GPU/CPU decode + seamless pre-wake before re-entry
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const inView = entry.isIntersecting;
        if (isTouchEnv) {
          if (scrollCueRef.current) {
            scrollCueRef.current.dataset.paused = inView ? "false" : "true";
          }
          return;
        }
        setIsHeroInView((prev) => (prev === inView ? prev : inView));

        const video = videoRef.current;
        if (!shouldPlayVideo || !video) return;

        if (inView) {
          const playPromise = video.play();
          if (playPromise) {
            playPromise.catch(() => {
              /* autoplay restricted — poster remains visible */
            });
          }
        } else {
          video.pause();
        }
      },
      { threshold: 0, rootMargin: "220px 0px 220px 0px" },
    );

    io.observe(section);
    return () => {
      io.disconnect();
      videoRef.current?.pause();
    };
  }, [shouldPlayVideo, isTouchEnv]);

  // High Desktop only: self-stopping Hz-independent spatial optical depth + zero-paint caustic orb
  useEffect(() => {
    if (!isHighDesktop) return;
    const section = sectionRef.current;
    if (!section) return;

    let rect = section.getBoundingClientRect();
    let enterScrollY = window.scrollY;
    let targetNx = 0;
    let targetNy = 0;
    let curNx = 0;
    let curNy = 0;
    let targetOrbX = rect.width * 0.5;
    let targetOrbY = rect.height * 0.42;
    let curOrbX = targetOrbX;
    let curOrbY = targetOrbY;
    let targetOrbOpacity = 0;
    let curOrbOpacity = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const updateRect = () => {
      rect = section.getBoundingClientRect();
      enterScrollY = window.scrollY;
    };

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      curNx = damp(curNx, targetNx, 4.5, dt);
      curNy = damp(curNy, targetNy, 4.5, dt);
      curOrbX = damp(curOrbX, targetOrbX, 5.5, dt);
      curOrbY = damp(curOrbY, targetOrbY, 5.5, dt);
      curOrbOpacity = damp(curOrbOpacity, targetOrbOpacity, 4.0, dt);

      if (apertureShiftRef.current) {
        const tx = (-curNx * 16).toFixed(2);
        const ty = (-curNy * 11).toFixed(2);
        apertureShiftRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(1.035)`;
      }

      if (causticOrbRef.current) {
        const ox = (curOrbX - 280).toFixed(1);
        const oy = (curOrbY - 280).toFixed(1);
        causticOrbRef.current.style.transform = `translate3d(${ox}px, ${oy}px, 0)`;
        causticOrbRef.current.style.opacity = curOrbOpacity.toFixed(3);
      }

      const settled =
        Math.abs(curNx - targetNx) < 0.0008 &&
        Math.abs(curNy - targetNy) < 0.0008 &&
        Math.abs(curOrbOpacity - targetOrbOpacity) < 0.002;

      if (settled) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (rafId === 0 && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerEnter = () => {
      updateRect();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || rect.width <= 0 || rect.height <= 0) return;
      const scrollDelta = window.scrollY - enterScrollY;
      const localX = e.clientX - rect.left;
      const localY = e.clientY - (rect.top - scrollDelta);
      targetNx = Math.max(-1, Math.min(1, (localX / rect.width) * 2 - 1));
      targetNy = Math.max(-1, Math.min(1, (localY / rect.height) * 2 - 1));
      targetOrbX = localX;
      targetOrbY = localY;
      targetOrbOpacity = 0.28;
      kick();
    };

    const onPointerLeave = () => {
      targetNx = 0;
      targetNy = 0;
      targetOrbOpacity = 0;
      kick();
    };

    const onVisibilityChange = () => {
      if (document.hidden && rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const ro = new ResizeObserver(updateRect);
    ro.observe(section);
    section.addEventListener("pointerenter", onPointerEnter, { passive: true });
    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerleave", onPointerLeave, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      ro.disconnect();
      section.removeEventListener("pointerenter", onPointerEnter);
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [isHighDesktop]);

  const handleScrollDown = useCallback(() => {
    if (typeof window === "undefined") return;
    const targetY = Math.round(window.innerHeight * 0.96);
    lenisScrollTo(targetY, { duration: 1.35 });
  }, []);

  const handleVideoReady = useCallback(() => {
    setIsVideoReady(true);
    markHomeWarmupReady("heroVideo");
    if (typeof window !== "undefined") {
      const win = window as Window & { __heroVideoReady?: boolean };
      if (!win.__heroVideoReady) {
        win.__heroVideoReady = true;
        window.dispatchEvent(new CustomEvent("hero-video-ready"));
      }
    }
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="4Life — главный экран"
      className="relative z-10 min-h-[100svh] w-full overflow-x-clip bg-[#03050a] flex flex-col justify-between"
    >
      {/* ═══════════════════════════════════════════════════════════════════════
          OPEN OPTICAL STAGE: Unobstructed 3D Crystal Sculpture + Ambient Depth
         ═══════════════════════════════════════════════════════════════════════ */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#03050a]">
        <div
          ref={mediaScrollRef}
          className="relative -top-[4%] h-[112%] w-full"
        >
          <div
            ref={apertureShiftRef}
            className="h-full w-full"
            style={{ transform: `translate3d(0, 0, 0) scale(${isHighDesktop ? 1.035 : 1.03})` }}
          >
            <picture
              className={`block h-full w-full transition-opacity duration-700 ${
                shouldPlayVideo && isVideoReady ? "opacity-0" : "opacity-100"
              }`}
            >
              <source media="(max-width: 767px)" srcSet={heroBgMobile} />
              <img
                src={heroBgPC}
                alt=""
                width={1920}
                height={1080}
                loading="eager"
                decoding="async"
                {...({ fetchpriority: "high" } as React.ImgHTMLAttributes<HTMLImageElement>)}
                className={`h-full w-full object-cover object-center ${
                  shouldDriftPoster ? "cinema-poster-drift" : ""
                }`}
              />
            </picture>

            {/* Smooth ambient video on Desktop Medium/High (100% opaque once ready, paused off-screen) */}
            {shouldPlayVideo && (
              <video
                ref={videoRef}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                onLoadedData={handleVideoReady}
                onCanPlay={handleVideoReady}
                aria-hidden="true"
                className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
                  isVideoReady ? "opacity-100" : "opacity-0"
                }`}
              >
                <source src={why4LifeVideo} type="video/webm" />
              </video>
            )}
          </div>
        </div>

        {/* Directional Cinema Scrim: keeps center sculpture luminous while anchoring lower-third legibility */}
        <div
          className="absolute inset-0 z-[1]"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(3,5,10,0.52) 0%, rgba(3,5,10,0.08) 24%, rgba(3,5,10,0.22) 48%, rgba(3,5,10,0.86) 75%, #03050a 100%), radial-gradient(ellipse 68% 48% at 18% 72%, rgba(3,5,10,0.68) 0%, transparent 72%), radial-gradient(ellipse 76% 54% at 50% 34%, transparent 28%, rgba(3,5,10,0.74) 100%)",
          }}
        />

        {/* Pre-baked zero-paint optical caustic orb (High Desktop only; above scrim on z-[2] via GPU translate3d) */}
        {isHighDesktop && (
          <div
            ref={causticOrbRef}
            className="pointer-events-none absolute top-0 left-0 z-[2] h-[560px] w-[560px] rounded-full opacity-0"
            style={{
              backgroundImage:
                "radial-gradient(circle at 50% 50%, rgba(186,230,253,0.42) 0%, rgba(34,211,238,0.16) 36%, transparent 70%)",
              willChange: "transform, opacity",
            }}
          />
        )}

        {/* O(N) Multi-Plane Optical Depth Dust Field (High/Med Desktop & Touch; null on Low) */}
        <BioFieldCanvas />

        {/* Seamless 140px bottom dissolve into MorphingVideoSection */}
        <div
          className="absolute bottom-0 inset-x-0 z-[3] h-36"
          style={{
            backgroundImage: "linear-gradient(to top, #03050a 0%, rgba(3,5,10,0.82) 40%, rgba(3,5,10,0) 100%)",
          }}
        />
      </div>

      {/* Top Breathing Spacer: preserves open negative space while keeping 100% of Hero inside 100svh */}
      <div
        className="relative z-10 h-[18svh] sm:h-[26svh] lg:h-[clamp(120px,33svh,340px)] shrink-0 pointer-events-none"
        aria-hidden="true"
      />

      {/* ═══════════════════════════════════════════════════════════════════════
          ASYMMETRIC LOWER-THIRD EDITORIAL STAGE (Left Monument · Right Counterweight)
         ═══════════════════════════════════════════════════════════════════════ */}
      <PageEntrance className="relative z-10 mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-10 xl:px-12 pb-6 md:pb-8 flex flex-col justify-end flex-1">
        <div
          ref={stageScrollRef}
          className="w-full"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-6 xl:gap-12 items-end pb-5 sm:pb-7 md:pb-9">
            {/* Left 7 cols: Calm Architectural Eyebrow + Left-Aligned Monumental H1 */}
            <div className="lg:col-span-7 space-y-3.5 sm:space-y-5 text-left">
              <div
                data-entrance="badge"
                className="flex flex-col sm:flex-row sm:items-center gap-y-1 sm:gap-x-2.5 text-xs text-slate-200/90"
                style={{ textShadow: "0 1px 14px rgba(3, 5, 10, 0.9)" }}
              >
                <span className="typography-mono text-[11px] uppercase tracking-[0.22em] text-sky-200/90">
                  4LIFE RESEARCH
                </span>
                <span className="hidden sm:inline text-white/30" aria-hidden="true">
                  ·
                </span>
                <span className="typography-mono text-[11px] uppercase tracking-[0.18em] text-slate-300/90">
                  ТРАНСФЕР ФАКТОР В РОССИИ
                </span>
              </div>

              <div data-entrance="title">
                <h1 className="font-sans font-medium text-white tracking-[-0.036em] leading-[1.04] text-[clamp(1.85rem,7.2vw,2.6rem)] sm:text-[clamp(2.65rem,4.4vw,4.15rem)] text-balance">
                  <span className="block overflow-clip py-[0.06em] -my-[0.06em]">
                    <span data-entrance-line className="block">
                      Природная память
                    </span>
                  </span>
                  <span className="block overflow-clip py-[0.06em] -my-[0.06em]">
                    <span data-entrance-line className="block">
                      крепкого иммунитета
                    </span>
                  </span>
                  <span className="block mt-1.5 sm:mt-2 overflow-clip py-[0.08em] -my-[0.08em]">
                    <span
                      data-entrance-line
                      className="block typography-editorial-italic font-normal text-sky-200/95 text-[1.08em]"
                    >
                      и живой энергии
                    </span>
                  </span>
                </h1>
              </div>
            </div>

            {/* Right 5 cols: Affirmative Science Lead + Equal-Height Dual Button Hierarchy */}
            <div className="lg:col-span-5 space-y-5 sm:space-y-6 text-left">
              <div data-entrance="lead" className="max-w-[440px]">
                <p className="font-sans font-normal text-[15px] sm:text-[16.5px] leading-[1.6] text-slate-200/85 text-pretty">
                  Иммунные клетки общаются между собой и передают накопленные знания с помощью сигнальных молекул.
                  Комплексы 4Life используют этот природный механизм, чтобы защита организма включалась с первых
                  часов и работала в полную силу.
                </p>
              </div>

              <div
                data-entrance="buttons"
                className="flex flex-wrap items-center gap-2 sm:gap-3 xl:gap-3.5 w-full sm:w-auto"
              >
                <Button
                  to="/products"
                  variant="primary"
                  size="md"
                  className="flex-auto sm:flex-none justify-center whitespace-nowrap !gap-1.5 sm:!gap-2 !px-3.5 sm:!px-6 lg:!px-5 xl:!px-7 !py-3 sm:!py-3.5 !text-[13px] sm:!text-[15px] min-h-[44px] shadow-[0_12px_34px_rgba(6,182,212,0.16)]"
                  icon={<Icons.ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-300" />}
                >
                  Смотреть каталог
                </Button>

                <Button
                  to="/how-to-buy"
                  variant="secondary"
                  size="md"
                  className="flex-auto sm:flex-none justify-center whitespace-nowrap !px-3.5 sm:!px-6 lg:!px-5 xl:!px-7 !py-3 sm:!py-3.5 !text-[13px] sm:!text-[15px] min-h-[44px]"
                >
                  Как приобрести
                </Button>
              </div>
            </div>
          </div>

          {/* Quiet Architectural Horizon Line + RF Grounding + Interactive Scroll Cue */}
          <div className="relative flex items-center justify-between gap-2 sm:gap-4 pt-3.5 sm:pt-5 text-xs text-slate-400">
            <span
              data-entrance-line-rule
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 h-px bg-white/[0.09]"
            />
            {/* Desktop / Tablet RF Line */}
            <div className="hidden sm:flex items-center flex-wrap gap-x-2.5 gap-y-1">
              <span className="text-slate-300/90">Официальный склад в Москве</span>
              <span className="text-white/20" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-300/90 tabular-nums">Партнёрская цена −25% от 1 упаковки</span>
              <span className="text-white/20" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-400">Доставка по РФ</span>
            </div>

            {/* Compact Mobile RF Line (<640px) */}
            <div className="flex sm:hidden items-center gap-1 min-[375px]:gap-1.5 text-[10px] min-[375px]:text-[10.5px] min-[390px]:text-[11px] leading-snug text-slate-300/90 whitespace-nowrap overflow-hidden text-ellipsis">
              <span>Склад в Москве</span>
              <span className="text-white/25" aria-hidden="true">
                ·
              </span>
              <span className="tabular-nums">Цена −25% от 1 уп.</span>
              <span className="text-white/25" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-400">Доставка по РФ</span>
            </div>

            <button
              type="button"
              onClick={handleScrollDown}
              aria-label="Перейти к следующему разделу"
              className="group shrink-0 min-h-[44px] min-w-[44px] -mr-1.5 px-1.5 py-1 inline-flex items-center justify-end gap-3 text-slate-400 hover:text-white active:scale-95 transition-[color,transform] duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-full"
            >
              <span className="hidden sm:inline typography-mono text-[11px] tracking-[0.18em] uppercase whitespace-nowrap">
                Листайте дальше
              </span>
              <span
                aria-hidden="true"
                className="w-8 h-8 rounded-full border border-white/[0.14] bg-white/[0.025] group-hover:border-sky-200/40 group-hover:bg-white/[0.05] transition-colors duration-300 flex items-center justify-center overflow-hidden"
              >
                <span
                  ref={scrollCueRef}
                  data-paused={!isTouchEnv && !isHeroInView ? "true" : undefined}
                  className={`flex items-center justify-center ${
                    !isLow && !prefersReducedMotion
                      ? "hero-scroll-conveyor"
                      : "transition-transform duration-200 group-hover:translate-y-0.5"
                  }`}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    className="text-slate-200/90 group-hover:text-white transition-colors duration-300"
                    shapeRendering="geometricPrecision"
                  >
                    <path
                      d="M7 2.5V11.5M7 11.5L3.5 8M7 11.5L10.5 8"
                      stroke="currentColor"
                      strokeWidth="1.35"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </span>
            </button>
          </div>
        </div>
      </PageEntrance>
    </section>
  );
};

export default memo(HomeHeroSection);
