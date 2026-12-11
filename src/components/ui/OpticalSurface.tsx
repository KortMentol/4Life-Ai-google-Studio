/**
 * @module src/components/ui/OpticalSurface.tsx
 * @description 2026+ Zero-Paint GPU-only specular anodized obsidian glass surface.
 * Uses a 1px outer shell (`p-px`) + pre-baked static radial orb translated strictly via GPU
 * `translate3d(x, y, 0)` under an opaque `#050811` monolith — zero Skia texture repaints,
 * zero `maskComposite`, zero `getBoundingClientRect()` inside `pointermove`.
 * Adapts cleanly across High / Medium / Low tiers and fine-pointer vs touch devices.
 */

import { usePerformanceTier } from "@/hooks";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type OpticalAccent = "cyan" | "gold" | "blue";

interface OpticalSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  accent?: OpticalAccent;
  /** Enables subtle ±2deg magnetic optical plane tilt on High-tier desktop only */
  tilt?: boolean;
  /** Optional layout, radius, and padding classes */
  className?: string;
  children: React.ReactNode;
}

interface CachedSurfaceRect {
  left: number;
  top: number;
  width: number;
  height: number;
  enterScrollY: number;
}

const ACCENT_MAP: Record<OpticalAccent, { border: string; sheen: string; topEdge: string }> = {
  cyan: {
    border: "rgba(34, 211, 238, 0.55)",
    sheen: "rgba(6, 182, 212, 0.13)",
    topEdge: "rgba(34, 211, 238, 0.28)",
  },
  gold: {
    border: "rgba(185, 151, 74, 0.62)",
    sheen: "rgba(185, 151, 74, 0.14)",
    topEdge: "rgba(185, 151, 74, 0.32)",
  },
  blue: {
    border: "rgba(59, 130, 246, 0.58)",
    sheen: "rgba(22, 68, 248, 0.16)",
    topEdge: "rgba(96, 165, 250, 0.28)",
  },
};

const OUTER_CLASS_PATTERN =
  /^(?:(?:sm|md|lg|xl|2xl):)?(?:rounded(?:-[\w[\]./%-]+)?|flex-1|grow(?:-\d+)?|shrink(?:-\d+)?|min-h-[\w[\]./%-]+|max-h-[\w[\]./%-]+|h-[\w[\]./%-]+|min-w-[\w[\]./%-]+|max-w-[\w[\]./%-]+|w-[\w[\]./%-]+|m[trblxy]?-[\w[\]./%-]+|col-span-[\w[\]./%-]+|row-span-[\w[\]./%-]+|self-[\w-]+|order-[\w-]+|group(?:\/[\w-]+)?|cursor-[\w-]+|transition-colors|duration-\d+)$/;

function splitSurfaceClasses(className: string): {
  outerClasses: string;
  innerClasses: string;
  outerBorderBg: string;
} {
  const outer: string[] = [];
  const inner: string[] = [];
  let outerBorderBg = "bg-white/[0.08]";

  for (const token of className.split(/\s+/)) {
    if (!token) continue;
    if (token.startsWith("border-cyan-")) {
      outerBorderBg = token.replace(/^border-/, "bg-");
      continue;
    }
    if (token.startsWith("border-amber-") || token.startsWith("border-[#B9974A]") || token.startsWith("border-[#C9A659]")) {
      outerBorderBg = token.replace(/^border-/, "bg-");
      continue;
    }
    if (OUTER_CLASS_PATTERN.test(token)) {
      outer.push(token);
    } else {
      inner.push(token);
    }
  }

  return {
    outerClasses: outer.join(" "),
    innerClasses: inner.join(" "),
    outerBorderBg,
  };
}

