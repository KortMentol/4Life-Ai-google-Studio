/**
 * @module components/effects/TextShineEffect
 * @description 1:1 Clinical Obsidian Metallic Cyan Diagonal Shine (110deg).
 * Runs purely via isolated CSS `@keyframes header-metallic-shine` (`contain: layout style paint`)
 * with ZERO JavaScript rAF loops and automatic CSS `animation-play-state: paused` whenever
 * the Header slides off-screen (`data-header-hidden="true"`), eliminating main-thread
 * style dirtying during Lenis scroll across desktop-medium & desktop-high.
 */

import { useDeviceProfile, useFeatureFlag } from "@/hooks";
import React from "react";

interface ShineTextProps {
  text: string;
  className?: string;
  speed?: number;
  delay?: number;
}

const TextShineEffect: React.FC<ShineTextProps> = ({ text, className = "", speed = 3, delay = 2.5 }) => {
  const { tier, inputClass } = useDeviceProfile();
  const isTouchEnv = inputClass === "touch";
  const isShineEnabled = useFeatureFlag("textShineAnimation", tier !== "low");

  // Touch devices & low tier: crisp static label with zero animation cost
  if (isTouchEnv || !isShineEnabled) {
    return <span className={className}>{text}</span>;
  }

  const cycleDurationSec = Math.max(0.5, speed + delay);

  return (
    <span
      className={`text-metallic-shine ${className}`}
      style={{ "--shine-cycle-duration": `${cycleDurationSec}s` } as React.CSSProperties}
    >
      {text}
    </span>
  );
};

export default React.memo(TextShineEffect);
