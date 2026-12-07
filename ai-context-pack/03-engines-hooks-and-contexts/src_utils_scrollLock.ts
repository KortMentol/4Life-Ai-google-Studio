/**
 * @module src/utils/scrollLock.ts
 * @description Ref-counted, zero-jitter global scroll lock shared across all modals
 * (ProductDetailModal, ProductListModal, etc.).
 *
 * Guarantees:
 * - Switching from one modal to another (count 1 -> 2 -> 1) NEVER unlocks background scroll prematurely.
 * - Stops global Lenis on desktop AND locks both <html> and <body> overflow with scrollbar-gutter
 *   paddingRight compensation (zero horizontal layout shift).
 * - Sets `#root` inert and dispatches `modal-state-change` cleanly on 0 -> 1 and 1 -> 0 transitions.
 * - Each `acquireScrollLock()` returns a strictly idempotent one-shot `release()` cleanup closure.
 */

import { lenis } from "@/lib/lenis";
import type { ModalAudioMode } from "./audioDucking";
import {
  createScrollLockController,
  type ModalStateChangeDetail,
  type ScrollLockController,
  type ScrollLockHooks,
  type ScrollLockOptions,
} from "./scrollLockCore";

export {
  createScrollLockController,
  type ModalStateChangeDetail,
  type ScrollLockController,
  type ScrollLockHooks,
  type ScrollLockOptions,
};

interface SavedDomScrollState {
  htmlOverflow: string;
  bodyOverflow: string;
  bodyPaddingRight: string;
}

let savedState: SavedDomScrollState | null = null;

function dispatchModalState(isOpen: boolean, audioMode: ModalAudioMode): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<ModalStateChangeDetail>("modal-state-change", {
      detail: { isOpen, audioMode },
    }),
  );
}

function lockDomScroll(audioMode: ModalAudioMode): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const html = document.documentElement;
  const body = document.body;
  const root = document.getElementById("root");

  savedState = {
    htmlOverflow: html.style.overflow,
    bodyOverflow: body.style.overflow,
    bodyPaddingRight: body.style.paddingRight,
  };

  const scrollbarWidth = Math.max(0, window.innerWidth - html.clientWidth);

  lenis?.stop();

  html.classList.add("modal-open");
  body.classList.add("modal-open");
  html.style.overflow = "hidden";
  body.style.overflow = "hidden";

  if (scrollbarWidth > 0) {
    const computedPad = Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;
    body.style.paddingRight = `${computedPad + scrollbarWidth}px`;
  }

  if (root) {
    root.inert = true;
  }

  dispatchModalState(true, audioMode);
}

function unlockDomScroll(): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const html = document.documentElement;
  const body = document.body;
  const root = document.getElementById("root");

  html.classList.remove("modal-open");
  body.classList.remove("modal-open");

  if (savedState) {
    html.style.overflow = savedState.htmlOverflow;
    body.style.overflow = savedState.bodyOverflow;
    body.style.paddingRight = savedState.bodyPaddingRight;
    savedState = null;
  } else {
    html.style.overflow = "";
    body.style.overflow = "";
    body.style.paddingRight = "";
  }

  if (root) {
    root.inert = false;
  }

  lenis?.start();
  lenis?.resize();

  dispatchModalState(false, "none");
}

const globalController = createScrollLockController({
  onLock: lockDomScroll,
  onUnlock: unlockDomScroll,
  onAudioModeChange: (audioMode, isOpen) => dispatchModalState(isOpen, audioMode),
});

/**
 * Acquires a reference-counted background scroll lock.
 * Always invoke the returned one-shot `release()` function inside effect cleanup.
 * Default audioMode is "soft" (-50% gentle ambient ducking); video modals pass { audioMode: "mute" }.
 */
export function acquireScrollLock(options?: ScrollLockOptions): () => void {
  return globalController.acquire(options);
}

export function getActiveScrollLockCount(): number {
  return globalController.getCount();
}

export function getActiveModalAudioMode(): ModalAudioMode {
  return globalController.getAudioMode();
}
