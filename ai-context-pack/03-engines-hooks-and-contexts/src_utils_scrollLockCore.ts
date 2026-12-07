/**
 * @module src/utils/scrollLockCore.ts
 * @description Pure, zero-DOM ref-counted scroll & modal audio lock controller.
 * Decoupled from Lenis/DOM for deterministic node:test verification.
 */

import type { ModalAudioMode } from "./audioDucking";

export interface ScrollLockOptions {
  /** Audio ducking policy for ambient sound while this modal is open. Defaults to "soft". */
  audioMode?: ModalAudioMode;
}

export interface ModalStateChangeDetail {
  isOpen: boolean;
  audioMode: ModalAudioMode;
}

export interface ScrollLockHooks {
  onLock: (audioMode: ModalAudioMode) => void;
  onUnlock: () => void;
  onAudioModeChange?: (audioMode: ModalAudioMode, isOpen: boolean) => void;
}

export interface ScrollLockController {
  acquire: (options?: ScrollLockOptions) => () => void;
  getCount: () => number;
  getAudioMode: () => ModalAudioMode;
  reset: () => void;
}

function resolveModalAudioMode(muteCount: number, softCount: number): ModalAudioMode {
  if (muteCount > 0) return "mute";
  if (softCount > 0) return "soft";
  return "none";
}

export function createScrollLockController(hooks: ScrollLockHooks): ScrollLockController {
  let activeCount = 0;
  let muteCount = 0;
  let softCount = 0;
  let lastAudioMode: ModalAudioMode = "none";

  return {
    acquire(options?: ScrollLockOptions) {
      let released = false;
      const requestedMode: ModalAudioMode = options?.audioMode ?? "soft";

      activeCount += 1;
      if (requestedMode === "mute") muteCount += 1;
      else if (requestedMode === "soft") softCount += 1;

      const nextAudioMode = resolveModalAudioMode(muteCount, softCount);

      if (activeCount === 1) {
        lastAudioMode = nextAudioMode;
        hooks.onLock(nextAudioMode);
      } else if (nextAudioMode !== lastAudioMode) {
        lastAudioMode = nextAudioMode;
        hooks.onAudioModeChange?.(nextAudioMode, true);
      }

      return () => {
        if (released) return;
        released = true;
        if (activeCount <= 0) return;

        activeCount -= 1;
        if (requestedMode === "mute" && muteCount > 0) muteCount -= 1;
        else if (requestedMode === "soft" && softCount > 0) softCount -= 1;

        const remainingAudioMode = resolveModalAudioMode(muteCount, softCount);

        if (activeCount === 0) {
          lastAudioMode = "none";
          hooks.onUnlock();
        } else if (remainingAudioMode !== lastAudioMode) {
          lastAudioMode = remainingAudioMode;
          hooks.onAudioModeChange?.(remainingAudioMode, true);
        }
      };
    },
    getCount() {
      return activeCount;
    },
    getAudioMode() {
      return resolveModalAudioMode(muteCount, softCount);
    },
    reset() {
      if (activeCount > 0 || muteCount > 0 || softCount > 0) {
        activeCount = 0;
        muteCount = 0;
        softCount = 0;
        lastAudioMode = "none";
        hooks.onUnlock();
      }
    },
  };
}
