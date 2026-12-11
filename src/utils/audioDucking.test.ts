import assert from "node:assert/strict";
import test from "node:test";
import {
  AMBIENT_FULL_VOLUME,
  AMBIENT_MUTE_VOLUME,
  AMBIENT_SOFT_VOLUME,
  AMBIENT_TOUCH_VOLUME_MULTIPLIER,
  resolveAudioDucking,
} from "./audioDucking";

test("normal browsing with visible tab resolves to full ambient volume", () => {
  const res = resolveAudioDucking("none", false);
  assert.equal(res.mode, "full");
  assert.equal(res.volume, AMBIENT_FULL_VOLUME);
});

test("video modal open mutes ambient audio to 0%", () => {
  const res = resolveAudioDucking("mute", false);
  assert.equal(res.mode, "mute");
  assert.equal(res.volume, AMBIENT_MUTE_VOLUME);
});

test("REGRESSION: returning from another tab while video modal is still open keeps audio muted at 0%", () => {
  // User opens video modal -> mute
  assert.equal(resolveAudioDucking("mute", false).volume, 0);
  // User switches to another tab -> still mute
  assert.equal(resolveAudioDucking("mute", true).volume, 0);
  // User returns to site tab while video modal is STILL open -> MUST stay mute!
  const onReturn = resolveAudioDucking("mute", false);
  assert.equal(onReturn.mode, "mute");
  assert.equal(onReturn.volume, AMBIENT_MUTE_VOLUME);
  // User closes video modal -> full volume restored
  const onClose = resolveAudioDucking("none", false);
  assert.equal(onClose.mode, "full");
  assert.equal(onClose.volume, AMBIENT_FULL_VOLUME);
});

test("cart / product detail modal applies soft -50% ducking when tab is visible", () => {
  const res = resolveAudioDucking("soft", false);
  assert.equal(res.mode, "soft");
  assert.equal(res.volume, AMBIENT_SOFT_VOLUME);
  assert.ok(res.volume > 0 && res.volume < AMBIENT_FULL_VOLUME);
});

test("switching tab while cart modal is open mutes to 0% and returns to soft -50% on focus", () => {
  assert.equal(resolveAudioDucking("soft", true).mode, "mute");
  assert.equal(resolveAudioDucking("soft", true).volume, 0);

  const returned = resolveAudioDucking("soft", false);
  assert.equal(returned.mode, "soft");
  assert.equal(returned.volume, AMBIENT_SOFT_VOLUME);
});

test("touch devices receive +30% ambient loudness boost without changing desktop volume or mute", () => {
  const desktopFull = resolveAudioDucking("none", false, false);
  const touchFull = resolveAudioDucking("none", false, true);
  assert.equal(desktopFull.volume, AMBIENT_FULL_VOLUME);
  assert.equal(
    touchFull.volume,
    Number((AMBIENT_FULL_VOLUME * AMBIENT_TOUCH_VOLUME_MULTIPLIER).toFixed(3)),
  );

  const touchSoft = resolveAudioDucking("soft", false, true);
  assert.equal(
    touchSoft.volume,
    Number((AMBIENT_SOFT_VOLUME * AMBIENT_TOUCH_VOLUME_MULTIPLIER).toFixed(3)),
  );

  // Mute must stay strictly 0 on touch
  assert.equal(resolveAudioDucking("mute", false, true).volume, 0);
  assert.equal(resolveAudioDucking("none", true, true).volume, 0);
});
