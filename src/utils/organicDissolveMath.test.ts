import assert from "node:assert/strict";
import test from "node:test";
import {
  buildOrganicNoiseField,
  computeDissolveVisibility,
  computeSyncedWordWindow,
  DEFAULT_DISSOLVE_CURVE,
  DEFAULT_DISSOLVE_TRIGGER,
  easeMistBloom,
  evaluateDissolveTriggerState,
  fillDissolveAlphaChannel,
  stepTimeDrivenProgress,
} from "./organicDissolveMath";

test("evaluateDissolveTriggerState triggers on scroll down, stays solid upward, and resets ONLY when scrolled back above section", () => {
  // Initially above section (element sits below viewport bottom)
  let revealed = false;
  revealed = evaluateDissolveTriggerState(1.15, revealed);
  assert.equal(revealed, false);

  // Enters lower edge but hasn't crossed enterRatio (0.78) yet
  revealed = evaluateDissolveTriggerState(0.84, revealed);
  assert.equal(revealed, false);

  // Crosses lower-middle viewing threshold -> triggers IG bloom!
  revealed = evaluateDissolveTriggerState(DEFAULT_DISSOLVE_TRIGGER.enterRatio, revealed);
  assert.equal(revealed, true);

  // Keeps scrolling DOWN: center (0.5), upper viewport (0.15), off-screen above (-0.45) -> MUST STAY SOLID!
  assert.equal(evaluateDissolveTriggerState(0.5, revealed), true);
  assert.equal(evaluateDissolveTriggerState(0.15, revealed), true);
  assert.equal(evaluateDissolveTriggerState(-0.45, revealed), true);

  // Scrolling back UP: still inside hysteresis band (0.85 < resetRatio 0.92) -> stays solid, no flicker
  assert.equal(evaluateDissolveTriggerState(0.85, revealed), true);

  // Scrolled back UP past resetRatio (0.92) -> reverses cleanly back to hidden!
  revealed = evaluateDissolveTriggerState(DEFAULT_DISSOLVE_TRIGGER.resetRatio, revealed);
  assert.equal(revealed, false);

  // Second downward pass replays entrance fresh!
  revealed = evaluateDissolveTriggerState(0.74, revealed);
  assert.equal(revealed, true);
});

test("stepTimeDrivenProgress advances smoothly independent of scroll speed", () => {
  let progress = 0;
  // Simulate ~0.7s of 60fps ticks (half of 1.38s bloom)
  for (let i = 0; i < 42; i++) {
    progress = stepTimeDrivenProgress(progress, true, 1 / 60, 1.38, 0.72);
  }
  assert.ok(progress > 0.45 && progress < 0.56, `Expected mid-bloom progress, got ${progress}`);
  const visualMid = easeMistBloom(progress);
  assert.ok(visualMid > progress, "easeMistBloom should ease out gently");

  // Complete bloom after another 0.8s
  for (let i = 0; i < 50; i++) {
    progress = stepTimeDrivenProgress(progress, true, 1 / 60, 1.38, 0.72);
  }
  assert.equal(progress, 1);

  // Reverse smoothly in ~0.72s when scrolled back up above section
  for (let i = 0; i < 45; i++) {
    progress = stepTimeDrivenProgress(progress, false, 1 / 60, 1.38, 0.72);
  }
  assert.equal(progress, 0);
});

test("computeDissolveVisibility stays backwards-compatible", () => {
  assert.equal(computeDissolveVisibility(0.95), 0);
  assert.equal(computeDissolveVisibility(DEFAULT_DISSOLVE_CURVE.enterFull), 1);
  assert.equal(computeDissolveVisibility(0.02), 0);
});

test("buildOrganicNoiseField produces normalized [0, 1] spatially coherent mist values", () => {
  const field = buildOrganicNoiseField(64, 24, 42);
  assert.equal(field.length, 64 * 24);

  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < field.length; i++) {
    const v = field[i]!;
    assert.ok(v >= 0 && v <= 1, `Expected value in [0,1], got ${v}`);
    if (v < min) min = v;
    if (v > max) max = v;
  }

  assert.ok(min < 0.01, "Field should span down to 0");
  assert.ok(max > 0.99, "Field should span up to 1");

  let deltaSum = 0;
  for (let i = 1; i < field.length; i++) {
    deltaSum += Math.abs(field[i]! - field[i - 1]!);
  }
  const avgDelta = deltaSum / (field.length - 1);
  assert.ok(avgDelta < 0.12, `Expected smooth organic mist field (avgDelta < 0.12), got ${avgDelta}`);
});

test("fillDissolveAlphaChannel honors full-off, soft mid-mist patches, and full-on endpoints", () => {
  const field = buildOrganicNoiseField(32, 12, 7);
  const rgba = new Uint8ClampedArray(field.length * 4);

  fillDissolveAlphaChannel(field, rgba, 0);
  for (let i = 0; i < field.length; i++) {
    assert.equal(rgba[i * 4 + 3], 0);
  }

  fillDissolveAlphaChannel(field, rgba, 0.5, 0.42);
  let visibleCount = 0;
  let softMistCount = 0;
  let hiddenCount = 0;
  for (let i = 0; i < field.length; i++) {
    const a = rgba[i * 4 + 3]!;
    if (a > 200) visibleCount++;
    else if (a >= 40 && a <= 200) softMistCount++;
    else hiddenCount++;
  }
  assert.ok(visibleCount > 10 && softMistCount > 20 && hiddenCount > 10, "Mid-mist should show clear, soft-feathered, and hidden regions");

  fillDissolveAlphaChannel(field, rgba, 1);
  for (let i = 0; i < field.length; i++) {
    assert.equal(rgba[i * 4 + 3], 255);
  }
});

test("computeSyncedWordWindow locks first word at 0.0 and final word end at exact 1.0", () => {
  const totalWords = 42;
  const [firstStart, firstEnd] = computeSyncedWordWindow(0, totalWords, 0.22);
  const [lastStart, lastEnd] = computeSyncedWordWindow(totalWords - 1, totalWords, 0.22);

  assert.equal(firstStart, 0);
  assert.ok(Math.abs(firstEnd - 0.22) < 1e-9);
  assert.ok(lastStart > 0.7 && lastStart < 1);
  assert.equal(lastEnd, 1);
});
