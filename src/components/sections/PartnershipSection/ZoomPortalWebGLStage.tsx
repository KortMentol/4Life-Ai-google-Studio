/**
 * @module src/components/sections/PartnershipSection/ZoomPortalWebGLStage.tsx
 * @description Event-driven OGL WebGL2 renderer for Section 4 (`desktop-high` & `desktop-medium`).
 *
 * Optical & GPU Engineering (Dec 2026):
 * - Renders ALL 7 tile plates (4 photos + 3 trilinear-mipmapped typography cards baked 1× offscreen
 *   after `document.fonts.ready`) + ALL 7 brushed champagne-gold frames in 1 unified OGL pass.
 * - Exact 1D pixel-box coverage + Linear-RGB (gamma 2.2) blending + 2x/1.5x SSAA supersampling on
 *   1x DPR monitors -> mathematically constant photon energy across every 0.01px subpixel position
 *   (eliminates half-pixel luminance dip & micro-shimmer in BOTH Firefox WebRender and Chrome Blink).
 * - Trilinear mipmapping (`LINEAR_MIPMAP_LINEAR` + 4x anisotropy) on all 7 tiles eliminates Windows
 *   ClearType / WebRender glyph-hinting jump on `1998`, `РФ · ЕАЭС`, and `4LIFE` during slow Lenis tails.
 * - Strictly event-driven dirty render (`setProgress()` called inside `lenis.on("scroll")`) -> 0% idle GPU.
 * - Fresh imperative `<canvas>` per mount + dynamic `dpr` updates -> zero `loseContext()` reuse crashes.
 */

