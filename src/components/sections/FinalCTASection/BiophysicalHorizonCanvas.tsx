/**
 * @module src/components/sections/FinalCTASection/BiophysicalHorizonCanvas.tsx
 * @description Custom OGL WebGL2 biophysical ice-cyan optical horizon & glass caustic
 * shader for Scene 05. Smoothly shifts refraction frequency & horizon tilt via `damp()`
 * whenever the user switches physiological goal protocols.
 *
 * Strictly adheres to 90/8/2 Scoped Accent Law (Clinical Obsidian #03050a + Biophysical Cyan
 * #06b6d4 / #22d3ee — ZERO Gold).
 *
 * Adaptive 3-Tier + Touch Contract:
 * - Desktop HIGH: Full refractive horizon + specular caustics, dpr <= 1.75.
 * - Desktop MEDIUM: Streamlined optical horizon plane, dpr = 1.0.
 * - Desktop LOW & ALL Touch & prefers-reduced-motion: returns `null` (0 WebGL contexts).
 * - Strict IntersectionObserver pause (0% idle GPU) + explicit `WEBGL_lose_context` cleanup.
 */

import { useDeviceProfile, useIsMobile } from "@/hooks";
import { getScrollState } from "@/lib/lenis";
import { damp, type HomeGoalId } from "@/utils/homeExperienceData";
import { getGoalShaderSignature } from "@/utils/spatialPortalMath";
import { Mesh, Program, Renderer, Triangle } from "ogl";
import React, { memo, useEffect, useRef, useState } from "react";

interface BiophysicalHorizonCanvasProps {
  activeGoalId: HomeGoalId;
}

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
  uniform vec2 uResolution;
  uniform float uFreq;
  uniform float uTilt;
  uniform float uIceMix;
  uniform float uIntensity;
  uniform float uQuality;

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    // Subtle rotated optical horizon plane anchored in the lower studio zone (y ~ 0.34)
    float centeredX = (uv.x - 0.5) * aspect;
    float horizonY = 0.33 + centeredX * uTilt;
    float dy = uv.y - horizonY;

    // Razor-clean optical glass horizon filament
    float filament = exp(-abs(dy) * 34.0) * smoothstep(1.15, 0.15, abs(centeredX));

    // Volumetric upward biophysical refraction mist (keeps upper 55% dark for crisp typography)
    float upperMist = exp(-max(dy, 0.0) * 6.5) * smoothstep(-0.08, 0.02, dy);

    // Lower refractive optical floor caustics
    float floorMask = smoothstep(0.03, -0.02, dy) * smoothstep(-0.36, -0.04, dy);
    float waveA = sin(centeredX * uFreq * 3.2 + uTime * 0.48 + dy * 14.0);
    float waveB = sin(centeredX * uFreq * 5.4 - uTime * 0.35 - dy * 22.0 + 1.3);
    float caustic = pow(clamp((waveA * 0.5 + waveB * 0.5) * 0.5 + 0.5, 0.0, 1.0), 4.0);

    // Additional subtle secondary glass shimmer on High tier
    if (uQuality > 0.5) {
      float waveC = sin(centeredX * uFreq * 8.2 + uTime * 0.62);
      caustic += pow(clamp(waveC * 0.5 + 0.5, 0.0, 1.0), 7.0) * 0.32;
    }

    // Strict Biophysical Cyan + Ice White palette on Clinical Obsidian (ZERO Gold)
    vec3 deepCyan = vec3(0.024, 0.714, 0.831); // #06b6d4
    vec3 iceCyan  = vec3(0.133, 0.827, 0.933); // #22d3ee
    vec3 iceMist  = vec3(0.729, 0.902, 0.992); // #bae6fd

    vec3 primaryTone = mix(deepCyan, iceCyan, uIceMix);
    vec3 color = vec3(0.0);

    color += primaryTone * upperMist * 0.14 * uIntensity;
    color += mix(primaryTone, iceMist, 0.55) * filament * 0.34 * uIntensity;
    color += primaryTone * floorMask * (0.07 + caustic * 0.18) * uIntensity;

    // Clean top and bottom fade to pure Clinical Obsidian (#03050a) -> 0px seam into Sticky Footer
    float verticalFade = smoothstep(0.0, 0.16, uv.y) * smoothstep(1.0, 0.68, uv.y);
    float horizontalFade = smoothstep(0.0, 0.18, uv.x) * smoothstep(1.0, 0.82, uv.x);
    color *= verticalFade * horizontalFade;

    gl_FragColor = vec4(color, 1.0);
  }
