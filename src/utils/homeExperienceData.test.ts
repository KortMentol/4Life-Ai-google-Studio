import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  damp,
  HOME_GOAL_SPECS,
  resolveGoalBundleSummary,
} from "./homeExperienceData";
import { calculateBuyerLoyaltySavings, calculateLifeRewards } from "./partnershipEconomics";

describe("4Life EAEU ©2026 Life Rewards Economics (2% / 12% / 5%)", () => {
  it("computes official 12% Level 2 repeat-order rate", () => {
    const res = calculateLifeRewards({
      personalLp: 100,
      newOrdersLp: 0,
      level1Partners: 3,
      level2Partners: 10,
      level3Partners: 4,
      avgPartnerLp: 100,
      usdToRubRate: 100,
    });

    assert.equal(res.level1IncomeUsd, 6); // 300 LP * 2%
    assert.equal(res.level2IncomeUsd, 120); // 1000 LP * 12%
    assert.equal(res.level3IncomeUsd, 20); // 400 LP * 5%
    assert.equal(res.teamVolumeLp, 400); // personal 100 + L1 300 < 600 LP
    assert.equal(res.builderBonusTier, 0);
    assert.equal(res.builderBonusUsd, 0);
  });

  it("unlocks Builder Bonus tiers strictly when TV >= 600 LP", () => {
    const tier1 = calculateLifeRewards({
      personalLp: 100,
      newOrdersLp: 0,
      level1Partners: 5,
      level2Partners: 0,
      level3Partners: 0,
      avgPartnerLp: 100,
    });
    assert.equal(tier1.teamVolumeLp, 600);
    assert.equal(tier1.builderBonusTier, 1);
    assert.equal(tier1.builderBonusUsd, 50);

    const tier2 = calculateLifeRewards({
      personalLp: 100,
      newOrdersLp: 0,
      level1Partners: 5,
      level2Partners: 9,
      level3Partners: 0,
      avgPartnerLp: 100,
    });
    assert.equal(tier2.builderBonusTier, 2);
    assert.equal(tier2.builderBonusUsd, 200);
    assert.equal(tier2.level2IncomeUsd, 108); // 900 LP * 12%
  });

  it("avoids 'опт' wording for 1-pack buyer savings", () => {
    const singlePack = calculateBuyerLoyaltySavings({ bottlesPerMonth: 1, loyaltyTenure: "m1_3" });
    assert.equal(singlePack.loyaltyPointsBl, 0);
    assert.equal(singlePack.tierLabel.toLowerCase().includes("оптов"), false);
    assert.ok(singlePack.tierLabel.includes("−25%"));
  });
});

describe("Hz-independent exponential damping", () => {
  it("smooths deterministically across 60Hz–240Hz frame intervals", () => {
    assert.equal(damp(0, 10, 5, 0), 0);
    const step = damp(0, 10, 5, 0.016);
    assert.ok(step > 0 && step < 10);
  });
});

describe("HomePage 4-Goal Formula Workbench", () => {
  const MOCK_CATALOG = [
    { id: "tf-trifactor", name: "Трай-Фактор", priceRub: 4650, lp: 40 },
    { id: "tf-plus", name: "Трансфер Фактор Плюс", priceRub: 6400, lp: 55 },
    { id: "renuvo", name: "Ренуво", priceRub: 4950, lp: 42 },
    { id: "energy-go-stix", name: "Энерджи Гоу Стикс", priceRub: 4850, lp: 40 },
    { id: "cardio", name: "Кардио", priceRub: 6000, lp: 50 },
    { id: "riovida-burst", name: "РиоВида Бёрст", priceRub: 4000, lp: 33 },
    { id: "protf-vanilla", name: "ПРО-ТФ Ваниль", priceRub: 7500, lp: 62 },
  ] as const;

  it("resolves all 4 goal bundles with 2 matched bottles, bottleDetails, and clean loyalty copy", () => {
    for (const spec of HOME_GOAL_SPECS) {
      assert.equal(spec.bottleDetails.length, 2);
      assert.equal(spec.rationale.includes("Кордивант"), false);

      const summary = resolveGoalBundleSummary(spec.id, MOCK_CATALOG);
      assert.equal(summary.products.length, 2);
      assert.ok(summary.partnerTotalRub > 0);
      assert.ok(summary.savingsRub > 0);
      assert.ok(summary.totalLp >= 50);
      assert.equal(summary.loyaltyBenefitNote.includes("−25%"), false);
    }
  });
});

