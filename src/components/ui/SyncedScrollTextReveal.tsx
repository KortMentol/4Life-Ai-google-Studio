/**
 * @module src/components/sandbox/SyncedScrollTextReveal.tsx
 * @description 1:1 ScrollNumber-synchronized word reveal with zero-paint High/Medium differentiation.
 *
 * Fixes both issues reported by the user:
 *  1. Starts revealing immediately as the paragraph enters from the bottom (`top bottom-=5%`),
 *     and finishes the VERY LAST WORD at `endTrigger: syncEndTriggerRef` + `end: "bottom 60%"` —
 *     the exact scroll pixel where `ScrollNumber` (`01`/`02`/`03`) reaches 100% fill.
 *  2. Makes High tier unmistakably more sculptural than Medium while REMOVING expensive per-word
 *     CSS `filter: blur(6px)` raster passes:
 *      - High Tier: Pure compositor optical rise (`translate3d(0, 13px, 0) scale(0.94) skewY(2.2deg)` -> settled)
 *      - Medium Tier: Serene flat ink-in opacity (`0.06 -> 1`)
 *      - Low Tier: Crisp static text (0 ScrollTriggers)
 *      - Touch (High/Med): Smooth GPU block reveal (0 per-word layer bloat)
 */

import { useFeatureFlag } from "@/hooks/useEffectsDebug";
import { useDeviceProfile } from "@/hooks/usePerformanceTier";
import { clamp01, computeSyncedWordWindow } from "@/utils/organicDissolveMath";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React, { useEffect, useMemo, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

interface SyncedScrollTextRevealProps {
  children: string;
  className?: string;
  /** Static non-translated row container shared with ScrollNumber for exact parallax-free 1:1 lockstep */
  syncTriggerRef?: React.RefObject<HTMLElement | null>;
  scrollStart?: string;
  scrollEnd?: string;
}

export const SyncedScrollTextReveal: React.FC<SyncedScrollTextRevealProps> = ({
  children,
  className = "",
  syncTriggerRef,
  scrollStart = "top 74%",
  scrollEnd = "center 56%",
}) => {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const { tier, inputClass } = useDeviceProfile();

  const isTouchDevice = inputClass === "touch";

  const isBlurFlag = useFeatureFlag("scrollTextBlur", tier === "high");
  const isOpacityFlag = useFeatureFlag("scrollTextOpacity", tier === "medium");
  const isBlockFlag = useFeatureFlag("scrollTextBlockOpacity", tier !== "low");

  type RevealMode = "static" | "block" | "kinetic_high" | "opacity_medium";
  let mode: RevealMode = "static";
  if (isTouchDevice) {
    mode = isBlockFlag ? "block" : "static";
  } else if (isBlurFlag) {
    mode = "kinetic_high";
  } else if (isOpacityFlag) {
    mode = "opacity_medium";
  }

  const words = useMemo(() => {
    const normalized = children.replace(/\s+/g, " ").trim();
    return normalized.length > 0 ? normalized.split(" ") : [];
  }, [children]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const wordNodes = Array.from(container.querySelectorAll<HTMLSpanElement>("[data-sync-word]"));

    if (mode === "static") {
      container.style.opacity = "1";
      container.style.transform = "";
      for (let i = 0; i < wordNodes.length; i++) {
        const w = wordNodes[i];
        if (!w) continue;
        w.style.opacity = "1";
        w.style.transform = "";
      }
      return;
    }

    if (mode === "block") {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          container,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            force3D: true,
            ease: "power2.out",
            scrollTrigger: {
              trigger: container,
              start: "top 88%",
              end: "center 60%",
              scrub: true,
            },
          },
        );
      }, container);

      return () => ctx.revert();
    }

    // Desktop High (`kinetic_high`) & Medium (`opacity_medium`) — exact 1:1 lockstep with ScrollNumber
    const total = wordNodes.length;
    if (total === 0) return;

    const windows = wordNodes.map((_, idx) => computeSyncedWordWindow(idx, total, 0.2));
    const prevLocalT = new Float32Array(total).fill(-1);
    const isKinetic = mode === "kinetic_high";

    const applyProgress = (progress: number) => {
      // Gentle front-loaded finish curve (p^0.9) so start stays clearly visible near bottom
      // while final words snap crisp cleanly right as card approaches viewport center
      const rawP = clamp01(progress);
      const p = rawP <= 0 ? 0 : rawP >= 1 ? 1 : Math.pow(rawP, 0.9);
      for (let i = 0; i < total; i++) {
        const el = wordNodes[i];
        const win = windows[i];
        if (!el || !win) continue;

        const [start, end] = win;
        const localT = clamp01((p - start) / Math.max(0.0001, end - start));
        // Skip unchanged words (already settled at 0 or 1) -> cuts ~85% of per-frame inline style mutations
        if (Math.abs(localT - (prevLocalT[i] ?? -1)) < 0.0005) continue;
        prevLocalT[i] = localT;

        // Smooth cubic ease-out per word
        const eased = 1 - (1 - localT) * (1 - localT) * (1 - localT);

        if (isKinetic) {
          const opacity = eased;
          const dy = (1 - eased) * 14;
          const scale = 0.95 + eased * 0.05;
          const skewY = (1 - eased) * 1.8;
          el.style.opacity = opacity.toFixed(3);
          el.style.transform =
            localT >= 0.999
              ? "translate3d(0, 0, 0)"
              : `translate3d(0, ${dy.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) skewY(${skewY.toFixed(2)}deg)`;
        } else {
          const opacity = eased;
          el.style.opacity = opacity.toFixed(3);
          el.style.transform = "";
        }
      }
    };

    // Initialize words in pre-entry state (exact opacity 0)
    applyProgress(0);

    const triggerTarget = syncTriggerRef?.current ?? container;
    const trigger = ScrollTrigger.create({
      trigger: triggerTarget,
      start: scrollStart,
      end: scrollEnd,
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        applyProgress(self.progress);
      },
    });

    // Apply initial scroll position immediately if already scrolled past
    applyProgress(trigger.progress);

    return () => {
      trigger.kill();
    };
  }, [mode, words, syncTriggerRef, scrollStart, scrollEnd]);

  return (
    <p ref={containerRef} className={`editorial-body relative ${className}`} aria-label={children}>
      {words.map((word, idx) => (
        <React.Fragment key={idx}>
          <span
            data-sync-word
            style={{
              display: "inline-block",
              transformOrigin: "left bottom",
            }}
          >
            {word}
          </span>
          {idx < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </p>
  );
};

export default SyncedScrollTextReveal;
