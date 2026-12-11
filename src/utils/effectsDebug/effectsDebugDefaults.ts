import { DEFAULT_LENIS_LERP, DEFAULT_LENIS_WHEEL_MULTIPLIER } from "@/lib/lenis";

export type PerformanceTierOverride = "current" | "low" | "medium" | "high";
export type InputClassOverride = "auto" | "desktop" | "touch";
export type TargetDevice = "all" | "desktop" | "mobile";
export type RoutePath =
  | "/"
  | "/products"
  | "/partnership"
  | "/about"
  | "/about-me"
  | "/contact"
  | "/how-to-buy"
  | "all";

export interface EffectsDebugFlags {
  tierOverride: PerformanceTierOverride;
  inputOverride: InputClassOverride;
  lenisLerp: number;
  lenisWheelMultiplier: number;
  globalPower: boolean;
  renderHeader: boolean;
  textShineAnimation: boolean;
  premiumTransitions: boolean;

  parallaxBackground: boolean;
  auroraText: boolean;
  heroScrollAnimation: boolean;

  renderVideoBlocks: boolean;
  renderCardsBackground: boolean;
  cardsBackdropBlur: boolean;
  blockVideoTranslateZHigh: boolean;
  videoProgressOrb: boolean;
  playButtonBlur: boolean;

  scrollTextBlur: boolean;
  scrollTextOpacity: boolean;
  scrollTextBlockOpacity: boolean;
  scrollNumberAnimation: boolean;

  morphingBackground: boolean;
  bgGlowLights: boolean;
  grid3d: boolean;

  webglFluid: boolean;
  webglFluidPressureHigh: boolean;
  webglFluidSunrays: boolean;
  webglFluidShading: boolean;

  cardScrollGather: boolean;
}

export interface FlagMeta {
  label: string;
  category: string;
  routes: RoutePath[];
  device: TargetDevice;
  desc: string;
  dependsOn?: keyof EffectsDebugFlags;
}

export const PROD_DEFAULT_EFFECTS_FLAGS: Readonly<EffectsDebugFlags> = Object.freeze({
  tierOverride: "current",
  inputOverride: "auto",
  lenisLerp: DEFAULT_LENIS_LERP,
  lenisWheelMultiplier: DEFAULT_LENIS_WHEEL_MULTIPLIER,
  globalPower: true,
  renderHeader: true,
  textShineAnimation: true,
  premiumTransitions: true,
  parallaxBackground: true,
  auroraText: true,
  heroScrollAnimation: true,
  renderVideoBlocks: true,
  renderCardsBackground: true,
  cardsBackdropBlur: true,
  blockVideoTranslateZHigh: true,
  videoProgressOrb: true,
  playButtonBlur: true,
  scrollTextBlur: true,
  scrollTextOpacity: false,
  scrollTextBlockOpacity: true,
  scrollNumberAnimation: true,
  morphingBackground: true,
  bgGlowLights: true,
  grid3d: true,
  webglFluid: true,
  webglFluidPressureHigh: true,
  webglFluidSunrays: true,
  webglFluidShading: true,
  cardScrollGather: true,
});
