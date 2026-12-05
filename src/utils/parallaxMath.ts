/**
 * @module utils/parallaxMath
 * @description Pure geometry helpers for ParallaxSection & useParallaxLenis.
 * Guarantees zero edge gaps across progress [0..1] on both desktop and touch.
 */

export const MAX_DESKTOP_PARALLAX_PERCENT = 22;
export const MAX_TOUCH_PARALLAX_PX = 800;

export interface DesktopParallaxGeometry {
  clampedPercent: number;
  insetPercent: number;
  heightPercent: number;
}

/**
 * Computes safe vertical inset & height percentages for a desktop GSAP yPercent
 * parallax layer travelling from -clampedPercent to +clampedPercent.
 * Guarantees at least 1% bleed margin past both top (0%) and bottom (100%) edges.
 */
export function computeDesktopParallaxGeometry(parallaxPercent: number): DesktopParallaxGeometry {
  const safeInput = Number.isFinite(parallaxPercent) ? parallaxPercent : 0;
  const clampedPercent = Math.max(0, Math.min(MAX_DESKTOP_PARALLAX_PERCENT, safeInput));
  const insetPercent =
    clampedPercent > 0
      ? Math.ceil(clampedPercent / (1 - (2 * clampedPercent) / 100) + 2)
      : 0;
  const heightPercent = 100 + insetPercent * 2;
  return { clampedPercent, insetPercent, heightPercent };
}

/**
 * Clamps touch parallax pixel amplitude to safe GPU & framing limits.
 */
export function clampTouchParallaxStrength(strength: number): number {
  if (!Number.isFinite(strength)) return 0;
  return Math.max(0, Math.min(MAX_TOUCH_PARALLAX_PX, Math.round(strength)));
}

/**
 * Computes touch parallax translateY offset in pixels for the current scroll position.
 * Offset stays strictly within [-strength / 2, +strength / 2], matching a container
 * positioned at top: -strength/2 with height: calc(100% + strength).
 */
export function computeTouchParallaxOffset(
  scrollY: number,
  containerTop: number,
  containerH: number,
  winH: number,
  strength: number,
  direction: 1 | -1 = 1,
): number {
  const totalTravel = winH + containerH;
  if (totalTravel <= 0 || strength <= 0) return 0;
  const progress = Math.max(0, Math.min(1, (scrollY - (containerTop - winH)) / totalTravel));
  return (progress - 0.5) * strength * direction;
}
