/**
 * @module src/components/ui/ZeroPaintSpecularRim.tsx
 * @description 2027+ Zero-Paint Specular Border Chamber.
 * Moves a pre-baked static radial orb strictly via GPU compositor `translate3d(x, y, 0)`
 * inside a `1px` outer shell + opaque inner monolith (0 `mask-composite`, 0 `radial-gradient` repaints).
 * Caches `getBoundingClientRect()` + `window.scrollY` on `pointerenter` and throttles updates to 1x/RAF.
 * Adapts strictly across 3 hardware tiers + touch:
 *  - High Desktop: 1px perimeter orb + ultra-subtle interior specular sheen
 *  - Medium Desktop: 1px perimeter orb only
 *  - Low / Touch: zero pointer listeners, zero orbs — crisp static anodized 1px top rim
 */

import { usePerformanceTier } from "@/hooks";
import { isCoarseTouchDevice } from "@/utils/devicePerformance/devicePerformance";
import React, { memo, useCallback, useEffect, useRef } from "react";

interface ZeroPaintSpecularRimProps {
  children: React.ReactNode;
  accent?: "cyan" | "gold";
  className?: string;
  innerClassName?: string;
  enableInteriorSheen?: boolean;
}

const IS_TOUCH_ENV = isCoarseTouchDevice();

export const ZeroPaintSpecularRim: React.FC<ZeroPaintSpecularRimProps> = ({
  children,
  accent = "cyan",
  className = "",
  innerClassName = "",
  enableInteriorSheen = true,
}) => {
  const tier = usePerformanceTier();
  const isInteractive = !IS_TOUCH_ENV && tier !== "low";
  const showInteriorSheen = isInteractive && tier === "high" && enableInteriorSheen;

  const shellRef = useRef<HTMLDivElement>(null);
  const borderOrbRef = useRef<HTMLDivElement>(null);
  const sheenOrbRef = useRef<HTMLDivElement>(null);

  const rectCacheRef = useRef<{ rect: DOMRect; scrollY: number } | null>(null);
  const pendingPointRef = useRef<{ x: number; y: number } | null>(null);
  const rafIdRef = useRef<number | null>(null);

  const flushTransform = useCallback(() => {
    rafIdRef.current = null;
    const pt = pendingPointRef.current;
    if (!pt) return;
    const transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0)`;
    if (borderOrbRef.current) {
      borderOrbRef.current.style.transform = transform;
    }
    if (sheenOrbRef.current) {
      sheenOrbRef.current.style.transform = transform;
    }
  }, []);

  const schedulePoint = useCallback(
    (clientX: number, clientY: number) => {
      const el = shellRef.current;
      if (!el) return;
      let cached = rectCacheRef.current;
      if (!cached) {
        cached = { rect: el.getBoundingClientRect(), scrollY: window.scrollY };
        rectCacheRef.current = cached;
      }
      const scrollDelta = window.scrollY - cached.scrollY;
      pendingPointRef.current = {
        x: clientX - cached.rect.left,
        y: clientY - (cached.rect.top - scrollDelta),
      };
      if (rafIdRef.current === null) {
        rafIdRef.current = requestAnimationFrame(flushTransform);
      }
    },
    [flushTransform],
  );

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isInteractive || e.pointerType !== "mouse") return;
      const el = shellRef.current;
      if (!el) return;
      rectCacheRef.current = { rect: el.getBoundingClientRect(), scrollY: window.scrollY };
      schedulePoint(e.clientX, e.clientY);
      if (borderOrbRef.current) borderOrbRef.current.style.opacity = "1";
      if (sheenOrbRef.current) sheenOrbRef.current.style.opacity = "1";
    },
    [isInteractive, schedulePoint],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isInteractive || e.pointerType !== "mouse") return;
      schedulePoint(e.clientX, e.clientY);
    },
    [isInteractive, schedulePoint],
  );

  const handlePointerLeave = useCallback(() => {
    if (borderOrbRef.current) borderOrbRef.current.style.opacity = "0";
    if (sheenOrbRef.current) sheenOrbRef.current.style.opacity = "0";
    rectCacheRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  const borderGradient =
    accent === "gold"
      ? "radial-gradient(circle, rgba(201,166,89,0.85) 0%, rgba(185,151,74,0.34) 42%, rgba(185,151,74,0) 70%)"
      : "radial-gradient(circle, rgba(34,211,238,0.82) 0%, rgba(6,182,212,0.32) 42%, rgba(6,182,212,0) 70%)";

  const sheenGradient =
    accent === "gold"
      ? "radial-gradient(circle, rgba(201,166,89,0.11) 0%, rgba(185,151,74,0.03) 45%, rgba(185,151,74,0) 72%)"
      : "radial-gradient(circle, rgba(34,211,238,0.09) 0%, rgba(6,182,212,0.025) 45%, rgba(6,182,212,0) 72%)";

  const topRimGradient =
    accent === "gold"
      ? "linear-gradient(90deg, transparent 8%, rgba(201,166,89,0.42) 50%, transparent 92%)"
      : "linear-gradient(90deg, transparent 8%, rgba(186,230,253,0.36) 50%, transparent 92%)";

  const baseBorderColor = accent === "gold" ? "rgba(185,151,74,0.18)" : "rgba(255,255,255,0.10)";

  return (
    <div
      ref={shellRef}
      onPointerEnter={isInteractive ? handlePointerEnter : undefined}
      onPointerMove={isInteractive ? handlePointerMove : undefined}
      onPointerLeave={isInteractive ? handlePointerLeave : undefined}
      className={`relative overflow-hidden rounded-[1.75rem] p-px ${className}`}
      style={{
        backgroundColor: baseBorderColor,
        contain: "layout style paint",
      }}
    >
      {/* Pre-baked 1px perimeter specular orb (Zero-Paint translate3d) */}
      {isInteractive && (
        <div
          ref={borderOrbRef}
          aria-hidden="true"
          className="pointer-events-none absolute -left-[180px] -top-[180px] h-[360px] w-[360px] rounded-full opacity-0 transition-opacity duration-300"
          style={{
            backgroundImage: borderGradient,
            willChange: "transform, opacity",
          }}
        />
      )}

      {/* Opaque Inner Mineral-Obsidian Monolith */}
      <div
        className={`relative z-10 h-full w-full overflow-hidden rounded-[calc(1.75rem-1px)] bg-[#060b15] ${innerClassName}`}
      >
        {/* Static top-edge anodized highlight (0.1ms even on Low Tier) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px"
          style={{ backgroundImage: topRimGradient }}
        />

        {/* High-Tier Desktop subtle interior specular sheen */}
        {showInteriorSheen && (
          <div
            ref={sheenOrbRef}
            aria-hidden="true"
            className="pointer-events-none absolute -left-[220px] -top-[220px] z-10 h-[440px] w-[440px] rounded-full opacity-0 transition-opacity duration-300"
            style={{
              backgroundImage: sheenGradient,
              willChange: "transform, opacity",
            }}
          />
        )}

        {children}
      </div>
    </div>
  );
};

export default memo(ZeroPaintSpecularRim);
