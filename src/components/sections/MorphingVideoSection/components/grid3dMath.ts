/**
 * @module grid3dMath
 * @description Pure, decoupled 3D choreography, camera projection, and layout math for
 * Section 2 OGL WebGL Grid3D (High/Mid) & mirrored Low Tier editorial frames.
 * Zero DOM or WebGL dependencies — 100% unit-testable via node:test.
 */

export type Grid3DType = 1 | 2 | 3;

export interface ContainerBounds {
  top: number;
  bottom: number;
  height: number;
  centerY: number;
}

export interface CardBaseSlot {
  index: number;
  col: number;
  row: number;
  baseX: number;
  baseY: number;
  imageIndex: number;
}

export interface GridMetrics {
  cols: number;
  rows: number;
  cardW: number;
  cardH: number;
  gap: number;
  innerHeight: number;
  slots: CardBaseSlot[];
}

export interface CardPose {
  index: number;
  imageIndex: number;
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  /** Normalized depth brightness factor [0..1], higher = closer to viewer */
  depthFactor: number;
}

export interface WrapPose {
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  z: number;
}

export interface BlockChoreographyState {
  perspective: number;
  wrap: WrapPose;
  cards: CardPose[];
}

const DEG_TO_RAD = Math.PI / 180;
const CARD_ASPECT = 1.45;
const GRID_PADDING_X = 32; // Tailwind px-8 (32px each side)
const GRID_PADDING_Y = 80; // Tailwind py-20 (80px each side)

/** Deterministic pseudo-random range matching the original CSS Grid3D choreography */
export function seededRange(seed: number, min: number, max: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  const frac = x - Math.floor(x);
  return min + frac * (max - min);
}

