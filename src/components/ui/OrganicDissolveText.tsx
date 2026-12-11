/**
 * @module src/components/sandbox/OrganicDissolveText.tsx
 * @description Immersive-Garden-inspired time-driven atmospheric mist emergence.
 *
 * Key Architectural Properties (0 extra WebGL contexts, 0.00ms idle GPU/CPU):
 *  1. Threshold-Triggered & Time-Driven (decoupled from scroll speed):
 *     - Starts completely hidden when above the section.
 *     - As the user scrolls DOWN and the manifesto crosses into the lower-middle reading zone
 *       (`centerRatio <= 0.78`), triggers a silky 1.38s multi-spot mist emergence so letters
 *       materialize gently from atmospheric fog right as they reach viewport center.
 *     - Stays 100% solid as the user scrolls DOWN past it (NO exit fade chaos above center).
 *     - Reverses smoothly back into mist (0.72s) ONLY when scrolling back UP above the section
 *       (`centerRatio >= 0.92`), replaying fresh on every subsequent downward pass.
 *  2. Native DOM Crispness at Rest:
 *     - The HiDPI 2D mist canvas (`256x64` silky 4-octave mask, `feather = 0.42`) is ONLY visible
 *       during the ~1.38s bloom / ~0.72s reverse transition.
 *     - The instant `visibility === 1.0`, the real semantic DOM `<p>` takes over at `opacity: 1`
 *       and the canvas hides (`0.00ms` runtime cost + razor-sharp native browser typography!).
 *  3. 3-Tier Discipline:
 *     - High / Medium (Desktop & Touch): Full atmospheric mist reveal.
 *     - Low / prefers-reduced-motion: Canvas unmounted (`null`), crisp instant DOM `<p>`.
 */

import { usePerformanceTier } from "@/hooks";
import { lenis } from "@/lib/lenis";
import { isCoarseTouchDevice } from "@/utils/devicePerformance/devicePerformance";
import {
  buildOrganicNoiseField,
  DEFAULT_DISSOLVE_TRIGGER,
  type DissolveTriggerConfig,
  easeMistBloom,
  evaluateDissolveTriggerState,
  fillDissolveAlphaChannel,
  stepTimeDrivenProgress,
} from "@/utils/organicDissolveMath";
import React, { useEffect, useMemo, useRef } from "react";

export interface OrganicTextSegment {
  readonly text: string;
  readonly className?: string;
}

interface OrganicDissolveTextProps {
  /** Segments concatenating to the exact verbatim text */
  segments: readonly OrganicTextSegment[];
  className?: string;
  triggerConfig?: DissolveTriggerConfig;
  enterDurationSec?: number;
  exitDurationSec?: number;
  seed?: number;
}

interface TokenWord {
  readonly text: string;
  readonly className?: string;
  readonly trailingSpace: boolean;
}

const MASK_WIDTH = 256;
const MASK_HEIGHT = 64;
const PAD_Y = 12;
const MIST_FEATHER = 0.42;

function tokenizeSegments(segments: readonly OrganicTextSegment[]): TokenWord[] {
  const result: TokenWord[] = [];
  for (let s = 0; s < segments.length; s++) {
    const seg = segments[s];
    if (!seg) continue;
    const parts = seg.text.split(/(\s+)/);
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        const last = result[result.length - 1];
        if (last) {
          result[result.length - 1] = { ...last, trailingSpace: true };
        }
      } else {
        result.push({
          text: part,
          className: seg.className,
          trailingSpace: false,
        });
      }
    }
  }
  return result;
}

