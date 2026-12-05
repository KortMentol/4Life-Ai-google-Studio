/**
 * @module src/components/sections/PartnershipSection/PartnerConstellationCanvas.tsx
 * @description Live 2027+ Gold Biophysical Orbital Constellation for Section 4 Workbench.
 * Visualizes organic 3-level RF partner structure (Hub -> L1 -> L2 -> L3) with:
 * - High Desktop: Canvas 2D (dpr <= 2), Hz-independent `damp()` orbital morphing, luminous gold
 *   pulse packets traveling along active branches, subtle cursor parallax, IntersectionObserver pause.
 * - Medium Desktop: Canvas 2D (dpr = 1), smooth damped rotation & pulses, IntersectionObserver pause.
 * - Low / Touch / Reduced Motion: Zero Canvas / Zero RAF — crisp static architectural SVG constellation.
 */

import { useIsMobile, usePerformanceTier } from "@/hooks";
import { buildConstellationNodes, damp, type ConstellationNode } from "@/utils/homeExperienceData";
import React, { memo, useEffect, useMemo, useRef } from "react";

interface PartnerConstellationCanvasProps {
  level1Count: number;
  level2Count: number;
  level3Count: number;
  builderBonusTier: 0 | 1 | 2 | 3;
}

const IS_TOUCH_ENV =
  typeof window !== "undefined" ? "ontouchstart" in window || navigator.maxTouchPoints > 0 : false;

interface PulsePacket {
  nodeIndex: number;
  progress: number;
  speed: number;
}

const StaticSvgConstellation: React.FC<{
  nodes: readonly ConstellationNode[];
  builderBonusTier: 0 | 1 | 2 | 3;
}> = ({ nodes, builderBonusTier }) => {
  const cx = 210;
  const cy = 210;
  const maxR = 166;

  const coords = useMemo(
    () =>
      nodes.map((node) => ({
        ...node,
        x: cx + Math.cos(node.angle) * node.radius * maxR,
        y: cy + Math.sin(node.angle) * node.radius * maxR,
      })),
    [nodes],
  );

  return (
    <svg
      viewBox="0 0 420 420"
      role="img"
      aria-label="Схема трёхуровневой партнёрской структуры 4Life"
      className="h-full w-full max-h-[380px] select-none"
    >
      <defs>
        <radialGradient id="constellation-gold-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C9A659" stopOpacity="0.26" />
          <stop offset="55%" stopColor="#B9974A" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#03050a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx={cx} cy={cy} r="174" fill="url(#constellation-gold-glow)" />

      {/* Concentric architectural orbital rings */}
      {[0.34, 0.64, 0.91].map((ratio, i) => (
        <circle
          key={ratio}
          cx={cx}
          cy={cy}
          r={ratio * maxR}
          fill="none"
          stroke={i === 2 ? "rgba(22, 68, 248, 0.24)" : "rgba(201, 166, 89, 0.18)"}
          strokeWidth="1"
          strokeDasharray={i === 1 ? "3 5" : undefined}
        />
      ))}

      {/* Connecting vectors */}
      {coords.map((node, idx) => {
        if (idx === 0 || node.parentIndex < 0) return null;
        const parent = coords[node.parentIndex];
        if (!parent) return null;
        const stroke =
          node.ring === 1
            ? "rgba(201, 166, 89, 0.48)"
            : node.ring === 2
              ? "rgba(201, 166, 89, 0.24)"
              : "rgba(96, 165, 250, 0.22)";
        return (
          <line
            key={`edge-${node.id}`}
            x1={parent.x}
            y1={parent.y}
            x2={node.x}
            y2={node.y}
            stroke={stroke}
            strokeWidth={node.ring === 1 ? 1.15 : 0.75}
          />
        );
      })}

      {/* Nodes */}
      {coords.map((node) => {
        const fill =
          node.ring === 0
            ? "#F0EDE8"
            : node.ring === 1
              ? "#C9A659"
              : node.ring === 2
                ? "rgba(201, 166, 89, 0.78)"
                : "rgba(147, 197, 253, 0.72)";
        return <circle key={node.id} cx={node.x} cy={node.y} r={node.size} fill={fill} />;
      })}

      {/* Active Builder Bonus halo around center */}
      {builderBonusTier > 0 && (
        <circle
          cx={cx}
          cy={cy}
          r={13 + builderBonusTier * 3.5}
          fill="none"
          stroke="rgba(201, 166, 89, 0.52)"
          strokeWidth="1"
        />
      )}
    </svg>
  );
};

