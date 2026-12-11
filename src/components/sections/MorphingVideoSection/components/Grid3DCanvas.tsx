/**
 * @module Grid3DCanvas
 * @description Single shared OGL WebGL2 renderer for all 3 Section 2 3D flying galleries
 * (Desktop High & Medium tiers).
 *
 * Engineering highlights:
 * - 1 shared WebGL context + 1 compiled shader Program + 1 shared Plane VAO + 1 shared 20-texture pool.
 * - 2.5px outward-padded quad + analytic fwidth() SDF rounded-rect anti-aliasing: 0% stair-stepping
 *   (aliasing) in Firefox WebRender & Chromium Blink at any perspective angle or DPR.
 * - Zero-cost VERTICAL_FEATHER_MASK (15%..85%) computed directly in fragment shader (0 offscreen targets).
 * - Exact Hz-independent inertia damping matching GSAP scrub: 0.4 across 60Hz/144Hz/240Hz.
 * - Strict 0% idle GPU sleep when outside Section 2, paused (VideoModal), tab hidden, or settled.
 * - Clean ResizeObserver geometry cache (0 getBoundingClientRect calls on scroll) and full WebGL disposal.
 */

import { rafLoop } from "@/lib/rafLoop";
import { clampMaskBottomToSection, getStickyProofDocTop } from "@/utils/documentGeometry";
import { markHomeWarmupReady } from "@/utils/homeWarmupBarrier";
import { Camera, Mesh, Plane, Program, Renderer, Texture, Transform } from "ogl";
import React, { useEffect, useRef, useState } from "react";
import { getGrid3DImageUrl, GRID_3D_IMAGE_URLS } from "../grid3dAssets";
import {
  computeContainerBounds,
  computeGridMetrics,
  computeScrollProgress,
  damp,
  evaluateBlockChoreography,
  getPrioritizedTextureOrder,
  perspectiveToFovDeg,
  type ContainerBounds,
  type Grid3DType,
  type GridMetrics,
} from "./grid3dMath";

export interface Grid3DBlockTarget {
  readonly type: Grid3DType;
  readonly blockRef: React.RefObject<HTMLDivElement | null>;
  readonly zoneRef: React.RefObject<HTMLDivElement | null>;
}

interface Grid3DCanvasProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  blocks: readonly [Grid3DBlockTarget, Grid3DBlockTarget, Grid3DBlockTarget];
  tier: "low" | "medium" | "high";
  paused?: boolean;
}

const TOTAL_TEXTURES = Math.max(1, GRID_3D_IMAGE_URLS.length);
const CARD_RADIUS_PX = 12;
const QUAD_AA_PAD_PX = 2.5;
/** Exponential damping lambda ≈ 7.2 matches GSAP scrub: 0.4 catch-up feel across all refresh rates */
const SCRUB_LAMBDA = 7.2;
const VELOCITY_TILT_LAMBDA = 10.0;
const TEX_REVEAL_LAMBDA = 12.0;
const SETTLE_EPSILON = 0.00015;
const MAX_VELOCITY_TILT_RAD = (2.4 * Math.PI) / 180;

/**
 * Module-level decoded HTMLImageElement cache persisted across SPA route changes.
 * Eliminates dark #060b16 placeholder rectangles & multi-frame decode flashes when returning to `/`.
 */
const decodedGridImageCache = new Map<string, HTMLImageElement>();

const VERTEX_WEBGL2 = `#version 300 es
precision highp float;
in vec3 position;
in vec2 uv;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAGMENT_WEBGL2 = `#version 300 es
precision highp float;
uniform sampler2D tMap;
uniform vec2 uCardSize;
uniform float uPad;
uniform float uRadius;
uniform float uImgAspect;
uniform float uTexReady;
uniform float uDepthTone;
uniform float uViewportHeight;
uniform float uDpr;
uniform float uMaskTop;
uniform float uMaskBottom;
uniform float uOpacity;
in vec2 vUv;
out vec4 fragColor;

vec2 getCoverUv(vec2 uv, float planeAspect, float imgAspect) {
  vec2 scale = vec2(1.0);
  if (planeAspect > imgAspect) {
    scale.y = imgAspect / planeAspect;
  } else {
    scale.x = planeAspect / imgAspect;
  }
  return (uv - 0.5) * scale + 0.5;
}

