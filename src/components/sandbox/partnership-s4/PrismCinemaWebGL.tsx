/**
 * @module src/components/sandbox/partnership-s4/PrismCinemaWebGL.tsx
 * @description 1-Draw-Call OGL WebGL2/WebGL1 Liquid-Prism Cinema Engine for `desktop-high` & `desktop-medium`.
 * Features:
 * - Zero idle GPU usage (strict burst rendering when scroll/wipe/lens values are actively changing)
 * - Curved liquid-gold prism wipe between editorial 4:3 plates (0% murky fog)
 * - Interactive optical glass refraction lens on `desktop-high`
 * - Anti-ghost `lastPairKey` snap guard when jumping across chapter detents
 */

import { Mesh, Program, Renderer, Texture, Triangle } from "ogl";
import React, { memo, useEffect, useRef, useState } from "react";
import { PORTAL_CHAPTERS } from "./portalCinemaData";
import { expDamp } from "./portalCinemaUtils";

export interface PrismLiveState {
  fromIndex: 0 | 1 | 2;
  toIndex: 0 | 1 | 2;
  wipeProgress: number;
  apertureOpen: number;
  pointerX: number;
  pointerY: number;
  pointerStrength: number;
}

interface PrismCinemaWebGLProps {
  liveStateRef: React.MutableRefObject<PrismLiveState>;
  kickRenderRef: React.MutableRefObject<(() => void) | null>;
  isVisibleRef: React.MutableRefObject<boolean>;
  enableLens: boolean;
  maxDpr: number;
  fallbackChapterIndex: 0 | 1 | 2;
}

const VERTEX_SHADER = /* glsl */ `
  attribute vec2 uv;
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform sampler2D uTexFrom;
  uniform sampler2D uTexTo;
  uniform vec2 uResolution;
  uniform vec2 uImageSize;
  uniform float uWipe;
  uniform float uApertureOpen;
  uniform vec2 uMouse;
  uniform float uLensStrength;
  uniform float uTime;

  varying vec2 vUv;

  vec2 coverUv(vec2 uv, vec2 resolution, vec2 imageSize, float zoom) {
    float screenAspect = resolution.x / max(resolution.y, 1.0);
    float imageAspect = imageSize.x / max(imageSize.y, 1.0);
    vec2 scale = vec2(1.0);
    if (screenAspect > imageAspect) {
      scale.y = imageAspect / screenAspect;
    } else {
      scale.x = screenAspect / imageAspect;
    }
    return (uv - 0.5) * scale / zoom + 0.5;
  }

  vec3 sampleWithPrism(sampler2D tex, vec2 uv, vec2 shift, float chroma) {
    float r = texture2D(tex, clamp(uv + shift * (1.0 + chroma), 0.001, 0.999)).r;
    float g = texture2D(tex, clamp(uv + shift, 0.001, 0.999)).g;
    float b = texture2D(tex, clamp(uv + shift * (1.0 - chroma), 0.001, 0.999)).b;
    return vec3(r, g, b);
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    float baseZoom = mix(1.06, 1.01, uApertureOpen);
    vec2 uv = coverUv(vUv, uResolution, uImageSize, baseZoom);

    // Subtle curved liquid-prism wipe front across X with organic S-curve arc
    float curve = sin(vUv.y * 3.14159265) * 0.075 + cos(vUv.y * 6.28318 + uTime * 0.6) * 0.012;
    float edgePos = mix(-0.14, 1.14, uWipe) + curve * sin(uWipe * 3.14159265);
    float distToFront = vUv.x - edgePos;

    // Soft glass mask & localized prism displacement ONLY along active wipe front
    float wipeActivity = sin(clamp(uWipe, 0.0, 1.0) * 3.14159265);
    float frontBand = exp(-abs(distToFront) * 18.0) * wipeActivity;
    float mixFactor = 1.0 - smoothstep(-0.045, 0.045, distToFront);

    // Cursor optical glass lens (desktop-high only when uLensStrength > 0)
    vec2 deltaMouse = (vUv - uMouse) * vec2(aspect, 1.0);
    float mouseDist = length(deltaMouse);
    float lensRadius = 0.21;
    float lensProfile = smoothstep(lensRadius, 0.0, mouseDist) * uLensStrength;
    float lensRim = exp(-pow((mouseDist - lensRadius * 0.78) * 26.0, 2.0)) * uLensStrength;
    vec2 lensOffset = -deltaMouse * lensProfile * 0.042;

    vec2 fromShift = lensOffset + vec2(frontBand * 0.028, 0.0);
    vec2 toShift = lensOffset - vec2(frontBand * 0.028, 0.0);

    float chromaBoost = frontBand * 0.35 + lensProfile * 0.22;
    vec3 colFrom = sampleWithPrism(uTexFrom, uv, fromShift, chromaBoost);
    vec3 colTo = sampleWithPrism(uTexTo, uv, toShift, chromaBoost);
    vec3 color = mix(colFrom, colTo, mixFactor);

    // Restrained antique champagne gold caustic along active wipe seam & lens rim
    vec3 champagneGold = vec3(0.91, 0.827, 0.62);
    float seamFilament = exp(-abs(distToFront) * 68.0) * wipeActivity;
    color += champagneGold * (seamFilament * 0.34 + lensRim * 0.14);

    // Subtle studio vignette + lower-left legibility gradient for crisp Russian typography
    float radialVig = smoothstep(0.96, 0.34, length((vUv - 0.5) * vec2(1.12, 1.0)));
    float bottomLegibility = smoothstep(0.0, 0.56, vUv.y);
    float leftLegibility = smoothstep(0.0, 0.62, vUv.x + vUv.y * 0.72);
    vec3 obsidian = vec3(0.0118, 0.0196, 0.0392);

    color *= mix(0.76, 1.0, radialVig);
    color = mix(obsidian, color, mix(0.24, 1.0, bottomLegibility));
    color = mix(obsidian, color, mix(0.58, 1.0, leftLegibility));

    gl_FragColor = vec4(color, 1.0);
  }
`;