export const OrganicDissolveText: React.FC<OrganicDissolveTextProps> = ({
  segments,
  className = "",
  triggerConfig = DEFAULT_DISSOLVE_TRIGGER,
  enterDurationSec = 1.38,
  exitDurationSec = 0.72,
  seed = 42,
}) => {
  const tier = usePerformanceTier();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const paragraphRef = useRef<HTMLParagraphElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const isDissolveEnabled = tier !== "low" && !prefersReducedMotion;
  const tokens = useMemo(() => tokenizeSegments(segments), [segments]);
  const fullPlainText = useMemo(() => segments.map((s) => s.text).join(""), [segments]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const paragraph = paragraphRef.current;
    const canvas = canvasRef.current;

    if (!isDissolveEnabled || !wrapper || !paragraph || !canvas) {
      if (paragraph) {
        paragraph.style.opacity = "1";
        paragraph.style.transform = "";
      }
      if (wrapper) {
        wrapper.dataset.dissolveRevealed = "true";
        wrapper.dataset.dissolveVisibility = "1.000";
      }
      return;
    }

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const textCanvas = document.createElement("canvas");
    const textCtx = textCanvas.getContext("2d", { alpha: true });
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = MASK_WIDTH;
    maskCanvas.height = MASK_HEIGHT;
    const maskCtx = maskCanvas.getContext("2d", { alpha: true });

    if (!textCtx || !maskCtx) return;

    const noiseField = buildOrganicNoiseField(MASK_WIDTH, MASK_HEIGHT, seed);
    const maskImageData = maskCtx.createImageData(MASK_WIDTH, MASK_HEIGHT);
    for (let i = 0; i < MASK_WIDTH * MASK_HEIGHT; i++) {
      maskImageData.data[i * 4] = 255;
      maskImageData.data[i * 4 + 1] = 255;
      maskImageData.data[i * 4 + 2] = 255;
      maskImageData.data[i * 4 + 3] = 0;
    }

    let cssWidth = 0;
    let cssHeight = 0;
    let dpr = 1;
    let isBaked = false;
    let revealed = false;
    let linearProgress = 0; // Time-driven [0, 1]
    let lastDrawnVisual = -1;
    let rafId: number | null = null;
    let lastTs = 0;
    let destroyed = false;

    const applyRestOrCanvasLayer = (visual: number) => {
      wrapper.dataset.dissolveRevealed = revealed ? "true" : "false";
      wrapper.dataset.dissolveVisibility = visual.toFixed(3);

      // Subtle vertical mist lift (8px -> 0px) while materializing
      const liftY = (1 - visual) * 8;

      if (visual >= 0.999) {
        // Settled: native crisp DOM paragraph takes over, canvas dormant (0% GPU/CPU)
        paragraph.style.opacity = "1";
        paragraph.style.transform = "translate3d(0, 0, 0)";
        canvas.style.opacity = "0";
        canvas.style.transform = "translate3d(0, 0, 0)";
        return;
      }

      if (visual <= 0.001) {
        paragraph.style.opacity = "0";
        paragraph.style.transform = "translate3d(0, 8px, 0)";
        canvas.style.opacity = "0";
        canvas.style.transform = "translate3d(0, 8px, 0)";
        if (canvas.width > 0 && canvas.height > 0) {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
        return;
      }

      // Active mist transition: hide DOM <p>, display silky HiDPI mist canvas
      paragraph.style.opacity = "0";
      canvas.style.opacity = "1";
      canvas.style.transform = `translate3d(0, ${liftY.toFixed(2)}px, 0)`;

      const physW = canvas.width;
      const physH = canvas.height;
      if (physW === 0 || physH === 0 || !isBaked) return;

      fillDissolveAlphaChannel(noiseField, maskImageData.data, visual, MIST_FEATHER);
      maskCtx.putImageData(maskImageData, 0, 0);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "copy";
      ctx.drawImage(textCanvas, 0, 0);
      ctx.globalCompositeOperation = "destination-in";
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(maskCanvas, 0, 0, physW, physH);
      ctx.globalCompositeOperation = "source-over";
    };

    const drawIfChanged = (force = false) => {
      const visual = revealed ? easeMistBloom(linearProgress) : linearProgress * linearProgress;
      if (!force && Math.abs(visual - lastDrawnVisual) < 0.0012 && lastDrawnVisual >= 0) {
        return;
      }
      lastDrawnVisual = visual;
      applyRestOrCanvasLayer(visual);
    };

    const captureWordColors = () => {
      const wordEls = paragraph.querySelectorAll<HTMLSpanElement>("[data-od-word]");
      for (let i = 0; i < wordEls.length; i++) {
        const el = wordEls[i];
        if (!el) continue;
        const computedColor = window.getComputedStyle(el).color;
        if (computedColor && computedColor !== "rgba(0, 0, 0, 0)" && computedColor !== "transparent") {
          el.dataset.odColor = computedColor;
        }
      }
    };

    const bakeOffscreenText = () => {
      if (destroyed) return;
      const pRect = paragraph.getBoundingClientRect();
      if (pRect.width < 10 || pRect.height < 10) return;

      cssWidth = Math.ceil(pRect.width);
      cssHeight = Math.ceil(pRect.height);
      const maxDpr = tier === "high" ? 2 : 1.5;
      dpr = Math.min(maxDpr, window.devicePixelRatio || 1);

      const canvasCssH = cssHeight + PAD_Y * 2;
      const physW = Math.max(1, Math.round(cssWidth * dpr));
      const physH = Math.max(1, Math.round(canvasCssH * dpr));

      canvas.width = physW;
      canvas.height = physH;
      canvas.style.width = `${cssWidth}px`;
      canvas.style.height = `${canvasCssH}px`;

      textCanvas.width = physW;
      textCanvas.height = physH;

      textCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      textCtx.clearRect(0, 0, cssWidth, canvasCssH);
      textCtx.textBaseline = "middle";

      const wordEls = paragraph.querySelectorAll<HTMLSpanElement>("[data-od-word]");
      for (let i = 0; i < wordEls.length; i++) {
        const el = wordEls[i];
        if (!el) continue;
        const text = el.textContent;
        if (!text) continue;

        const wRect = el.getBoundingClientRect();
        const style = window.getComputedStyle(el);
        const resolvedColor = el.dataset.odColor || style.color;

        textCtx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        textCtx.fillStyle = resolvedColor;

        const x = wRect.left - pRect.left;
        const y = wRect.top - pRect.top + PAD_Y + wRect.height * 0.51;

        const letterSpacing = parseFloat(style.letterSpacing);
        if (!Number.isNaN(letterSpacing) && Math.abs(letterSpacing) > 0.05 && "letterSpacing" in textCtx) {
          (textCtx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = style.letterSpacing;
        } else if ("letterSpacing" in textCtx) {
          (textCtx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0px";
        }

        textCtx.fillText(text, x, y);
      }

      isBaked = true;
      lastDrawnVisual = -1;
      measureGeometry();
      evaluateScrollPosition(true);
    };

    const tick = (now: number) => {
      if (destroyed || document.hidden) {
        rafId = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      linearProgress = stepTimeDrivenProgress(
        linearProgress,
        revealed,
        dt,
        enterDurationSec,
        exitDurationSec,
      );

      drawIfChanged(false);

      const reachedTarget = (revealed && linearProgress >= 1) || (!revealed && linearProgress <= 0);
      if (!reachedTarget) {
        rafId = requestAnimationFrame(tick);
      } else {
        drawIfChanged(true);
        rafId = null;
      }
    };

    const ensureLoopRunning = () => {
      if (rafId !== null || destroyed || document.hidden) return;
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    let isNearViewport = false;
    let cachedCenterDocY = 0;
    let cachedVh = window.innerHeight || 1;
    let hasMeasuredGeometry = false;

    const measureGeometry = () => {
      const rect = wrapper.getBoundingClientRect();
      const scrollY = lenis ? lenis.animatedScroll : window.scrollY;
      cachedCenterDocY = rect.top + scrollY + rect.height * 0.5;
      cachedVh = window.innerHeight || 1;
      hasMeasuredGeometry = true;
    };

    const evaluateScrollPosition = (isInitialCheck = false) => {
      if (!isInitialCheck && !isNearViewport) return;
      if (isInitialCheck || !hasMeasuredGeometry) {
        measureGeometry();
      }
      const scrollY = lenis ? lenis.animatedScroll : window.scrollY;
      const centerRatio = (cachedCenterDocY - scrollY) / cachedVh;

      const nextRevealed = evaluateDissolveTriggerState(centerRatio, revealed, triggerConfig);

      if (isInitialCheck) {
        revealed = nextRevealed;
        // If page loaded already scrolled past the intro, show immediately; otherwise start hidden
        if (revealed && centerRatio < 0.35) {
          linearProgress = 1;
          drawIfChanged(true);
        } else if (revealed) {
          // Loaded right inside reading zone -> bloom gracefully from 0
          linearProgress = 0;
          drawIfChanged(true);
          ensureLoopRunning();
        } else {
          linearProgress = 0;
          drawIfChanged(true);
        }
        return;
      }

      if (nextRevealed !== revealed) {
        revealed = nextRevealed;
        wrapper.dataset.dissolveRevealed = revealed ? "true" : "false";
        ensureLoopRunning();
      }
    };

    const handleScroll = () => evaluateScrollPosition(false);

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else {
        const reachedTarget = (revealed && linearProgress >= 1) || (!revealed && linearProgress <= 0);
        if (!reachedTarget) {
          ensureLoopRunning();
        }
      }
    };

    // Start hidden until initial position check runs
    paragraph.style.opacity = "0";
    canvas.style.opacity = "0";

    let resizeTimer: number | null = null;
    const ro = new ResizeObserver(() => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        captureWordColors();
        bakeOffscreenText();
      }, 80);
    });
    ro.observe(paragraph);

    const isTouchEnv = isCoarseTouchDevice();
    let lastResizeWidth = window.innerWidth;
    const handleResize = () => {
      const currentW = window.innerWidth;
      // Ignore mobile browser URL-bar height-only resize events so Section 2 text dissolve never twitches
      if (isTouchEnv && currentW === lastResizeWidth) return;
      lastResizeWidth = currentW;
      measureGeometry();
      evaluateScrollPosition(false);
    };
    window.addEventListener("resize", handleResize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const initBake = () => {
      if (destroyed) return;
      captureWordColors();
      bakeOffscreenText();
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(initBake).catch(initBake);
    } else {
      initBake();
    }

    const io = new IntersectionObserver(
      (entries) => {
        const intersecting = Boolean(entries[0]?.isIntersecting);
        isNearViewport = intersecting;
        if (intersecting) {
          measureGeometry();
          evaluateScrollPosition(false);
        }
      },
      { rootMargin: "260px 0px 260px 0px", threshold: 0 },
    );
    io.observe(wrapper);

    // Strictly ONE scroll subscriber using cached document geometry -> zero getBoundingClientRect() during scroll
    if (lenis) {
      lenis.on("scroll", handleScroll);
    } else {
      window.addEventListener("scroll", handleScroll, { passive: true });
    }

    return () => {
      destroyed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (lenis) {
        lenis.off("scroll", handleScroll);
      } else {
        window.removeEventListener("scroll", handleScroll);
      }
    };
  }, [isDissolveEnabled, tier, triggerConfig, enterDurationSec, exitDurationSec, seed, fullPlainText, className]);

  return (
    <div
      ref={wrapperRef}
      className="relative"
      data-dissolve-enabled={isDissolveEnabled ? "true" : "false"}
      data-dissolve-revealed={isDissolveEnabled ? "false" : "true"}
    >
      {/* Semantic DOM <p> — always present for SEO, zero CLS, and razor-sharp display once settled */}
      <p
        ref={paragraphRef}
        aria-label={fullPlainText}
        className={`relative select-none ${className}`}
      >
        {tokens.map((tok, idx) => (
          <React.Fragment key={idx}>
            <span data-od-word className={tok.className}>
              {tok.text}
            </span>
            {tok.trailingSpace ? " " : null}
          </React.Fragment>
        ))}
      </p>

      {/* HiDPI atmospheric mist canvas — active ONLY during ~1.38s bloom / ~0.72s reverse, dormant at rest */}
      {isDissolveEnabled && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 select-none"
          style={{ top: `-${PAD_Y}px` }}
        />
      )}
    </div>
  );
};

export default OrganicDissolveText;
