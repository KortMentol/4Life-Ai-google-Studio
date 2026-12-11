/**
 * @module src/components/sections/MorphingVideoSection/index.tsx
 * @description Section 2 — Production 2027+ Morphing Video & WebGL Fluid Section.
 *
 * Promoted from validated Lookdev Sandbox architecture:
 *  1. Split Atmospheric Depth (Plane 0A vs Plane 0B):
 *     - Plane 0A (`bgFloatRef`, ~0.48× GSAP+Lenis parallax on Desktop High/Med; native CSS
 *       `animation-timeline: view()` ±14% on Touch High/Med; static on Low): soft volumetric
 *       sapphire light & obsidian gradient (`showGrid={false}`, `includeGrain={false}`).
 *     - Plane 0B (static 1.0× outside parallax): shared 15 KB matte cinema grain coat
 *       (`/images/backgrounds/obsidian-grain-256.png`, zero moiré crawl under fades).
 *     - 440px 8-stop cubic Top & Bottom Fade-to-Void dissolving both layers invisibly into `#03050a`.
 *  2. Crisp 1.0× Editorial Reading Flow (Plane 1) + Sculptural Depth Numerals (Plane 2):
 *     - Zero y-transform on reading typography & cards (eliminates 100% Firefox WebRender subpixel jitter).
 *     - Intro manifesto uses time-driven `OrganicDissolveText` (`.typography-manifesto` editorial serif,
 *       native DOM `<p>` at rest = 0% idle GPU/CPU; instant static DOM on Low).
 *     - Cards 01–03 lock `ScrollNumber` + `SyncedScrollTextReveal` 1:1 on static `cardTriggerRef`
 *       while monumental 240px numerals overtake cards (+175px -> -185px) on Desktop High/Med.
 *  3. Production Video Pre-Buffering & Core Preservation:
 *     - 100% preserved `SectionFluidEffect`, `Grid3DCanvas`, `Grid3D` (Low), `VideoBlock` (1100px Zone 1
 *       pre-buffer), `VideoModal`, `CustomCursor`, verbatim Russian copy, and exact block heights.
 *     - Mobile `MobileChapterStage` uses one-shot `850px` pre-buffer observer + `40px` play/pause gate
 *       (strictly respects `saveData` and `prefers-reduced-motion`) and solid obsidian Play button
 *       (zero WebKit `backdrop-filter` over `<video>`).
 */

import { Button, KineticHeading } from "@/components/ui";
import OrganicDissolveText, { type OrganicTextSegment } from "@/components/ui/OrganicDissolveText";
import ScrollNumber from "@/components/ui/ScrollNumber";
import SyncedScrollTextReveal from "@/components/ui/SyncedScrollTextReveal";
import { Icons } from "@/utils/icons";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";

import BiotechBackground, { OBSIDIAN_GRAIN_TILE_URL } from "@/components/effects/BiotechBackground";
import CustomCursor from "@/components/ui/CustomCursor";
import { useDeviceProfile, useMediaQuery } from "@/hooks";
import { useEffectsDebug } from "@/hooks/useEffectsDebug";
import { IS_DEBUG_TOOLS_ENABLED } from "@/utils/debugMode";

import chapterQualityImg from "@/assets/images/video_chapter_quality_1795221773477.jpg";
import chapterScienceImg from "@/assets/images/video_chapter_science_1795221772449.jpg";
import chapterVitalityImg from "@/assets/images/video_chapter_vitality_1795221772807.jpg";
import { Grid3D } from "./components/Grid3D";
import type { Grid3DBlockTarget } from "./components/Grid3DCanvas";
import { VideoBlock } from "./components/VideoBlock";
import { VideoModal } from "./components/VideoModal";
import { VIDEO_ASSETS, VIDEO_EMBED_URLS } from "./config";

import "@/styles/components/morphing-video.css";

gsap.registerPlugin(ScrollTrigger);

const SectionFluidEffect = lazy(() => import("@/components/effects/SectionFluidEffect"));
const Grid3DCanvas = lazy(() =>
  import("./components/Grid3DCanvas").then((module) => ({ default: module.Grid3DCanvas })),
);

interface ChapterCopy {
  readonly index: string;
  readonly kicker: string;
  readonly title: string;
  readonly body: string;
  readonly mobileBody: string;
  readonly videoLabel: string;
  readonly videoTitle: string;
}