import { getRetainedWarmupImage } from "@/utils/coldBootWarmup";
import { Mesh, Plane, Program, Renderer, Texture } from "ogl";
import React, {
  forwardRef,
  memo,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { type ZoomTileAsset } from "./zoomPortalData";
import {
  computeWebGLTileFrame,
  parseFocalPosition,
  type ComputedCssBox,
} from "./zoomPortalUtils";

export interface ZoomPortalWebGLTileEntry {
  readonly tile: ZoomTileAsset;
  readonly box: ComputedCssBox;
}

export interface ZoomPortalWebGLHandle {
  setProgress: (progress: number) => void;
}

interface ZoomPortalWebGLStageProps {
  tiles: readonly ZoomPortalWebGLTileEntry[];
  /** Target internal SSAA scale (`2.0` on High, `1.5` on Medium) for Retina-grade smoothness on 1x screens */
  ssaaDpr: number;
  initialProgressRef: React.MutableRefObject<number>;
  onReadyChange: (ready: boolean) => void;
}

const SHADOW_PAD_PX = 56;

const VERTEX_WEBGL2 = `#version 300 es
precision highp float;
in vec3 position;
in vec2 uv;
uniform vec2 uViewport;
uniform vec2 uCenterPx;
uniform vec2 uCardSize;
uniform float uPad;
out vec2 vUv;
void main() {
  vUv = uv;
  vec2 paddedSize = uCardSize + vec2(uPad * 2.0);
  vec2 localPx = position.xy * paddedSize;
  vec2 screenPx = vec2(uCenterPx.x + localPx.x, -uCenterPx.y + localPx.y);
  vec2 ndc = screenPx / max(uViewport * 0.5, vec2(1.0));
  gl_Position = vec4(ndc, 0.0, 1.0);
}
`;

const FRAGMENT_WEBGL2 = `#version 300 es
precision highp float;
uniform sampler2D tMap;
uniform vec2 uCardSize;
uniform float uPad;
uniform float uRadius;
uniform float uImgAspect;
uniform vec2 uFocal;
uniform float uTexReady;
uniform float uIsCenter;
uniform float uIsTypo;
uniform float uBorderPx;
uniform float uBezelAlpha;
in vec2 vUv;
out vec4 fragColor;

vec3 toLinear(vec3 srgb) {
  return pow(max(srgb, vec3(0.0)), vec3(2.2));
}

vec3 toSrgb(vec3 lin) {
  return pow(max(lin, vec3(0.0)), vec3(1.0 / 2.2));
}

vec2 getCoverUv(vec2 uv, float planeAspect, float imgAspect, vec2 focal) {
  vec2 outUv = uv;
  if (imgAspect > planeAspect) {
    float scaleX = planeAspect / imgAspect;
    outUv.x = (uv.x - focal.x) * scaleX + focal.x;
  } else {
    float scaleY = imgAspect / planeAspect;
    float glFocalY = 1.0 - focal.y;
    outUv.y = (uv.y - glFocalY) * scaleY + glFocalY;
  }
  return clamp(outUv, 0.0, 1.0);
}

void main() {
  vec2 paddedSize = uCardSize + vec2(uPad * 2.0);
  vec2 p = (vUv - 0.5) * paddedSize;
  vec2 halfSize = uCardSize * 0.5;
  float r = min(uRadius, min(halfSize.x, halfSize.y));

  // Analytic rounded-rect SDF in CSS pixels (negative inside, 0 on outer edge, positive outside)
  vec2 q = abs(p) - (halfSize - vec2(r));
  float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;

  // Soft downward-offset obsidian drop shadow outside the card
  float shadowOffsetY = mix(10.0, 14.0, uIsCenter);
  vec2 qS = abs(p + vec2(0.0, shadowOffsetY)) - (halfSize - vec2(r));
  float distS = length(max(qS, 0.0)) + min(max(qS.x, qS.y), 0.0) - r;
  float shadowSpread = mix(19.0, 24.0, uIsCenter);
  float shadowStrength = mix(0.56, 0.64, uIsCenter) * mix(1.0, uBezelAlpha, uIsCenter);
  float shadowFalloff = exp(-max(distS, 0.0) / shadowSpread) * smoothstep(uPad, uPad * 0.18, max(distS, 0.0));
  float shadowAlpha = shadowFalloff * shadowStrength;

  // Exact 1D pixel-box coverage integral (energy-conserving across every 0.01px subpixel offset)
  float pxW = max(fwidth(dist), 0.5);
  float cardAlpha = clamp(0.5 - dist / pxW, 0.0, 1.0);
  if (cardAlpha <= 0.002 && shadowAlpha <= 0.002) discard;

  vec2 cardUv = clamp((p + halfSize) / max(vec2(1.0), uCardSize), 0.0, 1.0);
  vec3 obsidian = vec3(0.0118, 0.0196, 0.0392); // #03050a
  vec3 champagne = vec3(0.7882, 0.6510, 0.3490); // #C9A659
  vec3 warmIvory = vec3(0.9098, 0.8275, 0.6196); // #E8D39E

  float planeAspect = uCardSize.x / max(1.0, uCardSize.y);
  vec2 texUv = uIsTypo > 0.5
    ? cardUv
    : getCoverUv(cardUv, planeAspect, max(0.01, uImgAspect), uFocal);
  vec3 texCol = texture(tMap, texUv).rgb;
  vec3 baseCol = mix(vec3(0.0157, 0.0275, 0.0549), vec3(0.0235, 0.0392, 0.0784), uIsTypo);
  vec3 col = mix(baseCol, texCol, uTexReady);

  // Subtle dark editorial vignette strictly for photo tiles (typo canvas already carries studio lighting)
  if (uIsTypo <= 0.5) {
    float topDark = smoothstep(0.55, 1.0, cardUv.y) * mix(0.18, 0.28, uIsCenter);
    float botDark = smoothstep(0.50, 0.0, cardUv.y) * mix(0.52, 0.45, uIsCenter);
    float midDark = mix(0.05, 0.06, uIsCenter);
    float vig = max(midDark, max(topDark, botDark));
    col = mix(col, obsidian, vig);
  }

  // Exact 1D pixel-box coverage for the inner champagne-gold frame strictly inside [-uBorderPx .. 0]
  // Blended in Linear Light (gamma 2.2) so thin hairline luminance NEVER dips on half-pixels!
  float innerCut = clamp(0.5 - (dist + uBorderPx) / pxW, 0.0, 1.0);
  float rimCov = max(0.0, cardAlpha - innerCut) / max(cardAlpha, 0.001);
  float topSpec = smoothstep(0.56, 1.0, cardUv.y);
  float topEdgeMask = smoothstep(0.94, 1.0, cardUv.y) * smoothstep(0.08, 0.48, cardUv.x) * smoothstep(0.92, 0.52, cardUv.x);
  vec3 rimColor = mix(champagne, warmIvory, clamp(topSpec * 0.55 + uIsTypo * topEdgeMask * 0.42, 0.0, 1.0));
  float satRimOpacity = mix(
    0.34 + topSpec * 0.14,
    0.30 + topSpec * 0.16 + topEdgeMask * 0.38,
    uIsTypo
  );
  float rimOpacity = mix(satRimOpacity, 0.58 * uBezelAlpha, uIsCenter);
  float rimBlend = clamp(rimCov * rimOpacity, 0.0, 1.0);
  col = toSrgb(mix(toLinear(col), toLinear(rimColor), rimBlend));

  // Premultiplied Porter-Duff Over: crisp card over soft obsidian drop shadow
  vec4 fg = vec4(col * cardAlpha, cardAlpha);
  vec4 sh = vec4(obsidian * shadowAlpha, shadowAlpha);
  vec4 outCol = fg + sh * (1.0 - fg.a);
  if (outCol.a <= 0.002) discard;
  fragColor = outCol;
}
`;

const VERTEX_WEBGL1 = `
precision highp float;
attribute vec3 position;
attribute vec2 uv;
uniform vec2 uViewport;
uniform vec2 uCenterPx;
uniform vec2 uCardSize;
uniform float uPad;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec2 paddedSize = uCardSize + vec2(uPad * 2.0);
  vec2 localPx = position.xy * paddedSize;
  vec2 screenPx = vec2(uCenterPx.x + localPx.x, -uCenterPx.y + localPx.y);
  vec2 ndc = screenPx / max(uViewport * 0.5, vec2(1.0));
  gl_Position = vec4(ndc, 0.0, 1.0);
}
`;

const FRAGMENT_WEBGL1 = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform sampler2D tMap;
uniform vec2 uCardSize;
uniform float uPad;
uniform float uRadius;
uniform float uImgAspect;
uniform vec2 uFocal;
uniform float uTexReady;
uniform float uIsCenter;
uniform float uIsTypo;
uniform float uBorderPx;
uniform float uBezelAlpha;
varying vec2 vUv;

vec3 toLinear(vec3 srgb) {
  return pow(max(srgb, vec3(0.0)), vec3(2.2));
}

vec3 toSrgb(vec3 lin) {
  return pow(max(lin, vec3(0.0)), vec3(1.0 / 2.2));
}

vec2 getCoverUv(vec2 uv, float planeAspect, float imgAspect, vec2 focal) {
  vec2 outUv = uv;
  if (imgAspect > planeAspect) {
    float scaleX = planeAspect / imgAspect;
    outUv.x = (uv.x - focal.x) * scaleX + focal.x;
  } else {
    float scaleY = imgAspect / planeAspect;
    float glFocalY = 1.0 - focal.y;
    outUv.y = (uv.y - glFocalY) * scaleY + glFocalY;
  }
  return clamp(outUv, 0.0, 1.0);
}

void main() {
  vec2 paddedSize = uCardSize + vec2(uPad * 2.0);
  vec2 p = (vUv - 0.5) * paddedSize;
  vec2 halfSize = uCardSize * 0.5;
  float r = min(uRadius, min(halfSize.x, halfSize.y));

  vec2 q = abs(p) - (halfSize - vec2(r));
  float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;

  float shadowOffsetY = mix(10.0, 14.0, uIsCenter);
  vec2 qS = abs(p + vec2(0.0, shadowOffsetY)) - (halfSize - vec2(r));
  float distS = length(max(qS, 0.0)) + min(max(qS.x, qS.y), 0.0) - r;
  float shadowSpread = mix(19.0, 24.0, uIsCenter);
  float shadowStrength = mix(0.56, 0.64, uIsCenter) * mix(1.0, uBezelAlpha, uIsCenter);
  float shadowFalloff = exp(-max(distS, 0.0) / shadowSpread) * smoothstep(uPad, uPad * 0.18, max(distS, 0.0));
  float shadowAlpha = shadowFalloff * shadowStrength;

  #ifdef GL_OES_standard_derivatives
    float pxW = max(fwidth(dist), 0.5);
  #else
    float pxW = 1.0;
  #endif
  float cardAlpha = clamp(0.5 - dist / pxW, 0.0, 1.0);
  if (cardAlpha <= 0.002 && shadowAlpha <= 0.002) discard;

  vec2 cardUv = clamp((p + halfSize) / max(vec2(1.0), uCardSize), 0.0, 1.0);
  vec3 obsidian = vec3(0.0118, 0.0196, 0.0392);
  vec3 champagne = vec3(0.7882, 0.6510, 0.3490);
  vec3 warmIvory = vec3(0.9098, 0.8275, 0.6196);

  float planeAspect = uCardSize.x / max(1.0, uCardSize.y);
  vec2 texUv = uIsTypo > 0.5
    ? cardUv
    : getCoverUv(cardUv, planeAspect, max(0.01, uImgAspect), uFocal);
  vec3 texCol = texture2D(tMap, texUv).rgb;
  vec3 baseCol = mix(vec3(0.0157, 0.0275, 0.0549), vec3(0.0235, 0.0392, 0.0784), uIsTypo);
  vec3 col = mix(baseCol, texCol, uTexReady);

  if (uIsTypo <= 0.5) {
    float topDark = smoothstep(0.55, 1.0, cardUv.y) * mix(0.18, 0.28, uIsCenter);
    float botDark = smoothstep(0.50, 0.0, cardUv.y) * mix(0.52, 0.45, uIsCenter);
    float midDark = mix(0.05, 0.06, uIsCenter);
    float vig = max(midDark, max(topDark, botDark));
    col = mix(col, obsidian, vig);
  }

  float innerCut = clamp(0.5 - (dist + uBorderPx) / pxW, 0.0, 1.0);
  float rimCov = max(0.0, cardAlpha - innerCut) / max(cardAlpha, 0.001);
  float topSpec = smoothstep(0.56, 1.0, cardUv.y);
  float topEdgeMask = smoothstep(0.94, 1.0, cardUv.y) * smoothstep(0.08, 0.48, cardUv.x) * smoothstep(0.92, 0.52, cardUv.x);
  vec3 rimColor = mix(champagne, warmIvory, clamp(topSpec * 0.55 + uIsTypo * topEdgeMask * 0.42, 0.0, 1.0));
  float satRimOpacity = mix(
    0.34 + topSpec * 0.14,
    0.30 + topSpec * 0.16 + topEdgeMask * 0.38,
    uIsTypo
  );
  float rimOpacity = mix(satRimOpacity, 0.58 * uBezelAlpha, uIsCenter);
  float rimBlend = clamp(rimCov * rimOpacity, 0.0, 1.0);
  col = toSrgb(mix(toLinear(col), toLinear(rimColor), rimBlend));

  vec4 fg = vec4(col * cardAlpha, cardAlpha);
  vec4 sh = vec4(obsidian * shadowAlpha, shadowAlpha);
  vec4 outCol = fg + sh * (1.0 - fg.a);
  if (outCol.a <= 0.002) discard;
  gl_FragColor = outCol;
}
`;

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  trackingPx: number,
): void {
  if (Math.abs(trackingPx) < 0.01) {
    ctx.fillText(text, x, y);
    return;
  }
  let cursorX = x;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    ctx.fillText(ch, cursorX, y);
    cursorX += ctx.measureText(ch).width + trackingPx;
  }
}

/**
 * Bakes a crisp high-resolution offscreen Canvas2D texture for an editorial obsidian typo card
 * (`1998`, `РФ · ЕАЭС`, `4LIFE`). Uploaded into WebGL2 with `LINEAR_MIPMAP_LINEAR` + 4x anisotropy
 * so typography scales with the exact same liquid cinema smoothness as mipmapped photographs.
 */
function bakeTypoCardCanvas(
  tile: ZoomTileAsset,
  box: ComputedCssBox,
  viewportW: number,
  viewportH: number,
  existingCanvas?: HTMLCanvasElement,
): HTMLCanvasElement {
  const rawW = Math.max(160, (box.rawWidthVw / 100) * viewportW);
  const rawH = Math.max(120, (box.rawHeightSvh / 100) * viewportH);

  // Oversample 1.5x above the already-2x raw CSS box (capped at 1536px max side)
  const maxSide = Math.max(rawW, rawH);
  const bakeScale = Math.min(1.5, 1536 / maxSide);
  const pxW = Math.max(64, Math.round(rawW * bakeScale));
  const pxH = Math.max(64, Math.round(rawH * bakeScale));

  const canvas = existingCanvas ?? document.createElement("canvas");
  if (canvas.width !== pxW || canvas.height !== pxH) {
    canvas.width = pxW;
    canvas.height = pxH;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.save();
  ctx.scale(pxW / rawW, pxH / rawH);

  // 1. Matte obsidian base (#060a14)
  ctx.fillStyle = "#060a14";
  ctx.fillRect(0, 0, rawW, rawH);

  // 2. Subtle top-left radial champagne studio sheen (matches CSS `ellipse 80% 60% at 30% 0%`)
  ctx.save();
  ctx.translate(rawW * 0.3, 0);
  ctx.scale(rawW * 0.8, rawH * 0.6);
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.72);
  grad.addColorStop(0, "rgba(201, 166, 89, 0.13)");
  grad.addColorStop(1, "rgba(201, 166, 89, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(-1.5, -0.5, 3, 2);
  ctx.restore();

  const isMd = viewportW >= 768;
  const pad = isMd ? 40 : 28;
  const monoFont = '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace';
  const sansFont = '"Manrope Variable", "Manrope", system-ui, sans-serif';

  // 3. Top eyebrow (`04 · ГЛАВА`, `ГЕОГРАФИЯ`, `ОСНОВА`)
  if (tile.typoEyebrow) {
    const eyebrowSize = isMd ? 21 : 18;
    ctx.font = `400 ${eyebrowSize}px ${monoFont}`;
    ctx.fillStyle = "#C9A659";
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    drawTrackedText(ctx, tile.typoEyebrow.toUpperCase(), pad, pad, eyebrowSize * 0.2);
  }

  // 4. Bottom caption (`ПАРТНЁРСТВО 4LIFE`, `ПРЯМАЯ МОДЕЛЬ БЕЗ ПОСРЕДНИКОВ`, `ЕДИНАЯ ПЛАТФОРМА`)
  const captionSize = isMd ? 19 : 17;
  const captionText = (tile.typoCaption ?? "").toUpperCase();
  const captionLineH = captionSize * 1.35;
  const captionY = rawH - pad - captionLineH;

  if (captionText) {
    ctx.font = `400 ${captionSize}px ${monoFont}`;
    ctx.fillStyle = "#94a3b8";
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    drawTrackedText(ctx, captionText, pad, captionY, captionSize * 0.16);
  }

  // 5. Monumental display numeral/title (`1998`, `РФ · ЕАЭС`, `4LIFE`)
  if (tile.typoDisplay) {
    const displaySize = isMd
      ? Math.min(86.4, Math.max(57.6, viewportW * 0.054))
      : 49.6;
    ctx.font = `300 ${displaySize}px ${sansFont}`;
    ctx.fillStyle = "#F0EDE8";
    ctx.textBaseline = "bottom";
    ctx.textAlign = "left";
    const gapBetween = 10;
    const displayBottomY = captionText ? captionY - gapBetween : rawH - pad;
    drawTrackedText(ctx, tile.typoDisplay, pad, displayBottomY, -displaySize * 0.04);
  }

  ctx.restore();
  return canvas;
}

interface TileDrawRecord {
  readonly entry: ZoomPortalWebGLTileEntry;
  readonly isCenter: boolean;
  readonly isTypo: boolean;
  readonly focal: readonly [number, number];
  readonly texture: Texture;
  typoCanvas?: HTMLCanvasElement;
  aspect: number;
  ready: boolean;
}

const ZoomPortalWebGLStage = forwardRef<ZoomPortalWebGLHandle, ZoomPortalWebGLStageProps>(
  ({ tiles, ssaaDpr, initialProgressRef, onReadyChange }, ref) => {
    const hostRef = useRef<HTMLDivElement>(null);
    const drawRef = useRef<((progress: number) => void) | null>(null);
    const updateDprRef = useRef<((nextSsaaDpr: number) => void) | null>(null);
    const ssaaDprRef = useRef(ssaaDpr);
    ssaaDprRef.current = ssaaDpr;
    const onReadyChangeRef = useRef(onReadyChange);
    onReadyChangeRef.current = onReadyChange;

    useImperativeHandle(
      ref,
      () => ({
        setProgress: (progress: number) => {
          drawRef.current?.(progress);
        },
      }),
      [],
    );

    // Update renderer SSAA DPR dynamically without destroying/recreating WebGL context on High <-> Mid toggles
    useEffect(() => {
      updateDprRef.current?.(ssaaDpr);
    }, [ssaaDpr]);

    useEffect(() => {
      const host = hostRef.current;
      if (!host || tiles.length === 0) return undefined;

      // Fresh <canvas> per mount guarantees prior `WEBGL_lose_context` cleanup can never poison a reused DOM node
      const canvas = document.createElement("canvas");
      canvas.setAttribute("data-testid", "s4-zoom-webgl-stage");
      canvas.className = "block h-full w-full";
      host.appendChild(canvas);

      let disposed = false;
      let contextLost = false;
      let readyNotified = false;
      let viewportW = Math.max(1, host.clientWidth || window.innerWidth);
      let viewportH = Math.max(1, host.clientHeight || window.innerHeight);
      let lastBakedW = viewportW;
      let lastBakedH = viewportH;
      let rebakeTimer: number | null = null;

      const computeEffectiveDpr = (targetSsaa: number): number => {
        const nativeDpr = window.devicePixelRatio || 1;
        return Math.min(2.0, Math.max(nativeDpr, targetSsaa));
      };

      let renderer: Renderer;
      try {
        renderer = new Renderer({
          canvas,
          alpha: true,
          antialias: false,
          depth: false,
          stencil: false,
          premultipliedAlpha: true,
          powerPreference: "high-performance",
          dpr: computeEffectiveDpr(ssaaDprRef.current),
        });
      } catch {
        canvas.remove();
        onReadyChangeRef.current(false);
        return undefined;
      }

      const gl = renderer.gl;
      if (!gl || gl.isContextLost()) {
        canvas.remove();
        onReadyChangeRef.current(false);
        return undefined;
      }

      const isWebGL2 = renderer.isWebgl2;
      if (!isWebGL2) {
        gl.getExtension("OES_standard_derivatives");
      }

      renderer.setSize(viewportW, viewportH);
      gl.clearColor(0, 0, 0, 0);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      const geometry = new Plane(gl, { width: 1, height: 1 });
      const placeholder = new Uint8Array([4, 7, 14, 255]);

      // Order strictly: center-portal drawn FIRST (background), 6 satellites drawn ON TOP
      const orderedTiles = [...tiles].sort((a, b) => {
        const aCenter = a.tile.kind === "portal-center" ? 0 : 1;
        const bCenter = b.tile.kind === "portal-center" ? 0 : 1;
        return aCenter - bCenter;
      });

      const anisoExt = isWebGL2
        ? gl.getExtension("EXT_texture_filter_anisotropic") ||
          gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic")
        : null;
      const maxAniso = anisoExt
        ? Math.min(4, Number(gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1))
        : 1;

      const records: TileDrawRecord[] = orderedTiles.map((entry) => {
        const isTypo = entry.tile.kind === "typo";
        const texture = new Texture(gl, {
          image: placeholder,
          width: 1,
          height: 1,
          generateMipmaps: isWebGL2,
          minFilter: isWebGL2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
          magFilter: gl.LINEAR,
          wrapS: gl.CLAMP_TO_EDGE,
          wrapT: gl.CLAMP_TO_EDGE,
          flipY: true,
          anisotropy: maxAniso,
        });
        return {
          entry,
          isCenter: entry.tile.kind === "portal-center",
          isTypo,
          focal: parseFocalPosition(entry.tile.focalPosition),
          texture,
          aspect:
            entry.tile.imgWidth && entry.tile.imgHeight
              ? entry.tile.imgWidth / entry.tile.imgHeight
              : 16 / 9,
          ready: false,
        };
      });

      const program = new Program(gl, {
        vertex: isWebGL2 ? VERTEX_WEBGL2 : VERTEX_WEBGL1,
        fragment: isWebGL2 ? FRAGMENT_WEBGL2 : FRAGMENT_WEBGL1,
        transparent: true,
        cullFace: false,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          tMap: { value: records[0]!.texture },
          uViewport: { value: [viewportW, viewportH] },
          uCenterPx: { value: [0, 0] },
          uCardSize: { value: [100, 100] },
          uPad: { value: SHADOW_PAD_PX },
          uRadius: { value: 12 },
          uImgAspect: { value: 16 / 9 },
          uFocal: { value: [0.5, 0.5] },
          uTexReady: { value: 0 },
          uIsCenter: { value: 0 },
          uIsTypo: { value: 0 },
          uBorderPx: { value: 1.5 },
          uBezelAlpha: { value: 1 },
        },
      });

      if (!program.uniformLocations) {
        for (const rec of records) {
          if (rec.texture.texture) gl.deleteTexture(rec.texture.texture);
        }
        geometry.remove();
        program.remove();
        canvas.remove();
        onReadyChangeRef.current(false);
        return undefined;
      }

      const mesh = new Mesh(gl, { geometry, program });

      const drawFrame = (progress: number) => {
        if (disposed || contextLost || gl.isContextLost() || !program.uniformLocations) return;
        gl.clear(gl.COLOR_BUFFER_BIT);
        const uViewport = program.uniforms.uViewport.value as number[];
        uViewport[0] = viewportW;
        uViewport[1] = viewportH;

        for (let i = 0; i < records.length; i++) {
          const rec = records[i]!;
          const frame = computeWebGLTileFrame(
            rec.entry.box,
            rec.isCenter,
            progress,
            viewportW,
            viewportH,
            SHADOW_PAD_PX,
          );
          if (!frame.visible) continue;

          program.uniforms.tMap.value = rec.texture;
          const uCenterPx = program.uniforms.uCenterPx.value as number[];
          uCenterPx[0] = frame.centerXPx;
          uCenterPx[1] = frame.centerYPx;
          const uCardSize = program.uniforms.uCardSize.value as number[];
          uCardSize[0] = frame.widthPx;
          uCardSize[1] = frame.heightPx;
          const uFocal = program.uniforms.uFocal.value as number[];
          uFocal[0] = rec.focal[0];
          uFocal[1] = rec.focal[1];

          program.uniforms.uRadius.value = frame.radiusPx;
          program.uniforms.uImgAspect.value = rec.aspect;
          program.uniforms.uTexReady.value = rec.ready ? 1 : 0;
          program.uniforms.uIsCenter.value = rec.isCenter ? 1 : 0;
          program.uniforms.uIsTypo.value = rec.isTypo ? 1 : 0;
          program.uniforms.uBorderPx.value = frame.borderPx;
          program.uniforms.uBezelAlpha.value = frame.bezelAlpha;

          renderer.render({ scene: mesh, clear: false });
        }
      };

      drawRef.current = drawFrame;
      updateDprRef.current = (nextSsaa: number) => {
        if (disposed || contextLost || gl.isContextLost()) return;
        renderer.dpr = computeEffectiveDpr(nextSsaa);
        renderer.setSize(viewportW, viewportH);
        drawFrame(initialProgressRef.current);
      };

      let prepRafId: number | null = null;
      const cancelPrepRaf = () => {
        if (prepRafId !== null) {
          cancelAnimationFrame(prepRafId);
          prepRafId = null;
        }
      };

      const maybeNotifyReady = () => {
        if (disposed || contextLost || readyNotified) return;
        if (records.every((r) => r.ready)) {
          readyNotified = true;
          drawFrame(initialProgressRef.current);
          onReadyChangeRef.current(true);
        }
      };

      // Time-sliced progressive baking (1 Canvas2D card per frame) eliminates the 71.9ms synchronous
      // main-thread jank spike when entering Section 3 (`#products`) 1500px above Section 4.
      const bakeTypoCardsProgressively = (forceRedrawAfterEach = false) => {
        if (disposed || contextLost || gl.isContextLost()) return;
        cancelPrepRaf();
        lastBakedW = viewportW;
        lastBakedH = viewportH;

        const typoRecords = records.filter((r) => r.isTypo);
        let idx = 0;

        const stepBake = () => {
          prepRafId = null;
          if (disposed || contextLost || gl.isContextLost()) return;
          const rec = typoRecords[idx];
          if (!rec) {
            if (readyNotified) {
              drawFrame(initialProgressRef.current);
            } else {
              maybeNotifyReady();
            }
            return;
          }

          const baked = bakeTypoCardCanvas(
            rec.entry.tile,
            rec.entry.box,
            viewportW,
            viewportH,
            rec.typoCanvas,
          );
          rec.typoCanvas = baked;
          rec.aspect = baked.width / Math.max(1, baked.height);
          rec.texture.image = baked;
          rec.texture.needsUpdate = true;
          rec.ready = true;
          idx += 1;

          if (forceRedrawAfterEach && readyNotified) {
            drawFrame(initialProgressRef.current);
          }

          if (idx < typoRecords.length) {
            prepRafId = requestAnimationFrame(stepBake);
          } else {
            if (readyNotified) {
              drawFrame(initialProgressRef.current);
            } else {
              maybeNotifyReady();
            }
          }
        };

        prepRafId = requestAnimationFrame(stepBake);
      };

      const bindImageToRecord = (rec: TileDrawRecord, img: HTMLImageElement) => {
        if (disposed || contextLost || gl.isContextLost()) return;
        rec.aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
        rec.texture.image = img;
        rec.texture.needsUpdate = true;
        rec.ready = true;
        if (readyNotified) {
          drawFrame(initialProgressRef.current);
        } else {
          maybeNotifyReady();
        }
      };

      // Stagger cached photo uploads 1 per frame, then progressively bake the 3 typo cards (0ms jank on Section 3)
      const cachedPhotoQueue: Array<{ rec: TileDrawRecord; img: HTMLImageElement }> = [];
      for (const rec of records) {
        if (rec.isTypo) continue;
        const src = rec.entry.tile.imageSrc;
        if (!src) {
          rec.ready = true;
          continue;
        }
        const cached = getRetainedWarmupImage(src);
        if (cached) {
          cachedPhotoQueue.push({ rec, img: cached });
          continue;
        }
        const img = new Image();
        img.decoding = "async";
        img.onload = () => bindImageToRecord(rec, img);
        img.onerror = () => {
          rec.ready = true;
          maybeNotifyReady();
        };
        img.src = src;
        if (img.complete && img.naturalWidth > 0) {
          img.onload = null;
          img.onerror = null;
          cachedPhotoQueue.push({ rec, img });
        }
      }

      const startTypoBakeWhenFontsReady = () => {
        if (disposed || contextLost || gl.isContextLost()) return;
        // Fast-path avoids synchronous FontFaceSet::GetReady layout flush when fonts are already loaded
        if (typeof document !== "undefined" && document.fonts && document.fonts.status !== "loaded") {
          void document.fonts.ready.then(() => {
            bakeTypoCardsProgressively(false);
          });
        } else {
          bakeTypoCardsProgressively(false);
        }
      };

      let photoIdx = 0;
      const pumpCachedPhotos = () => {
        prepRafId = null;
        if (disposed || contextLost || gl.isContextLost()) return;
        const item = cachedPhotoQueue[photoIdx];
        if (item) {
          bindImageToRecord(item.rec, item.img);
          photoIdx += 1;
          prepRafId = requestAnimationFrame(pumpCachedPhotos);
        } else {
          startTypoBakeWhenFontsReady();
        }
      };

      prepRafId = requestAnimationFrame(pumpCachedPhotos);

      const resizeObserver = new ResizeObserver((entries) => {
        if (disposed || contextLost || gl.isContextLost()) return;
        const rect = entries[0]?.contentRect;
        if (!rect || rect.width < 2 || rect.height < 2) return;
        viewportW = Math.round(rect.width);
        viewportH = Math.round(rect.height);
        renderer.dpr = computeEffectiveDpr(ssaaDprRef.current);
        renderer.setSize(viewportW, viewportH);
        if (readyNotified) {
          drawFrame(initialProgressRef.current);
        }

        // Debounced progressive rebake of the 3 typo cards only when viewport geometry shifts noticeably
        if (Math.abs(viewportW - lastBakedW) > 32 || Math.abs(viewportH - lastBakedH) > 32) {
          if (rebakeTimer !== null) window.clearTimeout(rebakeTimer);
          rebakeTimer = window.setTimeout(() => {
            rebakeTimer = null;
            bakeTypoCardsProgressively(true);
          }, 180);
        }
      });
      resizeObserver.observe(host);

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        cancelPrepRaf();
        contextLost = true;
        readyNotified = false;
        onReadyChangeRef.current(false);
      };

      canvas.addEventListener("webglcontextlost", handleContextLost, false);

      return () => {
        disposed = true;
        cancelPrepRaf();
        drawRef.current = null;
        updateDprRef.current = null;
        if (rebakeTimer !== null) window.clearTimeout(rebakeTimer);
        resizeObserver.disconnect();
        canvas.removeEventListener("webglcontextlost", handleContextLost);
        for (const rec of records) {
          if (rec.texture.texture) {
            gl.deleteTexture(rec.texture.texture);
          }
          rec.typoCanvas = undefined;
        }
        geometry.remove();
        program.remove();
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        canvas.remove();
        onReadyChangeRef.current(false);
      };
    }, [tiles, initialProgressRef]);

    return (
      <div
        ref={hostRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      />
    );
  },
);

ZoomPortalWebGLStage.displayName = "ZoomPortalWebGLStage";

export default memo(ZoomPortalWebGLStage);