/** Exact GSAP power1.inOut easing curve */
export function power1InOut(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

export function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

export function clamp01(value: number): number {
  return clamp(value, 0, 1);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Hz-independent exponential damping matching GSAP scrub: 0.4 inertia feel
 * identically across 60Hz, 120Hz, 144Hz, and 240Hz displays.
 */
export function damp(current: number, target: number, lambda: number, dtSeconds: number): number {
  const safeDt = clamp(dtSeconds, 0, 0.05);
  return current + (target - current) * (1 - Math.exp(-lambda * safeDt));
}

/**
 * Exact vertical FOV (in degrees) for a perspective WebGL camera at z = perspectivePx
 * so that 1 WebGL world unit at z = 0 equals 1 CSS pixel.
 */
export function perspectiveToFovDeg(viewportHeight: number, perspectivePx: number): number {
  const safeH = Math.max(1, viewportHeight);
  const safeP = Math.max(1, perspectivePx);
  return (2 * Math.atan(safeH / (2 * safeP)) * 180) / Math.PI;
}

/**
 * Exact equivalent of GSAP ScrollTrigger `start: "top bottom", end: "bottom top"`.
 */
export function computeScrollProgress(
  scrollY: number,
  blockTop: number,
  blockHeight: number,
  viewportHeight: number,
): number {
  const totalDistance = Math.max(1, blockHeight + viewportHeight);
  const startScroll = blockTop - viewportHeight;
  return clamp01((scrollY - startScroll) / totalDistance);
}

/**
 * Computes document-space bounds for the `-top-[18vh] -bottom-[14vh]` feather container.
 */
export function computeContainerBounds(
  zoneTop: number,
  zoneHeight: number,
  viewportHeight: number,
): ContainerBounds {
  const top = zoneTop - viewportHeight * 0.18;
  const bottom = zoneTop + zoneHeight + viewportHeight * 0.14;
  const height = Math.max(1, bottom - top);
  return {
    top,
    bottom,
    height,
    centerY: top + height * 0.5,
  };
}

/** Exact texture index (0..19 -> 1.jpg..20.jpg) matching the original Grid3D mapping */
export function getCardImageIndex(type: Grid3DType, cardIndex: number): number {
  return (cardIndex + (type - 1) * 5) % 20;
}

/**
 * Returns unique texture indices [0..totalTextures-1] ordered so the currently visible
 * chapter block's cards upload to GPU VRAM first (eliminating dark placeholder flashes on POP return).
 */
export function getPrioritizedTextureOrder(
  totalTextures: number,
  priorityType: Grid3DType,
  cardCount: number,
): number[] {
  const safeTotal = Math.max(0, Math.floor(totalTextures));
  const seen = new Set<number>();
  const ordered: number[] = [];

  for (let i = 0; i < cardCount; i++) {
    const idx = getCardImageIndex(priorityType, i) % Math.max(1, safeTotal);
    if (idx < safeTotal && !seen.has(idx)) {
      seen.add(idx);
      ordered.push(idx);
    }
  }

  for (let i = 0; i < safeTotal; i++) {
    if (!seen.has(i)) {
      seen.add(i);
      ordered.push(i);
    }
  }

  return ordered;
}

/** Computes exact 4-column layout metrics in local WebGL CSS-pixel coordinates (+Y up) */
export function computeGridMetrics(
  type: Grid3DType,
  viewportWidth: number,
  containerHeight: number,
  cardCount: number,
): GridMetrics {
  const cols = 4;
  const rows = Math.max(1, Math.ceil(cardCount / cols));
  const gap = type === 1 ? 40 : type === 2 ? 48 : 32; // gap-10, gap-12, gap-8
  const innerWidth = Math.max(320, viewportWidth - GRID_PADDING_X * 2);
  const cardW = (innerWidth - gap * (cols - 1)) / cols;
  const cardH = cardW / CARD_ASPECT;
  const innerHeight = Math.max(cardH * rows, containerHeight - GRID_PADDING_Y * 2);
  const rowStep = innerHeight / rows;

  const slots: CardBaseSlot[] = [];
  for (let i = 0; i < cardCount; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const baseX = -innerWidth * 0.5 + col * (cardW + gap) + cardW * 0.5;
    // WebGL +Y is up: row 0 sits near +innerHeight/2, last row near -innerHeight/2
    const baseY = innerHeight * 0.5 - (row + 0.5) * rowStep;
    slots.push({
      index: i,
      col,
      row,
      baseX,
      baseY,
      imageIndex: getCardImageIndex(type, i),
    });
  }

  return { cols, rows, cardW, cardH, gap, innerHeight, slots };
}

/**
 * Evaluates exact 3D wrap and per-card poses for Chapters 01, 02, and 03.
 * Sign conventions convert CSS left-handed (+Y down) rotations to WebGL right-handed (+Y up):
 *   rotX_gl = -rotX_css, rotY_gl = +rotY_css, rotZ_gl = -rotZ_css, dy_gl = -dy_css.
 */
export function evaluateBlockChoreography(
  type: Grid3DType,
  progress: number,
  metrics: GridMetrics,
  velocityTiltRad = 0,
): BlockChoreographyState {
  const p = clamp01(progress);
  const { cardW, cardH, slots } = metrics;
  const cards: CardPose[] = new Array<CardPose>(slots.length);

  if (type === 1) {
    const perspective = 1150;
    const wrap: WrapPose = {
      rotX: velocityTiltRad * 0.65,
      rotY: 18 * DEG_TO_RAD,
      rotZ: 0,
      scale: 1,
      z: 0,
    };

    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i]!;
      const z = seededRange(i + 11, -680, 140);
      const xFrom = seededRange(i + 5, -340, -130);
      const xTo = seededRange(i + 91, 130, 340);
      const xPercent = lerp(xFrom, xTo, p);
      const depthFactor = clamp01((z - -680) / (140 - -680));

      cards[i] = {
        index: i,
        imageIndex: slot.imageIndex,
        x: slot.baseX + (xPercent / 100) * cardW,
        y: slot.baseY,
        z,
        rotX: 0,
        rotY: 0,
        depthFactor,
      };
    }

    return { perspective, wrap, cards };
  }

  if (type === 2) {
    const perspective = 1550;
    const easedP = power1InOut(p);
    const wrapRotXCss = lerp(14, -12, p);
    const wrapRotZCss = lerp(-4, 6, p);
    const wrap: WrapPose = {
      rotX: -wrapRotXCss * DEG_TO_RAD + velocityTiltRad * 0.75,
      rotY: 0,
      rotZ: -wrapRotZCss * DEG_TO_RAD,
      scale: lerp(0.98, 1.12, p),
      z: 0,
    };

    const cardRotYRad = lerp(-26, 26, easedP) * DEG_TO_RAD;

    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i]!;
      const z = seededRange(i + 201, -920, -120);
      const yFrom = seededRange(i + 101, 110, 360);
      const yTo = seededRange(i + 307, -360, -110);
      const yPercent = lerp(yFrom, yTo, easedP);
      const depthFactor = clamp01((z - -920) / (-120 - -920));

      cards[i] = {
        index: i,
        imageIndex: slot.imageIndex,
        x: slot.baseX,
        // CSS +yPercent moves downward -> WebGL -Y
        y: slot.baseY - (yPercent / 100) * cardH,
        z,
        rotX: 0,
        rotY: cardRotYRad,
        depthFactor,
      };
    }

    return { perspective, wrap, cards };
  }

  // Type 3: Z-tunnel forward fly-through with top-center (50% 0%) unfolding pivot
  const perspective = 1300;
  const wrap: WrapPose = {
    rotX: velocityTiltRad * 0.55,
    rotY: 0,
    rotZ: 0,
    scale: 1,
    z: lerp(0, 920, p),
  };

  const halfH = cardH * 0.5;

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i]!;
    const zBase = seededRange(i + 409, -1450, -320);
    const rotXStartCss = seededRange(i + 503, -38, -12);
    const rotXCss = lerp(rotXStartCss, 0, p);
    const rotXGl = rotXCss === 0 ? 0 : -rotXCss * DEG_TO_RAD;

    const xPercent = lerp(0, seededRange(i + 613, -110, 110), p);
    const yPercent = lerp(0, seededRange(i + 709, -160, 160), p);

    const cx = slot.baseX + (xPercent / 100) * cardW;
    const cy = slot.baseY - (yPercent / 100) * cardH;

    // Exact top-center (50% 0%) pivot: top edge (cy + halfH, zBase) stays fixed under rotXGl
    const pivotedY = cy + halfH - halfH * Math.cos(rotXGl);
    const pivotedZ = zBase - halfH * Math.sin(rotXGl);

    const depthFactor = clamp01((zBase + wrap.z - -1450) / (600 - -1450));

    cards[i] = {
      index: i,
      imageIndex: slot.imageIndex,
      x: cx,
      y: pivotedY,
      z: pivotedZ,
      rotX: rotXGl,
      rotY: 0,
      depthFactor,
    };
  }

  return { perspective, wrap, cards };
}

