/**
 * @module src/utils/homeExperienceData.ts
 * @description Pure, deterministic domain logic & data for HomePage interactive instruments:
 *  1. Hz-independent exponential damping (`damp`) for 60Hz–240Hz motion parity.
 *  2. Section 4 RF Partner Scale Simulator & Constellation Node Graph (powered by official RF calculateLifeRewards).
 *  3. Section 5 Live 4-Goal Formula Composer (verified productsData IDs, real −25% partner totals & savings).
 * Zero React/DOM/asset dependencies — directly unit-testable via `node:test`.
 */

import { calculateLifeRewards, DEFAULT_USD_TO_RUB_RATE, type PartnershipEconomicsResult } from "./partnershipEconomics";

/**
 * Frame-rate independent exponential smoothing (60Hz / 120Hz / 144Hz / 240Hz parity).
 */
export function damp(current: number, target: number, lambda: number, dtSeconds: number): number {
  const safeDt = Math.max(0, Math.min(dtSeconds, 0.1));
  return current + (target - current) * (1 - Math.exp(-lambda * safeDt));
}

// ============================================================================
// SECTION 4: RF PARTNER SCALE SIMULATOR & CONSTELLATION GRAPH
// ============================================================================

export type PartnerScaleStageId = "personal" | "circle" | "network";

export interface PartnerScalePreset {
  readonly id: PartnerScaleStageId;
  readonly label: string;
  readonly shortLabel: string;
  readonly shortSubtitle: string;
  readonly defaultScale: number;
  readonly minScale: number;
  readonly maxScale: number;
  readonly humanExplanation: string;
  readonly payoutFormat: string;
}

export const PARTNER_SCALE_PRESETS: readonly PartnerScalePreset[] = [
  {
    id: "personal",
    label: "Близкий круг",
    shortLabel: "Семья",
    shortSubtitle: "Вы и 3–5 близких",
    defaultScale: 4,
    minScale: 3,
    maxScale: 24,
    humanExplanation:
      "Вы пользуетесь формулами сами и делитесь партнёрским ID −25% с близким кругом — первые бонусы полностью перекрывают ваш собственный курс.",
    payoutFormat: "Окупаемость личного курса · товарный бонус и скидка −25%",
  },
  {
    id: "circle",
    label: "Круг рекомендаций",
    shortLabel: "Рекомендации",
    shortSubtitle: "10–15 семей и коллег",
    defaultScale: 12,
    minScale: 3,
    maxScale: 24,
    humanExplanation:
      "Включается главный рычаг плана 4Life — 12% со второго уровня: знакомые ваших клиентов заказывают напрямую со склада в Москве, а система начисляет вам процент с оборота.",
    payoutFormat: "Официальный вывод на карту через Самозанятость (НПД 6%) или товарный бонус",
  },
  {
    id: "network",
    label: "Команда по РФ",
    shortLabel: "Команда РФ",
    shortSubtitle: "Устойчивая сеть",
    defaultScale: 22,
    minScale: 3,
    maxScale: 24,
    humanExplanation:
      "Самостоятельные партнёры и клиенты в разных городах России оформляют заказы напрямую через склад и СДЭК, формируя устойчивый ежемесячный оборот на трёх и более уровнях.",
    payoutFormat: "Официальные выплаты на расчётный счёт · Самозанятость или ИП (УСН 6%)",
  },
] as const;

export interface HomePartnerSimulationResult {
  readonly stageId: PartnerScaleStageId;
  readonly scaleValue: number;
  readonly level1Count: number;
  readonly level2Count: number;
  readonly level3Count: number;
  readonly totalActivePeople: number;
  readonly economics: PartnershipEconomicsResult;
  readonly russianRankTitle: string;
  readonly builderBonusNote: string;
  readonly payoutFormat: string;
  readonly humanSummary: string;
}

function mapRankToRussian(rank: PartnershipEconomicsResult["achievedRank"]): string {
  switch (rank) {
    case "Associate":
      return "Базовый старт";
    case "Builder":
      return "Первые рекомендации (Билдер)";
    case "Builder Elite":
      return "Уверенный масштаб (Builder Elite)";
    case "Diamond":
      return "Региональная сеть (Diamond)";
    case "Presidential Diamond":
      return "Федеральный масштаб (Presidential)";
    case "Bronze / Silver International":
    case "Gold / Platinum International":
      return "Международный уровень";
    default:
      return "Партнёр 4Life";
  }
}

