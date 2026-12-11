import assert from "node:assert/strict";
import test from "node:test";
import {
  buildElasticWaveKeyframes,
  computeEntranceDelayMs,
  ELASTIC_WAVE_CURVES,
  ELASTIC_WAVE_MIN_CAP_SCALE,
  ELASTIC_WAVE_OVERSHOOT_VH,
  evalCubicBezier,
  evaluateElasticWaveState,
  getWaveTransitionProfile,
  isSameRouteTarget,
  normalizeRouteTarget,
  type WaveProfileInput,
} from "./waveTransitionConfig";

const ALL_SIX_BUCKETS: readonly { readonly name: string; readonly input: WaveProfileInput }[] = [
  {
    name: "desktop-high",
    input: { tier: "high", isTouch: false, prefersReducedMotion: false, premiumTransitions: true },
  },
  {
    name: "desktop-medium",
    input: { tier: "medium", isTouch: false, prefersReducedMotion: false, premiumTransitions: true },
  },
  {
    name: "desktop-low",
    input: { tier: "low", isTouch: false, prefersReducedMotion: false, premiumTransitions: false },
  },
  {
    name: "touch-high",
    input: { tier: "high", isTouch: true, prefersReducedMotion: false, premiumTransitions: true },
  },
  {
    name: "touch-medium",
    input: { tier: "medium", isTouch: true, prefersReducedMotion: false, premiumTransitions: true },
  },
  {
    name: "touch-low",
    input: { tier: "low", isTouch: true, prefersReducedMotion: false, premiumTransitions: false },
  },
];

test("C∞ cubic-Bézier curves are exact at endpoints, strictly monotonic, and free of velocity kinks", () => {
  for (const dir of ["in", "out"] as const) {
    const curve = ELASTIC_WAVE_CURVES[dir];
    assert.equal(evalCubicBezier(curve, 0), 0);
    assert.equal(evalCubicBezier(curve, 1), 1);

    const N = 200;
    let prevY = 0;
    let prevVel = 0;
    const dt = 1 / N;

    for (let i = 1; i <= N; i++) {
      const t = i * dt;
      const y = evalCubicBezier(curve, t);
      assert.ok(y >= prevY, `${dir}: expected monotonic y at t=${t}, got ${y} < ${prevY}`);
      assert.ok(y >= 0 && y <= 1.00001, `${dir}: y out of [0,1] at t=${t}: ${y}`);

      const vel = (y - prevY) / dt;
      if (i > 1) {
        // Second derivative jump must stay bounded (proves zero C1 velocity discontinuity)
        const accelJump = Math.abs(vel - prevVel);
        assert.ok(
          accelJump < 0.25,
          `${dir}: velocity kink detected at t=${t.toFixed(3)} (Δv=${accelJump.toFixed(4)})`,
        );
      }
      prevVel = vel;
      prevY = y;
    }
  }
});

test("IN wave starts hidden with zero dead delay, blooms into convex dome, stays strictly upward, and seals 100% opaque", () => {
  for (const archVh of [18, 20, 22, 25, 26]) {
    const start = evaluateElasticWaveState("in", 0, archVh);
    assert.ok(start.topPeakVh >= 100, `IN start topPeakVh must be >= 100, got ${start.topPeakVh}`);
    assert.ok(
      start.topPeakVh <= 100 + ELASTIC_WAVE_OVERSHOOT_VH + 0.01,
      `IN start dead delay too large: ${start.topPeakVh}`,
    );

    let prevEdge = start.topEdgeVh;
    let prevPeak = start.topPeakVh;
    let maxBulge = 0;

    for (let i = 1; i <= 100; i++) {
      const s = evaluateElasticWaveState("in", i / 100, archVh);
      assert.ok(
        s.topEdgeVh <= prevEdge + 1e-6,
        `IN topEdgeVh regressed downward at step ${i}: ${s.topEdgeVh} > ${prevEdge}`,
      );
      assert.ok(
        s.topPeakVh <= prevPeak + 1e-6,
        `IN topPeakVh regressed downward at step ${i}: ${s.topPeakVh} > ${prevPeak}`,
      );
      maxBulge = Math.max(maxBulge, s.topEdgeVh - s.topPeakVh);
      prevEdge = s.topEdgeVh;
      prevPeak = s.topPeakVh;
    }

    assert.ok(
      maxBulge >= archVh * 0.98,
      `IN dome bulge should reach ~${archVh}vh, got ${maxBulge.toFixed(2)}vh`,
    );

    const end = evaluateElasticWaveState("in", 1, archVh);
    assert.ok(end.topEdgeVh <= 0.001, `IN covered topEdgeVh must be <= 0, got ${end.topEdgeVh}`);
    assert.ok(
      end.bottomCenterVh >= 100,
      `IN covered bottomCenterVh must be >= 100, got ${end.bottomCenterVh}`,
    );
    assert.equal(end.capScaleY, ELASTIC_WAVE_MIN_CAP_SCALE);
  }
});

