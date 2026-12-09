/**
 * @module src/components/sections/PartnershipSection/zoomPortalUtils.ts
 * @description Asset-free pure domain copy (Layer-1 Russian Copywriting Constitution),
 * anti-blur 2D Zoom-Parallax geometry engine (Desktop 7-tile / Mobile Portrait 5-tile),
 * and deterministic overlap/coverage evaluators for Node unit testing.
 */

export type ZoomTileKind = "portal-center" | "photo" | "typo";
export type ZoomTileId =
  | "center-portal"
  | "top-wide"
  | "left-tall"
  | "right-mid"
  | "bottom-center"
  | "bottom-left"
  | "bottom-right-accent";

export interface VisualTilePlacement {
  /** Desired visible center X offset from viewport center in `vw` at progress = 0 */
  readonly cx: number;
  /** Desired visible center Y offset from viewport center in `svh` at progress = 0 */
  readonly cy: number;
  /** Desired visible width in `vw` at progress = 0 */
  readonly w: number;
  /** Desired visible height in `svh` at progress = 0 */
  readonly h: number;
  /** Layer scale at progress = 0 (0.25/0.42 for full-bleed center; 0.5 for 2x-rasterized satellites) */
  readonly startScale: number;
  /** Layer scale at progress = 1 */
  readonly endScale: number;
}

export interface ComputedCssBox {
  readonly rawLeftVw: number;
  readonly rawTopSvh: number;
  readonly rawWidthVw: number;
  readonly rawHeightSvh: number;
  readonly startScale: number;
  readonly endScale: number;
}