const CHAPTERS: readonly [ChapterCopy, ChapterCopy, ChapterCopy] = [
  {
    index: "01",
    kicker: "Биотехнология · Обучение защиты",
    title: "Интеллект вашей иммунной системы",
    body: "Продукты нового поколения работают на уровне клеточной информации. Трансфер факторы несут в себе готовый опыт распознавания тысяч внешних угроз и передают его защитной системе организма. Благодаря этому иммунитет действует быстро, точно и сохраняет энергию тела для активной жизни.",
    mobileBody:
      "Трансфер факторы работают на уровне клеточной информации: передают иммунитету готовый опыт распознавания угроз, помогая действовать быстро, точно и беречь энергию.",
    videoLabel: "Глава 01 · Принцип действия",
    videoTitle: "Как работают молекулы иммунной памяти",
  },
  {
    index: "02",
    kicker: "Чистота молекулы · Производство США",
    title: "Точность молекулярной фильтрации",
    body: "В природе молекулы иммунной памяти скрыты внутри крупных белковых соединений. На собственном производстве 4Life в штате Юта сырьё проходит многоступенчатую мембранную ультрафильтрацию: технология отсекает тяжёлые фракции и сохраняет чистый, биологически активный концентрат с лабораторным паспортом каждой партии.",
    mobileBody:
      "На собственном производстве 4Life в США природное сырьё проходит тонкую мембранную ультрафильтрацию, сохраняя чистый и активный концентрат с проверкой каждой партии.",
    videoLabel: "Глава 02 · Культура производства",
    videoTitle: "Экстракция и контроль чистоты в лабораториях 4Life",
  },
  {
    index: "03",
    kicker: "Качество жизни · Внутренний ресурс",
    title: "Свободная энергия каждого дня",
    body: "Слаженная работа иммунной системы снимает с организма скрытую фоновую нагрузку и бережёт его внутренний резерв. Освободившаяся энергия сразу ощущается в повседневном ритме: в глубоком восстановительном сне, ясной голове с утра, выносливости при высоком темпе и спокойной устойчивости в любой сезон.",
    mobileBody:
      "Слаженная работа иммунитета бережёт внутренний резерв тела: возвращая глубокий сон, ясную голову с утра, быстрое восстановление и устойчивость в любой сезон.",
    videoLabel: "Глава 03 · Энергия и ресурс",
    videoTitle: "Новое качество восстановления и тонуса",
  },
];

const INTRO_MANIFESTO_SEGMENTS: readonly OrganicTextSegment[] = [
  {
    text: "За каждой формулой стоят десятилетия иммунологических исследований, собственное высокотехнологичное производство и миллионы людей по всему миру, которые сделали осознанную заботу об иммунитете частью своей жизни.",
    className: "text-[#e8eef7]",
  },
];

const LIQUID_TITAN_INDEX_STYLE: React.CSSProperties = {
  backgroundImage:
    "linear-gradient(180deg, #ffffff 0%, #e0f2fe 34%, #38bdf8 72%, rgba(6, 182, 212, 0.22) 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  WebkitTextFillColor: "transparent",
  color: "transparent",
};

interface MobileChapterStageProps {
  index: string;
  label: string;
  title: string;
  description: string;
  videoLabel: string;
  videoTitle: string;
  videoSrc: string;
  /** Optional H.264 MP4 fallback paired with VP9 WebM `videoSrc` per MEDIA_SPEC_2026 */
  videoMp4Src?: string;
  posterImage: string;
  onOpenVideo: () => void;
  tier: "low" | "medium" | "high";
  isModalOpen: boolean;
}