const PartnerConstellationCanvas: React.FC<PartnerConstellationCanvasProps> = ({
  level1Count,
  level2Count,
  level3Count,
  builderBonusTier,
}) => {
  const tier = usePerformanceTier();
  const isMobile = useIsMobile();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const nodes = useMemo(
    () => buildConstellationNodes(level1Count, level2Count, level3Count),
    [level1Count, level2Count, level3Count],
  );

  const nodesRef = useRef<readonly ConstellationNode[]>(nodes);
  const bonusTierRef = useRef<0 | 1 | 2 | 3>(builderBonusTier);

  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  useEffect(() => {
    bonusTierRef.current = builderBonusTier;
  }, [builderBonusTier]);

  const prefersReduced =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const useCanvas = !IS_TOUCH_ENV && !isMobile && tier !== "low" && !prefersReduced;
  const isHigh = tier === "high";

  useEffect(() => {
    if (!useCanvas) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 420;
    let height = 380;
    let dpr = 1;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(260, Math.floor(rect.width));
      height = Math.max(260, Math.floor(rect.height));
      dpr = isHigh ? Math.min(window.devicePixelRatio || 1, 2) : 1;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const packets: PulsePacket[] = Array.from({ length: isHigh ? 14 : 7 }, (_, i) => ({
      nodeIndex: i + 1,
      progress: (i * 0.19) % 1,
      speed: 0.24 + (i % 4) * 0.065,
    }));

    const pointer = {
      targetX: 0,
      targetY: 0,
      x: 0,
      y: 0,
    };

    let cachedRect: { left: number; topDoc: number; width: number; height: number } | null = null;

    const cacheCanvasRect = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        cachedRect = {
          left: rect.left,
          topDoc: rect.top + window.scrollY,
          width: rect.width,
          height: rect.height,
        };
      }
    };

    const handlePointerEnter = (e: PointerEvent) => {
      if (!isHigh || e.pointerType !== "mouse") return;
      cacheCanvasRect();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isHigh || e.pointerType !== "mouse") return;
      if (!cachedRect) cacheCanvasRect();
      const rect = cachedRect;
      if (!rect || rect.width <= 0 || rect.height <= 0) return;
      const currentTop = rect.topDoc - window.scrollY;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - currentTop) / rect.height - 0.5) * 2;
      pointer.targetX = Math.max(-1, Math.min(1, nx));
      pointer.targetY = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
      cachedRect = null;
    };

    if (isHigh) {
      canvas.addEventListener("pointerenter", handlePointerEnter, { passive: true });
      canvas.addEventListener("pointermove", handlePointerMove, { passive: true });
      canvas.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    }

    let isVisible = true;
    let rafId = 0;
    let lastTime = performance.now();
    let orbitAngle = 0;
    let smoothedHalo = 1;

    const renderFrame = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(renderFrame);

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      orbitAngle += dt * 0.14;
      pointer.x = damp(pointer.x, pointer.targetX, 5.5, dt);
      pointer.y = damp(pointer.y, pointer.targetY, 5.5, dt);

      const currentNodes = nodesRef.current;
      const currentBonus = bonusTierRef.current;
      smoothedHalo = damp(smoothedHalo, 1 + currentBonus * 0.35, 6, dt);

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5 + pointer.x * 10;
      const cy = height * 0.5 + pointer.y * 8;
      const maxR = Math.min(width, height) * 0.43;

      // Ambient gold radial core illumination
      const coreGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxR * 1.05);
      coreGlow.addColorStop(0, "rgba(201, 166, 89, 0.22)");
      coreGlow.addColorStop(0.45, "rgba(185, 151, 74, 0.06)");
      coreGlow.addColorStop(0.82, "rgba(22, 68, 248, 0.04)");
      coreGlow.addColorStop(1, "rgba(3, 5, 10, 0)");
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * 1.05, 0, Math.PI * 2);
      ctx.fill();

      // Concentric architectural orbital rings
      const rings: readonly { ratio: number; stroke: string; dash: number[] }[] = [
        { ratio: 0.34, stroke: "rgba(201, 166, 89, 0.24)", dash: [] },
        { ratio: 0.64, stroke: "rgba(201, 166, 89, 0.16)", dash: [4, 6] },
        { ratio: 0.91, stroke: "rgba(96, 165, 250, 0.18)", dash: [2, 8] },
      ];
      for (const ring of rings) {
        ctx.save();
        ctx.setLineDash(ring.dash);
        ctx.strokeStyle = ring.stroke;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, ring.ratio * maxR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Compute projected 2D node positions with gentle counter-rotating orbital drift
      const projected = currentNodes.map((node) => {
        const ringSpeed = node.ring === 1 ? 1 : node.ring === 2 ? -0.62 : 0.36;
        const angle = node.angle + orbitAngle * ringSpeed;
        const parallax = node.ring * 3.5;
        return {
          node,
          x: cx + Math.cos(angle) * node.radius * maxR + pointer.x * parallax,
          y: cy + Math.sin(angle) * node.radius * maxR + pointer.y * parallax,
        };
      });

      // Draw edges
      for (let i = 1; i < projected.length; i++) {
        const item = projected[i]!;
        const parent = projected[item.node.parentIndex];
        if (!parent) continue;

        ctx.strokeStyle =
          item.node.ring === 1
            ? "rgba(201, 166, 89, 0.44)"
            : item.node.ring === 2
              ? "rgba(201, 166, 89, 0.2)"
              : "rgba(96, 165, 250, 0.18)";
        ctx.lineWidth = item.node.ring === 1 ? 1.1 : 0.75;
        ctx.beginPath();
        ctx.moveTo(parent.x, parent.y);
        ctx.lineTo(item.x, item.y);
        ctx.stroke();
      }

      // Animate luminous gold/cream reward pulse packets traveling from active nodes to parent hub
      if (projected.length > 1) {
        for (let p = 0; p < packets.length; p++) {
          const pkt = packets[p]!;
          pkt.progress += pkt.speed * dt;
          if (pkt.progress >= 1) {
            pkt.progress -= 1;
            pkt.nodeIndex = 1 + ((pkt.nodeIndex + 3) % (projected.length - 1));
          }
          const idx = Math.min(projected.length - 1, Math.max(1, pkt.nodeIndex));
          const child = projected[idx];
          if (!child) continue;
          const parent = projected[child.node.parentIndex];
          if (!parent) continue;

          const px = child.x + (parent.x - child.x) * pkt.progress;
          const py = child.y + (parent.y - child.y) * pkt.progress;
          const alpha = Math.sin(pkt.progress * Math.PI) * 0.9;

          ctx.fillStyle =
            child.node.ring === 3
              ? `rgba(147, 197, 253, ${alpha.toFixed(3)})`
              : `rgba(240, 237, 232, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw nodes with precision specular centers
      for (let i = 0; i < projected.length; i++) {
        const item = projected[i]!;
        const r = item.node.size;

        if (item.node.ring === 0) {
          // Central Partner Hub + dynamic Builder Bonus ring
          ctx.strokeStyle = `rgba(201, 166, 89, ${(0.3 + currentBonus * 0.15).toFixed(2)})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.arc(item.x, item.y, 13 * smoothedHalo, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = "#F0EDE8";
          ctx.beginPath();
          ctx.arc(item.x, item.y, r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle =
            item.node.ring === 1
              ? "#C9A659"
              : item.node.ring === 2
                ? "rgba(201, 166, 89, 0.8)"
                : "rgba(147, 197, 253, 0.72)";
          ctx.beginPath();
          ctx.arc(item.x, item.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (isVisible && rafId === 0) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(renderFrame);
        }
      },
      { threshold: 0.02 },
    );
    io.observe(canvas);

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      if (isHigh) {
        canvas.removeEventListener("pointerenter", handlePointerEnter);
        canvas.removeEventListener("pointermove", handlePointerMove);
        canvas.removeEventListener("pointerleave", handlePointerLeave);
      }
    };
  }, [useCanvas, isHigh]);

  if (!useCanvas) {
    return (
      <div className="flex h-[300px] sm:h-[340px] w-full items-center justify-center">
        <StaticSvgConstellation nodes={nodes} builderBonusTier={builderBonusTier} />
      </div>
    );
  }

  return (
    <div className="relative h-[340px] lg:h-[400px] w-full">
      <canvas
        ref={canvasRef}
        aria-label="Интерактивная схема трёхуровневой партнёрской структуры 4Life"
        className="block h-full w-full cursor-crosshair"
      />
    </div>
  );
};

export default memo(PartnerConstellationCanvas);
