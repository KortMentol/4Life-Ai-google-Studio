import assert from "node:assert/strict";
import test from "node:test";
import {
  clampTouchParallaxStrength,
  computeDesktopParallaxGeometry,
  computeTouchParallaxOffset,
  MAX_DESKTOP_PARALLAX_PERCENT,
  MAX_TOUCH_PARALLAX_PX,
} from "./parallaxMath";

test("desktop parallax geometry guarantees zero top/bottom edge gaps across [0..22]", () => {
  for (const pct of [0, 8, 14, 17, 22, 40]) {
    const { clampedPercent, insetPercent, heightPercent } = computeDesktopParallaxGeometry(pct);
    assert.ok(clampedPercent <= MAX_DESKTOP_PARALLAX_PERCENT);

    const maxShiftInSectionPct = (clampedPercent / 100) * heightPercent;
    const topAtMaxDownwardShift = -insetPercent + maxShiftInSectionPct;
    const bottomAtMaxUpwardShift = -insetPercent - maxShiftInSectionPct + heightPercent;

    assert.ok(
      topAtMaxDownwardShift <= 0,
      `Top edge exposed at pct=${pct}: top=${topAtMaxDownwardShift}%`,
    );
    assert.ok(
      bottomAtMaxUpwardShift >= 100,
      `Bottom edge exposed at pct=${pct}: bottom=${bottomAtMaxUpwardShift}%`,
    );
  }
});

test("desktop parallax at 22% gives 184% container height and ~47% scroll separation", () => {
  const geo = computeDesktopParallaxGeometry(22);
  assert.equal(geo.clampedPercent, 22);
  assert.equal(geo.insetPercent, 42);
  assert.equal(geo.heightPercent, 184);

  const sectionH = 1240;
  const viewportH = 900;
  const bgH = (geo.heightPercent / 100) * sectionH;
  const totalShiftPx = ((geo.clampedPercent * 2) / 100) * bgH;
  const ratio = totalShiftPx / (sectionH + viewportH);
  assert.ok(ratio >= 0.44 && ratio <= 0.50, `Expected SOTY sweet-spot ratio 0.44..0.50, got ${ratio}`);
});

test("touch parallax offset stays strictly within [-strength/2, +strength/2] and moves downward on scroll", () => {
  const strength = clampTouchParallaxStrength(560);
  assert.equal(strength, 560);
  assert.equal(clampTouchParallaxStrength(9999), MAX_TOUCH_PARALLAX_PX);

  const containerTop = 2000;
  const containerH = 2200;
  const winH = 844;

  const atEntry = computeTouchParallaxOffset(containerTop - winH, containerTop, containerH, winH, strength);
  const atMid = computeTouchParallaxOffset(containerTop - winH + (containerH + winH) / 2, containerTop, containerH, winH, strength);
  const atExit = computeTouchParallaxOffset(containerTop + containerH, containerTop, containerH, winH, strength);

  assert.equal(atEntry, -280);
  assert.equal(atMid, 0);
  assert.equal(atExit, 280);
});
