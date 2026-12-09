import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { runYieldedWarmupQueue, selectColdBootPlan } from "./coldBootWarmupCore";

describe("selectColdBootPlan", () => {
  it("schedules WebGL + Showcase chunks, Hero video wait, and all 11 critical HomePage visuals on High/Medium Desktop", () => {
    for (const tier of ["high", "medium"] as const) {
      const plan = selectColdBootPlan({
        pathname: "/",
        tier,
        isTouchDevice: false,
        saveData: false,
      });

      assert.equal(plan.shouldRunHomeWarmup, true);
      assert.equal(plan.shouldWaitForHeroVideo, true);
      assert.deepEqual(plan.chunks, [
        "immersive-showcase",
        "section-fluid",
        "grid3d-canvas",
        "zoom-portal-webgl",
      ]);
      assert.ok(plan.assets.includes("hero-pc"));
      assert.ok(!plan.assets.includes("hero-mobile"));
      // Section 2 chapter posters on Desktop too (ready for future 3-4MB trailers)
      assert.ok(plan.assets.includes("chapter-science"));
      assert.ok(plan.assets.includes("chapter-quality"));
      assert.ok(plan.assets.includes("chapter-vitality"));
      // Section 3 exact flagship triad
      assert.ok(plan.assets.includes("tf-trifactor"));
      assert.ok(plan.assets.includes("tf-plus"));
      assert.ok(plan.assets.includes("renuvo"));
      // Section 4 visual frames (all 4 zoom tiles + silk backdrop; Section 5 uses pure obsidian + idle OGL horizon)
      assert.ok(plan.assets.includes("partnership-factory"));
      assert.ok(plan.assets.includes("partnership-mentor"));
      assert.ok(plan.assets.includes("partnership-network"));
      assert.ok(plan.assets.includes("partnership-tile-02"));
      assert.ok(plan.assets.includes("partnership-tile-03"));
      assert.ok(plan.idleAssets.includes("tf-classic"));
      assert.ok(plan.idleAssets.includes("energy-go-stix"));
      assert.equal(plan.allowSecondaryRoutePrefetch, true);
    }
  });

  it("strictly excludes WebGL chunks & Hero video wait on Low Desktop while decoding all 11 critical HomePage images", () => {
    const plan = selectColdBootPlan({
      pathname: "/",
      tier: "low",
      isTouchDevice: false,
      saveData: false,
    });

    assert.equal(plan.shouldRunHomeWarmup, true);
    assert.equal(plan.shouldWaitForHeroVideo, false);
    assert.deepEqual(plan.chunks, ["immersive-showcase"]);
    assert.ok(!plan.chunks.includes("section-fluid"));
    assert.ok(!plan.chunks.includes("grid3d-canvas"));
    assert.ok(plan.assets.includes("hero-pc"));
    assert.ok(plan.assets.includes("renuvo"));
    assert.ok(plan.assets.includes("partnership-factory"));
  });

  it("strictly excludes desktop WebGL chunks & Hero video wait on ALL Touch devices while decoding mobile critical visuals", () => {
    for (const tier of ["high", "medium", "low"] as const) {
      const plan = selectColdBootPlan({
        pathname: "/",
        tier,
        isTouchDevice: true,
        saveData: false,
      });

      assert.equal(plan.shouldRunHomeWarmup, true);
      assert.equal(plan.shouldWaitForHeroVideo, false);
      assert.deepEqual(plan.chunks, ["immersive-showcase"]);
      assert.ok(!plan.chunks.includes("section-fluid"));
      assert.ok(!plan.chunks.includes("grid3d-canvas"));
      assert.ok(plan.assets.includes("hero-mobile"));
      assert.ok(!plan.assets.includes("hero-pc"));
      assert.ok(plan.assets.includes("chapter-science"));
      assert.ok(plan.assets.includes("renuvo"));
      assert.ok(plan.assets.includes("partnership-network"));
    }
  });

  it("respects Save-Data by disabling image/video pre-decoding, idle bottles, and secondary route prefetches", () => {
    const plan = selectColdBootPlan({
      pathname: "/",
      tier: "high",
      isTouchDevice: false,
      saveData: true,
    });

    assert.equal(plan.shouldRunHomeWarmup, true);
    assert.equal(plan.shouldWaitForHeroVideo, false);
    assert.deepEqual(plan.assets, []);
    assert.deepEqual(plan.idleAssets, []);
    assert.equal(plan.allowSecondaryRoutePrefetch, false);
  });

  it("skips HomePage-only warmup on secondary routes like /products, /about, and /test", () => {
    for (const pathname of ["/products", "/about", "/partnership", "/test", "/contacts/"]) {
      const plan = selectColdBootPlan({
        pathname,
        tier: "high",
        isTouchDevice: false,
        saveData: false,
      });

      assert.equal(plan.shouldRunHomeWarmup, false);
      assert.equal(plan.shouldWaitForHeroVideo, false);
      assert.deepEqual(plan.chunks, []);
      assert.deepEqual(plan.assets, []);
      assert.deepEqual(plan.idleAssets, []);
      assert.equal(plan.allowSecondaryRoutePrefetch, true);
    }
  });
});

describe("runYieldedWarmupQueue", () => {
  it("yields cooperatively between tasks and tolerates individual task failures without throwing", async () => {
    const events: string[] = [];
    const result = await runYieldedWarmupQueue(
      [
        async () => {
          events.push("t1");
        },
        async () => {
          events.push("t2-fail");
          throw new Error("simulated network drop");
        },
        async () => {
          events.push("t3");
        },
      ],
      1000,
      async () => {
        events.push("yield");
      },
    );

    assert.deepEqual(events, ["t1", "yield", "t2-fail", "yield", "t3"]);
    assert.equal(result.completed, 2);
    assert.equal(result.failed, 1);
    assert.equal(result.timedOut, false);
  });

  it("enforces strict timeout ceiling when a warmup task stalls", async () => {
    const result = await runYieldedWarmupQueue(
      [
        () =>
          new Promise((resolve) => {
            setTimeout(resolve, 400);
          }),
      ],
      30,
      async () => undefined,
    );

    assert.equal(result.timedOut, true);
    assert.equal(result.completed, 0);
  });
});
