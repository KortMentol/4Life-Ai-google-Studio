import assert from "node:assert/strict";
import test from "node:test";
import { Pointer } from "./pointer";

const mockCanvas = { width: 1440, height: 900 } as HTMLCanvasElement;

test("Pointer first move after creation anchors prevTexcoord without a cross-screen delta jump", () => {
  const p = new Pointer(["#2563eb"], 0.7);
  p.updatePointerMoveData(1000, 600, mockCanvas, true);

  assert.equal(p.initialized, true);
  assert.equal(p.moved, false);
  assert.equal(p.deltaX, 0);
  assert.equal(p.deltaY, 0);

  // Subsequent normal cursor motion registers clean local delta
  p.updatePointerMoveData(1020, 600, mockCanvas, true);
  assert.equal(p.moved, true);
  assert.ok(p.deltaX > 0 && p.deltaX < 0.05);
  assert.equal(p.deltaY, 0);
});

test("Pointer.reset() after section exit prevents a giant phantom streak on return", () => {
  const p = new Pointer(["#2563eb"], 0.7);
  // User leaves Section 2 with cursor near far-left edge
  p.updatePointerMoveData(100, 200, mockCanvas, true);
  p.updatePointerMoveData(120, 200, mockCanvas, true);
  assert.equal(p.moved, true);

  // Section 2 goes offscreen -> simulation.clear() calls pointer.reset()
  p.reset();
  assert.equal(p.initialized, false);
  assert.equal(p.moved, false);

  // User returns to Section 2 with cursor on the far-right edge
  p.updatePointerMoveData(1350, 750, mockCanvas, true);
  assert.equal(p.moved, false);
  assert.equal(p.deltaX, 0);
  assert.equal(p.deltaY, 0);
  assert.equal(p.prevTexcoordX, p.texcoordX);
  assert.equal(p.prevTexcoordY, p.texcoordY);

  // Next tiny movement paints fresh local fluid only
  p.updatePointerMoveData(1360, 745, mockCanvas, true);
  assert.equal(p.moved, true);
  assert.ok(Math.abs(p.deltaX) < 0.02);
  assert.ok(Math.abs(p.deltaY) < 0.02);
});