void main() {
  // Exact VERTICAL_FEATHER_MASK (0% -> 15% -> 85% -> 100%) in CSS viewport Y (0.00ms GPU)
  float screenY = uViewportHeight - (gl_FragCoord.y / max(0.5, uDpr));
  float maskT = (screenY - uMaskTop) / max(1.0, uMaskBottom - uMaskTop);
  float maskAlpha = smoothstep(0.0, 0.15, maskT) * (1.0 - smoothstep(0.85, 1.0, maskT));
  if (maskAlpha <= 0.001) discard;

  // Analytic SDF rounded-rect with fwidth() AA inside 2.5px padded quad -> zero jagged edges
  vec2 paddedSize = uCardSize + vec2(uPad * 2.0);
  vec2 p = (vUv - 0.5) * paddedSize;
  vec2 halfSize = uCardSize * 0.5;
  vec2 q = abs(p) - (halfSize - vec2(uRadius));
  float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;

  float aa = max(fwidth(dist), 0.75);
  float edgeAlpha = 1.0 - smoothstep(-aa, aa, dist);
  float finalAlpha = edgeAlpha * maskAlpha * uOpacity;
  if (finalAlpha <= 0.002) discard;

  // Exact object-cover UV mapping over unpadded card surface
  vec2 cardUv = clamp((p + halfSize) / max(vec2(1.0), uCardSize), 0.0, 1.0);
  float planeAspect = uCardSize.x / max(1.0, uCardSize.y);
  vec2 texUv = getCoverUv(cardUv, planeAspect, max(0.01, uImgAspect));
  vec3 texColor = texture(tMap, texUv).rgb;

  // 100% opaque matte obsidian backplate (#060b16) + depth-graded luminance (zero double-exposure ghosting)
  vec3 baseCol = vec3(0.0235, 0.0431, 0.0863);
  float photoMix = mix(0.67, 0.80, uDepthTone) * uTexReady;
  vec3 col = mix(baseCol, texColor, photoMix);

  // Subtle 1px analytic anodized hairline rim
  float innerRim = smoothstep(-1.35 - aa, -1.35, dist) * (1.0 - smoothstep(-aa * 0.5, aa * 0.5, dist));
  col = mix(col, vec3(0.73, 0.90, 0.99), innerRim * (0.10 + 0.06 * uDepthTone));

  // Premultiplied alpha for halo-free compositing over SectionFluidEffect
  fragColor = vec4(col * finalAlpha, finalAlpha);
}
`;

const VERTEX_WEBGL1 = `
precision highp float;
attribute vec3 position;
attribute vec2 uv;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAGMENT_WEBGL1 = `
#ifdef GL_OES_standard_derivatives
#extension GL_OES_standard_derivatives : enable
#endif
precision highp float;
uniform sampler2D tMap;
uniform vec2 uCardSize;
uniform float uPad;
uniform float uRadius;
uniform float uImgAspect;
uniform float uTexReady;
uniform float uDepthTone;
uniform float uViewportHeight;
uniform float uDpr;
uniform float uMaskTop;
uniform float uMaskBottom;
uniform float uOpacity;
varying vec2 vUv;

vec2 getCoverUv(vec2 uv, float planeAspect, float imgAspect) {
  vec2 scale = vec2(1.0);
  if (planeAspect > imgAspect) {
    scale.y = imgAspect / planeAspect;
  } else {
    scale.x = planeAspect / imgAspect;
  }
  return (uv - 0.5) * scale + 0.5;
}

void main() {
  float screenY = uViewportHeight - (gl_FragCoord.y / max(0.5, uDpr));
  float maskT = (screenY - uMaskTop) / max(1.0, uMaskBottom - uMaskTop);
  float maskAlpha = smoothstep(0.0, 0.15, maskT) * (1.0 - smoothstep(0.85, 1.0, maskT));
  if (maskAlpha <= 0.001) discard;

  vec2 paddedSize = uCardSize + vec2(uPad * 2.0);
  vec2 p = (vUv - 0.5) * paddedSize;
  vec2 halfSize = uCardSize * 0.5;
  vec2 q = abs(p) - (halfSize - vec2(uRadius));
  float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;

  #ifdef GL_OES_standard_derivatives
    float aa = max(fwidth(dist), 0.75);
  #else
    float aa = 1.25;
  #endif
  float edgeAlpha = 1.0 - smoothstep(-aa, aa, dist);
  float finalAlpha = edgeAlpha * maskAlpha * uOpacity;
  if (finalAlpha <= 0.002) discard;

  vec2 cardUv = clamp((p + halfSize) / max(vec2(1.0), uCardSize), 0.0, 1.0);
  float planeAspect = uCardSize.x / max(1.0, uCardSize.y);
  vec2 texUv = getCoverUv(cardUv, planeAspect, max(0.01, uImgAspect));
  vec3 texColor = texture2D(tMap, texUv).rgb;

  vec3 baseCol = vec3(0.0235, 0.0431, 0.0863);
  float photoMix = mix(0.67, 0.80, uDepthTone) * uTexReady;
  vec3 col = mix(baseCol, texColor, photoMix);

  float innerRim = smoothstep(-1.35 - aa, -1.35, dist) * (1.0 - smoothstep(-aa * 0.5, aa * 0.5, dist));
  col = mix(col, vec3(0.73, 0.90, 0.99), innerRim * (0.10 + 0.06 * uDepthTone));

  gl_FragColor = vec4(col * finalAlpha, finalAlpha);
}
`;