/**
 * Pure deterministic projection of RF 4Life partner scale from a single intuitive slider (3..24).
 * Uses official November 2026 Russia & Eurasia Life Rewards Plan rules via `calculateLifeRewards()`.
 */
export function simulateHomePartnerScale(
  rawScale: number,
  usdToRubRate: number = DEFAULT_USD_TO_RUB_RATE,
): HomePartnerSimulationResult {
  const scaleValue = Math.min(24, Math.max(3, Math.round(Number.isFinite(rawScale) ? rawScale : 12)));

  let stageId: PartnerScaleStageId = "personal";
  if (scaleValue >= 17) {
    stageId = "network";
  } else if (scaleValue >= 8) {
    stageId = "circle";
  }

  // Realistic organic geometric growth across 3 levels (100 LP personal + 100 LP active avg):
  // - scale 3..7: L1 = 3..6, L2 = 0..6, L3 = 0 (first Builder Bonus tier $50 unlocks once TV >= 600 LP)
  // - scale 8..16: L1 = 5..8, L2 = 9..18, L3 = 3..14 (Builder Bonus tier $200 unlocks at L2 >= 9)
  // - scale 17..24: L1 = 7..10, L2 = 18..28, L3 = 27..48 (Builder Bonus tier $800 unlocks at L3 >= 27)
  let level1Count: number;
  let level2Count: number;
  let level3Count: number;
  let newOrdersLp: number;

  if (scaleValue <= 7) {
    level1Count = Math.min(6, Math.max(3, scaleValue));
    level2Count = Math.max(0, (scaleValue - 3) * 2);
    level3Count = 0;
    newOrdersLp = 100;
  } else if (scaleValue <= 16) {
    const progress = (scaleValue - 8) / 8; // 0..1
    level1Count = Math.round(5 + progress * 3);
    level2Count = Math.round(9 + progress * 10);
    level3Count = Math.round(4 + progress * 14);
    newOrdersLp = 200;
  } else {
    const progress = (scaleValue - 17) / 7; // 0..1
    level1Count = Math.round(7 + progress * 3);
    level2Count = Math.round(18 + progress * 10);
    level3Count = Math.round(27 + progress * 24);
    newOrdersLp = 300;
  }

  const economics = calculateLifeRewards({
    personalLp: 100,
    newOrdersLp,
    level1Partners: level1Count,
    level2Partners: level2Count,
    level3Partners: level3Count,
    avgPartnerLp: 100,
    usdToRubRate,
  });

  const preset = PARTNER_SCALE_PRESETS.find((p) => p.id === stageId) ?? PARTNER_SCALE_PRESETS[0]!;

  let builderBonusNote = `Сформирована база 1-го уровня (TV ${economics.teamVolumeLp} LP) · при командном объёме от 600 LP включается премия $50 / мес`;
  if (economics.builderBonusTier === 3) {
    builderBonusNote = "Включена максимальная командная премия «Бонус Строителя» — $800 / мес";
  } else if (economics.builderBonusTier === 2) {
    builderBonusNote = "Включена ежемесячная командная премия «Бонус Строителя» — $200 / мес";
  } else if (economics.builderBonusTier === 1) {
    builderBonusNote = "Включена ежемесячная командная премия «Бонус Строителя» — $50 / мес";
  }

  return {
    stageId,
    scaleValue,
    level1Count,
    level2Count,
    level3Count,
    totalActivePeople: level1Count + level2Count + level3Count,
    economics,
    russianRankTitle: mapRankToRussian(economics.achievedRank),
    builderBonusNote,
    payoutFormat: preset.payoutFormat,
    humanSummary: preset.humanExplanation,
  };
}

export interface ConstellationNode {
  readonly id: string;
  readonly ring: 0 | 1 | 2 | 3;
  readonly angle: number;
  readonly radius: number; // normalized 0..1
  readonly parentIndex: number;
  readonly size: number;
}