const PrismCinemaWebGL: React.FC<PrismCinemaWebGLProps> = ({
  liveStateRef,
  kickRenderRef,
  isVisibleRef,
  enableLens,
  maxDpr,
  fallbackChapterIndex,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || maxDpr <= 0) {
      return undefined;
    }

    let disposed = false;
    let rafId: number | null = null;
    let resizeObserver: ResizeObserver | null = null;

    try {
      const renderer = new Renderer({
        dpr: Math.max(1, Math.min(maxDpr, 2)),
        alpha: false,
        antialias: false,
        powerPreference: "high-performance",
        depth: false,
        stencil: false,
      });

      const gl = renderer.gl;
      gl.clearColor(0.0118, 0.0196, 0.0392, 1);

      const canvas = gl.canvas as HTMLCanvasElement;
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.display = "block";
      canvas.setAttribute("data-testid", "s4-prism-webgl-canvas");
      container.innerHTML = "";
      container.appendChild(canvas);

      // Allocate 3 textures up-front; upload decoded WebP images asynchronously
      const textures: [Texture, Texture, Texture] = [
        new Texture(gl, { generateMipmaps: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR }),
        new Texture(gl, { generateMipmaps: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR }),
        new Texture(gl, { generateMipmaps: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR }),
      ];

      // Local typed uniform references (prevents TS2532 under noUncheckedIndexedAccess)
      const uTexFrom = { value: textures[0] };
      const uTexTo = { value: textures[0] };
      const uResolution = { value: new Float32Array([container.clientWidth || 1280, container.clientHeight || 720]) };
      const uImageSize = { value: new Float32Array([1600, 1200]) };
      const uWipe = { value: 0 };
      const uApertureOpen = { value: liveStateRef.current.apertureOpen };
      const uMouse = { value: new Float32Array([0.5, 0.5]) };
      const uLensStrength = { value: 0 };
      const uTime = { value: 0 };

      const geometry = new Triangle(gl);
      const program = new Program(gl, {
        vertex: VERTEX_SHADER,
        fragment: FRAGMENT_SHADER,
        uniforms: {
          uTexFrom,
          uTexTo,
          uResolution,
          uImageSize,
          uWipe,
          uApertureOpen,
          uMouse,
          uLensStrength,
          uTime,
        },
        depthTest: false,
        depthWrite: false,
      });

      const mesh = new Mesh(gl, { geometry, program });

      let curWipe = liveStateRef.current.wipeProgress;
      let curAperture = liveStateRef.current.apertureOpen;
      let curMouseX = 0.5;
      let curMouseY = 0.5;
      let curLens = 0;
      let lastPairKey = `${liveStateRef.current.fromIndex}-${liveStateRef.current.toIndex}`;
      let lastFrameTs = performance.now();
      let readyCount = 0;

      const updateSize = () => {
        if (disposed) return;
        const w = Math.max(1, container.clientWidth);
        const h = Math.max(1, container.clientHeight);
        renderer.setSize(w, h);
        uResolution.value[0] = w;
        uResolution.value[1] = h;
      };

      const drawOnce = (dtSec: number): boolean => {
        const live = liveStateRef.current;
        const pairKey = `${live.fromIndex}-${live.toIndex}`;

        // Part 5 §8 Anti-Ghost Guard: snap wipe cleanly when chapter pair swaps
        if (pairKey !== lastPairKey) {
          lastPairKey = pairKey;
          curWipe = live.wipeProgress;
        } else {
          curWipe = expDamp(curWipe, live.wipeProgress, 18, dtSec);
        }

        curAperture = expDamp(curAperture, live.apertureOpen, 16, dtSec);
        const targetLens = enableLens ? live.pointerStrength : 0;
        curMouseX = expDamp(curMouseX, live.pointerX, 10, dtSec);
        curMouseY = expDamp(curMouseY, live.pointerY, 10, dtSec);
        curLens = expDamp(curLens, targetLens, 8.5, dtSec);

        const texFrom = textures[live.fromIndex] ?? textures[0];
        const texTo = textures[live.toIndex] ?? textures[0];

        uTexFrom.value = texFrom;
        uTexTo.value = texTo;
        uWipe.value = curWipe;
        uApertureOpen.value = curAperture;
        uMouse.value[0] = curMouseX;
        uMouse.value[1] = curMouseY;
        uLensStrength.value = curLens;
        uTime.value += dtSec;

        renderer.render({ scene: mesh });

        const wipeDelta = Math.abs(curWipe - live.wipeProgress);
        const apertureDelta = Math.abs(curAperture - live.apertureOpen);
        const mouseDelta =
          Math.abs(curMouseX - live.pointerX) + Math.abs(curMouseY - live.pointerY);
        const lensDelta = Math.abs(curLens - targetLens);

        return (
          wipeDelta > 0.0008 ||
          apertureDelta > 0.0008 ||
          (enableLens && (mouseDelta > 0.0008 || lensDelta > 0.001))
        );
      };

      const tick = (now: number) => {
        rafId = null;
        if (disposed || !isVisibleRef.current) return;
        const dtSec = Math.min(0.05, Math.max(0.001, (now - lastFrameTs) / 1000));
        lastFrameTs = now;

        const needsMoreFrames = drawOnce(dtSec);
        if (needsMoreFrames && !disposed && isVisibleRef.current) {
          rafId = requestAnimationFrame(tick);
        }
      };

      const kickRender = () => {
        if (disposed || !isVisibleRef.current) return;
        if (rafId === null) {
          lastFrameTs = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      };

      kickRenderRef.current = kickRender;
      updateSize();

      resizeObserver = new ResizeObserver(() => {
        updateSize();
        kickRender();
      });
      resizeObserver.observe(container);

      const loadedImages: HTMLImageElement[] = [];
      PORTAL_CHAPTERS.forEach((chapter, idx) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          if (disposed) return;
          const tex = textures[idx];
          if (tex) {
            tex.image = img;
            tex.needsUpdate = true;
          }
          readyCount += 1;
          if (readyCount === 1) {
            setWebglReady(true);
          }
          drawOnce(1 / 60);
          kickRender();
        };
        img.src = chapter.imageSrc;
        loadedImages.push(img);
      });

      const onContextLost = (e: Event) => {
        e.preventDefault();
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        setWebglReady(false);
      };
      canvas.addEventListener("webglcontextlost", onContextLost);

      return () => {
        disposed = true;
        kickRenderRef.current = null;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        resizeObserver?.disconnect();
        canvas.removeEventListener("webglcontextlost", onContextLost);
        loadedImages.forEach((img) => {
          img.onload = null;
        });
        const loseExt = gl.getExtension("WEBGL_lose_context");
        loseExt?.loseContext();
        container.innerHTML = "";
      };
    } catch {
      setWebglReady(false);
      return undefined;
    }
  }, [enableLens, maxDpr, liveStateRef, kickRenderRef, isVisibleRef]);

  const fallbackChapter = PORTAL_CHAPTERS[fallbackChapterIndex] ?? PORTAL_CHAPTERS[0];

  return (
    <div className="relative h-full w-full bg-[#03050a] overflow-hidden">
      {/* Crisp photographic underlayer guarantees zero black flash before first WebGL frame */}
      <img
        src={fallbackChapter.imageSrc}
        alt={fallbackChapter.alt}
        width={fallbackChapter.width}
        height={fallbackChapter.height}
        decoding="async"
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
          webglReady ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      />
      <div
        ref={containerRef}
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
      />
    </div>
  );
};

export default memo(PrismCinemaWebGL);
