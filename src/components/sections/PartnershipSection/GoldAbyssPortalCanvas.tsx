/**
 * @module src/components/sections/PartnershipSection/GoldAbyssPortalCanvas.tsx
 * @description Custom OGL WebGL2 volumetric obsidian & brushed champagne-gold interference
 * shader for Scene 04 Z-Depth Zoom-Dive Portal.
 *
 * Strictly adheres to 90/8/2 Scoped Accent Law (Obsidian #03050a + Editorial Gold #B9974A / #F0EDE8
 * + deep midnight sapphire trough #1644F8 — ZERO Cyan).
 *
 * Adaptive 3-Tier + Touch Contract:
 * - Desktop HIGH (144–240Hz): Full 4-harmonic specular caustics + damped pointer refraction, dpr <= 1.75.
 * - Desktop MEDIUM (120–144Hz): Streamlined 2-harmonic caustics, dpr = 1.0.
 * - Desktop LOW & ALL Touch & prefers-reduced-motion: returns `null` (0 WebGL contexts, 0 GPU bytes).
 * - Strict IntersectionObserver pausing (0% idle GPU) + explicit `WEBGL_lose_context` on unmount.
 */

import { useIsMobile, usePerformanceTier } from "@/hooks";
import { damp } from "@/utils/homeExperienceData";
import { Mesh, Program, Renderer, Triangle } from "ogl";
import React, { memo, useEffect, useRef } from "react";

interface GoldAbyssPortalCanvasProps {
  /** Normalized scroll progress [0..1] updated imperatively by ScrollTrigger (zero React re-renders) */
  progressRef: React.MutableRefObject<number>;
}

const IS_TOUCH_ENV =
  typeof window !== "undefined" ? "ontouchstart" in window || navigator.maxTouchPoints > 0 : false;

const VERTEX_SHADER = /* glsl */ `
  attribute vec2 position;
  attribute vec2 uv;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;
  varying vec2 vUv;

  uniform float uTime;
  uniform float uProgress;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform float uQuality;

  void main() {
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 p = (vUv - 0.5) * aspect;

    // Gentle optical pointer parallax on High tier only
    vec2 center = uPointer * (0.045 * uQuality);
    vec2 d = p - center;
    float dist = length(d);

    // Forward Z-dive optical zoom driven 1:1 by scroll progress
    float zoom = mix(1.22, 0.58, uProgress);
    float radial = dist * zoom;

    // Standing concentric obsidian-gold harmonic ripples
    float phase = radial * 15.5 - uTime * 0.65 - uProgress * 6.2;
    float wave1 = sin(phase);
    float wave2 = sin(radial * 24.0 - uTime * 0.95 - uProgress * 9.0 + 1.15);

    // Directional studio grazing light from upper-left to sculpt metallic gold wave crests
    vec2 dir = dist > 0.0001 ? d / dist : vec2(0.0);
    float lightDot = clamp(dot(dir, normalize(vec2(-0.65, 0.76))) * 0.5 + 0.5, 0.0, 1.0);

    float crest1 = pow(clamp(wave1 * 0.5 + 0.5, 0.0, 1.0), 5.0);
    float crest2 = pow(clamp(wave2 * 0.5 + 0.5, 0.0, 1.0), 6.0) * (0.45 + 0.35 * uQuality);

    // Radial envelope keeps edges deep Clinical Obsidian (#03050a)
    float ringEnvelope = smoothstep(0.95, 0.14, dist) * smoothstep(0.015, 0.11, dist);
    float goldMask = (crest1 * 0.72 + crest2 * 0.42) * ringEnvelope * (0.42 + 0.78 * lightDot);

    // Subtle secondary specular caustic shimmer on High tier
    float caustic = 0.0;
    if (uQuality > 0.5) {
      float ang = atan(d.y, d.x);
      caustic = pow(clamp(sin(ang * 3.0 + radial * 10.0 - uTime * 0.4) * 0.5 + 0.5, 0.0, 1.0), 8.0);
      caustic *= ringEnvelope * 0.22;
    }

    // Strict Editorial Gold + Ivory + Midnight Sapphire trough palette (ZERO Cyan)
    vec3 goldCol = vec3(0.725, 0.592, 0.290);    // #B9974A
    vec3 ivoryCol = vec3(0.941, 0.929, 0.910);   // #F0EDE8
    vec3 sapphireCol = vec3(0.086, 0.267, 0.973); // #1644F8

    float trough = pow(clamp(-wave1 * 0.5 + 0.5, 0.0, 1.0), 3.0) * ringEnvelope;
    vec3 color = vec3(0.0);
    color += sapphireCol * trough * 0.095;
    color += mix(goldCol, ivoryCol, clamp(goldMask * 1.15, 0.0, 1.0)) * (goldMask * 0.62 + caustic);

    // Soft central golden pulse tied to Act 2 multiplier wave
    float coreGlow = exp(-dist * dist * 16.0) * (0.08 + 0.08 * sin(uProgress * 3.14159));
    color += goldCol * coreGlow;

    // Edge vignette fade to pure black for additive/screen blending
    float edgeFade = smoothstep(0.98, 0.32, dist);
    color *= edgeFade;

    gl_FragColor = vec4(color, 1.0);
  }
`;

