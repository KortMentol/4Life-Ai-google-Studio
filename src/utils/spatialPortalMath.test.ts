import assert from "node:assert/strict";
import test from "node:test";
import {
  computePortalDiveFrame,
  getGoalShaderSignature,
  PORTAL_ACT_DETENTS,
} from "./spatialPortalMath";

test("Scene 04 portal dive starts framed, expands full-bleed at mid-scroll, and never overlaps acts", () => {
  const start = computePortalDiveFrame(0);
  const mid = computePortalDiveFrame(0.5);
  const end = computePortalDiveFrame(1);

  assert.ok(start.apertureInsetX > 0 && start.apertureRadiusPx > 0);
  assert.equal(mid.apertureInsetX, 0);
  assert.equal(mid.apertureInsetY, 0);
  assert.ok(end.plateScale > mid.plateScale && mid.plateScale > start.plateScale);

  // Verify each click detent cleanly activates its own act at full opacity = 1
  PORTAL_ACT_DETENTS.forEach((ratio, idx) => {
    const frame = computePortalDiveFrame(ratio);
    assert.equal(frame.activeActIndex, idx);
    assert.equal(frame.acts[idx]?.opacity, 1);
    frame.acts.forEach((act, otherIdx) => {
      if (otherIdx !== idx) {
        assert.equal(act.opacity, 0, `Act ${otherIdx} leaked into detent ${idx}`);
      }
    });
  });
});

test("Scene 04 portal dive handles out-of-range and NaN inputs safely", () => {
  const neg = computePortalDiveFrame(-5);
  const over = computePortalDiveFrame(99);
  const nan = computePortalDiveFrame(Number.NaN);

  assert.equal(neg.progress, 0);
  assert.equal(over.progress, 1);
  assert.equal(nan.progress, 0);
});

test("Scene 05 goal shader signatures return distinct valid parameters for all 4 goals", () => {
  const goals = ["immunity", "energy", "cardio", "recovery"] as const;
  const freqs = new Set<number>();
  for (const goal of goals) {
    const sig = getGoalShaderSignature(goal);
    assert.ok(sig.frequency > 0 && sig.intensity > 0);
    assert.ok(sig.iceMix >= 0 && sig.iceMix <= 1);
    freqs.add(sig.frequency);
  }
  assert.equal(freqs.size, 4);
});
