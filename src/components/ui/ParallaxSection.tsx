/**
 * @module components/ui/ParallaxSection
 * @description Параллакс секция — паттерн Olivier Larose.
 * ИСПРАВЛЕНИЯ AWWWARDS PRO:
 * Внедрен идеальный "Fade to Void" (кубическая маска градиента) для мягкого растворения
 * фотографий в цвете Clinical Obsidian (#03050a) без ступенек и жестких срезов.
 * @author Geminis AI & Kort
 * @version 10.1.0
 */

import { useDeviceProfile, useFeatureFlag } from "@/hooks";
import { useParallaxLenis } from "@/hooks/useParallaxLenis";
import "@/styles/components/parallax-touch.css";
import {
  clampTouchParallaxStrength,
  computeDesktopParallaxGeometry,
} from "@/utils/parallaxMath";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React, { ReactNode, useEffect, useRef, useState } from "react";

gsap.registerPlugin(ScrollTrigger);

function detectTouchParallaxSdaSupport(): boolean {
  if (
    typeof window === "undefined" ||
    typeof CSS === "undefined" ||
    typeof CSS.supports !== "function"
  ) {
    return false;
  }
  return (
    CSS.supports("animation-timeline", "view()") &&
    CSS.supports("animation-range", "contain 0% exit 100%") &&
    CSS.supports("view-timeline-name", "--parallax-section-track")
  );
}

export interface ParallaxSectionProps {
  backgroundImage?: string;
  backgroundImageMobile?: string;
  backgroundImagePC?: string;
  backgroundVideo?: string;
  altText: string;
  children?: ReactNode;
  height?: string;
  contentClasses?: string;
  imageBrightness?: string;
  imagePosition?: string;
  blendMode?: string;
  clipPath?: string;
  skipPreload?: boolean;
  lazyLoad?: boolean;
  /** Desktop parallax travel amplitude in % of background height (default 8; higher = deeper parallax) */
  parallaxPercent?: number;
  /** Touch parallax total travel amplitude in px across section scroll (default 300) */
  touchStrength?: number;
  edgeFade?: {
    top?: number;
    bottom?: number;
    colorDark?: string; // Оставляем в интерфейсе для обратной совместимости пропсов, но маска теперь хардкодится под Obsidian
  };
}