const GoldAbyssPortalCanvas: React.FC<GoldAbyssPortalCanvasProps> = ({ progressRef }) => {
  const tier = usePerformanceTier();
  const isMobile = useIsMobile();
  const containerRef = useRef<HTMLDivElement>(null);

  const prefersReduced =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const shouldMount = !IS_TOUCH_ENV && !isMobile && tier !== "low" && !prefersReduced;
  const isHigh = tier === "high";

  useEffect(() => {
    if (!shouldMount) return;
    const host = containerRef.current;
    if (!host) return;

    let renderer: Renderer | null = null;
    try {
      renderer = new Renderer({
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "high-performance",
        dpr: isHigh ? Math.min(window.devicePixelRatio || 1, 1.75) : 1,
      });
    } catch {
      return;
    }

    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    host.appendChild(canvas);

    const geometry = new Triangle(gl);
    const uniforms = {
      uTime: { value: 0 },
      uProgress: { value: progressRef.current },
      uResolution: { value: [host.clientWidth || 1280, host.clientHeight || 720] as [number, number] },
      uPointer: { value: [0, 0] as [number, number] },
      uQuality: { value: isHigh ? 1.0 : 0.0 },
    };

    const program = new Program(gl, {
      vertex: VERTEX_SHADER,
      fragment: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const mesh = new Mesh(gl, { geometry, program });

    const resize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      renderer?.setSize(w, h);
      uniforms.uResolution.value[0] = w;
      uniforms.uResolution.value[1] = h;
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const pointer = { tx: 0, ty: 0, x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      if (!isHigh || e.pointerType !== "mouse") return;
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      pointer.tx = (e.clientX / w - 0.5) * 2;
      pointer.ty = -(e.clientY / h - 0.5) * 2;
    };

    if (isHigh) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    let isVisible = false;
    let rafId = 0;
    let lastNow = performance.now();
    let elapsed = 0;
    let smoothProgress = progressRef.current;

    const renderLoop = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(renderLoop);

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      elapsed += dt;

      smoothProgress = damp(smoothProgress, progressRef.current, 9.5, dt);
      pointer.x = damp(pointer.x, pointer.tx, 4.5, dt);
      pointer.y = damp(pointer.y, pointer.ty, 4.5, dt);

      uniforms.uTime.value = elapsed;
      uniforms.uProgress.value = smoothProgress;
      uniforms.uPointer.value[0] = pointer.x;
      uniforms.uPointer.value[1] = pointer.y;

      renderer?.render({ scene: mesh });
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (isVisible && rafId === 0) {
          lastNow = performance.now();
          rafId = requestAnimationFrame(renderLoop);
        }
      },
      { threshold: 0.01, rootMargin: "120px 0px" },
    );
    io.observe(host);

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      if (isHigh) {
        window.removeEventListener("pointermove", onPointerMove);
      }
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      if (canvas.parentNode === host) {
        host.removeChild(canvas);
      }
    };
  }, [shouldMount, isHigh, progressRef]);

  if (!shouldMount) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] mix-blend-screen opacity-90"
    />
  );
};

export default memo(GoldAbyssPortalCanvas);