/**
 * Deterministically builds radial orbital coordinates for the Section 4 Gold Constellation Canvas / SVG.
 * Caps visible outer nodes cleanly so the visual stays architectural and crisp at 144Hz–240Hz.
 */
export function buildConstellationNodes(
  level1Count: number,
  level2Count: number,
  level3Count: number,
): ConstellationNode[] {
  const nodes: ConstellationNode[] = [
    {
      id: "hub-0",
      ring: 0,
      angle: 0,
      radius: 0,
      parentIndex: -1,
      size: 6.5,
    },
  ];

  const l1Visible = Math.min(10, Math.max(0, Math.floor(level1Count)));
  const l2Visible = Math.min(20, Math.max(0, Math.floor(level2Count)));
  const l3Visible = Math.min(28, Math.max(0, Math.floor(level3Count)));

  const l1StartIndex = 1;
  for (let i = 0; i < l1Visible; i++) {
    const angle = (i / Math.max(1, l1Visible)) * Math.PI * 2 - Math.PI / 2;
    nodes.push({
      id: `l1-${i}`,
      ring: 1,
      angle,
      radius: 0.34,
      parentIndex: 0,
      size: 4.2,
    });
  }

  const l2StartIndex = nodes.length;
  for (let i = 0; i < l2Visible; i++) {
    const parentLocal = l1Visible > 0 ? i % l1Visible : 0;
    const baseAngle = (i / Math.max(1, l2Visible)) * Math.PI * 2 - Math.PI / 2 + 0.19;
    nodes.push({
      id: `l2-${i}`,
      ring: 2,
      angle: baseAngle,
      radius: 0.64 + (i % 2 === 0 ? 0.03 : -0.025),
      parentIndex: l1Visible > 0 ? l1StartIndex + parentLocal : 0,
      size: 3.1,
    });
  }

  for (let i = 0; i < l3Visible; i++) {
    const parentLocal = l2Visible > 0 ? i % l2Visible : 0;
    const baseAngle = (i / Math.max(1, l3Visible)) * Math.PI * 2 - Math.PI / 2 + 0.09;
    nodes.push({
      id: `l3-${i}`,
      ring: 3,
      angle: baseAngle,
      radius: 0.9 + (i % 3 === 0 ? 0.035 : -0.02),
      parentIndex: l2Visible > 0 ? l2StartIndex + parentLocal : 0,
      size: 2.3,
    });
  }

  return nodes;
}

// ============================================================================
// SECTION 5: LIVE 4-GOAL FORMULA COMPOSER
// ============================================================================

export type HomeGoalId = "immunity" | "energy" | "cardio" | "recovery";

export interface GoalBottleDetail {
  readonly roleLabel: string;
  readonly coreSpec: string;
}

export interface HomeGoalSpec {
  readonly id: HomeGoalId;
  readonly index: string;
  readonly tabLabel: string;
  readonly headline: string;
  readonly rationale: string;
  readonly dailyRhythm: string;
  readonly productIds: readonly [string, string];
  readonly bottleDetails: readonly [GoalBottleDetail, GoalBottleDetail];
}

