/**
 * @module src/utils/audioDucking.ts
 * @description Pure, deterministic audio ducking state resolver for SoundWaveToggle.
 * Decouples modal audio policies (hard mute on video vs soft -50% dip on cart/product sheets)
 * from browser tab visibility so returning from another tab NEVER unmutes audio over an open video modal.
 * Applies a dedicated +30% touch speaker loudness boost strictly on touch devices without altering desktop levels.
 */

export type ModalAudioMode = "none" | "soft" | "mute";
export type ResolvedAudioMode = "full" | "soft" | "mute";

export const AMBIENT_FULL_VOLUME = 0.35;
export const AMBIENT_SOFT_VOLUME = 0.17;
export const AMBIENT_MUTE_VOLUME = 0;
export const AMBIENT_TOUCH_VOLUME_MULTIPLIER = 1.3;

export interface AudioDuckingResolution {
  readonly mode: ResolvedAudioMode;
  readonly volume: number;
  readonly waveAmplitude: number;
  readonly wavePhaseStep: number;
}

function scaleForInput(baseVolume: number, isTouch: boolean): number {
  if (!isTouch || baseVolume <= 0) return baseVolume;
  return Math.min(1, Number((baseVolume * AMBIENT_TOUCH_VOLUME_MULTIPLIER).toFixed(3)));
}

/**
 * Resolves the exact ambient audio volume and SVG wave physics from independent state sources:
 * - Tab hidden OR video modal open ("mute") -> 0% volume
 * - Info / cart / product modal open ("soft") while tab visible -> ~50% gentle dip (0.17 desktop / 0.221 touch)
 * - Normal browsing -> 100% ambient target (0.35 desktop / 0.455 touch)
 */
export function resolveAudioDucking(
  modalAudioMode: ModalAudioMode,
  isTabHidden: boolean,
  isTouch: boolean = false,
): AudioDuckingResolution {
  if (isTabHidden || modalAudioMode === "mute") {
    return {
      mode: "mute",
      volume: AMBIENT_MUTE_VOLUME,
      waveAmplitude: 1.2,
      wavePhaseStep: 0.035,
    };
  }

  if (modalAudioMode === "soft") {
    return {
      mode: "soft",
      volume: scaleForInput(AMBIENT_SOFT_VOLUME, isTouch),
      waveAmplitude: 2.7,
      wavePhaseStep: 0.068,
    };
  }

  return {
    mode: "full",
    volume: scaleForInput(AMBIENT_FULL_VOLUME, isTouch),
    waveAmplitude: 5.4,
    wavePhaseStep: 0.11,
  };
}