const ParallaxSection: React.FC<ParallaxSectionProps> = ({
  backgroundImage,
  backgroundImageMobile,
  backgroundImagePC,
  backgroundVideo,
  altText,
  children,
  height = "h-screen",
  contentClasses = "flex items-center justify-center",
  imageBrightness = "",
  imagePosition = "object-center",
  blendMode = "",
  clipPath,
  skipPreload = false,
  lazyLoad = true,
  parallaxPercent = 8,
  touchStrength: touchStrengthProp = 300,
  edgeFade,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const parallaxBgRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false,
  );
  const [isVideoReady, setIsVideoReady] = useState(false);
  const needsLazyGate = lazyLoad && !skipPreload;
  const [inView, setInView] = useState(!needsLazyGate);
  const { tier, inputClass } = useDeviceProfile();
  const isTouchEnv = inputClass === "touch";

  // Observe intersection strictly when lazy-loading is requested (0 wasted re-render on eager Section 3!)
  useEffect(() => {
    if (!needsLazyGate || inView) return;
    const container = containerRef.current;
    if (!container) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "240px 0px" },
    );
    io.observe(container);
    return () => io.disconnect();
  }, [needsLazyGate, inView]);

  const isParallaxEnabled = useFeatureFlag("parallaxBackground", tier !== "low");

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    let t: number;
    const onResize = () => {
      clearTimeout(t);
      t = window.setTimeout(checkMobile, 250);
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      clearTimeout(t);
    };
  }, []);

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [supportsTouchSda] = useState<boolean>(() => detectTouchParallaxSdaSupport());

  const touchStrength = isParallaxEnabled ? clampTouchParallaxStrength(touchStrengthProp) : 0;
  const useNativeTouchSda =
    isTouchEnv && isParallaxEnabled && !prefersReducedMotion && touchStrength > 0 && supportsTouchSda;

  // On Baseline Dec 2026 mobile browsers, native CSS `view()` runs parallax on the GPU compositor thread
  // (0ms JS, 0-frame lag vs foreground cards). `useParallaxLenis` serves strictly as fallback for older engines.
  useParallaxLenis(parallaxBgRef, containerRef, {
    strength: isTouchEnv && !useNativeTouchSda ? touchStrength : 0,
    disabled: !isTouchEnv || !isParallaxEnabled || useNativeTouchSda,
  });

  const {
    clampedPercent: clampedParallaxPercent,
    insetPercent: bgInsetPercent,
    heightPercent: bgHeightPercent,
  } = computeDesktopParallaxGeometry(parallaxPercent);

  // Desktop parallax strictly synchronized 1:1 with Lenis via GSAP ScrollTrigger
  // (zero Framer useScroll phase lag & zero position: fixed inside sticky <main>!).
  useEffect(() => {
    if (isTouchEnv) return;
    const container = containerRef.current;
    const bgEl = parallaxBgRef.current;
    if (!container || !bgEl) return;

    if (!isParallaxEnabled || clampedParallaxPercent === 0) {
      gsap.set(bgEl, { clearProps: "transform" });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bgEl,
        { yPercent: -clampedParallaxPercent },
        {
          yPercent: clampedParallaxPercent,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: container,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    }, container);

    return () => ctx.revert();
  }, [isTouchEnv, isParallaxEnabled, clampedParallaxPercent]);

  const finalBackgroundImage = isMobile
    ? backgroundImageMobile || backgroundImage
    : backgroundImagePC || backgroundImage;

  useEffect(() => {
    if (finalBackgroundImage && !skipPreload && inView) {
      const img = new Image();
      img.src = finalBackgroundImage;
    }
  }, [finalBackgroundImage, skipPreload, inView]);

  const saveDataEnabled =
    typeof navigator !== "undefined" &&
    Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  const canPlayVideo = Boolean(backgroundVideo) && !prefersReducedMotion && !saveDataEnabled;

  useEffect(() => {
    const video = videoRef.current;
    const container = containerRef.current;
    if (!video || !container || !canPlayVideo) return;

    if (video.readyState >= 2) {
      setIsVideoReady(true);
    }

    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) video.play().catch(() => {});
          else video.pause();
        }),
      { threshold: 0, rootMargin: "300px 0px 300px 0px" },
    );
    observer.observe(container);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [canPlayVideo, inView]);

  const sectionStyle: React.CSSProperties = clipPath
    ? {
        clipPath,
        WebkitClipPath: clipPath,
      }
    : {};

  // Smooth cubic "Fade to Void" with a solid 4% #03050a shoulder + -2px seam bleed overlap
  // to eliminate Chromium subpixel 1px bright seam flashes during high-velocity scroll.
  const easingGradientStr = `
    rgba(3, 5, 10, 1) 0%,
    rgba(3, 5, 10, 1) 4%,
    rgba(3, 5, 10, 0.98) 14%,
    rgba(3, 5, 10, 0.9) 28%,
    rgba(3, 5, 10, 0.7) 48%,
    rgba(3, 5, 10, 0.4) 68%,
    rgba(3, 5, 10, 0.1) 86%,
    rgba(3, 5, 10, 0) 100%
  `;

  const renderEdgeFades = () => {
    if (!edgeFade) return null;
    return (
      <>
        {edgeFade.top && edgeFade.top > 0 && (
          <div
            aria-hidden="true"
            className="absolute left-0 w-full pointer-events-none z-20"
            style={{
              top: "-2px",
              height: `${edgeFade.top + 2}px`,
              backgroundImage: `linear-gradient(to bottom, ${easingGradientStr})`,
            }}
          />
        )}
        {edgeFade.bottom && edgeFade.bottom > 0 && (
          <div
            aria-hidden="true"
            className="absolute left-0 w-full pointer-events-none z-20"
            style={{
              bottom: "-2px",
              height: `${edgeFade.bottom + 2}px`,
              backgroundImage: `linear-gradient(to top, ${easingGradientStr})`,
            }}
          />
        )}
      </>
    );
  };

  const renderBackgroundMedia = () => {
    const showVideo = canPlayVideo;
    const shouldLoadMedia = !lazyLoad || skipPreload || inView;
    const videoSources = backgroundVideo?.endsWith(".webm")
      ? [{ src: backgroundVideo, type: "video/webm" }]
      : backgroundVideo?.endsWith(".mp4")
        ? [{ src: backgroundVideo, type: "video/mp4" }]
        : [];

    return (
      <>
        {finalBackgroundImage && (
          <img
            src={shouldLoadMedia ? finalBackgroundImage : undefined}
            alt={altText}
            className={`absolute inset-0 h-full w-full object-cover ${imagePosition} pointer-events-none transition-opacity duration-700 ${
              showVideo && isVideoReady ? "opacity-0" : imageBrightness || "opacity-100"
            }`}
            loading={!lazyLoad || skipPreload ? "eager" : "lazy"}
            decoding="async"
          />
        )}
        {showVideo && backgroundVideo && (
          <video
            ref={videoRef}
            key={shouldLoadMedia ? "loaded" : "unloaded"}
            className={`absolute inset-0 h-full w-full object-cover pointer-events-none transition-opacity duration-700 ${
              isVideoReady ? "opacity-100" : "opacity-0"
            }`}
            autoPlay
            loop
            muted
            playsInline
            preload={skipPreload ? "auto" : "metadata"}
            disablePictureInPicture
            onLoadedData={() => setIsVideoReady(true)}
            onCanPlay={() => setIsVideoReady(true)}
          >
            {shouldLoadMedia &&
              videoSources.map((s) => <source key={s.src} src={s.src} type={s.type} />)}
          </video>
        )}
      </>
    );
  };

  if (isTouchEnv) {
    const halfPx = touchStrength / 2;
    return (
      <section
        ref={containerRef}
        data-touch-sda={useNativeTouchSda ? "true" : "false"}
        className={`parallax-touch-section relative overflow-clip bg-[#03050a] ${height} ${blendMode}`}
        style={sectionStyle}
      >
        {renderEdgeFades()}
        <div className={`relative z-10 h-full ${contentClasses}`}>{children}</div>
        {useNativeTouchSda ? (
          <div
            aria-hidden="true"
            className="parallax-touch-track absolute left-0 right-0 bottom-0 z-0 pointer-events-none"
            style={{ top: "-100svh" }}
          >
            <div
              ref={parallaxBgRef}
              className="parallax-touch-bg absolute left-0 right-0"
              style={
                {
                  top: `calc(100svh - ${halfPx}px)`,
                  bottom: `-${halfPx}px`,
                  backfaceVisibility: "hidden",
                  "--parallax-half-px": `${halfPx}px`,
                } as React.CSSProperties
              }
            >
              {renderBackgroundMedia()}
            </div>
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="absolute left-0 w-full z-0 pointer-events-none overflow-clip"
            style={{
              top: `-${halfPx}px`,
              height: `calc(100% + ${touchStrength}px)`,
            }}
          >
            <div
              ref={parallaxBgRef}
              className="relative w-full h-full"
              style={{ backfaceVisibility: "hidden" }}
            >
              {renderBackgroundMedia()}
            </div>
          </div>
        )}
      </section>
    );
  }

  return (
    <section
      ref={containerRef}
      className={`relative overflow-hidden bg-[#03050a] ${height} ${blendMode}`}
      style={sectionStyle}
    >
      {renderEdgeFades()}
      <div className={`relative z-10 h-full ${contentClasses}`}>{children}</div>

      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div
          ref={parallaxBgRef}
          className="relative w-full pointer-events-none"
          style={{
            top: `-${bgInsetPercent}%`,
            height: `${bgHeightPercent}%`,
            willChange: isParallaxEnabled ? "transform" : "auto",
            transform: "translateZ(0)",
          }}
        >
          {renderBackgroundMedia()}
        </div>
      </div>
    </section>
  );
};

export default React.memo(ParallaxSection);
