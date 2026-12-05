import assert from "node:assert/strict";
import test from "node:test";
import type { ModalAudioMode } from "./audioDucking";
import { createScrollLockController } from "./scrollLockCore";

test("nested cart (soft) + video (mute) modals escalate and de-escalate audioMode without unlocking scroll prematurely", () => {
  const events: string[] = [];
  const ctrl = createScrollLockController({
    onLock: (mode: ModalAudioMode) => events.push(`lock:${mode}`),
    onUnlock: () => events.push("unlock"),
    onAudioModeChange: (mode: ModalAudioMode, isOpen: boolean) =>
      events.push(`audio:${mode}:${isOpen ? "open" : "closed"}`),
  });

  // 1. Open cart (default soft)
  const releaseCart = ctrl.acquire();
  assert.equal(ctrl.getCount(), 1);
  assert.equal(ctrl.getAudioMode(), "soft");

  // 2. Open video modal on top -> escalates to mute without re-locking DOM
  const releaseVideo = ctrl.acquire({ audioMode: "mute" });
  assert.equal(ctrl.getCount(), 2);
  assert.equal(ctrl.getAudioMode(), "mute");

  // 3. Close video modal -> drops back to soft while scroll stays locked
  releaseVideo();
  assert.equal(ctrl.getCount(), 1);
  assert.equal(ctrl.getAudioMode(), "soft");

  // 4. Double-calling releaseVideo is strictly idempotent
  releaseVideo();
  assert.equal(ctrl.getCount(), 1);
  assert.equal(ctrl.getAudioMode(), "soft");

  // 5. Close cart -> unlocks scroll and clears audio mode
  releaseCart();
  assert.equal(ctrl.getCount(), 0);
  assert.equal(ctrl.getAudioMode(), "none");

  assert.deepEqual(events, [
    "lock:soft",
    "audio:mute:open",
    "audio:soft:open",
    "unlock",
  ]);
});

test("single video modal locks with mute and unlocks cleanly", () => {
  const events: string[] = [];
  const ctrl = createScrollLockController({
    onLock: (mode) => events.push(`lock:${mode}`),
    onUnlock: () => events.push("unlock"),
  });

  const release = ctrl.acquire({ audioMode: "mute" });
  assert.equal(ctrl.getAudioMode(), "mute");
  release();
  assert.equal(ctrl.getAudioMode(), "none");
  assert.deepEqual(events, ["lock:mute", "unlock"]);
});
