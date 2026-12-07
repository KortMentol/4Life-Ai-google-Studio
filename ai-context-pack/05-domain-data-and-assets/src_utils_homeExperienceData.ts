/**
 * @module src/utils/homeExperienceData.ts
 * @description Pure, deterministic domain logic & data for HomePage interactive instruments:
 *  1. Hz-independent exponential damping (`damp`) for 60Hz–240Hz motion parity.
 *  2. Section 5 Live 4-Goal Formula Composer (verified productsData IDs, real −25% partner totals & savings).
 * Zero React/DOM/asset dependencies — directly unit-testable via `node:test`.
 */

/**
 * Frame-rate independent exponential smoothing (60Hz / 120Hz / 144Hz / 240Hz parity).
 */
export function damp(current: number, target: number, lambda: number, dtSeconds: number): number {
  const safeDt = Math.max(0, Math.min(dtSeconds, 0.1));
  return current + (target - current) * (1 - Math.exp(-lambda * safeDt));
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

