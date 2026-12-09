import assert from "node:assert/strict";
import test from "node:test";
import { getRc67OfficeStatus } from "./officeHours";
import {
  calculateBuyerLoyaltySavings,
  calculateLifeRewards,
  LOYALTY_MONTHLY_CAP_BL,
} from "./partnershipEconomics";

test("calculateLifeRewards computes EAEU rates, TV/L3V, and June 2026 150 BL cap", () => {
  const res = calculateLifeRewards({
    personalLp: 1500, // 15% = 225 -> capped at 150 BL
    newOrdersLp: 400, // 25% = $100
    level1Partners: 3, // 300 LP * 2% = $6
    level2Partners: 9, // 900 LP * 12% = $108
    level3Partners: 0,
    avgPartnerLp: 100,
    usdToRubRate: 95,
  });

  assert.equal(res.rapidRewardsUsd, 100);
  assert.equal(res.personalCashbackUsd, 280); // (1500 - 100) * 20%
  assert.equal(res.level1IncomeUsd, 6);
  assert.equal(res.level2IncomeUsd, 108);
  assert.equal(res.teamVolumeLp, 1800);
  assert.equal(res.achievedRank, "Builder Elite");
  assert.equal(res.builderBonusTier, 2);
  assert.equal(res.builderBonusUsd, 200);
  assert.equal(res.loyaltyPointsEarned, LOYALTY_MONTHLY_CAP_BL);
});

test("Builder Bonus Tier 3 ($800) applies strictly to Builder Elite / Diamond, not Presidential+", () => {
  const diamond = calculateLifeRewards({
    personalLp: 200,
    newOrdersLp: 0,
    level1Partners: 6,
    level2Partners: 12,
    level3Partners: 27,
    avgPartnerLp: 100,
  });
  assert.equal(diamond.achievedRank, "Diamond");
  assert.equal(diamond.builderBonusTier, 3);
  assert.equal(diamond.builderBonusUsd, 800);

  const presidential = calculateLifeRewards({
    personalLp: 250,
    newOrdersLp: 0,
    level1Partners: 8,
    level2Partners: 24,
    level3Partners: 48,
    level4PlusPartners: 120,
    avgPartnerLp: 125,
  });
  assert.equal(presidential.achievedRank, "Presidential Diamond");
  assert.equal(presidential.builderBonusTier, 2);
  assert.equal(presidential.builderBonusUsd, 200);
});

test("calculateBuyerLoyaltySavings gates Loyalty at >=50 LP and Bonus Product at >=125 LP", () => {
  const oneBottle = calculateBuyerLoyaltySavings({ bottlesPerMonth: 1, loyaltyTenure: "m13_plus" });
  assert.equal(oneBottle.loyaltyRatePercent, 0);
  assert.equal(oneBottle.loyaltyPointsBl, 0);
  assert.equal(oneBottle.hasBonusProduct, false);

  const threeBottles = calculateBuyerLoyaltySavings({ bottlesPerMonth: 3, loyaltyTenure: "m13_plus" });
  assert.equal(threeBottles.loyaltyRatePercent, 15);
  assert.ok(threeBottles.loyaltyPointsBl > 0 && threeBottles.loyaltyPointsBl <= LOYALTY_MONTHLY_CAP_BL);
  assert.equal(threeBottles.hasBonusProduct, true);
});

test("getRc67OfficeStatus evaluates Moscow UTC+3 Mon-Fri, Sat, and Sunday schedules accurately", () => {
  // Wednesday 12:30 MSK = 09:30 UTC
  const wedOpen = getRc67OfficeStatus(new Date("2026-12-09T09:30:00Z"));
  assert.equal(wedOpen.isOpen, true);
  assert.equal(wedOpen.isSundayOnlineOnly, false);
  assert.equal(wedOpen.moscowTimeFormatted, "12:30 МСК");

  // Saturday 17:30 MSK = 14:30 UTC (closes at 17:00 MSK)
  const satClosed = getRc67OfficeStatus(new Date("2026-12-12T14:30:00Z"));
  assert.equal(satClosed.isOpen, false);
  assert.equal(satClosed.isSundayOnlineOnly, false);

  // Sunday 14:00 MSK = 11:00 UTC (online-only)
  const sun = getRc67OfficeStatus(new Date("2026-12-13T11:00:00Z"));
  assert.equal(sun.isOpen, false);
  assert.equal(sun.isSundayOnlineOnly, true);
});