export const HOME_GOAL_SPECS: readonly HomeGoalSpec[] = [
  {
    id: "immunity",
    index: "01",
    tabLabel: "Иммунитет и сезон",
    headline: "Базовое обучение и резерв иммунитета",
    rationale:
      "Трай-Фактор обучает иммунные клетки вовремя распознавать угрозы, а Трансфер Фактор Плюс с цинком и экстрактами адаптогенных грибов многократно усиливает защитный резерв в сезон простуд.",
    dailyRhythm: "Курс на 30 дней · утро и день во время еды",
    productIds: ["tf-trifactor", "tf-plus"],
    bottleDetails: [
      { roleLabel: "01 · Базовое обучение", coreSpec: "300 мг пептидов молозива и желтка" },
      { roleLabel: "02 · Усиление отклика", coreSpec: "Трай-Фактор + цинк и грибные экстракты" },
    ],
  },
  {
    id: "energy",
    index: "02",
    tabLabel: "Энергия и стресс",
    headline: "Устойчивость к стрессу и ясность в течение дня",
    rationale:
      "Ренуво с экстрактами зелёного чая, куркумы, брокколи, цинком и Трай-Фактором ускоряет клеточное восстановление при высоком темпе жизни, а порционные стики Энерджи Гоу Стикс поддерживают ровную энергию и ментальный фокус.",
    dailyRhythm: "Курс на 30 дней · адаптация утром и тонус днём",
    productIds: ["renuvo", "energy-go-stix"],
    bottleDetails: [
      { roleLabel: "01 · Клеточная адаптация", coreSpec: "Трай-Фактор + зелёный чай, куркума и цинк" },
      { roleLabel: "02 · Ровный тонус", coreSpec: "Йерба мате, гуарана, таурин и L-аргинин" },
    ],
  },
  {
    id: "cardio",
    index: "03",
    tabLabel: "Сердце и тонус",
    headline: "Поддержка сердца, сосудов и клеточного тонуса",
    rationale:
      "Кардио объединяет целевые пептиды ОвоФактор, коэнзим Q10, магний и ресвератрол для питания сердечной мышцы и тонуса сосудов, а гель РиоВида Бёрст из ягод асаи и граната защищает клетки от окислительного стресса.",
    dailyRhythm: "Курс на 15–30 дней · защита сосудов и антиоксиданты",
    productIds: ["cardio", "riovida-burst"],
    bottleDetails: [
      { roleLabel: "01 · Сосуды и сердце", coreSpec: "ОвоФактор + коэнзим Q10, магний и ресвератрол" },
      { roleLabel: "02 · Антиоксиданты", coreSpec: "Трай-Фактор + экстракты асаи, граната и бузины" },
    ],
  },
  {
    id: "recovery",
    index: "04",
    tabLabel: "Спорт и ресурс",
    headline: "Быстрый синтез мышц и глубокое восстановление",
    rationale:
      "Гидролизованный сывороточный и яичный пептидный протеин ПРО-ТФ питает мышцы аминокислотами BCAA и поддерживает иммунитет на пике нагрузок, а адаптогены Ренуво ускоряют регенерацию тканей и возвращают силовой тонус.",
    dailyRhythm: "Курс на 30 дней · после тренировок и для восстановления",
    productIds: ["protf-vanilla", "renuvo"],
    bottleDetails: [
      { roleLabel: "01 · Синтез и аминокислоты", coreSpec: "Гидролизованный протеин + 600 мг Трай-Фактор" },
      { roleLabel: "02 · Глубокое восстановление", coreSpec: "Трай-Фактор + куркума, брокколи и цинк" },
    ],
  },
] as const;

export interface GoalCatalogItemLike {
  readonly id: string;
  readonly name: string;
  readonly priceRub: number;
  readonly lp: number;
}

export interface GoalBundleSummary<T extends GoalCatalogItemLike> {
  readonly spec: HomeGoalSpec;
  readonly products: readonly T[];
  readonly partnerTotalRub: number;
  readonly estimatedRetailRub: number;
  readonly savingsRub: number;
  readonly totalLp: number;
  readonly loyaltyBenefitNote: string;
}

function estimateRetailRound50(partnerPriceRub: number): number {
  if (!Number.isFinite(partnerPriceRub) || partnerPriceRub <= 0) return 0;
  return Math.round(partnerPriceRub / 0.75 / 50) * 50;
}

/**
 * Resolves a verified 2-product bundle from the catalog with exact partner −25% totals
 * and plain-Russian savings explanation (zero opaque acronyms).
 */