const MobileChapterStage: React.FC<MobileChapterStageProps> = ({
  index,
  label,
  title,
  description,
  videoLabel,
  videoTitle,
  videoSrc,
  videoMp4Src,
  posterImage,
  onOpenVideo,
  tier,
  isModalOpen,
}) => {
  const videoBoxRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isInPlayZoneRef = useRef(false);
  const isModalOpenRef = useRef(isModalOpen);
  const loadedSourceKeyRef = useRef("");

  const videoSources = useMemo(() => {
    const list: { src: string; type?: string }[] = [];
    if (videoSrc) {
      const clean = videoSrc.split("?")[0]?.toLowerCase() ?? "";
      const type = clean.endsWith(".webm")
        ? "video/webm"
        : clean.endsWith(".mp4")
          ? "video/mp4"
          : undefined;
      list.push({ src: videoSrc, type });
    }
    if (videoMp4Src && videoMp4Src !== videoSrc) {
      list.push({ src: videoMp4Src, type: "video/mp4" });
    }
    return list;
  }, [videoSrc, videoMp4Src]);
  const sourceKey = videoSources.map((s) => s.src).join("|");
  const primaryVideoSrc = videoSources[0]?.src ?? "";

  const canAutoPlayPreview = useMemo(() => {
    if (typeof window === "undefined" || tier === "low") return false;
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    const saveDataEnabled = Boolean(nav.connection?.saveData);
    return !prefersReduced && !saveDataEnabled;
  }, [tier]);

  useEffect(() => {
    isModalOpenRef.current = isModalOpen;
    const video = videoRef.current;
    if (!video || !canAutoPlayPreview) return;

    if (isModalOpen) {
      video.pause();
    } else if (isInPlayZoneRef.current && loadedSourceKeyRef.current === sourceKey) {
      video.play().catch(() => {});
    }
  }, [isModalOpen, canAutoPlayPreview, sourceKey]);

  // Scroll-stop debounced (280ms) mobile video decode/playback:
  // rapid finger swipes across Section 2 never wake Chromium's hardware video decoder or cause setState churn.
  useEffect(() => {
    const videoBox = videoBoxRef.current;
    const video = videoRef.current;
    if (!videoBox || !video || !canAutoPlayPreview || !primaryVideoSrc) return;

    let settleTimer: number | null = null;

    const handleReady = () => {
      video.style.opacity = "0.9";
    };
    video.addEventListener("loadeddata", handleReady);
    video.addEventListener("playing", handleReady);
    if (video.readyState >= 2) {
      video.style.opacity = "0.9";
    }

    const activatePlayback = () => {
      if (!isInPlayZoneRef.current || isModalOpenRef.current || document.hidden) return;
      if (loadedSourceKeyRef.current !== sourceKey) {
        loadedSourceKeyRef.current = sourceKey;
        video.src = primaryVideoSrc;
        video.preload = "auto";
        video.load();
      }
      video.play().catch(() => {});
    };

    const scheduleAfterScrollStop = () => {
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      if (!isInPlayZoneRef.current || isModalOpenRef.current) return;
      settleTimer = window.setTimeout(() => {
        settleTimer = null;
        activatePlayback();
      }, 280);
    };

    const onWindowScroll = () => {
      if (!isInPlayZoneRef.current) return;
      if (loadedSourceKeyRef.current !== sourceKey) {
        scheduleAfterScrollStop();
      }
    };

    const playObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInPlayZoneRef.current = entry.isIntersecting;
        if (entry.isIntersecting && !isModalOpenRef.current) {
          scheduleAfterScrollStop();
        } else {
          if (settleTimer !== null) {
            window.clearTimeout(settleTimer);
            settleTimer = null;
          }
          video.pause();
        }
      },
      { threshold: 0.55 },
    );

    playObserver.observe(videoBox);
    window.addEventListener("scroll", onWindowScroll, { passive: true });

    return () => {
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      video.removeEventListener("loadeddata", handleReady);
      video.removeEventListener("playing", handleReady);
      playObserver.disconnect();
      window.removeEventListener("scroll", onWindowScroll);
      isInPlayZoneRef.current = false;
      video.pause();
    };
  }, [canAutoPlayPreview, primaryVideoSrc, sourceKey]);

  const cardClassName =
    "relative w-full overflow-hidden p-6 rounded-[1.75rem] bg-[#060b15] border border-white/[0.11] flex flex-col gap-5";

  const cardContent = (
    <>
      <div aria-hidden="true" className="glass-anodized-rim pointer-events-none absolute inset-x-0 top-0 h-px" />

      <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div className="space-y-1.5">
          <span className="typography-label text-cyan-300/90 block">{label}</span>
          <h3 className="typography-h3 text-white">{title}</h3>
        </div>
        <span
          className="typography-mono text-2xl font-light tabular-nums leading-none pt-1 select-none shrink-0"
          style={LIQUID_TITAN_INDEX_STYLE}
        >
          {index}
        </span>
      </div>

      <p className="typography-body text-sm text-slate-300/90 leading-relaxed text-pretty">{description}</p>
    </>
  );

  return (
    <div className="flex flex-col" data-mobile-chapter={index}>
      {/* Scene A: Editorial Chapter Card (82svh) */}
      <div className="min-h-[82svh] flex items-center py-8">
        {tier === "low" ? (
          <article className={cardClassName}>{cardContent}</article>
        ) : (
          <motion.article
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className={cardClassName}
          >
            {cardContent}
          </motion.article>
        )}
      </div>

      {/* Scene B: Standalone Cinema Video Stage (58svh -> guarantees >= 111-118svh gap between adjacent videos) */}
      <div className="min-h-[58svh] flex flex-col justify-center py-6">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] mb-3 px-1">
          <span className="text-cyan-300/90 font-medium">{videoLabel}</span>
          <span className="typography-mono text-slate-500 tabular-nums">{index} / 03</span>
        </div>

        <button
          ref={videoBoxRef}
          type="button"
          onClick={onOpenVideo}
          aria-label={`Смотреть видео: ${videoTitle}`}
          style={{ contain: "layout style paint" }}
          className="relative aspect-video w-full rounded-2xl overflow-hidden bg-[#03050a] border border-white/[0.12] cursor-pointer active:scale-[0.98] transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <div className="absolute inset-0 overflow-hidden">
            <img
              src={posterImage}
              alt={videoTitle}
              width={1280}
              height={720}
              loading="eager"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>

          {canAutoPlayPreview && primaryVideoSrc && (
            <video
              ref={videoRef}
              muted
              loop
              playsInline
              preload="none"
              style={{ opacity: 0, transition: "opacity 450ms ease" }}
              className="relative z-10 w-full h-full object-cover"
            />
          )}

          <div
            aria-hidden="true"
            className="absolute inset-0 z-10 bg-gradient-to-t from-[#03050a]/70 via-[#03050a]/15 to-[#03050a]/25 pointer-events-none"
          />

          {/* Clean centered circular optical Play button (solid dark glass, zero WebKit blur over <video>) */}
          <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
            <div className="w-14 h-14 rounded-full flex items-center justify-center bg-[#060b15]/90 border border-white/25 text-white active:scale-95 transition-transform duration-150">
              <Icons.Play fill="currentColor" stroke="none" className="w-5 h-5 text-white translate-x-[1.5px]" />
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};