export const OpticalSurface: React.FC<OpticalSurfaceProps> = ({
  accent = "cyan",
  tilt = false,
  className = "",
  children,
  style,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  ...rest
}) => {
  const tier = usePerformanceTier();
  const surfaceRef = useRef<HTMLDivElement>(null);
  const borderOrbRef = useRef<HTMLDivElement>(null);
  const sheenOrbRef = useRef<HTMLDivElement>(null);

  const cachedRectRef = useRef<CachedSurfaceRect | null>(null);
  const pendingPointerRef = useRef<{ clientX: number; clientY: number } | null>(null);
  const rafIdRef = useRef<number | null>(null);

  const canTrackPointerRef = useRef(false);
  const prefersReducedRef = useRef(false);

  const [isFinePointer, setIsFinePointer] = useState<boolean>(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return (
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canTrack = finePointer && !reduced && tier !== "low";
    canTrackPointerRef.current = canTrack;
    prefersReducedRef.current = reduced;
    setIsFinePointer(finePointer && !reduced);
  }, [tier]);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerEnter?.(e);
      if (!canTrackPointerRef.current) return;
      const el = surfaceRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      cachedRectRef.current = {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        enterScrollY: window.scrollY,
      };

      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;
      const orbTransform = `translate3d(${localX.toFixed(1)}px, ${localY.toFixed(1)}px, 0)`;

      if (tilt && tier === "high" && !prefersReducedRef.current) {
        el.style.transition = "none";
      }

      if (borderOrbRef.current) {
        borderOrbRef.current.style.transform = orbTransform;
        borderOrbRef.current.style.opacity = "1";
      }
      if (sheenOrbRef.current) {
        sheenOrbRef.current.style.transform = orbTransform;
        sheenOrbRef.current.style.opacity = "1";
      }
    },
    [onPointerEnter, tilt, tier],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(e);
      if (!canTrackPointerRef.current || !cachedRectRef.current) return;

      pendingPointerRef.current = { clientX: e.clientX, clientY: e.clientY };
      if (rafIdRef.current !== null) return;

      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        const pos = pendingPointerRef.current;
        const cached = cachedRectRef.current;
        const el = surfaceRef.current;
        if (!pos || !cached || !el) return;

        const localX = pos.clientX - cached.left;
        const localY = pos.clientY - (cached.top - (window.scrollY - cached.enterScrollY));
        const orbTransform = `translate3d(${localX.toFixed(1)}px, ${localY.toFixed(1)}px, 0)`;

        if (borderOrbRef.current) {
          borderOrbRef.current.style.transform = orbTransform;
        }
        if (sheenOrbRef.current) {
          sheenOrbRef.current.style.transform = orbTransform;
        }

        if (tilt && tier === "high" && !prefersReducedRef.current && cached.width > 0 && cached.height > 0) {
          const nx = (localX / cached.width - 0.5) * 2;
          const ny = (localY / cached.height - 0.5) * 2;
          const rotY = nx * 2.2;
          const rotX = -ny * 2.2;
          el.style.transform = `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translate3d(0, -2px, 0)`;
        }
      });
    },
    [onPointerMove, tilt, tier],
  );

  const handlePointerLeave = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(e);
      cachedRectRef.current = null;
      pendingPointerRef.current = null;

      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }

      if (borderOrbRef.current) {
        borderOrbRef.current.style.opacity = "0";
      }
      if (sheenOrbRef.current) {
        sheenOrbRef.current.style.opacity = "0";
      }

      const el = surfaceRef.current;
      if (el && tilt) {
        el.style.transition = "";
        el.style.transform = "perspective(1100px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)";
      }
    },
    [onPointerLeave, tilt],
  );

  const palette = ACCENT_MAP[accent];
  const isLow = tier === "low";
  const showBorderOrb = !isLow && isFinePointer;
  const showSheenOrb = tier === "high" && isFinePointer;

  const { outerClasses, innerClasses, outerBorderBg } = useMemo(() => splitSurfaceClasses(className), [className]);

  return (
    <div
      ref={surfaceRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative overflow-hidden p-px flex flex-col ${outerBorderBg} transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.985] ${outerClasses}`}
      {...rest}
    >
      {/* Zero-Paint 1px Perimeter Specular Orb (Medium & High fine-pointer desktop only; null on Low & Touch) */}
      {showBorderOrb ? (
        <div
          ref={borderOrbRef}
          aria-hidden="true"
          className="pointer-events-none absolute -top-[160px] -left-[160px] z-0 w-[320px] h-[320px] rounded-full opacity-0 transition-opacity duration-300"
          style={{
            backgroundImage: `radial-gradient(circle, ${palette.border} 0%, transparent 65%)`,
            transform: "translate3d(0px, 0px, 0)",
          }}
        />
      ) : null}

      {/* Opaque Inner Mineral-Slate Monolith masking the 1px outer border shell */}
      <div
        className="relative z-10 flex-1 flex flex-col overflow-hidden bg-[#050811] rounded-[inherit]"
        style={style}
      >
        {/* Static top optical hairline edge (present on ALL tiers including Low Tier for Swiss luxury depth) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px z-20"
          style={{
            backgroundImage: `linear-gradient(90deg, transparent 8%, ${palette.topEdge} 50%, transparent 92%)`,
          }}
        />

        {/* High-Tier Desktop Soft Interior Specular Sheen Orb (strictly GPU translate3d; null on Medium/Low/Touch) */}
        {showSheenOrb ? (
          <div
            ref={sheenOrbRef}
            aria-hidden="true"
            className="pointer-events-none absolute -top-[180px] -left-[180px] z-0 w-[360px] h-[360px] rounded-full opacity-0 transition-opacity duration-300"
            style={{
              backgroundImage: `radial-gradient(circle, ${palette.sheen} 0%, transparent 68%)`,
              transform: "translate3d(0px, 0px, 0)",
            }}
          />
        ) : null}

        <div className={`relative z-10 flex-1 h-full ${innerClasses}`}>{children}</div>
      </div>
    </div>
  );
};

export default React.memo(OpticalSurface);