test("OUT wave starts 100% opaque, lifts center ahead of corners with ZERO downward corner dip, and clears viewport completely", () => {
  for (const archVh of [18, 20, 22, 25, 26]) {
    const start = evaluateElasticWaveState("out", 0, archVh);
    assert.ok(start.topEdgeVh <= 0, `OUT start topEdgeVh must be <= 0, got ${start.topEdgeVh}`);
    assert.ok(
      start.bottomCenterVh >= 100 && start.bottomCornerVh >= 100,
      `OUT start must cover 100% of screen: center=${start.bottomCenterVh}, corner=${start.bottomCornerVh}`,
    );

    let prevCenter = start.bottomCenterVh;
    let prevCorner = start.bottomCornerVh;
    let maxArchDepth = 0;

    for (let i = 1; i <= 100; i++) {
      const s = evaluateElasticWaveState("out", i / 100, archVh);
      assert.ok(
        s.bottomCenterVh <= prevCenter + 1e-6,
        `OUT bottomCenterVh regressed at step ${i}: ${s.bottomCenterVh} > ${prevCenter}`,
      );
      assert.ok(
        s.bottomCornerVh <= prevCorner + 1e-6,
        `OUT bottomCornerVh dipped downward at step ${i}: ${s.bottomCornerVh} > ${prevCorner}`,
      );
      assert.ok(
        s.bottomCornerVh >= s.bottomCenterVh - 1e-6,
        `OUT corners must trail behind center (concave arch)`,
      );
      maxArchDepth = Math.max(maxArchDepth, s.bottomCornerVh - s.bottomCenterVh);
      prevCenter = s.bottomCenterVh;
      prevCorner = s.bottomCornerVh;
    }

    assert.ok(
      maxArchDepth >= archVh * 0.98,
      `OUT concave arch should reach ~${archVh}vh, got ${maxArchDepth.toFixed(2)}vh`,
    );

    const end = evaluateElasticWaveState("out", 1, archVh);
    assert.ok(
      end.bottomCenterVh <= -ELASTIC_WAVE_OVERSHOOT_VH + 0.01,
      `OUT end bottomCenterVh must clear top edge, got ${end.bottomCenterVh}`,
    );
    assert.ok(
      end.bottomCornerVh <= -ELASTIC_WAVE_OVERSHOOT_VH + 0.01,
      `OUT end bottomCornerVh must clear top edge, got ${end.bottomCornerVh}`,
    );
    assert.equal(end.capScaleY, ELASTIC_WAVE_MIN_CAP_SCALE);
  }
});

test("WAAPI keyframe synthesis emits synchronized GPU transforms strictly downscaling capScaleY in [0.001, 1]", () => {
  for (const dir of ["in", "out"] as const) {
    const { sheetKeyframes, capKeyframes } = buildElasticWaveKeyframes(dir, 26, 48);
    assert.equal(sheetKeyframes.length, 49);
    assert.equal(capKeyframes.length, 49);

    for (let i = 0; i < sheetKeyframes.length; i++) {
      const sf = sheetKeyframes[i]!;
      const cf = capKeyframes[i]!;
      assert.equal(sf.offset, cf.offset);
      assert.match(String(sf.transform), /^translate3d\(0, -?\d+\.\d{4}%, 0\)$/);
      const match = /^scale3d\(1, (\d+\.\d{5}), 1\)$/.exec(String(cf.transform));
      assert.ok(match, `Invalid cap transform: ${cf.transform}`);
      const sy = Number(match[1]);
      assert.ok(
        sy >= ELASTIC_WAVE_MIN_CAP_SCALE && sy <= 1,
        `capScaleY must stay in [0.001, 1], got ${sy}`,
      );
    }
  }
});