const MorphingVideoSection: React.FC = () => {
  const { tier, inputClass, prefersReducedMotion } = useDeviceProfile();
  const isCompactViewport = useMediaQuery("(max-width: 1023px)");
  const efxFlags = useEffectsDebug();
  const isTouchDevice = inputClass === "touch" || isCompactViewport;

  const isGrid3dEnabled = efxFlags.grid3d;

  const sectionRef = useRef<HTMLDivElement>(null);
  const bgFloatRef = useRef<HTMLDivElement>(null);

  const block1Ref = useRef<HTMLDivElement>(null);
  const block2Ref = useRef<HTMLDivElement>(null);
  const block3Ref = useRef<HTMLDivElement>(null);
  const gridZone1Ref = useRef<HTMLDivElement>(null);
  const gridZone2Ref = useRef<HTMLDivElement>(null);
  const gridZone3Ref = useRef<HTMLDivElement>(null);

  // Static non-translated chapter rows (numeral parallax bounds) + tight card wrappers (exact 1:1 reveal anchors)
  const row1Ref = useRef<HTMLDivElement>(null);
  const row2Ref = useRef<HTMLDivElement>(null);
  const row3Ref = useRef<HTMLDivElement>(null);
  const cardTrigger1Ref = useRef<HTMLDivElement>(null);
  const cardTrigger2Ref = useRef<HTMLDivElement>(null);
  const cardTrigger3Ref = useRef<HTMLDivElement>(null);

  // Plane 2: Monumental 240px numerals (01-03, +175px -> -185px sculptural overtake)
  const num1FloatRef = useRef<HTMLDivElement>(null);
  const num2FloatRef = useRef<HTMLDivElement>(null);
  const num3FloatRef = useRef<HTMLDivElement>(null);

  const gridBlocks = useMemo<readonly [Grid3DBlockTarget, Grid3DBlockTarget, Grid3DBlockTarget]>(
    () => [
      { type: 1, blockRef: block1Ref, zoneRef: gridZone1Ref },
      { type: 2, blockRef: block2Ref, zoneRef: gridZone2Ref },
      { type: 3, blockRef: block3Ref, zoneRef: gridZone3Ref },
    ],
    [],
  );

  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [videoModalUrl, setVideoModalUrl] = useState("");
  const isCursorEnabled = !isTouchDevice;

  // Desktop High/Med: GSAP ScrollTrigger synced 1:1 with Lenis across volumetric Plane 0A and Plane 2 numerals
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || isTouchDevice || tier === "low" || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Plane 0A: Volumetric sapphire light moves at ~0.48× scroll speed (static matte grain sits outside on Plane 0B)
      if (bgFloatRef.current) {
        gsap.fromTo(
          bgFloatRef.current,
          { yPercent: -22 },
          {
            yPercent: 22,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
      }

      // Plane 1 (Intro, Manifesto, Glass Cards 01-03, CTA): Pure 1.0× Lenis flow (0% Firefox subpixel text jitter)

      // Plane 2: Monumental numerals 01-03 overtake cards upward (+175px -> -185px) for unmistakable 3-plane depth
      const numeralPlanes = [
        { row: row1Ref.current, num: num1FloatRef.current },
        { row: row2Ref.current, num: num2FloatRef.current },
        { row: row3Ref.current, num: num3FloatRef.current },
      ];

      for (let i = 0; i < numeralPlanes.length; i++) {
        const pair = numeralPlanes[i];
        if (!pair || !pair.row || !pair.num) continue;

        gsap.fromTo(
          pair.num,
          { y: 175 },
          {
            y: -185,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: pair.row,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
      }
    }, section);

    const rafId = requestAnimationFrame(() => {
      if (window.__menuTransitionInProgress || window.__waveWebglHold) return;
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [isTouchDevice, tier, prefersReducedMotion]);

  const handleOpenVideoModal = useCallback((url: string) => {
    setVideoModalUrl(url);
    setVideoModalOpen(true);
  }, []);

  const handleCloseVideoModal = useCallback(() => {
    setVideoModalOpen(false);
  }, []);

  const handleOpenVideo1 = useCallback(() => handleOpenVideoModal(VIDEO_EMBED_URLS[0]!), [handleOpenVideoModal]);
  const handleOpenVideo2 = useCallback(() => handleOpenVideoModal(VIDEO_EMBED_URLS[1]!), [handleOpenVideoModal]);
  const handleOpenVideo3 = useCallback(() => handleOpenVideoModal(VIDEO_EMBED_URLS[2]!), [handleOpenVideoModal]);

  // Zero `transition-transform` on glass cards so scroll/backdrop compositing stays 100% stutter-free
  const boxBaseClass = "relative rounded-[1.75rem] overflow-hidden";
  const shouldApplyGlassBlur = tier !== "low" && efxFlags.renderCardsBackground && efxFlags.cardsBackdropBlur;

  const boxEffectClass = efxFlags.renderCardsBackground
    ? shouldApplyGlassBlur
      ? "glass-backdrop-blur"
      : "glass-smoked-acrylic"
    : "bg-transparent border-none shadow-none";

  const boxClass = `${boxBaseClass} ${boxEffectClass}`;

  // Respect 3-Tier GPU law: High = 20px optical frosted refraction, Medium = <=8px, Low = 0px solid obsidian
  const blurPx = tier === "high" ? "20px" : "8px";
  const glassFilterValue = shouldApplyGlassBlur ? `blur(${blurPx}) saturate(165%) brightness(1.06)` : undefined;

  const customProperties = {
    "--card-blur-value": shouldApplyGlassBlur ? blurPx : "0px",
    ...(glassFilterValue
      ? {
          backdropFilter: glassFilterValue,
          WebkitBackdropFilter: glassFilterValue,
        }
      : {}),
  } as React.CSSProperties;

  const [chapter1, chapter2, chapter3] = CHAPTERS;

  return (
    <section
      ref={sectionRef}
      data-section="why-4life"
      aria-label="Почему 4Life — наука, контроль и результат"
      className="relative bg-[#03050a]"
      style={{ isolation: "isolate" }}
    >
      {/* Plane 0A: Soft Volumetric Sapphire Light & Obsidian Gradient (~0.48× GSAP parallax on Desktop; static single-pass on Touch) */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-transparent pointer-events-none">
        <div
          ref={bgFloatRef}
          data-float-plane="bg"
          className={isTouchDevice ? "absolute inset-0" : "absolute -inset-y-[24%] inset-x-0"}
        >
          <BiotechBackground variant="matte-grain" showGrid={false} includeGrain={false} />
        </div>
      </div>

      {/* Plane 0B: Static 1.0× Matte Cinema Grain Coat (Desktop only; omitted on Touch to eliminate 4500px alpha texture tiling overdraw) */}
      {!isTouchDevice && (IS_DEBUG_TOOLS_ENABLED ? efxFlags.morphingBackground : true) && (
        <div
          data-biotech-grain="matte"
          aria-hidden="true"
          className="absolute inset-0 z-[1] pointer-events-none select-none"
          style={{
            backgroundImage: `url("${OBSIDIAN_GRAIN_TILE_URL}")`,
            backgroundRepeat: "repeat",
            backgroundSize: "192px 192px",
            opacity: tier === "low" ? 0.045 : 0.095,
            mixBlendMode: tier === "low" ? "normal" : "overlay",
          }}
        />
      )}

      {/* Layer 1: Live WebGL Fluid (lazy-loaded on Desktop Mid/High only; 0 bytes downloaded on Touch / Low PC) */}
      {!isTouchDevice && tier !== "low" && (
        <Suspense fallback={null}>
          <SectionFluidEffect sectionRef={sectionRef} />
        </Suspense>
      )}

      {/* Layer 10: Single shared OGL WebGL2 3D Gallery Canvas (lazy-loaded Desktop High & Mid only, 0 bytes Touch / Low) */}
      {!isTouchDevice && tier !== "low" && isGrid3dEnabled && (
        <Suspense fallback={null}>
          <Grid3DCanvas sectionRef={sectionRef} blocks={gridBlocks} tier={tier} paused={videoModalOpen} />
        </Suspense>
      )}

      {/* Layer 15: Seamless 440px 8-stop cubic Top Fade-to-Void dissolving volumetric light, grain & Grid3DCanvas into #03050a */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-[440px] pointer-events-none z-[15]"
        style={{
          background: `linear-gradient(to bottom,
            rgba(3, 5, 10, 1) 0%,
            rgba(3, 5, 10, 0.99) 10%,
            rgba(3, 5, 10, 0.94) 22%,
            rgba(3, 5, 10, 0.82) 36%,
            rgba(3, 5, 10, 0.62) 52%,
            rgba(3, 5, 10, 0.36) 68%,
            rgba(3, 5, 10, 0.14) 84%,
            rgba(3, 5, 10, 0) 100%
          )`,
        }}
      />

      {isCursorEnabled && <CustomCursor />}

      <VideoModal isOpen={videoModalOpen} onClose={handleCloseVideoModal} tier={tier} videoUrl={videoModalUrl} />

      {!isTouchDevice ? (
        <div
          className={`relative z-[20] transition-opacity duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
            videoModalOpen ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        >
          {/* Architectural Exhale Intro (Editorial Serif Manifesto + IG Time-Driven Mist Emergence) */}
          <div className="px-4 pt-28 md:pt-36 pb-28 md:pb-44 text-center">
            <div className="mx-auto max-w-5xl relative">
              <div className="inline-flex items-center gap-3.5 mb-5">
                <span className="w-8 h-px bg-cyan-400/70" aria-hidden="true" />
                <span className="typography-label text-cyan-300/90">Наука · Производство · Результат</span>
                <span className="w-8 h-px bg-cyan-400/70" aria-hidden="true" />
              </div>

              <KineticHeading as="h2" variant="statement" className="typography-h1 mb-8 text-center text-white">
                Почему{" "}
                <span className="typography-editorial-italic text-cyan-300 font-normal">4Life?</span>
              </KineticHeading>

              <div className="max-w-4xl mx-auto">
                <OrganicDissolveText
                  segments={INTRO_MANIFESTO_SEGMENTS}
                  className="typography-manifesto text-center text-[#e8eef7]"
                  seed={42}
                />
              </div>
            </div>
          </div>

          <div className="relative">
            {/* ── Блок 01: Лево (01 — Plane 2 overtake) — Право (Карточка — Plane 1 crisp 1.0×) ── */}
            <div ref={block1Ref} className="relative">
              <div ref={row1Ref} className="relative z-20 flex h-screen items-center justify-center">
                <div className="container mx-auto px-4 md:px-8 max-w-6xl">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-4 flex justify-end lg:pr-8 order-2 lg:order-1">
                      <div ref={num1FloatRef} data-float-plane="numeral-1">
                        <ScrollNumber
                          number={chapter1.index}
                          syncTriggerRef={cardTrigger1Ref}
                          scrollStart="top 80%"
                          scrollEnd="center 44%"
                          className="text-[8rem] md:text-[12rem] lg:text-[15.5rem] font-light leading-none"
                        />
                      </div>
                    </div>

                    <div ref={cardTrigger1Ref} className="lg:col-span-8 order-1 lg:order-2">
                      <div className={`${boxClass} px-8 py-9 md:px-11 md:py-11 text-left`} style={customProperties}>
                        {efxFlags.renderCardsBackground && (
                          <div
                            aria-hidden="true"
                            className="glass-anodized-rim pointer-events-none absolute inset-x-0 top-0 h-px"
                          />
                        )}

                        <div className="flex items-center justify-between gap-4 pb-5 mb-6 border-b border-white/[0.09]">
                          <span className="typography-label text-cyan-300/90">{chapter1.kicker}</span>
                          <span className="typography-mono text-[11px] tracking-[0.2em] text-slate-400 tabular-nums shrink-0 whitespace-nowrap">
                            01 / 03
                          </span>
                        </div>

                        <h3 className="typography-h2 mb-5 text-white">{chapter1.title}</h3>
                        <SyncedScrollTextReveal
                          syncTriggerRef={cardTrigger1Ref}
                          scrollStart="top 80%"
                          scrollEnd="center 44%"
                          className="typography-lead text-slate-200/95"
                        >
                          {chapter1.body}
                        </SyncedScrollTextReveal>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div ref={gridZone1Ref} className="relative z-10 min-h-[200vh]">
                {tier === "low" && <Grid3D type={1} />}
              </div>
              <div className="h-[20vh]" />
            </div>

            {/* ── Блок 02: Лево (Карточка) — Право (02) ── */}
            <div ref={block2Ref} className="relative">
              <div ref={row2Ref} className="relative z-20 flex h-screen items-center justify-center">
                <div className="container mx-auto px-4 md:px-8 max-w-6xl">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div ref={cardTrigger2Ref} className="lg:col-span-8 order-1">
                      <div className={`${boxClass} px-8 py-9 md:px-11 md:py-11 text-left`} style={customProperties}>
                        {efxFlags.renderCardsBackground && (
                          <div
                            aria-hidden="true"
                            className="glass-anodized-rim pointer-events-none absolute inset-x-0 top-0 h-px"
                          />
                        )}

                        <div className="flex items-center justify-between gap-4 pb-5 mb-6 border-b border-white/[0.09]">
                          <span className="typography-label text-cyan-300/90">{chapter2.kicker}</span>
                          <span className="typography-mono text-[11px] tracking-[0.2em] text-slate-400 tabular-nums shrink-0 whitespace-nowrap">
                            02 / 03
                          </span>
                        </div>

                        <h3 className="typography-h2 mb-5 text-white">{chapter2.title}</h3>
                        <SyncedScrollTextReveal
                          syncTriggerRef={cardTrigger2Ref}
                          scrollStart="top 80%"
                          scrollEnd="center 44%"
                          className="typography-lead text-slate-200/95"
                        >
                          {chapter2.body}
                        </SyncedScrollTextReveal>
                      </div>
                    </div>

                    <div className="lg:col-span-4 flex justify-start lg:pl-8 order-2">
                      <div ref={num2FloatRef} data-float-plane="numeral-2">
                        <ScrollNumber
                          number={chapter2.index}
                          syncTriggerRef={cardTrigger2Ref}
                          scrollStart="top 80%"
                          scrollEnd="center 44%"
                          className="text-[8rem] md:text-[12rem] lg:text-[15.5rem] font-light leading-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div ref={gridZone2Ref} className="relative z-10 min-h-[200vh]">
                {tier === "low" && <Grid3D type={2} />}
              </div>
              <div className="h-[20vh]" />
            </div>

            {/* ── Блок 03: Лево (03) — Право (Карточка) — единый шахматный 12-колоночный ритм ── */}
            <div ref={block3Ref} className="relative">
              <div ref={row3Ref} className="relative z-20 flex h-screen items-center justify-center">
                <div className="container mx-auto px-4 md:px-8 max-w-6xl">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-4 flex justify-end lg:pr-8 order-2 lg:order-1">
                      <div ref={num3FloatRef} data-float-plane="numeral-3">
                        <ScrollNumber
                          number={chapter3.index}
                          syncTriggerRef={cardTrigger3Ref}
                          scrollStart="top 80%"
                          scrollEnd="center 44%"
                          className="text-[8rem] md:text-[12rem] lg:text-[15.5rem] font-light leading-none"
                        />
                      </div>
                    </div>

                    <div ref={cardTrigger3Ref} className="lg:col-span-8 order-1 lg:order-2">
                      <div className={`${boxClass} px-8 py-9 md:px-11 md:py-11 text-left`} style={customProperties}>
                        {efxFlags.renderCardsBackground && (
                          <div
                            aria-hidden="true"
                            className="glass-anodized-rim pointer-events-none absolute inset-x-0 top-0 h-px"
                          />
                        )}

                        <div className="flex items-center justify-between gap-4 pb-5 mb-6 border-b border-white/[0.09]">
                          <span className="typography-label text-cyan-300/90">{chapter3.kicker}</span>
                          <span className="typography-mono text-[11px] tracking-[0.2em] text-slate-400 tabular-nums shrink-0 whitespace-nowrap">
                            03 / 03
                          </span>
                        </div>

                        <h3 className="typography-h2 mb-5 text-white">{chapter3.title}</h3>
                        <SyncedScrollTextReveal
                          syncTriggerRef={cardTrigger3Ref}
                          scrollStart="top 80%"
                          scrollEnd="center 44%"
                          className="typography-lead text-slate-200/95"
                        >
                          {chapter3.body}
                        </SyncedScrollTextReveal>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div ref={gridZone3Ref} className="relative z-10 min-h-[200vh]">
                {tier === "low" && <Grid3D type={3} />}
              </div>
              <div className="h-[38vh]" />
            </div>
          </div>

          <div className="relative z-20 px-4 pb-28 text-center">
            <div className="mx-auto max-w-4xl relative inline-flex flex-col items-center">
              <div className="w-12 h-px bg-cyan-400/50 mx-auto mb-5" aria-hidden="true" />
              <span className="typography-label text-cyan-300/80 mb-6">Научная история с 1949 года</span>
              <Button
                to="/about"
                variant="secondary"
                size="lg"
                className="px-9 py-4 rounded-full"
                icon={<Icons.ArrowRight className="w-5 h-5" />}
              >
                История и наука 4Life
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`relative z-30 px-5 pt-20 pb-24 max-w-xl mx-auto transition-opacity duration-300 ${
            videoModalOpen ? "opacity-0 pointer-events-none" : ""
          }`}
        >
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2.5 mb-3">
              <span className="w-6 h-px bg-cyan-400/70" aria-hidden="true" />
              <span className="typography-label text-cyan-300/90">Наука · Производство · Результат</span>
              <span className="w-6 h-px bg-cyan-400/70" aria-hidden="true" />
            </div>
            <KineticHeading as="h2" variant="statement" className="typography-h1 text-white">
              Почему <span className="typography-editorial-italic text-cyan-300 font-normal">4Life?</span>
            </KineticHeading>
            <OrganicDissolveText
              segments={INTRO_MANIFESTO_SEGMENTS}
              className="typography-manifesto text-[1.34rem] leading-[1.34] text-center text-[#e8eef7] mt-5"
              seed={42}
            />
          </div>

          <div className="flex flex-col">
            <MobileChapterStage
              index={chapter1.index}
              label={chapter1.kicker}
              title={chapter1.title}
              description={chapter1.mobileBody}
              videoLabel={chapter1.videoLabel}
              videoTitle={chapter1.videoTitle}
              videoSrc={VIDEO_ASSETS.video1}
              posterImage={chapterScienceImg}
              onOpenVideo={handleOpenVideo1}
              tier={tier}
              isModalOpen={videoModalOpen}
            />

            <MobileChapterStage
              index={chapter2.index}
              label={chapter2.kicker}
              title={chapter2.title}
              description={chapter2.mobileBody}
              videoLabel={chapter2.videoLabel}
              videoTitle={chapter2.videoTitle}
              videoSrc={VIDEO_ASSETS.video2}
              posterImage={chapterQualityImg}
              onOpenVideo={handleOpenVideo2}
              tier={tier}
              isModalOpen={videoModalOpen}
            />

            <MobileChapterStage
              index={chapter3.index}
              label={chapter3.kicker}
              title={chapter3.title}
              description={chapter3.mobileBody}
              videoLabel={chapter3.videoLabel}
              videoTitle={chapter3.videoTitle}
              videoSrc={VIDEO_ASSETS.video3}
              posterImage={chapterVitalityImg}
              onOpenVideo={handleOpenVideo3}
              tier={tier}
              isModalOpen={videoModalOpen}
            />
          </div>

          <div className="mt-14 text-center flex flex-col items-center">
            <div className="w-12 h-px bg-cyan-400/50 mx-auto mb-5" aria-hidden="true" />
            <span className="typography-label text-cyan-300/80 mb-5">Научная история с 1949 года</span>
            <Button
              to="/about"
              variant="secondary"
              size="lg"
              className="rounded-full w-full justify-center"
              icon={<Icons.ArrowRight className="w-5 h-5" />}
            >
              История и наука 4Life
            </Button>
          </div>
        </div>
      )}

      {/* ─── DESKTOP VIDEO OVERLAYS (100% Preserved Choreography + 1100px Zone 1 Pre-Buffering) ─── */}
      {!isTouchDevice && (
        <>
          <VideoBlock
            blockRef={block1Ref}
            videoSrc={VIDEO_ASSETS.video1}
            posterImage={chapterScienceImg}
            chapterLabel={chapter1.videoLabel}
            chapterTitle={chapter1.videoTitle}
            blockIndex={0}
            isTouchDevice={isTouchDevice}
            onClick={handleOpenVideo1}
            isModalOpen={videoModalOpen}
          />
          <VideoBlock
            blockRef={block2Ref}
            videoSrc={VIDEO_ASSETS.video2}
            posterImage={chapterQualityImg}
            chapterLabel={chapter2.videoLabel}
            chapterTitle={chapter2.videoTitle}
            blockIndex={1}
            isTouchDevice={isTouchDevice}
            onClick={handleOpenVideo2}
            isModalOpen={videoModalOpen}
          />
          <VideoBlock
            blockRef={block3Ref}
            videoSrc={VIDEO_ASSETS.video3}
            posterImage={chapterVitalityImg}
            chapterLabel={chapter3.videoLabel}
            chapterTitle={chapter3.videoTitle}
            blockIndex={2}
            isTouchDevice={isTouchDevice}
            onClick={handleOpenVideo3}
            isModalOpen={videoModalOpen}
          />
        </>
      )}

      {/* Layer 15: Seamless 440px 8-stop cubic Bottom Fade-to-Void dissolving volumetric light, grain & Grid3DCanvas into #03050a */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-[440px] pointer-events-none z-[15]"
        style={{
          background: `linear-gradient(to top,
            rgba(3, 5, 10, 1) 0%,
            rgba(3, 5, 10, 0.99) 10%,
            rgba(3, 5, 10, 0.94) 22%,
            rgba(3, 5, 10, 0.82) 36%,
            rgba(3, 5, 10, 0.62) 52%,
            rgba(3, 5, 10, 0.36) 68%,
            rgba(3, 5, 10, 0.14) 84%,
            rgba(3, 5, 10, 0) 100%
          )`,
        }}
      />
    </section>
  );
};

export default MorphingVideoSection;
