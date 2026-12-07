import assert from "node:assert/strict";
import test from "node:test";
import {
  beginHomeWarmupCycle,
  clearHomeWarmupBarrier,
  getRequiredHomeWarmupKeys,
  markHomeWarmupReady,
  waitForHomeWarmupBarrier,
} from "./homeWarmupBarrier";

test("getRequiredHomeWarmupKeys selects exact subsystems per 6 hardware buckets", () => {
  const desktopHigh = getRequiredHomeWarmupKeys({
    tier: "high",
    isTouch: false,
    prefersReducedMotion: false,
    saveData: false,
    webglFluidEnabled: true,
    grid3dEnabled: true,
    isDesktopGridViewport: true,
  });
  assert.deepEqual(desktopHigh, ["heroVideo", "fluid", "grid3d"]);

  const desktopMedNarrow = getRequiredHomeWarmupKeys({
    tier: "medium",
    isTouch: false,
    prefersReducedMotion: false,
    saveData: true,
    webglFluidEnabled: true,
    grid3dEnabled: true,
    isDesktopGridViewport: false,
  });
  assert.deepEqual(desktopMedNarrow, ["fluid"]);

  const desktopLow = getRequiredHomeWarmupKeys({
    tier: "low",
    isTouch: false,
    prefersReducedMotion: false,
    saveData: false,
    webglFluidEnabled: true,
    grid3dEnabled: true,
    isDesktopGridViewport: true,
  });
  assert.deepEqual(desktopLow, []);

  const touchHigh = getRequiredHomeWarmupKeys({
    tier: "high",
    isTouch: true,
    prefersReducedMotion: false,
    saveData: false,
    webglFluidEnabled: true,
    grid3dEnabled: true,
    isDesktopGridViewport: true,
  });
  assert.deepEqual(touchHigh, []);
});

test("homeWarmupBarrier resolves immediately once all required subsystems signal ready", async () => {
  clearHomeWarmupBarrier();
  beginHomeWarmupCycle(["fluid", "grid3d", "heroVideo"]);

  const start = performance.now();
  const waitPromise = waitForHomeWarmupBarrier(500);

  markHomeWarmupReady("heroVideo");
  markHomeWarmupReady("fluid");
  markHomeWarmupReady("grid3d");

  await waitPromise;
  const elapsed = performance.now() - start;
  assert.ok(elapsed < 100, `Expected immediate barrier release, took ${elapsed.toFixed(1)}ms`);
});

test("homeWarmupBarrier caps wait strictly at maxWaitMs when a subsystem is slow", async () => {
  clearHomeWarmupBarrier();
  beginHomeWarmupCycle(["fluid", "grid3d"]);

  const start = performance.now();
  markHomeWarmupReady("fluid");
  await waitForHomeWarmupBarrier(45);
  const elapsed = performance.now() - start;

  assert.ok(elapsed >= 35 && elapsed < 180, `Expected bounded timeout around 45ms, got ${elapsed.toFixed(1)}ms`);
});

test("clearHomeWarmupBarrier releases pending waiters immediately on abort", async () => {
  clearHomeWarmupBarrier();
  beginHomeWarmupCycle(["fluid"]);

  const start = performance.now();
  const waitPromise = waitForHomeWarmupBarrier(500);
  clearHomeWarmupBarrier();
  await waitPromise;
  const elapsed = performance.now() - start;

  assert.ok(elapsed < 80, `Expected immediate release on clear, got ${elapsed.toFixed(1)}ms`);
});