export function resolveGoalBundleSummary<T extends GoalCatalogItemLike>(
  goalId: HomeGoalId,
  catalog: readonly T[],
): GoalBundleSummary<T> {
  const spec = HOME_GOAL_SPECS.find((g) => g.id === goalId) ?? HOME_GOAL_SPECS[0]!;
  const matched = spec.productIds
    .map((id) => catalog.find((item) => item.id === id))
    .filter((item): item is T => item !== undefined);

  const partnerTotalRub = matched.reduce((sum, item) => sum + item.priceRub, 0);
  const estimatedRetailRub = matched.reduce((sum, item) => sum + estimateRetailRound50(item.priceRub), 0);
  const savingsRub = Math.max(0, estimatedRetailRub - partnerTotalRub);
  const totalLp = matched.reduce((sum, item) => sum + item.lp, 0);

  let loyaltyBenefitNote = "Прямой заказ со склада в Москве по партнёрскому ID 12299550";
  if (totalLp >= 125) {
    loyaltyBenefitNote =
      "Объём связки открывает возврат 10–15% бонусными баллами и бесплатный Продукт месяца";
  } else if (totalLp >= 50) {
    loyaltyBenefitNote =
      "Объём связки открывает возврат 10–15% бонусными баллами на следующие заказы";
  }

  return {
    spec,
    products: matched,
    partnerTotalRub,
    estimatedRetailRub,
    savingsRub,
    totalLp,
    loyaltyBenefitNote,
  };
}

// ============================================================================
// SANDBOX SECTION 4: 2-CLICK CHAIN REACTION SIMULATOR (3/5/8 × 2/3/4)
// ============================================================================

export type ChainReactionL1 = 3 | 5 | 8;
export type ChainReactionDup = 2 | 3 | 4;

export interface ChainReactionResult {
  readonly l1Count: ChainReactionL1;
  readonly dupFactor: ChainReactionDup;
  readonly l2Count: number;
  readonly l3Count: number;
  readonly totalFamilies: number;
  readonly circle1Rub: number;
  readonly circle2Rub: number;
  readonly circle3AndBonusRub: number;
  readonly circle1Ratio: number;
  readonly circle2Ratio: number;
  readonly circle3Ratio: number;
  readonly totalEstimatedUsd: number;
  readonly totalEstimatedRub: number;
  readonly builderBonusUsd: number;
  readonly builderBonusRub: number;
  readonly economics: PartnershipEconomicsResult;
}

/**
 * Pure 2-click geometric recommendation projection powered by official 4Life EAEU ©2026 Life Rewards.
 * Shows how a modest first circle (3 / 5 / 8 families) multiplies through the 12% second level
 * and third level + Builder Bonus ($50 / $200 / $800).
 */
export function calculateChainReaction(
  l1Count: ChainReactionL1,
  dupFactor: ChainReactionDup,
  usdToRubRate: number = DEFAULT_USD_TO_RUB_RATE,
): ChainReactionResult {
  const l2Count = l1Count * dupFactor;
  const l3Count = l2Count * dupFactor;
  const totalFamilies = l1Count + l2Count + l3Count;

  const economics = calculateLifeRewards({
    personalLp: 125,
    newOrdersLp: l1Count * 50,
    level1Partners: l1Count,
    level2Partners: l2Count,
    level3Partners: l3Count,
    avgPartnerLp: 100,
    usdToRubRate,
  });

  const circle1Rub = Math.round((economics.rapidRewardsUsd + economics.level1IncomeUsd) * usdToRubRate);
  const circle2Rub = Math.round(economics.level2IncomeUsd * usdToRubRate);
  const circle3AndBonusRub = Math.round(
    (economics.level3IncomeUsd + economics.builderBonusUsd + economics.personalCashbackUsd) * usdToRubRate,
  );
  const builderBonusRub = Math.round(economics.builderBonusUsd * usdToRubRate);

  const maxCircleRub = Math.max(1, circle1Rub, circle2Rub, circle3AndBonusRub);
  const clampRatio = (value: number) =>
    Math.min(1, Math.max(0.08, Number((value / maxCircleRub).toFixed(3))));

  return {
    l1Count,
    dupFactor,
    l2Count,
    l3Count,
    totalFamilies,
    circle1Rub,
    circle2Rub,
    circle3AndBonusRub,
    circle1Ratio: clampRatio(circle1Rub),
    circle2Ratio: clampRatio(circle2Rub),
    circle3Ratio: clampRatio(circle3AndBonusRub),
    totalEstimatedUsd: economics.totalEstimatedUsd,
    totalEstimatedRub: economics.totalEstimatedRub,
    builderBonusUsd: economics.builderBonusUsd,
    builderBonusRub,
    economics,
  };
}