test("all 6 hardware buckets use elastic-compositor with calibrated PageEntrance sync & touch cadence", () => {
  const profiles = Object.fromEntries(
    ALL_SIX_BUCKETS.map(({ name, input }) => [name, getWaveTransitionProfile(input)]),
  );

  for (const { name } of ALL_SIX_BUCKETS) {
    const p = profiles[name]!;
    assert.equal(p.mode, "elastic-compositor", `${name} must use 100% GPU elastic-compositor`);
    assert.ok(p.archHeightVh >= 18 && p.archHeightVh <= 26, `${name} archHeightVh out of range`);
    assert.ok(p.keyframeSteps >= 28 && p.keyframeSteps <= 48, `${name} keyframeSteps out of range`);

    // Verify PageEntrance fires precisely when the lifting silk arch center opens the lower third (~64–70vh)
    const tEntrance = p.entranceDelayMs / (p.outTotalSec * 1000);
    const openState = evaluateElasticWaveState("out", tEntrance, p.archHeightVh);
    assert.ok(
      openState.bottomCenterVh >= 64 && openState.bottomCenterVh <= 70,
      `${name}: at entranceDelayMs=${p.entranceDelayMs}ms (t=${tEntrance.toFixed(3)}), expected bottomCenterVh in [64, 70], got ${openState.bottomCenterVh.toFixed(2)}`,
    );
  }

  // Touch buckets stay brisker than matching Desktop buckets
  assert.ok(profiles["touch-high"]!.inTotalSec < profiles["desktop-high"]!.inTotalSec);
  assert.ok(profiles["touch-medium"]!.outTotalSec < profiles["desktop-medium"]!.outTotalSec);
  assert.ok(profiles["touch-low"]!.inTotalSec < profiles["desktop-low"]!.inTotalSec);

  // Sculpted portrait arch on Touch vs sweeping widescreen arch on Desktop
  assert.ok(profiles["touch-high"]!.archHeightVh < profiles["desktop-high"]!.archHeightVh);

  // Desktop High & Medium hold WebGL canvases until Wave `out` completes
  assert.ok(profiles["desktop-high"]!.webglResumeDelayMs >= 700);
  assert.ok(profiles["desktop-medium"]!.webglResumeDelayMs >= 700);

  // Reduced motion always wins
  const reduced = getWaveTransitionProfile({
    tier: "high",
    isTouch: false,
    prefersReducedMotion: true,
    premiumTransitions: true,
  });
  assert.equal(reduced.mode, "reduced-fade");
  assert.equal(reduced.archHeightVh, 0);

  // computeEntranceDelayMs sanity check
  assert.equal(computeEntranceDelayMs(0.78), profiles["desktop-high"]!.entranceDelayMs);
});

test("route normalization and query-aware same-route check handle productId and hash links cleanly", () => {
  assert.deepEqual(normalizeRouteTarget("/products?productId=tf-plus"), {
    pathname: "/products",
    search: "?productId=tf-plus",
    fullPath: "/products?productId=tf-plus",
  });
  assert.deepEqual(normalizeRouteTarget("about#science"), {
    pathname: "/about",
    search: "",
    fullPath: "/about",
  });

  assert.equal(isSameRouteTarget("/products", "", "/products"), true);
  assert.equal(isSameRouteTarget("/products", "", "/products?productId=tf-plus"), false);
  assert.equal(
    isSameRouteTarget("/products", "?productId=tf-plus", "/products?productId=tf-plus"),
    true,
  );
  assert.equal(
    isSameRouteTarget("/products", "?productId=tf-plus", "/products?productId=renuvo"),
    false,
  );
  assert.equal(isSameRouteTarget("/", "", "/about"), false);
});