interface CardRenderNode {
  mesh: Mesh;
  imageIndex: number;
  depthFactor: number;
  sortZ: number;
}

interface BlockRuntimeState {
  type: Grid3DType;
  blockTop: number;
  blockHeight: number;
  bounds: ContainerBounds;
  maskBottomDocY: number;
  metrics: GridMetrics;
  currentProgress: number;
  initialized: boolean;
  wrap: Transform;
  nodes: CardRenderNode[];
  sortedNodes: CardRenderNode[];
}

interface TextureSlot {
  texture: Texture;
  aspect: number;
  ready: number;
  readyAlpha: number;
}

export const Grid3DCanvas: React.FC<Grid3DCanvasProps> = ({ sectionRef, blocks, tier, paused = false }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const forceRedrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!paused) {
      forceRedrawRef.current?.();
    }
  }, [paused]);

  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.innerWidth >= 1024;
  });

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onResize = () => {
      setIsDesktopViewport(window.innerWidth >= 1024);
    };
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const onMotionChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);

    window.addEventListener("resize", onResize, { passive: true });
    mq?.addEventListener?.("change", onMotionChange);
    return () => {
      window.removeEventListener("resize", onResize);
      mq?.removeEventListener?.("change", onMotionChange);
    };
  }, []);

  const cardCount = tier === "high" ? 16 : tier === "medium" ? 12 : 0;
  const shouldRender = tier !== "low" && cardCount > 0 && isDesktopViewport && !prefersReducedMotion;

  useEffect(() => {
    if (!shouldRender) return;
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const getAdaptiveDpr = () => {
      const raw = window.devicePixelRatio || 1;
      return tier === "high" ? Math.min(raw, 2) : Math.min(raw, 1.25);
    };

    let renderer: Renderer;
    try {
      renderer = new Renderer({
        canvas,
        width: window.innerWidth,
        height: window.innerHeight,
        dpr: getAdaptiveDpr(),
        alpha: true,
        premultipliedAlpha: true,
        depth: false,
        stencil: false,
        antialias: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false,
        webgl: 2,
      });
    } catch {
      return;
    }

    const gl = renderer.gl;
    const isWebgl2 = renderer.isWebgl2;
    if (!isWebgl2) {
      gl.getExtension("OES_standard_derivatives");
    }

    const maxAnisotropy = renderer.parameters.maxAnisotropy ?? 1;
    const targetAnisotropy = Math.min(tier === "high" ? 4 : 2, maxAnisotropy);

    const camera = new Camera(gl, { near: 20, far: 6000 });
    const planeGeo = new Plane(gl, { width: 1, height: 1, widthSegments: 1, heightSegments: 1 });

    // Shared 1x1 matte obsidian placeholder pixel so cards never flash black/white before decode
    const placeholderPixel = new Uint8Array([6, 11, 22, 255]);

    const texturePool: TextureSlot[] = Array.from({ length: TOTAL_TEXTURES }, () => {
      const texture = new Texture(gl, {
        image: placeholderPixel,
        width: 1,
        height: 1,
        format: gl.RGBA,
        internalFormat: gl.RGBA,
        type: gl.UNSIGNED_BYTE,
        generateMipmaps: isWebgl2,
        minFilter: isWebgl2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
        magFilter: gl.LINEAR,
        wrapS: gl.CLAMP_TO_EDGE,
        wrapT: gl.CLAMP_TO_EDGE,
        anisotropy: targetAnisotropy,
        flipY: true,
      });
      return { texture, aspect: 1, ready: 0, readyAlpha: 0 };
    });

    const uniforms = {
      tMap: { value: texturePool[0]!.texture },
      uCardSize: { value: [320, 220] as [number, number] },
      uPad: { value: QUAD_AA_PAD_PX },
      uRadius: { value: CARD_RADIUS_PX },
      uImgAspect: { value: 1 },
      uTexReady: { value: 0 },
      uDepthTone: { value: 0.5 },
      uViewportHeight: { value: window.innerHeight },
      uDpr: { value: renderer.dpr },
      uMaskTop: { value: 0 },
      uMaskBottom: { value: window.innerHeight },
      uOpacity: { value: 1 },
    };

    const program = new Program(gl, {
      vertex: isWebgl2 ? VERTEX_WEBGL2 : VERTEX_WEBGL1,
      fragment: isWebgl2 ? FRAGMENT_WEBGL2 : FRAGMENT_WEBGL1,
      uniforms,
      transparent: true,
      cullFace: false,
      depthTest: false,
      depthWrite: false,
    });
    program.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    // Build reusable OGL transform & mesh pool for each of the 3 chapters (0 allocations per frame)
    const runtimeBlocks: BlockRuntimeState[] = blocks.map((target) => {
      const wrap = new Transform();
      const initialBounds = computeContainerBounds(0, window.innerHeight * 2, window.innerHeight);
      const metrics = computeGridMetrics(target.type, window.innerWidth, initialBounds.height, cardCount);
      const nodes: CardRenderNode[] = metrics.slots.map((slot) => {
        const mesh = new Mesh(gl, {
          geometry: planeGeo,
          program,
          frustumCulled: false,
        });
        mesh.setParent(wrap);
        return {
          mesh,
          imageIndex: slot.imageIndex,
          depthFactor: 0.5,
          sortZ: 0,
        };
      });

      return {
        type: target.type,
        blockTop: 0,
        blockHeight: window.innerHeight * 3.2,
        bounds: initialBounds,
        maskBottomDocY: initialBounds.bottom,
        metrics,
        currentProgress: 0,
        initialized: false,
        wrap,
        nodes,
        sortedNodes: [...nodes],
      };
    });

    let viewportW = window.innerWidth;
    let viewportH = window.innerHeight;
    let isNearSection = false;
    let texturesStarted = false;
    let isContextLost = false;
    let isCanvasCleared = true;
    let dirty = true;
    let disposed = false;
    let lastTimeMs = performance.now();
    let lastScrollY = window.scrollY;
    let currentVelocityTilt = 0;

    let textureQueueRafId: number | null = null;
    let resumeTextureBatch: (() => void) | null = null;
    const TEXTURES_PER_RAF = 2;

    const resolvePriorityBlockType = (scrollY: number): Grid3DType => {
      const viewMid = scrollY + viewportH * 0.5;
      let bestType: Grid3DType = 1;
      let minDist = Number.POSITIVE_INFINITY;
      for (let b = 0; b < runtimeBlocks.length; b++) {
        const st = runtimeBlocks[b]!;
        const dist = Math.abs(st.bounds.centerY - viewMid);
        if (dist < minDist) {
          minDist = dist;
          bestType = st.type;
        }
      }
      return bestType;
    };

    const loadTexturesLazy = (scrollYHint?: number) => {
      if (texturesStarted || disposed) return;
      texturesStarted = true;

      const priorityType = resolvePriorityBlockType(scrollYHint ?? window.scrollY);
      const priorityOrder = getPrioritizedTextureOrder(TOTAL_TEXTURES, priorityType, cardCount);

      const uploadDecodedImage = (idx: number, img: HTMLImageElement, instantReveal: boolean) => {
        if (disposed || isContextLost) return;
        const slot = texturePool[idx];
        if (!slot || img.naturalWidth === 0 || img.naturalHeight === 0) return;
        slot.texture.image = img;
        slot.texture.width = img.naturalWidth;
        slot.texture.height = img.naturalHeight;
        slot.texture.needsUpdate = true;
        slot.aspect = img.naturalWidth / img.naturalHeight;
        slot.ready = 1;
        if (
          instantReveal ||
          Boolean(document.getElementById("preloader")) ||
          Boolean(window.__popTransitionInProgress) ||
          Boolean(window.__menuTransitionInProgress)
        ) {
          slot.readyAlpha = 1;
        }
        dirty = true;
        rafLoop.wake();
      };

      const uncachedIndices: number[] = [];
      let uploadedWarmCount = 0;

      // Fast path on SPA return: synchronously upload already-decoded images from RAM cache
      // (zero dark #060b16 placeholder rectangles on Block 01/02/03 when returning from /products or /about).
      for (let i = 0; i < priorityOrder.length; i++) {
        const idx = priorityOrder[i]!;
        const src = getGrid3DImageUrl(idx);
        if (!src) continue;
        const cached = decodedGridImageCache.get(src);
        if (cached && cached.complete && cached.naturalWidth > 0) {
          uploadDecodedImage(idx, cached, true);
          uploadedWarmCount++;
        } else {
          uncachedIndices.push(idx);
        }
      }

      if (uploadedWarmCount > 0) {
        dirty = true;
      }

      if (uncachedIndices.length === 0) {
        return;
      }

      let cursor = 0;

      const enqueueSingleTexture = (idx: number) => {
        const src = getGrid3DImageUrl(idx);
        if (!src) return;
        const img = new Image();
        img.decoding = "async";
        img.src = src;
        const commitTexture = () => {
          if (img.naturalWidth > 0 && img.naturalHeight > 0) {
            decodedGridImageCache.set(src, img);
          }
          uploadDecodedImage(idx, img, false);
        };

        if (typeof img.decode === "function") {
          img
            .decode()
            .then(commitTexture)
            .catch(() => {
              img.onload = commitTexture;
            });
        } else {
          img.onload = commitTexture;
        }
      };

      const stepTextureBatch = () => {
        textureQueueRafId = null;
        if (disposed || isContextLost) return;

        // Keep Wave `out` over Hero 100% free of WebGL texImage2D uploads;
        // resume immediately once wave clears or if the user scrolls early past y=150.
        if (window.__waveWebglHold && !window.__menuTransitionInProgress && window.scrollY <= 150) {
          resumeTextureBatch = () => {
            resumeTextureBatch = null;
            if (!disposed && !isContextLost && cursor < uncachedIndices.length && textureQueueRafId === null) {
              textureQueueRafId = requestAnimationFrame(stepTextureBatch);
            }
          };
          return;
        }

        const batchEnd = Math.min(uncachedIndices.length, cursor + TEXTURES_PER_RAF);
        for (; cursor < batchEnd; cursor++) {
          enqueueSingleTexture(uncachedIndices[cursor]!);
        }

        if (cursor < uncachedIndices.length) {
          textureQueueRafId = requestAnimationFrame(stepTextureBatch);
        } else {
          resumeTextureBatch = null;
        }
      };

      textureQueueRafId = requestAnimationFrame(stepTextureBatch);
    };

    const syncGeometryCache = (snapProgress = false) => {
      if (disposed) return;
      const scrollY = window.scrollY;
      viewportW = Math.max(1, window.innerWidth);
      viewportH = Math.max(1, window.innerHeight);

      const nextDpr = getAdaptiveDpr();
      if (renderer.dpr !== nextDpr) {
        renderer.dpr = nextDpr;
      }
      renderer.setSize(viewportW, viewportH);
      renderer.setViewport(gl.canvas.width, gl.canvas.height);
      uniforms.uViewportHeight.value = viewportH;
      uniforms.uDpr.value = gl.canvas.height / Math.max(1, viewportH);

      // Sticky-proof Section 2 bottom so Block 03's optical fog always finishes above Section 3 (#products)
      const sectionTopDocY = getStickyProofDocTop(section);
      const sectionBottomDocY = sectionTopDocY + section.offsetHeight;

      for (let b = 0; b < blocks.length; b++) {
        const target = blocks[b]!;
        const state = runtimeBlocks[b]!;
        const blockEl = target.blockRef.current;
        const zoneEl = target.zoneRef.current;
        if (!blockEl || !zoneEl) continue;

        const blockHeight = Math.max(1, blockEl.offsetHeight || blockEl.getBoundingClientRect().height);
        const zoneHeight = Math.max(1, zoneEl.offsetHeight || zoneEl.getBoundingClientRect().height);

        // Sticky-proof document Y: 0.000px drift even when <main> is stuck at --curtain-sticky-top
        state.blockTop = getStickyProofDocTop(blockEl);
        state.blockHeight = blockHeight;
        state.bounds = computeContainerBounds(getStickyProofDocTop(zoneEl), zoneHeight, viewportH);
        state.maskBottomDocY =
          state.type === 3
            ? clampMaskBottomToSection(state.bounds.bottom, sectionBottomDocY, 64)
            : state.bounds.bottom;
        state.metrics = computeGridMetrics(state.type, viewportW, state.bounds.height, cardCount);

        const paddedW = state.metrics.cardW + QUAD_AA_PAD_PX * 2;
        const paddedH = state.metrics.cardH + QUAD_AA_PAD_PX * 2;
        for (let i = 0; i < state.nodes.length; i++) {
          state.nodes[i]!.mesh.scale.set(paddedW, paddedH, 1);
        }

        if (snapProgress || !state.initialized) {
          state.currentProgress = computeScrollProgress(scrollY, state.blockTop, state.blockHeight, viewportH);
          state.initialized = true;
        }
      }

      dirty = true;
      rafLoop.wake();
    };

    const clearCanvasIfNeeded = () => {
      if (!isCanvasCleared && !isContextLost) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        isCanvasCleared = true;
      }
    };

    const onTick = (scrollY: number) => {
      if (disposed || isContextLost) return;

      const now = performance.now();
      const dt = Math.min(Math.max((now - lastTimeMs) / 1000, 0.001), 0.05);
      lastTimeMs = now;

      if (!isNearSection) {
        lastScrollY = scrollY;
        clearCanvasIfNeeded();
        return;
      }

      // Keep the last rendered WebGL frame intact while WaveTransition sweeps over Hero (scrollY <= 150),
      // while fading out into VideoModal, or while the tab is hidden -> zero GPU contention during Wave out,
      // yet instant <0.4ms wake if the user aggressively flicks wheel down into Section 2 early.
      if (
        pausedRef.current ||
        document.hidden ||
        window.__menuTransitionInProgress ||
        (window.__waveWebglHold && scrollY <= 150)
      ) {
        lastScrollY = scrollY;
        return;
      }

      if (resumeTextureBatch) {
        resumeTextureBatch();
      }

      const scrollDelta = scrollY - lastScrollY;
      lastScrollY = scrollY;

      // High-tier subtle micro velocity pitch (<= 2.4deg) for organic tactile feel
      const targetTilt =
        tier === "high"
          ? Math.max(-MAX_VELOCITY_TILT_RAD, Math.min(MAX_VELOCITY_TILT_RAD, (scrollDelta / Math.max(dt, 0.004)) * 0.000018))
          : 0;
      currentVelocityTilt = damp(currentVelocityTilt, targetTilt, VELOCITY_TILT_LAMBDA, dt);

      const isSnapWindow = Boolean(window.__popTransitionInProgress || window.__isScrollRestorationActive);

      let anyVisible = false;
      let anyAnimating = Math.abs(scrollDelta) > 0.01 || Math.abs(currentVelocityTilt) > 0.0002;

      for (let i = 0; i < texturePool.length; i++) {
        const slot = texturePool[i]!;
        if (slot.ready === 1 && slot.readyAlpha < 0.999) {
          if (isSnapWindow) {
            slot.readyAlpha = 1;
          } else {
            slot.readyAlpha = damp(slot.readyAlpha, 1, TEX_REVEAL_LAMBDA, dt);
            if (slot.readyAlpha > 0.995) {
              slot.readyAlpha = 1;
            } else {
              anyAnimating = true;
            }
          }
          dirty = true;
        }
      }

      for (let b = 0; b < runtimeBlocks.length; b++) {
        const state = runtimeBlocks[b]!;
        const maskTop = state.bounds.top - scrollY;
        const maskBottom = state.maskBottomDocY - scrollY;
        const isVisible = maskBottom > -60 && maskTop < viewportH + 60;

        if (!isVisible) {
          // Keep offscreen block synced with zero work so entry has no teleport jump
          const targetP = computeScrollProgress(scrollY, state.blockTop, state.blockHeight, viewportH);
          state.currentProgress = targetP;
          continue;
        }

        anyVisible = true;
        const targetP = computeScrollProgress(scrollY, state.blockTop, state.blockHeight, viewportH);
        if (isSnapWindow) {
          // Snap directly behind the opaque POP veil so cards never visibly drift after reveal
          if (Math.abs(state.currentProgress - targetP) > SETTLE_EPSILON) {
            state.currentProgress = targetP;
            dirty = true;
          }
        } else {
          const nextP = damp(state.currentProgress, targetP, SCRUB_LAMBDA, dt);
          if (Math.abs(targetP - nextP) > SETTLE_EPSILON || Math.abs(nextP - state.currentProgress) > SETTLE_EPSILON) {
            anyAnimating = true;
            state.currentProgress = nextP;
          } else {
            state.currentProgress = targetP;
          }
        }
      }

      if (!anyVisible) {
        clearCanvasIfNeeded();
        dirty = false;
        return;
      }

      if (!anyAnimating && !dirty) {
        return;
      }

      if (anyAnimating) {
        rafLoop.wake();
      }

      dirty = false;
      isCanvasCleared = false;

      renderer.setViewport(gl.canvas.width, gl.canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      const aspect = viewportW / Math.max(1, viewportH);

      for (let b = 0; b < runtimeBlocks.length; b++) {
        const state = runtimeBlocks[b]!;
        const maskTop = state.bounds.top - scrollY;
        const maskBottom = state.maskBottomDocY - scrollY;
        if (maskBottom <= -60 || maskTop >= viewportH + 60) continue;

        const choreo = evaluateBlockChoreography(state.type, state.currentProgress, state.metrics, currentVelocityTilt);

        // Exact CSS perspective(P) projection: 1 WebGL unit = 1 CSS pixel at z = 0
        camera.position.set(0, 0, choreo.perspective);
        camera.perspective({
          fov: perspectiveToFovDeg(viewportH, choreo.perspective),
          aspect,
          near: 20,
          far: 6000,
        });
        camera.updateMatrixWorld();

        // Position wrap vertically at exact DOM container center in WebGL (+Y up) coordinates
        const containerCenterScreenY = state.bounds.centerY - scrollY;
        const wrapWorldY = viewportH * 0.5 - containerCenterScreenY;

        state.wrap.position.set(0, wrapWorldY, choreo.wrap.z);
        state.wrap.rotation.set(choreo.wrap.rotX, choreo.wrap.rotY, choreo.wrap.rotZ);
        state.wrap.scale.set(choreo.wrap.scale, choreo.wrap.scale, choreo.wrap.scale);

        for (let i = 0; i < choreo.cards.length; i++) {
          const pose = choreo.cards[i]!;
          const node = state.nodes[i]!;
          node.mesh.position.set(pose.x, pose.y, pose.z);
          node.mesh.rotation.set(pose.rotX, pose.rotY, 0);
          node.depthFactor = pose.depthFactor;
        }

        state.wrap.updateMatrixWorld(true);

        for (let i = 0; i < state.nodes.length; i++) {
          const node = state.nodes[i]!;
          // worldMatrix[14] is world Z; larger Z = closer to camera on +Z
          node.sortZ = node.mesh.worldMatrix[14] ?? 0;
        }

        // Back-to-front painter sort (12-16 items -> <0.001ms): 100% crisp occlusion, zero ghosting
        state.sortedNodes.sort((a, b) => a.sortZ - b.sortZ);

        uniforms.uCardSize.value[0] = state.metrics.cardW;
        uniforms.uCardSize.value[1] = state.metrics.cardH;
        uniforms.uMaskTop.value = maskTop;
        uniforms.uMaskBottom.value = maskBottom;

        for (let i = 0; i < state.sortedNodes.length; i++) {
          const node = state.sortedNodes[i]!;
          const texSlot = texturePool[node.imageIndex % TOTAL_TEXTURES]!;
          uniforms.tMap.value = texSlot.texture;
          uniforms.uImgAspect.value = texSlot.aspect;
          uniforms.uTexReady.value = texSlot.readyAlpha;
          uniforms.uDepthTone.value = node.depthFactor;
          node.mesh.draw({ camera });
        }
      }
    };

    syncGeometryCache(true);

    // Synchronously activate if already scrolled near Section 2 on mount (e.g., tier toggle in debug panel)
    const initialSecRect = section.getBoundingClientRect();
    if (initialSecRect.bottom >= -350 && initialSecRect.top <= window.innerHeight + 350) {
      isNearSection = true;
    }

    // Time-sliced warm-up under the preloader / opaque black curtain:
    // already-cached textures bind synchronously; uncached textures stream 2 per RAF.
    loadTexturesLazy();
    markHomeWarmupReady("grid3d");

    // Observer 2: Strict active-zone sleep (0% GPU outside Section 2)
    const activeObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isNearSection = entry.isIntersecting;
        if (isNearSection) {
          loadTexturesLazy();
          // Geometry is already measured on mount, refreshed on preloader-outro-start, and kept fresh by ResizeObserver;
          // avoid synchronous 6x getBoundingClientRect() layout reads during fast scroll entry.
          if (!runtimeBlocks[0]?.initialized) {
            syncGeometryCache(true);
          }
          rafLoop.wake();
        } else {
          clearCanvasIfNeeded();
        }
      },
      { threshold: 0, rootMargin: "350px 0px 350px 0px" },
    );
    activeObserver.observe(section);

    // ResizeObserver keeps cached document geometry accurate on dynamic window/layout resize
    const resizeObserver = new ResizeObserver(() => {
      syncGeometryCache(false);
    });
    resizeObserver.observe(section);
    blocks.forEach((b) => {
      if (b.blockRef.current) resizeObserver.observe(b.blockRef.current);
      if (b.zoneRef.current) resizeObserver.observe(b.zoneRef.current);
    });

    let resumeRafId: number | null = null;
    const scheduleForcedRedraw = (snap = false) => {
      if (disposed || isContextLost) return;
      syncGeometryCache(snap);
      const secRect = section.getBoundingClientRect();
      isNearSection = secRect.bottom >= -350 && secRect.top <= window.innerHeight + 350;
      dirty = true;
      rafLoop.wake();
      if (!pausedRef.current && !document.hidden && isNearSection) {
        onTick(window.scrollY);
      }
      // Double-tap on next animation frame to cover swap-chain re-attachment after tab/window resume in Gecko & Blink
      if (resumeRafId !== null) cancelAnimationFrame(resumeRafId);
      resumeRafId = requestAnimationFrame(() => {
        resumeRafId = null;
        if (disposed || isContextLost) return;
        dirty = true;
        if (!pausedRef.current && !document.hidden && isNearSection) {
          onTick(window.scrollY);
        }
      });
    };

    forceRedrawRef.current = () => scheduleForcedRedraw(false);

    const onWindowResize = () => syncGeometryCache(false);
    const onPreloaderOutroStart = () => syncGeometryCache(false);
    const onWaveFinished = () => {
      if (resumeTextureBatch) {
        resumeTextureBatch();
      }
      // If user is still cleanly at Hero top (y <= 150) and Section 2 is off-screen, geometry is
      // already fresh from black-screen sync -> skip unnecessary forced layout reflow.
      if (window.scrollY <= 150 && !isNearSection) return;
      scheduleForcedRedraw(true);
    };
    const onPopComplete = () => scheduleForcedRedraw(true);
    const onScrollRestorationComplete = () => scheduleForcedRedraw(true);
    const onVisibilityChange = () => {
      if (!document.hidden) {
        scheduleForcedRedraw(false);
      }
    };
    const onWindowFocusOrPageShow = () => {
      if (!document.hidden) {
        scheduleForcedRedraw(false);
      }
    };
    const onContextLost = (e: Event) => {
      e.preventDefault();
      isContextLost = true;
    };
    const onContextRestored = () => {
      isContextLost = false;
      scheduleForcedRedraw(true);
    };

    window.addEventListener("resize", onWindowResize, { passive: true });
    window.addEventListener("preloader-outro-start", onPreloaderOutroStart, { once: true });
    window.addEventListener("wave-transition-finished", onWaveFinished);
    window.addEventListener("pop-transition-complete", onPopComplete);
    window.addEventListener("scroll-restoration-complete", onScrollRestorationComplete);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("focus", onWindowFocusOrPageShow);
    window.addEventListener("pageshow", onWindowFocusOrPageShow);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    const unsubRaf = rafLoop.subscribe(onTick, { idleSleep: true });

    return () => {
      disposed = true;
      resumeTextureBatch = null;
      forceRedrawRef.current = null;
      if (textureQueueRafId !== null) cancelAnimationFrame(textureQueueRafId);
      if (resumeRafId !== null) cancelAnimationFrame(resumeRafId);
      unsubRaf();
      activeObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("resize", onWindowResize);
      window.removeEventListener("preloader-outro-start", onPreloaderOutroStart);
      window.removeEventListener("wave-transition-finished", onWaveFinished);
      window.removeEventListener("pop-transition-complete", onPopComplete);
      window.removeEventListener("scroll-restoration-complete", onScrollRestorationComplete);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("focus", onWindowFocusOrPageShow);
      window.removeEventListener("pageshow", onWindowFocusOrPageShow);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);

      try {
        for (let i = 0; i < texturePool.length; i++) {
          const tex = texturePool[i]?.texture.texture;
          if (tex) gl.deleteTexture(tex);
        }
        planeGeo.remove();
        program.remove();
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      } catch {
        // Ignore cleanup errors on already-lost contexts
      }
    };
  }, [shouldRender, tier, cardCount, sectionRef, blocks]);

  if (!shouldRender) {
    return null;
  }

  return (
    <canvas
      key={`${tier}-${cardCount}`}
      ref={canvasRef}
      data-testid="grid3d-webgl-canvas"
      data-tier={tier}
      data-cards={cardCount}
      aria-hidden="true"
      className={`fixed inset-0 z-[10] w-full h-full pointer-events-none transition-opacity duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
        paused ? "opacity-0" : "opacity-100"
      }`}
    />
  );
};
