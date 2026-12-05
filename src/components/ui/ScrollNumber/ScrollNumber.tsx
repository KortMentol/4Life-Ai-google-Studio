import { useFeatureFlag, usePerformanceTier } from "@/hooks";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React, { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

interface ScrollNumberProps {
  number: string;
  className?: string;
  /** Optional static non-translated trigger element so floating parallax never shifts fill timing */
  syncTriggerRef?: React.RefObject<HTMLElement | null>;
  scrollStart?: string;
  scrollEnd?: string;
}

const opticalNumeralStyle = {
  backgroundImage:
    "linear-gradient(180deg, #ffffff 0%, #e0f2fe 34%, #38bdf8 72%, rgba(6, 182, 212, 0.22) 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  WebkitTextFillColor: "transparent",
  color: "transparent",
} as const;

const ScrollNumber: React.FC<ScrollNumberProps> = ({
  number,
  className = "",
  syncTriggerRef,
  scrollStart = "top bottom",
  scrollEnd = "bottom 60%",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const tier = usePerformanceTier();

  const isTouchDevice =
    typeof window !== "undefined" ? "ontouchstart" in window || navigator.maxTouchPoints > 0 : false;
  const isScrollNumberFlagEnabled = useFeatureFlag("scrollNumberAnimation", tier !== "low");
  const isAnimEnabled = !isTouchDevice && isScrollNumberFlagEnabled;

  useEffect(() => {
    const container = containerRef.current;
    const mask = maskRef.current;
    const text = textRef.current;
    if (!container || !mask || !text) return;

    if (!isAnimEnabled) {
      gsap.set(mask, { yPercent: 0 });
      gsap.set(text, { yPercent: 0, opacity: 0.94 });
      return;
    }

    const triggerEl = syncTriggerRef?.current ?? container;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerEl,
          start: scrollStart,
          end: scrollEnd,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(mask, { yPercent: 100 }, { yPercent: 0, ease: "none", force3D: true }, 0);
      tl.fromTo(text, { yPercent: -100, opacity: 0 }, { yPercent: 0, opacity: 0.96, ease: "none", force3D: true }, 0);
    }, container);

    return () => ctx.revert();
  }, [isAnimEnabled, syncTriggerRef, scrollStart, scrollEnd]);

  return (
    <div ref={containerRef} className={`relative select-none ${className}`}>
      <div className="text-white/[0.06]">{number}</div>

      <div
        ref={maskRef}
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{
          willChange: isAnimEnabled ? "transform" : "auto",
        }}
      >
        <div
          ref={textRef}
          className="absolute inset-0"
          style={{
            ...opticalNumeralStyle,
            opacity: isAnimEnabled ? 0 : 0.94,
            willChange: isAnimEnabled ? "transform, opacity" : "auto",
          }}
        >
          {number}
        </div>
      </div>
    </div>
  );
};

export default ScrollNumber;