const LOW_TIER_SLOTS_STANDARD: readonly string[] = [
  "top-[14%] left-[4%] w-[21vw] max-w-[320px] aspect-[1.45]",
  "top-[30%] right-[4%] w-[22vw] max-w-[330px] aspect-[1.45]",
  "bottom-[28%] left-[5%] w-[21vw] max-w-[320px] aspect-[1.45]",
  "bottom-[14%] right-[4.5%] w-[20vw] max-w-[310px] aspect-[1.45]",
];

const LOW_TIER_SLOTS_MIRRORED: readonly string[] = [
  "top-[14%] right-[4%] w-[21vw] max-w-[320px] aspect-[1.45]",
  "top-[30%] left-[4%] w-[22vw] max-w-[330px] aspect-[1.45]",
  "bottom-[28%] right-[5%] w-[21vw] max-w-[320px] aspect-[1.45]",
  "bottom-[14%] left-[4.5%] w-[20vw] max-w-[310px] aspect-[1.45]",
];

/**
 * Returns editorial side-frame slot classes for Desktop Low Tier.
 * Block 02 mirrors horizontally to reinforce the chess rhythm (01 L-R, 02 R-L, 03 L-R).
 */
export function getLowTierSlots(type: Grid3DType): readonly string[] {
  return type === 2 ? LOW_TIER_SLOTS_MIRRORED : LOW_TIER_SLOTS_STANDARD;
}
