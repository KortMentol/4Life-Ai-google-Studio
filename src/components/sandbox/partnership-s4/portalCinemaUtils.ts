/**
 * @module src/components/sandbox/partnership-s4/portalCinemaUtils.ts
 * @description Asset-free pure domain copy core (Layer-1 Russian Copywriting Constitution)
 * and deterministic scroll-timeline math engine for Section 4 («The Alchemical Aperture»).
 */

export interface PortalManifestoCopy {
  readonly eyebrow: string;
  readonly displayLine1: string;
  readonly displayLine2Italic: string;
  readonly lead: string;
  readonly scrollCue: string;
}

export interface PortalChapterCopy {
  readonly id: "infrastructure" | "direct-model" | "mentorship";
  readonly index: "01" | "02" | "03";
  readonly shortLabel: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly lead: string;
  readonly coordinate: string;
  readonly alt: string;
}

export interface PortalExitCoordinate {
  readonly index: "01" | "02" | "03";
  readonly label: string;
  readonly value: string;
}

export interface PortalTimelineState {
  readonly progress: number;
  readonly apertureOpen: number;
  readonly clipInsetTop: number;
  readonly clipInsetBottom: number;
  readonly clipInsetX: number;
  readonly clipRadiusPx: number;
  readonly headlineOpacity: number;
  readonly headlineShiftY: number;
  readonly chromeOpacity: number;
  readonly activeChapterIndex: 0 | 1 | 2;
  readonly fromIndex: 0 | 1 | 2;
  readonly toIndex: 0 | 1 | 2;
  readonly wipeProgress: number;
  readonly captionOpacity: number;
  readonly ringProgress: number;
}

export const PORTAL_MANIFESTO: PortalManifestoCopy = {
  eyebrow: "Глава IV · Архитектура партнёрства",
  displayLine1: "Рекомендация,",
  displayLine2Italic: "которая становится делом",
  lead: "Когда личный результат с формулами 4Life превращается в спокойную систему рекомендаций без складов, витрин и навязчивых продаж.",
  scrollCue: "Прокрутите, чтобы раскрыть апертуру",
};

export const PORTAL_CHAPTER_COPY: readonly [
  PortalChapterCopy,
  PortalChapterCopy,
  PortalChapterCopy,
] = [
  {
    id: "infrastructure",
    index: "01",
    shortLabel: "Инфраструктура",
    eyebrow: "Глава 01 · Производство и логистика",
    title: "Готовая база на два континента",
    lead: "Исследования, сертификация, склады и доставка по всей России уже выстроены компанией. Вам не нужно арендовать площади, держать товарные остатки или нанимать операционный штат.",
    coordinate: "Официальные представительства · Доставка в 89 регионов",
    alt: "Архитектурный стеклянный павильон исследовательского центра в сумерках",
  },
  {
    id: "direct-model",
    index: "02",
    shortLabel: "Прямая модель",
    eyebrow: "Глава 02 · Экономика без посредников",
    title: "Ценность остаётся внутри круга",
    lead: "Каждый человек оформляет заказ напрямую по личному коду рекомендации. Вы не продаёте продукт из рук в руки, а получаете официальное вознаграждение за созданный товарооборот.",
    coordinate: "Прямое оформление заказов · Официальные расчёты в РФ",
    alt: "Спокойный диалог двух взрослых собеседников в мягком архитектурном свете",
  },
  {
    id: "mentorship",
    index: "03",
    shortLabel: "Сопровождение",
    eyebrow: "Глава 03 · Личное наставничество",
    title: "Рядом на каждом этапе роста",
    lead: "От первого спокойного разговора до устойчивой команды в разных городах вы идёте с понятными материалами, готовой цифровой витриной и личным разбором задач.",
    coordinate: "Пошаговый ввод · Поддержка Александра Тощева",
    alt: "Камерное рабочее пространство в тёмных тонах с тёплым боковым светом",
  },
] as const;

export const PORTAL_EXIT_COORDINATES: readonly [
  PortalExitCoordinate,
  PortalExitCoordinate,
  PortalExitCoordinate,
] = [
  {
    index: "01",
    label: "Старт без рисков",
    value: "Без вложений в закупки, аренду и обязательных складов дома",
  },
  {
    index: "02",
    label: "Свободный ритм",
    value: "Совмещается с основной профессией и масштабируется по вашему темпу",
  },
  {
    index: "03",
    label: "Открытые цифры",
    value: "Полный план вознаграждений и все ступени роста на отдельной странице",
  },
] as const;

export const PORTAL_EXIT_COPY = {
  eyebrow: "Открытая модель · Россия и Евразия",
  statement:
    "Точная механика начислений, ступени карьерного роста и порядок официальных выплат в России собраны в отдельном разборе.",
  primaryCta: "Открыть модель партнёрства",
  secondaryCta: "Обсудить с Александром",
} as const;