`;

const BiophysicalHorizonCanvas: React.FC<BiophysicalHorizonCanvasProps> = ({ activeGoalId }) => {
  const { tier, inputClass, prefersReducedMotion } = useDeviceProfile();
  const isMobile = useIsMobile();
  const containerRef = useRef<HTMLDivElement>(null);
  const wakeBurstRef = useRef<(() => void) | null>(null);

  const targetSigRef = useRef(getGoalShaderSignature(activeGoalId));
  useEffect(() => {
    targetSigRef.current = getGoalShaderSignature(activeGoalId);
    wakeBurstRef.current?.();
  }, [activeGoalId]);

  const shouldMount = inputClass !== "touch" && !isMobile && tier !== "low" && !prefersReducedMotion;
  const isHigh = tier === "high";
  const [isNearViewport, setIsNearViewport] = useState(false);

  // Initialize OGL WebGL2 horizon strictly under the fullscreen preloader OR during genuine non-scrolling idle
  // (NEVER via a forced `timeout: 2200` that detonates mid-scroll right on top of Section 3!).
  useEffect(() => {
    if (!shouldMount || isNearViewport) return;
    const host = containerRef.current;
    if (!host) return;

    let idleHandle: number | null = null;
    let pollTimer: number | null = null;
    let disposed = false;

    const activate = () => {
      if (disposed) return;
      setIsNearViewport(true);
    };

    // Only force-mount by proximity once within 750px of Section 5 itself (well below Section 3 & Section 4)
    const nearObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          activate();
          nearObserver.disconnect();
        }
      },
      { rootMargin: "750px 0px" },
    );
    nearObserver.observe(host);

    const tryIdleActivate = () => {
      if (disposed) return;
      // Never compile WebGL2 shaders while the user is actively scrolling down the page
      if (getScrollState().isScrolling) {
        pollTimer = window.setTimeout(scheduleGenuineIdle, 600);
        return;
      }
      activate();
    };

    const scheduleGenuineIdle = () => {
      if (disposed) return;
      if (typeof window.requestIdleCallback === "function") {
        idleHandle = window.requestIdleCallback(tryIdleActivate);
      } else {
        pollTimer = window.setTimeout(tryIdleActivate, 900);
      }
    };

    const preloaderEl = document.getElementById("preloader");
    if (preloaderEl) {
      // Preloader curtain is covering the viewport -> compile silently right now (0% idle GPU afterwards)
      pollTimer = window.setTimeout(activate, 80);
    } else {
      scheduleGenuineIdle();
    }

    return () => {
      disposed = true;
      nearObserver.disconnect();
      if (idleHandle !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
      }
      if (pollTimer !== null) {
        window.clearTimeout(pollTimer);
      }
    };
  }, [shouldMount, isNearViewport]);

  useEffect(() => {
    if (!shouldMount || !isNearViewport) return;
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

    const initial = targetSigRef.current;
    const geometry = new Triangle(gl);
    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: [host.clientWidth || 1280, host.clientHeight || 720] as [number, number] },
      uFreq: { value: initial.frequency },
      uTilt: { value: initial.tilt },
      uIceMix: { value: initial.iceMix },
      uIntensity: { value: initial.intensity },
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

    // Render 1 silent warmup frame so ANGLE/D3D11 compiles & caches the pipeline before Section 5 enters view,
    // then immediately remain asleep at 0% idle GPU until IntersectionObserver fires.
    renderer.render({ scene: mesh });

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let isVisible = false;
    let rafId = 0;
    let lastNow = performance.now();
    let elapsed = 0;
    let burstUntil = isHigh ? Infinity : performance.now() + 2200;

    const renderLoop = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      elapsed += dt;

      const target = targetSigRef.current;
      uniforms.uTime.value = elapsed;
      uniforms.uFreq.value = damp(uniforms.uFreq.value, target.frequency, 4.2, dt);
      uniforms.uTilt.value = damp(uniforms.uTilt.value, target.tilt, 4.2, dt);
      uniforms.uIceMix.value = damp(uniforms.uIceMix.value, target.iceMix, 4.2, dt);
      uniforms.uIntensity.value = damp(uniforms.uIntensity.value, target.intensity, 4.2, dt);

      renderer?.render({ scene: mesh });

      // Medium desktop burst-mode: settle smoothly after 2.2s so idle GPU stays at 0%
      if (!isHigh && now >= burstUntil) {
        rafId = 0;
        return;
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    const startOrWake = () => {
      if (!isHigh) {
        burstUntil = performance.now() + 2200;
      }
      if (isVisible && !document.hidden && rafId === 0) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(renderLoop);
      }
    };

    wakeBurstRef.current = startOrWake;

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId !== 0) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (isVisible) {
        startOrWake();
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (isVisible) {
          startOrWake();
        } else if (rafId !== 0) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01, rootMargin: "120px 0px" },
    );
    io.observe(host);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      wakeBurstRef.current = null;
      if (rafId !== 0) cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      io.disconnect();
      ro.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      if (canvas.parentNode === host) {
        host.removeChild(canvas);
      }
    };
  }, [shouldMount, isNearViewport, isHigh]);

  if (!shouldMount) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 mix-blend-screen opacity-95"
    />
  );
};

export default memo(BiophysicalHorizonCanvas);
