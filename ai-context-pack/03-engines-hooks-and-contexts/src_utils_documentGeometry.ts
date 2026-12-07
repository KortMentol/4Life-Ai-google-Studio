/**
 * @module src/utils/documentGeometry.ts
 * @description Sticky-proof document coordinate math for elements mounted inside
 * Layout.tsx's `position: sticky` `<main id="main-content">` (Sticky Curtain Footer).
 *
 * Why this exists:
 * Because `<main id="main-content">` uses `position: sticky; top: var(--curtain-sticky-top)`
 * to lock over `<Footer />`, naive `el.getBoundingClientRect().top + window.scrollY` drifts
 * whenever `window.scrollY` exceeds `|--curtain-sticky-top|` (e.g. near the footer or during
 * route transitions before `--curtain-sticky-top` settles). Measuring relative to `<main>`'s
 * own bounding rect cancels sticky displacement with 0.000px error at every scroll position.
 */

/**
 * Pure formula: returns an element's true un-stuck document Y coordinate.
 * - If `mainRectTop` is provided, sticky displacement on `<main>` cancels out identically:
 *   - Unstuck: `(elDocTop - scrollY) - (mainFlowTop - scrollY) + mainFlowTop === elDocTop`
 *   - Stuck at `S`: `(elDocTop - mainFlowTop + S) - S + mainFlowTop === elDocTop`
 */
export function computeStickyProofDocTop(
  elRectTop: number,
  mainRectTop: number | null,
  scrollY: number,
  mainFlowTop = 0,
): number {
  if (mainRectTop !== null && Number.isFinite(mainRectTop)) {
    return elRectTop - mainRectTop + mainFlowTop;
  }
  return elRectTop + scrollY;
}

/**
 * Clamps a 3D gallery block's lower feather bound strictly above the bottom edge
 * of Section 2 (`sectionBottom - safetyMarginPx`) so the shader's bottom 15% mist
 * always finishes cleanly before Section 3 (`#products`, `z-10`) begins.
 */
export function clampMaskBottomToSection(
  rawBottom: number,
  sectionBottom: number,
  safetyMarginPx = 64,
): number {
  if (!Number.isFinite(sectionBottom) || sectionBottom <= 0) {
    return rawBottom;
  }
  const maxAllowed = sectionBottom - Math.max(0, safetyMarginPx);
  return Math.min(rawBottom, maxAllowed);
}

/**
 * Computes the exact flow top of `<main id="main-content">` inside `.site-curtain-shell`
 * (normally 0, since Header & CustomScrollbar are fixed).
 */
export function getStickyProofDocTop(el: HTMLElement): number {
  if (typeof window === "undefined") return 0;
  const elRectTop = el.getBoundingClientRect().top;
  const mainEl = el.closest<HTMLElement>("#main-content") ?? document.getElementById("main-content");
  if (!mainEl) {
    return computeStickyProofDocTop(elRectTop, null, window.scrollY, 0);
  }
  const mainRectTop = mainEl.getBoundingClientRect().top;
  return computeStickyProofDocTop(elRectTop, mainRectTop, window.scrollY, 0);
}
