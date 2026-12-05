import assert from "node:assert/strict";
import test from "node:test";
import {
  computeErosionSpawnDelayMs,
  computeVaporizeFade,
  createTelegramParticle,
  extractPaletteFromRgba,
  getVaporizeParticleCount,
  stepTelegramParticles,
  VAPORIZE_EROSION_MS,
} from "./telegramVaporize";

test("getVaporizeParticleCount maps hardware tiers to 1600 / 800 / 0", () => {
  assert.equal(getVaporizeParticleCount("high"), 1600);
  assert.equal(getVaporizeParticleCount("medium"), 800);
  assert.equal(getVaporizeParticleCount("low"), 0);
});

test("computeErosionSpawnDelayMs propagates wave right-to-left over 580ms", () => {
  const rightEdge = computeErosionSpawnDelayMs(1, 0.5);
  const middle = computeErosionSpawnDelayMs(0.5, 0.5);
  const leftEdge = computeErosionSpawnDelayMs(0, 0.5);

  assert.equal(rightEdge, 0);
  assert.equal(middle, VAPORIZE_EROSION_MS * 0.5);
  assert.equal(leftEdge, VAPORIZE_EROSION_MS);
});

test("stepTelegramParticles holds pending particles until wave arrives, then drifts up-right and expires", () => {
  const p = createTelegramParticle({
    x: 100,
    y: 50,
    normX: 0.5, // ~290ms delay
    color: "#22d3ee",
    randA: 0.5,
    randB: 0.5,
    randC: 0.5,
    randD: 0.5,
    randE: 0.5,
  });

  assert.ok(p.age < 0, "Particle at center should start delayed");
  const initialX = p.x;
  const initialY = p.y;

  // Advance 100ms (still before erosion wave arrives at 290ms)
  let list = [p];
  for (let i = 0; i < 5; i++) {
    list = stepTelegramParticles(list, 20);
  }
  assert.equal(list.length, 1);
  assert.equal(list[0]!.x, initialX);
  assert.equal(list[0]!.y, initialY);

  // Advance another 400ms (wave has passed -> active up-right drift)
  for (let i = 0; i < 20; i++) {
    list = stepTelegramParticles(list, 20);
  }
  assert.equal(list.length, 1);
  assert.ok(list[0]!.x > initialX, `Expected rightward drift: ${list[0]!.x} > ${initialX}`);
  assert.ok(list[0]!.y < initialY, `Expected upward drift: ${list[0]!.y} < ${initialY}`);

  // Advance 1000ms -> particle must cleanly expire
  for (let i = 0; i < 50; i++) {
    list = stepTelegramParticles(list, 20);
  }
  assert.equal(list.length, 0);
});

test("computeVaporizeFade follows 1 - progress^1.6 curve", () => {
  assert.equal(computeVaporizeFade(0), 1);
  assert.equal(computeVaporizeFade(1), 0);
  const mid = computeVaporizeFade(0.5);
  assert.ok(Math.abs(mid - (1 - Math.pow(0.5, 1.6))) < 1e-6);
});

test("extractPaletteFromRgba filters transparent and near-black pixels", () => {
  const rgba = new Uint8ClampedArray([
    0, 0, 0, 0, // transparent -> skip
    10, 10, 12, 255, // too dark -> skip
    34, 211, 238, 255, // cyan -> keep
    240, 245, 255, 220, // white label -> keep
  ]);
  assert.deepEqual(extractPaletteFromRgba(rgba), ["rgb(34,211,238)", "rgb(240,245,255)"]);
});