export interface VisualRect {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

export interface ZoomTileSpecBase {
  readonly id: ZoomTileId;
  readonly kind: ZoomTileKind;
  readonly desktop: VisualTilePlacement;
  /** `null` hides the tile on portrait viewports (<768px) to keep 5 balanced non-overlapping frames */
  readonly mobile: VisualTilePlacement | null;
  readonly alt?: string;
  readonly focalPosition?: string;
  /** Atmospheric editorial markers strictly for typo tiles (zero duplication of Act III pillars) */
  readonly typoEyebrow?: string;
  readonly typoDisplay?: string;
  readonly typoCaption?: string;
  /** Compact mobile caption for narrow portrait columns (guaranteed fit at 360px) */
  readonly typoMobileCaption?: string;
}

export interface PillarLedgerSpec {
  readonly id: "infrastructure" | "direct-model" | "mentorship";
  readonly index: "01" | "02" | "03";
  readonly category: string;
  readonly metric: string;
  readonly metricUnit: string;
  readonly title: string;
  readonly insight: string;
  readonly detailLabel: string;
  readonly detailText: string;
}

export interface ExitCoordinateSpec {
  readonly index: "01" | "02" | "03";
  readonly label: string;
  readonly value: string;
}

// ── ACT I: EXHALE MANIFESTO COPY (Layer 1 — Zero Jargon, Zero Root Echo) ──
export const ZOOM_MANIFESTO_COPY = {
  eyebrow: "04 · Партнёрство 4Life",
  coordinateCenter: "Прямая модель · Россия и Евразия",
  coordinateRight: "С 1998 года",
  headlineLine1: "Когда личный результат",
  headlineLine2Italic: "перерастает в своё дело",
  lead: "Сильные рекомендации обходятся без продаж и уговоров. Вы делитесь тем, во что верите сами, а производство и доставку по России уже взяла на себя компания.",
  scrollCue: "Листайте вниз · Войти в масштаб",
} as const;

// ── ACT II: PORTAL VEIL COPY (Reveals in static 1.0x sibling layer at progress 0.72 -> 1.0) ──
export const ZOOM_PORTAL_VEIL_COPY = {
  eyebrow: "От личного опыта к системе",
  headline: "Три опоры, на которых строится спокойное дело",
  caption: "Производство в США · Прямая выгода покупателя · Личное наставничество",
} as const;

// ── ACT II: 7 DESKTOP / 5 MOBILE PORTRAIT TILES (4 Visual + 3 Architectural Typo Markers) ──
// Zero overlap at progress = 0 verified mathematically by `zoomPortalUtils.test.ts`.
export const ZOOM_TILE_SPECS: readonly ZoomTileSpecBase[] = [
  {
    id: "center-portal",
    kind: "portal-center",
    alt: "Тёплый сумеречный архитектурный горизонт над тёмной зеркальной гладью",
    focalPosition: "50% 50%",
    desktop: { cx: 0, cy: 0, w: 25, h: 25, startScale: 0.25, endScale: 1.01 },
    mobile: { cx: 0, cy: 0, w: 42, h: 42, startScale: 0.42, endScale: 1.01 },
  },
  {
    id: "top-wide",
    kind: "photo",
    alt: "Научно-производственный комплекс 4Life в сумерках",
    focalPosition: "50% 44%",
    desktop: { cx: 4, cy: -29, w: 34, h: 26, startScale: 0.5, endScale: 2.45 },
    mobile: { cx: 4, cy: -33.5, w: 56, h: 18, startScale: 0.5, endScale: 1.7 },
  },
  {
    id: "left-tall",
    kind: "typo",
    typoEyebrow: "04 · Глава",
    typoDisplay: "1998",
    typoCaption: "Партнёрство 4Life",
    typoMobileCaption: "РФ · ЕАЭС",
    desktop: { cx: -27, cy: -8, w: 20, h: 42, startScale: 0.5, endScale: 3.35 },
    mobile: { cx: -36, cy: -3, w: 24, h: 34, startScale: 0.5, endScale: 2.15 },
  },
  {
    id: "right-mid",
    kind: "photo",
    alt: "Спокойный живой разговор и обмен личным опытом",
    focalPosition: "50% 36%",
    desktop: { cx: 28, cy: -1, w: 24, h: 25, startScale: 0.5, endScale: 3.15 },
    mobile: { cx: 36, cy: 2, w: 24, h: 32, startScale: 0.5, endScale: 2.3 },
  },
  {
    id: "bottom-center",
    kind: "photo",
    alt: "Камерное рабочее пространство для спокойного планирования",
    focalPosition: "50% 46%",
    desktop: { cx: 3.5, cy: 29.5, w: 21, h: 26, startScale: 0.5, endScale: 2.75 },
    mobile: { cx: -3, cy: 33.5, w: 60, h: 18, startScale: 0.5, endScale: 1.95 },
  },
  {
    id: "bottom-left",
    kind: "typo",
    typoEyebrow: "География",
    typoDisplay: "РФ · ЕАЭС",
    typoCaption: "Прямая модель без посредников",
    desktop: { cx: -24, cy: 28.5, w: 27, h: 23, startScale: 0.5, endScale: 3.85 },
    mobile: null,
  },
  {
    id: "bottom-right-accent",
    kind: "typo",
    typoEyebrow: "Основа",
    typoDisplay: "4LIFE",
    typoCaption: "Единая платформа",
    desktop: { cx: 26.5, cy: 25.5, w: 18, h: 18, startScale: 0.5, endScale: 4.25 },
    mobile: null,
  },
] as const;

// ── ACT III: UNBOXED 3-PILLAR SWISS LEDGER (Fresh First Reveal of 70+ / −25% / 1 на 1) ──
export const SWISS_PILLAR_LEDGER: readonly [
  PillarLedgerSpec,
  PillarLedgerSpec,
  PillarLedgerSpec,
] = [
  {
    id: "infrastructure",
    index: "01",
    category: "Инфраструктура",
    metric: "70+",
    metricUnit: "стран с единым доступом",
    title: "Завод и доставка уже работают за вас",
    insight:
      "Не нужны товарные запасы, закупки впрок и ручные отправки. Выпуск формул в США и доставка по России полностью на стороне 4Life.",
    detailLabel: "Как устроена отгрузка по России",
    detailText:
      "Официальный склад в Москве выдаёт заказы в день обращения и отправляет посылки курьерской службой в 89 регионов с проверкой подлинности на каждой упаковке.",
  },
  {
    id: "direct-model",
    index: "02",
    category: "Прямая модель",
    metric: "−25%",
    metricUnit: "от одной упаковки",
    title: "Вознаграждения вместо бюджета на рекламу",
    insight:
      "Вместо торговых сетей и наружной рекламы 4Life платит людям, которые делятся опытом и открывают покупателям прямой доступ к цене склада.",
    detailLabel: "Почему скидка действует сразу",
    detailText:
      "Партнёрский код сразу убирает розничную наценку без обязательных закупок, а единая облачная система автоматически закрепляет покупку за рекомендателем.",
  },
  {
    id: "mentorship",
    index: "03",
    category: "Сопровождение",
    metric: "1 на 1",
    metricUnit: "личное наставничество",
    title: "Спокойный ритм рядом с вашей профессией",
    insight:
      "Прямая поддержка Александра Тощева без давления и сложных анкет, с официальными рублёвыми выплатами в России с первого же месяца.",
    detailLabel: "Как происходит официальный вывод",
    detailText:
      "С первых начислений бонусы оплачивают ваши собственные заказы, а при росте дохода переводятся официально на банковскую карту или расчётный счёт в РФ.",
  },
] as const;

export const ZOOM_EXIT_COORDINATES: readonly [
  ExitCoordinateSpec,
  ExitCoordinateSpec,
  ExitCoordinateSpec,
] = [
  {
    index: "01",
    label: "Свободный старт",
    value: "От одной упаковки без обязательных закупок",
  },
  {
    index: "02",
    label: "Официально в РФ",
    value: "Прозрачные перечисления на карту или счёт",
  },
  {
    index: "03",
    label: "Глубина масштаба",
    value: "15 ступеней развития и премии первого года",
  },
] as const;

export const ZOOM_EXIT_COPY = {
  watermark: "LIFE REWARDS · 1998",
  eyebrow: "Открытая модель · Россия и Евразия",
  statement:
    "Точная математика выплат, все 15 ступеней развития и порядок официального вывода в России собраны на отдельной странице.",
  primaryCta: "Открыть модель партнёрства",
  secondaryCta: "Обсудить с Александром",
} as const;

/**
 * Converts target visible coordinates at `progress = 0` into anti-blur CSS layout box
 * inside a `transform-origin: center center` layer starting at `placement.startScale`.
 * Because `rawOffset = visualCenter / startScale` and `rawSize = visualSize / startScale`,
 * applying `scale3d(startScale, startScale, 1)` lands on the exact desired visual rect
 * while rasterizing the layer at 2x–4x native pixel density.
 */
export function computeAntiBlurCssBox(placement: VisualTilePlacement): ComputedCssBox {
  const s = placement.startScale;
  return {
    rawLeftVw: Number((placement.cx / s).toFixed(3)),
    rawTopSvh: Number((placement.cy / s).toFixed(3)),
    rawWidthVw: Number((placement.w / s).toFixed(3)),
    rawHeightSvh: Number((placement.h / s).toFixed(3)),
    startScale: s,
    endScale: placement.endScale,
  };
}

/**
 * Evaluates a tile's exact visible bounding rectangle in viewport units relative to screen center
 * `(-50..+50)` at any normalized scroll progress `p ∈ [0..1]`.
 */
export function computeVisualRectAtProgress(
  placement: VisualTilePlacement,
  rawProgress: number,
): VisualRect {
  const p = Math.max(0, Math.min(1, Number.isFinite(rawProgress) ? rawProgress : 0));
  const box = computeAntiBlurCssBox(placement);
  const currentScale = box.startScale + (box.endScale - box.startScale) * p;
  const cx = box.rawLeftVw * currentScale;
  const cy = box.rawTopSvh * currentScale;
  const width = box.rawWidthVw * currentScale;
  const height = box.rawHeightSvh * currentScale;
  return {
    left: Number((cx - width / 2).toFixed(3)),
    right: Number((cx + width / 2).toFixed(3)),
    top: Number((cy - height / 2).toFixed(3)),
    bottom: Number((cy + height / 2).toFixed(3)),
    width: Number(width.toFixed(3)),
    height: Number(height.toFixed(3)),
  };
}

/**
 * Returns the exact axis-aligned separation gap between two rectangles.
 * Positive value = clean Swiss gutter gap; `<= 0` = touching or overlapping.
 */
export function computeRectSeparation(a: VisualRect, b: VisualRect): number {
  const gapX = Math.max(b.left - a.right, a.left - b.right);
  const gapY = Math.max(b.top - a.bottom, a.top - b.bottom);
  return Number(Math.max(gapX, gapY).toFixed(3));
}

export interface WebGLTileFrame {
  readonly centerXPx: number;
  readonly centerYPx: number;
  readonly widthPx: number;
  readonly heightPx: number;
  readonly radiusPx: number;
  readonly borderPx: number;
  readonly bezelAlpha: number;
  readonly visible: boolean;
}

/**
 * C² smooth cinema crane dive curve (`f(0)=0`, `f(1)=1`, `f'(0)=0`, `f'(1)=0`).
 * Blends 65% cubic smoothstep + 35% quintic smootherstep so crossing the sticky entry
 * threshold accelerates smoothly from zero velocity (no abrupt "falling into a pit" shock),
 * glides steadily through the slow-motion dive, and settles softly into the exit veil.
 */
export function shapePortalDiveProgress(rawProgress: number): number {
  const p = Math.max(0, Math.min(1, Number.isFinite(rawProgress) ? rawProgress : 0));
  const cubic = p * p * (3 - 2 * p);
  const quintic = p * p * p * (p * (6 * p - 15) + 10);
  return 0.65 * cubic + 0.35 * quintic;
}

/**
 * Parses CSS `object-position` percentages (e.g. `"50% 36%"`) into normalized `[0..1, 0..1]`
 * top-down coordinates for 1:1 parity between DOM `object-cover` and OGL fragment UVs.
 */
export function parseFocalPosition(focalPosition?: string): readonly [number, number] {
  if (!focalPosition) return [0.5, 0.5];
  const parts = focalPosition.trim().split(/\s+/);
  const parsePart = (raw?: string): number => {
    if (!raw) return 0.5;
    const num = Number.parseFloat(raw);
    if (!Number.isFinite(num)) return 0.5;
    return Math.min(1, Math.max(0, raw.endsWith("%") ? num / 100 : num));
  };
  return [parsePart(parts[0]), parsePart(parts[1])];
}

/**
 * Computes exact viewport-space CSS pixel geometry for a photo tile in the OGL WebGL2 stage
 * at normalized scroll progress `p ∈ [0..1]`, matching DOM `computeAntiBlurCssBox` 1:1.
 */
export function computeWebGLTileFrame(
  box: ComputedCssBox,
  isCenter: boolean,
  rawProgress: number,
  viewportW: number,
  viewportH: number,
  shadowPadPx = 56,
): WebGLTileFrame {
  const p = Math.max(0, Math.min(1, Number.isFinite(rawProgress) ? rawProgress : 0));
  const scale = box.startScale + (box.endScale - box.startScale) * p;
  const centerXPx = ((box.rawLeftVw * scale) / 100) * viewportW;
  const centerYPx = ((box.rawTopSvh * scale) / 100) * viewportH;
  const widthPx = ((box.rawWidthVw * scale) / 100) * viewportW;
  const heightPx = ((box.rawHeightSvh * scale) / 100) * viewportH;
  const radiusPx = (isCenter ? 32 : 24) * scale;
  const borderPx = isCenter
    ? Math.min(2.7, Math.max(1.35, 3.2 * scale))
    : Math.min(2.2, Math.max(1.25, 2.2 * scale));
  // Matches centerBezelRef fade window [0.62 .. 0.87]
  const bezelAlpha = isCenter ? Math.max(0, Math.min(1, 1 - (p - 0.62) / 0.25)) : 1;

  const halfW = widthPx * 0.5 + shadowPadPx;
  const halfH = heightPx * 0.5 + shadowPadPx;
  const visible =
    isCenter ||
    (Math.abs(centerXPx) - halfW <= viewportW * 0.52 &&
      Math.abs(centerYPx) - halfH <= viewportH * 0.52);

  return {
    centerXPx,
    centerYPx,
    widthPx,
    heightPx,
    radiusPx,
    borderPx,
    bezelAlpha,
    visible,
  };
}