/**
 * Scroll progress targets (`0..1`) inside the 310vh desktop pinned track
 * where each chapter rests fully settled (`wipeProgress === 0`, crisp caption).
 */
export const CHAPTER_SCROLL_DETENTS: readonly [number, number, number] = [0.34, 0.64, 0.92] as const;

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Frame-rate independent exponential damping (`60Hz` → `240Hz` identical settle curve).
 */
export function expDamp(current: number, target: number, lambda: number, dtSeconds: number): number {
  const safeDt = Math.max(0, Math.min(dtSeconds, 0.1));
  const factor = 1 - Math.exp(-lambda * safeDt);
  return current + (target - current) * factor;
}

/**
 * Computes all deterministic visual parameters for the desktop pinned 310vh portal track:
 * - `0.00 -> 0.24`: Phase 0 -> Phase 1 (vertical champagne slit opens smoothly into full aperture)
 * - `0.24 -> 0.42`: Chapter 01 holds steady
 * - `0.42 -> 0.58`: Curved liquid-gold prism wipe `01 -> 02`
 * - `0.58 -> 0.72`: Chapter 02 holds steady
 * - `0.72 -> 0.88`: Curved liquid-gold prism wipe `02 -> 03`
 * - `0.88 -> 1.00`: Chapter 03 holds steady
 */
export function computePortalTimelineState(rawProgress: number): PortalTimelineState {
  const progress = clamp01(rawProgress);

  // Aperture opening: asymmetric golden-ratio slit leaves generous obsidian breathing space
  // above for the 2-line display manifesto and below for the editorial lead + scroll cue
  const apertureOpen = smoothstep(0.0, 0.24, progress);
  const clipInsetTop = Number(((1 - apertureOpen) * 45).toFixed(3));
  const clipInsetBottom = Number(((1 - apertureOpen) * 15).toFixed(3));
  const clipInsetX = Number(((1 - apertureOpen) * 24).toFixed(3));
  const clipRadiusPx = Number((26 - apertureOpen * 6).toFixed(2));

  // Manifesto headline dissolves cleanly as the aperture expands
  const headlineFade = smoothstep(0.03, 0.19, progress);
  const headlineOpacity = Number((1 - headlineFade).toFixed(4));
  const headlineShiftY = Number((-headlineFade * 42).toFixed(2));

  // Chapter HUD chrome emerges once the aperture is mostly open
  const chromeOpacity = Number(smoothstep(0.16, 0.27, progress).toFixed(4));

  // Determine transition pairs and wipe progress
  let fromIndex: 0 | 1 | 2 = 0;
  let toIndex: 0 | 1 | 2 = 0;
  let wipeProgress = 0;
  let activeChapterIndex: 0 | 1 | 2 = 0;

  if (progress < 0.42) {
    fromIndex = 0;
    toIndex = 0;
    wipeProgress = 0;
    activeChapterIndex = 0;
  } else if (progress < 0.58) {
    fromIndex = 0;
    toIndex = 1;
    wipeProgress = smoothstep(0.42, 0.58, progress);
    activeChapterIndex = wipeProgress >= 0.5 ? 1 : 0;
  } else if (progress < 0.72) {
    fromIndex = 1;
    toIndex = 1;
    wipeProgress = 0;
    activeChapterIndex = 1;
  } else if (progress < 0.88) {
    fromIndex = 1;
    toIndex = 2;
    wipeProgress = smoothstep(0.72, 0.88, progress);
    activeChapterIndex = wipeProgress >= 0.5 ? 2 : 1;
  } else {
    fromIndex = 2;
    toIndex = 2;
    wipeProgress = 0;
    activeChapterIndex = 2;
  }

  // Gentle caption cross-dissolve around the exact wipe midpoint (0.5)
  const wipeDip =
    wipeProgress > 0 && wipeProgress < 1
      ? Math.max(0.18, Math.abs(wipeProgress - 0.5) * 2)
      : 1;
  const captionOpacity = Number((chromeOpacity * wipeDip).toFixed(4));

  // Orbital SVG chronometer progresses from 0.0 -> 1.0 across open chapters
  const ringProgress = Number(clamp01((progress - 0.22) / 0.72).toFixed(4));

  return {
    progress,
    apertureOpen: Number(apertureOpen.toFixed(4)),
    clipInsetTop,
    clipInsetBottom,
    clipInsetX,
    clipRadiusPx,
    headlineOpacity,
    headlineShiftY,
    chromeOpacity,
    activeChapterIndex,
    fromIndex,
    toIndex,
    wipeProgress: Number(wipeProgress.toFixed(4)),
    captionOpacity,
    ringProgress,
  };
}
