import assert from "node:assert/strict";
import test from "node:test";
import { clampMaskBottomToSection, computeStickyProofDocTop } from "./documentGeometry";

test("computeStickyProofDocTop is invariant when <main> is unstuck vs stuck at stale stickyTop", () => {
  const trueBlockDocTop = 9400;

  // Case 1: Normal scroll (main unstuck, scrollY = 6000)
  const scrollUnstuck = 6000;
  const mainRectUnstuck = -scrollUnstuck;
  const elRectUnstuck = trueBlockDocTop - scrollUnstuck;
  assert.equal(
    computeStickyProofDocTop(elRectUnstuck, mainRectUnstuck, scrollUnstuck, 0),
    trueBlockDocTop,
  );

  // Case 2: Returning from /products where stale --curtain-sticky-top = -2500 while scrollY = 9200
  // Naive `elRect.top + scrollY` would drift by +6700px; sticky-proof math must stay exact (9400).
  const staleStickyTop = -2500;
  const scrollReturning = 9200;
  const elRectStuck = trueBlockDocTop + staleStickyTop;
  const naiveDrifted = elRectStuck + scrollReturning;
  assert.notEqual(naiveDrifted, trueBlockDocTop);
  assert.equal(
    computeStickyProofDocTop(elRectStuck, staleStickyTop, scrollReturning, 0),
    trueBlockDocTop,
  );

  // Case 3: Inside Sticky Curtain Footer zone (main stuck at -13200 while scrollY = 13800)
  const footerStickyTop = -13200;
  const scrollInFooter = 13800;
  const elRectFooter = trueBlockDocTop + footerStickyTop;
  assert.equal(
    computeStickyProofDocTop(elRectFooter, footerStickyTop, scrollInFooter, 0),
    trueBlockDocTop,
  );
});

test("computeStickyProofDocTop falls back cleanly when #main-content is absent", () => {
  assert.equal(computeStickyProofDocTop(320, null, 1500, 0), 1820);
});

test("clampMaskBottomToSection keeps Block 03 feather strictly above Section 3 boundary", () => {
  const sectionBottom = 11200;
  // Raw bottom overshoots section boundary
  assert.equal(clampMaskBottomToSection(11350, sectionBottom, 64), 11136);
  // Raw bottom already well inside section
  assert.equal(clampMaskBottomToSection(10500, sectionBottom, 64), 10500);
});
