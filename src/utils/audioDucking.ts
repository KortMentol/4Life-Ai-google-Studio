/**
 * @module src/utils/audioDucking.ts
 * @description Pure, deterministic audio ducking state resolver for SoundWaveToggle.
 * Decouples modal audio policies (hard mute on video vs soft -50% dip on cart/product sheets)
 * from browser tab visibility so returning from another tab NEVER unmutes audio over an open video modal.
 */

export type ModalAudioMode = "none" | "soft" | "mute";
export type ResolvedAudioMode = "full" | "soft" | "mute";

export const AMBIENT_FULL_VOLUME = 0.35;
export const AMBIENT_SOFT_VOLUME = 0.17;
export const AMBIENT_MUTE_VOLUME = 0;

export interface AudioDuckingResolution {
  readonly mode: ResolvedAudioMode;
  readonly volume: number;
  readonly waveAmplitude: number;
  readonly wavePhaseStep: number;
}

/**
 * Resolves the exact ambient audio volume and SVG wave physics from independent state sources:
 * - Tab hidden OR video modal open ("mute") -> 0% volume
 * - Info / cart / product modal open ("soft") while tab visible -> ~50% gentle dip (0.17)
 * - Normal browsing -> 100% ambient target (0.35)
 */
export function resolveAudioDucking(
  modalAudioMode: ModalAudioMode,
  isTabHidden: boolean,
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
      volume: AMBIENT_SOFT_VOLUME,
      waveAmplitude: 2.7,
      wavePhaseStep: 0.068,
    };
  }

  return {
    mode: "full",
    volume: AMBIENT_FULL_VOLUME,
    waveAmplitude: 5.4,
    wavePhaseStep: 0.11,
  };
}
