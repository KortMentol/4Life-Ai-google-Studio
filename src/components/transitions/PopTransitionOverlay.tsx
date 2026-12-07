import { usePerformanceTier } from "@/hooks/usePerformanceTier";
import React, { useLayoutEffect, useRef } from "react";

export const POP_VEIL_ID = "pop-transition-veil";

/**
 * Synchronously covers the viewport with the opaque obsidian veil inside
 * the `popstate` handler — BEFORE the browser can paint even a single intermediate frame.
 */
export const snapPopVeilOpaque = (): void => {
  if (typeof document === "undefined") return;
  const el = document.getElementById(POP_VEIL_ID);
  if (!el) return;
  el.style.transition = "none";
  el.style.willChange = "opacity";
  el.style.visibility = "visible";
  el.style.opacity = "1";
  // Flush opacity: 1 style synchronously before next paint
  void el.offsetWidth;
};

interface PopTransitionOverlayProps {
  isActive: boolean;
}

const PopTransitionOverlay: React.FC<PopTransitionOverlayProps> = ({ isActive }) => {
  const tier = usePerformanceTier();
  const veilRef = useRef<HTMLDivElement>(null);
  const wasActiveRef = useRef(false);

  useLayoutEffect(() => {
    const el = veilRef.current;
    if (!el) return;

    if (isActive) {
      wasActiveRef.current = true;
      el.style.transition = "none";
      el.style.willChange = "opacity";
      el.style.visibility = "visible";
      el.style.opacity = "1";
      return;
    }

    // Nothing to fade out on initial mount when inactive
    if (!wasActiveRef.current && el.style.visibility !== "visible") {
      return;
    }
    wasActiveRef.current = false;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      el.style.transition = "none";
      el.style.opacity = "0";
      el.style.visibility = "hidden";
      el.style.willChange = "auto";
      return;
    }

    const durationMs = tier === "low" ? 260 : 520;
    const easing = tier === "low" ? "ease-out" : "cubic-bezier(0.22, 1, 0.36, 1)";

    let rafId = 0;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
    let finished = false;

    const finishHide = () => {
      if (finished) return;
      finished = true;
      el.removeEventListener("transitionend", onTransitionEnd);
      if (fallbackTimer !== null) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      // Only hide if another POP did not re-activate the veil synchronously
      if (el.style.opacity === "0") {
        el.style.transition = "none";
        el.style.visibility = "hidden";
        el.style.willChange = "auto";
      }
    };

    const onTransitionEnd = (event: TransitionEvent) => {
      if (event.target === el && event.propertyName === "opacity") {
        finishHide();
      }
    };

    el.addEventListener("transitionend", onTransitionEnd);

    rafId = requestAnimationFrame(() => {
      el.style.willChange = "opacity";
      el.style.transition = `opacity ${durationMs}ms ${easing}`;
      el.style.opacity = "0";
    });

    fallbackTimer = setTimeout(finishHide, durationMs + 100);

    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener("transitionend", onTransitionEnd);
      if (fallbackTimer !== null) {
        clearTimeout(fallbackTimer);
      }
    };
  }, [isActive, tier]);

  return (
    <div
      ref={veilRef}
      id={POP_VEIL_ID}
      aria-hidden="true"
      className="fixed inset-0 z-[2147483647] pointer-events-none"
      style={{
        backgroundColor: "#03050a",
        opacity: 0,
        visibility: "hidden",
      }}
    />
  );
};

export default PopTransitionOverlay;
