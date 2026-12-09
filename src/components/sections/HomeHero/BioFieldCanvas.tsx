/**
 * @module src/components/sections/HomeHero/BioFieldCanvas.tsx
 * @description 2026+ Biophysical Optical Depth Micro-Field for HomeHeroSection.
 * Replaces cliché particle-web lines with an O(N) (<0.2ms/frame) multi-plane studio
 * optical dust & soft focus-mote atmosphere that harmonizes with the glass sculpture.
 *
 * Strictly 3-Tier & battery-disciplined:
 *  - High Desktop: 52 multi-plane depth motes, dpr <= 2, subtle Hz-independent cursor wake
 *  - Medium Desktop: 24 ambient depth motes, dpr = 1, zero pointer listeners
 *  - Low / Touch / Reduced Motion: returns null (0 canvas allocation, 0 RAF cost)
 * Automatically pauses RAF when scrolled out of viewport via IntersectionObserver.
 */

import { useDeviceProfile } from "@/hooks";
import { damp } from "@/utils/homeExperienceData";
import React, { memo, useEffect, useRef } from "react";

interface OpticalMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  speed: number;
  depth: number; // 0.35 (far crisp speck) .. 1.0 (near soft optical mote)
  tint: "ice" | "white";
}

const BioFieldCanvas: React.FC = () => {
  const { tier, inputClass, prefersReducedMotion } = useDeviceProfile();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const isTouchEnv = inputClass === "touch";
  const shouldRender = !prefersReducedMotion && (isTouchEnv ? tier === "high" : tier !== "low");
  const isHigh = tier === "high";
  const enablePointerWake = isHigh && !isTouchEnv;

  useEffect(() => {
    if (!shouldRender) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let cachedLeft = 0;
    let cachedTopDoc = 0;
    let dpr = 1;
    const moteCount = isTouchEnv ? 18 : isHigh ? 52 : 24;
    const motes: OpticalMote[] = [];

    const seedMotes = (w: number, h: number) => {
      motes.length = 0;
      for (let i = 0; i < moteCount; i++) {
        // Deterministic golden-ratio-like distribution for balanced cinema framing
        const rx = ((Math.sin(i * 12.9898 + 1.13) * 43758.5453) % 1 + 1) % 1;
        const ry = ((Math.sin(i * 78.233 + 3.71) * 43758.5453) % 1 + 1) % 1;
        const plane = i % 3; // 0 = far, 1 = mid, 2 = near
        const depth = plane === 0 ? 0.36 : plane === 1 ? 0.68 : 1.0;
        const radius = plane === 0 ? 0.85 : plane === 1 ? 1.35 : 2.1;
        const driftUp = -(4 + depth * 9);
        const driftSide = ((i % 7) - 3) * 1.4 * depth;

        motes.push({
          x: rx * w,
          y: ry * h,
          vx: driftSide,
          vy: driftUp,
          radius,
          phase: i * 0.91,
          speed: 0.65 + (i % 4) * 0.22,
          depth,
          tint: i % 4 === 0 ? "white" : "ice",
        });
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      cachedLeft = rect.left;
      cachedTopDoc = rect.top + window.scrollY;
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = isHigh && !isTouchEnv ? Math.min(window.devicePixelRatio || 1, 2) : 1;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (motes.length === 0) {
        seedMotes(width, height);
      } else {
        for (let i = 0; i < motes.length; i++) {
          const m = motes[i]!;
          m.x = ((m.x % width) + width) % width;
          m.y = ((m.y % height) + height) % height;
        }
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const pointer = {
      targetX: width * 0.5,
      targetY: height * 0.42,
      x: width * 0.5,
      y: height * 0.42,
      active: false,
      strength: 0,
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!enablePointerWake || e.pointerType !== "mouse" || width <= 0 || height <= 0) return;
      const px = e.clientX - cachedLeft;
      const py = e.clientY - (cachedTopDoc - window.scrollY);
      if (px >= 0 && px <= width && py >= 0 && py <= height) {
        pointer.targetX = px;
        pointer.targetY = py;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    if (enablePointerWake) {
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      document.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    }

    let isVisible = true;
    let rafId = 0;
    let lastTime = performance.now();

    const drawFrame = (dt: number) => {
      if (enablePointerWake) {
        pointer.x = damp(pointer.x, pointer.targetX, 6, dt);
        pointer.y = damp(pointer.y, pointer.targetY, 6, dt);
        pointer.strength = damp(pointer.strength, pointer.active ? 1 : 0, 4.5, dt);
      }

      ctx.clearRect(0, 0, width, height);

      // O(N) optical depth dust pass — zero O(N^2) spiderweb clutter
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i]!;
        m.phase += dt * m.speed;
        m.x += (m.vx + Math.sin(m.phase * 0.7) * 3.2 * m.depth) * dt;
        m.y += m.vy * dt;

        if (m.y < -20) {
          m.y = height + 20;
          m.x = ((m.x + width * 0.37) % width + width) % width;
        }
        if (m.x < -20) m.x = width + 20;
        if (m.x > width + 20) m.x = -20;

        let proximityGlow = 0;
        if (enablePointerWake && pointer.strength > 0.02) {
          const dx = m.x - pointer.x;
          const dy = m.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq > 1 && distSq < 48400) {
            const dist = Math.sqrt(distSq);
            const t = 1 - dist / 220;
            proximityGlow = t * pointer.strength;
            const driftPush = t * 14 * pointer.strength * m.depth * dt;
            m.x += (dx / dist) * driftPush;
            m.y += (dy / dist) * driftPush;
          }
        }

        const breath = 0.55 + 0.45 * Math.sin(m.phase);
        const alpha = Math.min(0.75, (0.14 + 0.24 * breath) * m.depth + proximityGlow * 0.32);

        // Soft studio halo for near-plane motes or cursor-illuminated dust
        if (m.depth > 0.85 || proximityGlow > 0.25) {
          const haloRadius = m.radius * (2.8 + proximityGlow * 1.4);
          ctx.fillStyle = `rgba(186, 230, 253, ${(alpha * 0.2).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(m.x, m.y, haloRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle =
          m.tint === "white"
            ? `rgba(241, 245, 249, ${alpha.toFixed(3)})`
            : `rgba(186, 230, 253, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const draw = (now: number) => {
      if (!isVisible || document.hidden || window.__menuTransitionInProgress || window.__waveWebglHold) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(draw);

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      drawFrame(dt);
    };

    const startLoopIfAllowed = () => {
      if (!isVisible || document.hidden || rafId !== 0 || window.__menuTransitionInProgress || window.__waveWebglHold) {
        return;
      }
      lastTime = performance.now();
      rafId = requestAnimationFrame(draw);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (rafId !== 0) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startLoopIfAllowed();
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        startLoopIfAllowed();
      },
      { threshold: 0, rootMargin: "220px 0px 220px 0px" },
    );
    io.observe(canvas);

    window.addEventListener("wave-transition-finished", startLoopIfAllowed);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Paint 1 crisp initial frame immediately so dust motes are present as the wave lifts
    drawFrame(0);
    startLoopIfAllowed();

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("wave-transition-finished", startLoopIfAllowed);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (enablePointerWake) {
        window.removeEventListener("pointermove", handlePointerMove);
        document.removeEventListener("pointerleave", handlePointerLeave);
      }
    };
  }, [shouldRender, isHigh, isTouchEnv, enablePointerWake]);

  if (!shouldRender) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full opacity-90"
    />
  );
};

export default memo(BioFieldCanvas);
