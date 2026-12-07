import assert from "node:assert/strict";
import test from "node:test";
import {
  computeContainerBounds,
  computeGridMetrics,
  computeScrollProgress,
  damp,
  evaluateBlockChoreography,
  getCardImageIndex,
  getLowTierSlots,
  getPrioritizedTextureOrder,
  perspectiveToFovDeg,
  power1InOut,
  seededRange,
} from "./grid3dMath";

test("seededRange is deterministic and stays within [min, max]", () => {
  for (let i = 0; i < 40; i++) {
    const a = seededRange(i + 11, -680, 140);
    const b = seededRange(i + 11, -680, 140);
    assert.equal(a, b);
    assert.ok(a >= -680 && a <= 140, `out of range: ${a}`);
  }
});

test("damp is Hz-independent across 60Hz, 144Hz, and 240Hz over 0.4s", () => {
  const simulate = (hz: number) => {
    let val = 0;
    const dt = 1 / hz;
    const steps = Math.round(0.4 * hz);
    for (let i = 0; i < steps; i++) {
      val = damp(val, 1, 7.2, dt);
    }
    return val;
  };

  const v60 = simulate(60);
  const v144 = simulate(144);
  const v240 = simulate(240);

  assert.ok(Math.abs(v60 - v144) < 0.005, `60Hz (${v60}) vs 144Hz (${v144}) drifted`);
  assert.ok(Math.abs(v144 - v240) < 0.002, `144Hz (${v144}) vs 240Hz (${v240}) drifted`);
  assert.ok(v144 > 0.92 && v144 < 0.97, `expected ~0.944 catchup in 0.4s, got ${v144}`);
});

test("perspectiveToFovDeg matches exact CSS perspective 1px = 1 world unit at z=0", () => {
  const vh = 900;
  const perspective = 1150;
  const fovDeg = perspectiveToFovDeg(vh, perspective);
  const visibleHeight = 2 * perspective * Math.tan(((fovDeg * Math.PI) / 180) / 2);
  assert.ok(Math.abs(visibleHeight - vh) < 1e-6);
});

test("computeScrollProgress matches ScrollTrigger start:top-bottom / end:bottom-top", () => {
  const blockTop = 2000;
  const blockHeight = 2880;
  const vh = 900;

  assert.equal(computeScrollProgress(blockTop - vh, blockTop, blockHeight, vh), 0);
  assert.equal(computeScrollProgress(blockTop - vh - 500, blockTop, blockHeight, vh), 0);
  assert.equal(computeScrollProgress(blockTop + blockHeight, blockTop, blockHeight, vh), 1);
  assert.equal(computeScrollProgress(blockTop + blockHeight + 500, blockTop, blockHeight, vh), 1);

  const midScroll = blockTop - vh + (blockHeight + vh) * 0.5;
  assert.ok(Math.abs(computeScrollProgress(midScroll, blockTop, blockHeight, vh) - 0.5) < 1e-9);
});

test("computeGridMetrics builds 16 High / 12 Mid cards with exact 1.45 aspect ratio", () => {
  const bounds = computeContainerBounds(3000, 1800, 900);
  assert.equal(bounds.top, 3000 - 162);
  assert.equal(bounds.bottom, 4800 + 126);

  const high = computeGridMetrics(1, 1440, bounds.height, 16);
  assert.equal(high.slots.length, 16);
  assert.equal(high.rows, 4);
  assert.ok(Math.abs(high.cardW / high.cardH - 1.45) < 1e-6);

  const mid = computeGridMetrics(2, 1080, bounds.height, 12);
  assert.equal(mid.slots.length, 12);
  assert.equal(mid.rows, 3);
  assert.ok(Math.abs(mid.cardW / mid.cardH - 1.45) < 1e-6);
});

test("evaluateBlockChoreography preserves type 1/2/3 physics and type 3 top-center pivot", () => {
  const metrics1 = computeGridMetrics(1, 1440, 2088, 16);
  const s1Start = evaluateBlockChoreography(1, 0, metrics1);
  const s1End = evaluateBlockChoreography(1, 1, metrics1);
  assert.equal(s1Start.perspective, 1150);
  assert.ok(s1End.cards[0]!.x > s1Start.cards[0]!.x, "case 1 cards sweep left -> right");

  const metrics2 = computeGridMetrics(2, 1440, 2088, 12);
  const s2Start = evaluateBlockChoreography(2, 0, metrics2);
  const s2End = evaluateBlockChoreography(2, 1, metrics2);
  assert.equal(s2Start.perspective, 1550);
  assert.ok(Math.abs(s2Start.wrap.scale - 0.98) < 1e-6);
  assert.ok(Math.abs(s2End.wrap.scale - 1.12) < 1e-6);
  assert.ok(s2End.cards[0]!.y > s2Start.cards[0]!.y, "case 2 cards fly bottom -> top (+Y)");
  assert.equal(power1InOut(0.5), 0.5);

  const metrics3 = computeGridMetrics(3, 1440, 2088, 16);
  const s3Start = evaluateBlockChoreography(3, 0, metrics3);
  const s3End = evaluateBlockChoreography(3, 1, metrics3);
  assert.equal(s3Start.perspective, 1300);
  assert.equal(s3Start.wrap.z, 0);
  assert.equal(s3End.wrap.z, 920);
  assert.equal(s3End.cards[0]!.rotX, 0);

  // Verify top-center pivot invariant at p=0: top edge Y = centerY + (cardH/2)*cos(rotX) equals baseY + cardH/2
  const c0 = s3Start.cards[0]!;
  const halfH = metrics3.cardH * 0.5;
  const reconstructedTopY = c0.y + halfH * Math.cos(c0.rotX);
  assert.ok(Math.abs(reconstructedTopY - (metrics3.slots[0]!.baseY + halfH)) < 1e-6);
});

test("image mapping and Low Tier Block 02 horizontal mirroring are exact", () => {
  assert.equal(getCardImageIndex(1, 0), 0);
  assert.equal(getCardImageIndex(2, 0), 5);
  assert.equal(getCardImageIndex(3, 0), 10);

  const s1 = getLowTierSlots(1);
  const s2 = getLowTierSlots(2);
  const s3 = getLowTierSlots(3);
  assert.deepEqual(s1, s3);
  assert.ok(s1[0]!.includes("left-[4%]"));
  assert.ok(s2[0]!.includes("right-[4%]"));
});

test("getPrioritizedTextureOrder puts active chapter textures first with zero duplicates", () => {
  const orderBlock2 = getPrioritizedTextureOrder(20, 2, 12);
  assert.equal(orderBlock2.length, 20);
  assert.equal(new Set(orderBlock2).size, 20);
  assert.deepEqual(orderBlock2.slice(0, 5), [5, 6, 7, 8, 9]);

  const orderBlock3 = getPrioritizedTextureOrder(20, 3, 16);
  assert.equal(orderBlock3.length, 20);
  assert.equal(new Set(orderBlock3).size, 20);
  assert.deepEqual(orderBlock3.slice(0, 4), [10, 11, 12, 13]);
});
