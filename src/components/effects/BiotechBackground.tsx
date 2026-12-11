/**
 * @module components/effects/BiotechBackground
 * @description Премиальный адаптивный фон "Жидкий Металл" (Liquid Metal).
 * Чистый фоновый слой без дублирующих масок.
 * @author Geminis AI & Kort
 * @version 10.1.0
 */

import { useEffectsDebug } from "@/hooks/useEffectsDebug";
import { useDeviceProfile } from "@/hooks/usePerformanceTier";
import { IS_DEBUG_TOOLS_ENABLED } from "@/utils/debugMode";
import React, { useMemo } from "react";

export const OBSIDIAN_GRAIN_TILE_URL = "/images/backgrounds/obsidian-grain-256.png";

export interface BiotechBackgroundProps {
  /** 'classic' preserves production look; 'matte-grain' activates Variant B seamless cinema micro-grain across all 3 tiers */
  variant?: "classic" | "matte-grain";
  /** Toggle 96x96px architectural coordinate grid (default true) */
  showGrid?: boolean;
  /** Render grain inside this container (set false when mounting static non-parallaxed grain outside a parallax wrapper) */
  includeGrain?: boolean;
}

const BiotechBackground: React.FC<BiotechBackgroundProps> = ({
  variant = "classic",
  showGrid = true,
  includeGrain = true,
}) => {
  const { tier, inputClass } = useDeviceProfile();
  const efxFlags = useEffectsDebug();

  const showBackground = IS_DEBUG_TOOLS_ENABLED ? efxFlags.morphingBackground : true;
  const showGlow = IS_DEBUG_TOOLS_ENABLED ? efxFlags.bgGlowLights : true;

  const isTouchDevice = inputClass === "touch";
  const isHigh = tier === "high";
  const isLow = tier === "low";
  const isMatteGrain = variant === "matte-grain";

  const renderedContent = useMemo(() => {
    if (!showBackground) return null;

    // Single-pass mobile TBDR fillrate diet (cuts 10-layer 4500px alpha overdraw to 1 compositor pass on Adreno/Mali)
    if (isTouchDevice) {
      const touchLayers = [
        "radial-gradient(130% 100% at 50% 20%, transparent 45%, rgba(0, 0, 0, 0.58) 100%)",
        ...(showGlow
          ? [
              "radial-gradient(62% 22% at 24% 24%, rgba(6, 182, 212, 0.16) 0%, transparent 72%)",
              "radial-gradient(64% 22% at 78% 58%, rgba(59, 130, 246, 0.14) 0%, transparent 72%)",
              "radial-gradient(58% 20% at 48% 84%, rgba(14, 165, 233, 0.12) 0%, transparent 70%)",
            ]
          : []),
        "linear-gradient(120deg, #04070d 0%, #06222e 30%, #041928 52%, #051e30 70%, #04070d 100%)",
      ].join(", ");

      return (
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0"
          style={{
            backgroundColor: "#03050a",
            backgroundImage: touchLayers,
          }}
        />
      );
    }

    return (
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0"
        style={{ backgroundColor: "#03050a" }}
      >
        {/* Базовый градиент жидкого металла */}
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(120deg, #04070d 0%, #062430 30%, #041b2b 50%, #052033 68%, #04070d 100%)",
          }}
        />

        {/* Архитектурная координатная сетка (0.0ms GPU, все 3 тира включая Low) */}
        {showGrid && (
          <div
            data-biotech-grid="true"
            className={`absolute inset-0 ${isMatteGrain ? "opacity-[0.024]" : "opacity-[0.032]"}`}
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(186,230,253,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(186,230,253,0.5) 1px, transparent 1px)",
              backgroundSize: "96px 96px",
            }}
          />
        )}

        {/* Два мягких диагональных каустических луча студийного света (все 3 тира) */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(125deg, transparent 32%, rgba(34,211,238,0.055) 48%, rgba(186,230,253,0.03) 52%, transparent 68%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(235deg, transparent 36%, rgba(34,211,238,0.045) 50%, rgba(186,230,253,0.025) 54%, transparent 70%)",
          }}
        />

        {/* Локальные статические ноды свечения */}
        {showGlow && (
          <div className="absolute inset-0">
            <div
              className="absolute left-[30%] top-[8%] w-[60vw] h-[60vw] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(14,165,233,0.16) 0%, transparent 70%)" }}
            />
            <div
              className="absolute left-[20%] top-[27%] w-[65vw] h-[65vw] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(6,182,212,0.20) 0%, transparent 70%)" }}
            />
            <div
              className="absolute right-[-10%] top-[50%] w-[65vw] h-[65vw] -translate-y-1/2 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 70%)" }}
            />
            <div
              className="absolute left-[50%] top-[73%] w-[70vw] h-[70vw] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(6,182,212,0.18) 0%, transparent 70%)" }}
            />
            <div
              className={`absolute left-[50%] ${isMatteGrain ? "top-[85%]" : "top-[92%]"} w-[50vw] h-[50vw] -translate-x-1/2 -translate-y-1/2 rounded-full`}
              style={{
                background: isMatteGrain
                  ? "radial-gradient(circle, rgba(14,165,233,0.13) 0%, transparent 68%)"
                  : "radial-gradient(circle, rgba(14,165,233,0.18) 0%, transparent 70%)",
              }}
            />
          </div>
        )}

        {/* HIGH TIER ONLY: Акцентные блики */}
        {isHigh && showGlow && (
          <div className="absolute inset-0">
            <div
              className="absolute left-[20%] top-[27%] h-[90vw] w-[90vw] -translate-x-1/2 -translate-y-1/2 opacity-60"
              style={{
                background:
                  "radial-gradient(50% 50% at 50% 50%, rgba(34,211,238,0.15) 0%, rgba(34,211,238,0.02) 60%, transparent 100%)",
              }}
            />
            <div
              className="absolute left-[50%] top-[73%] h-[90vw] w-[90vw] -translate-x-1/2 -translate-y-1/2 opacity-60"
              style={{
                background:
                  "radial-gradient(50% 50% at 50% 50%, rgba(59,130,246,0.15) 0%, rgba(59,130,246,0.02) 60%, transparent 100%)",
              }}
            />
          </div>
        )}

        {/* Variant B: Бесшовное матовое кинозерно (когда включено внутри слоя) */}
        {includeGrain &&
          (isMatteGrain ? (
            <div
              data-biotech-grain="matte"
              className="absolute inset-0"
              style={{
                backgroundImage: `url("${OBSIDIAN_GRAIN_TILE_URL}")`,
                backgroundRepeat: "repeat",
                backgroundSize: "192px 192px",
                opacity: isLow || isTouchDevice ? 0.045 : 0.095,
                mixBlendMode: isLow || isTouchDevice ? "normal" : "overlay",
              }}
            />
          ) : (
            isHigh && !isTouchDevice && <div className="absolute inset-0 bg-noise-overlay" />
          ))}

        {/* Виньетка глубины */}
        <div
          className="absolute inset-0"
          style={{
            background: "radial-gradient(130% 100% at 50% 20%, transparent 45%, rgba(0, 0, 0, 0.6) 100%)",
          }}
        />
      </div>
    );
  }, [showBackground, showGlow, isTouchDevice, isHigh, isLow, isMatteGrain, showGrid, includeGrain]);

  return renderedContent;
};

export default React.memo(BiotechBackground);
