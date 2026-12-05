/**
 * @module src/pages/PartnershipPage.tsx
 * @description Clean-slate 7-Chapter Swiss Editorial Monograph (`/partnership`) in
 * 90% Clinical Obsidian (#03050a) + 8% Editorial Gold (#C9A659) + Warm Cream (#F0EDE8).
 * ZERO cyan anywhere on this page. Preserves desktop right-edge `ChapterNav` (no `<Ticker />`).
 *
 * Chapters:
 *  01 #horizon   — Cinema Hero (`part-hero-gold-horizon.webp`) + 4 EAEU baseline coordinates.
 *  02 #economics — Interactive `data-distribution-bar` (4Life 36%/64% vs Retail 25%/75%) + LP anatomy.
 *  03 #streams   — 4 Income Streams + Interactive Enroller vs Sponsor bench + `part-streams-atrium.webp`.
 *  04 #simulator — `<GrowthModelSimulator />` (pure Gold/Obsidian/Cream).
 *  05 #payouts   — Unified cloud DB + 3 legal RF payout formats (РЦ 67 / НПД 6% / ИП 6%) + ПК vs Партнёр.
 *  06 #ranks     — 3 core rules + 6-echelon tabs (`data-rank-tab`) covering all 15 official EAEU 2026
 *                  rank passports (`data-rank-passport`) + Fast Start up to 2 012 500 ₽ + `part-ranks-monolith.webp`.
 *  07 #dialogue  — Direct dialogue with Alexander Toshchev (`Builder Elite`, ID 12299550) + mandatory disclosures.
 */

import heroGoldHorizonImg from "@/assets/images/part-hero-gold-horizon.webp";
import ranksMonolithImg from "@/assets/images/part-ranks-monolith.webp";
import streamsAtriumImg from "@/assets/images/part-streams-atrium.webp";
import { GrowthModelSimulator } from "@/components/sections/Partnership/GrowthModelSimulator";
import { getPalette } from "@/components/sections/PartnershipSection/constants";
import ChapterNav, { type NavChapterItem } from "@/components/sections/PartnershipSection/ui/ChapterNav";
import { PageEntrance } from "@/components/transitions/PageEntrance";
import { AtmosphericBackdrop, Button, ParallaxImage } from "@/components/ui";
import { usePerformanceTier } from "@/hooks";
import { SEO } from "@/seo/SEO";
import { siteConfig } from "@/site-config/site";
import { Icons } from "@/utils/icons";
import React, { useEffect, useMemo, useRef, useState } from "react";

const PAGE_CHAPTERS: readonly NavChapterItem[] = [
  { id: "horizon", label: "01 Горизонт" },
  { id: "economics", label: "02 Экономика" },
  { id: "streams", label: "03 Механика" },
  { id: "simulator", label: "04 Расчёт" },
  { id: "payouts", label: "05 Выплаты РФ" },
  { id: "ranks", label: "06 Уровни" },
  { id: "dialogue", label: "07 Диалог" },
] as const;

const HORIZON_COORDINATES = [
  { value: "70+ стран", label: "Единый ID и глобальный учёт оборота" },
  { value: "До 64% LP", label: "Возвращается партнёрам в выплаты" },
  { value: "НПД / ИП 6%", label: "Вывод на карту РФ с 1-го месяца" },
  { value: "2 012 500 ₽", label: "Премия ускорения Fast Start (12 мес.)" },
] as const;

const INCOME_STREAMS = [
  {
    index: "01",
    title: "Быстрый старт · 25%",
    code: "RAPID REWARDS",
    summary:
      "25% от объёма первых заказов лично приглашённых участников в первый календарный месяц (12% со 2-го уровня новых заказов и 5% с 3-го).",
    nuance:
      "Без «мёртвой паузы»: если новый участник оформит второй заказ в том же календарном месяце, вознаграждение также начисляется.",
  },
  {
    index: "02",
    title: "Личный избыток · 20%",
    code: "ПРАВИЛО ИЛИ / ИЛИ",
    summary:
      "При личном объёме свыше 100 LP в месяц разница сверх 100 LP может возвращаться 20% живыми деньгами на комиссионный счёт.",
    nuance:
      "Участник сам выбирает режим для избытка: либо денежный возврат 20%, либо накопление Баллов Лояльности (10–15% БЛ, 1 БЛ = 1 LP).",
  },
  {
    index: "03",
    title: "Команда и глубина",
    code: "2% · 12% · 5% + GEN 4–10",
    summary:
      "Повторные заказы с 2-го месяца: 2% с 1-го уровня, 12% со 2-го (ключевой множитель плана) и 5% с 3-го уровня.",
    nuance:
      "С ранга 04 Даймонд открывается бесконечность поколений: Gen 4 (6% / 8% / 12%), Gen 5–6 (3%) и Gen 7–10 (2%) + мировые пулы.",
  },
  {
    index: "04",
    title: "Бонус Строителя",
    code: "$50 · $200 · $800 / МЕС",
    summary:
      "Фиксированная ежемесячная премия за системную структуру 3×3: личные ≥ 100 LP по Лояльности, ≥ 3 активных в L1 и командный объём TV ≥ 600 LP.",
    nuance:
      "Выплачивается высшая достигнутая ступень месяца ($50 за 1-й уровень, $200 за 9 партнёров L2 или $800 за 27 партнёров L3).",
  },
] as const;

interface RankPassport {
  readonly code: string;
  readonly name: string;
  readonly l3v: string;
  readonly ov: string;
  readonly personalL1: string;
  readonly legsRule: string;
  readonly depthRates: string;
  readonly fastStartBonus: string;
}

interface RankEchelonGroup {
  readonly id: string;
  readonly tabLabel: string;
  readonly subtitle: string;
  readonly ranks: readonly RankPassport[];
}

const RANK_ECHELONS: readonly RankEchelonGroup[] = [
  {
    id: "start",
    tabLabel: "01–03 · Старт",
    subtitle: "Базовая квалификация, скидка −25% и первые три уровня выплат",
    ranks: [
      {
        code: "01",
        name: "Ассошиэйт",
        l3v: "Личный ≥ 100 LP",
        ov: "Без порога OV",
        personalL1: "1 активный (≥ 100 LP)",
        legsRule: "Личная рекомендация",
        depthRates: "L1 2% · L2 12% (повторные) · Rapid 25%",
        fastStartBonus: "Базовый вход в план Life Rewards",
      },
      {
        code: "02",
        name: "Билдер",
        l3v: "Личный ≥ 100 LP",
        ov: "Без порога OV",
        personalL1: "3 активных (≥ 100 LP)",
        legsRule: "3 активных в 1-й линии",
        depthRates: "L1 2% · L2 12% · L3 5% + Бонус Строителя $50 (при TV ≥ 600 LP)",
        fastStartBonus: "12 500 ₽ (при достижении в 1–2 мес.)",
      },
      {
        code: "03",
        name: "Билдер Элит",
        l3v: "L3V ≥ 1 500 LP",
        ov: "Без порога OV",
        personalL1: "3 активных (≥ 100 LP)",
        legsRule: "Устойчивый объём трёх уровней",
        depthRates: "L1 2% · L2 12% · L3 5% + Бонус Строителя до $200",
        fastStartBonus: "25 000 ₽ (при достижении в 1–3 мес.)",
      },
    ],
  },
  {
    id: "diamond",
    tabLabel: "04–05 · Даймонд",
    subtitle: "Открытие 4-го поколения (Gen 4 Infinity) и системного лидерского дохода",
    ranks: [
      {
        code: "04",
        name: "Даймонд",
        l3v: "L3V ≥ 3 000 LP",
        ov: "Без порога OV",
        personalL1: "6 активных (≥ 100 LP)",
        legsRule: "Личная ширина от 6 активных",
        depthRates: "L1 2% · L2 12% · L3 5% · Gen 4 = 6%",
        fastStartBonus: "50 000 ₽ (в 1–4 мес.)",
      },
      {
        code: "05",
        name: "Даймонд Элит",
        l3v: "L3V ≥ 5 000 LP",
        ov: "Без порога OV",
        personalL1: "6 активных (≥ 100 LP)",
        legsRule: "2 ветки от ранга Билдер Элит",
        depthRates: "L1 2% · L2 12% · L3 5% · Gen 4 = 8%",
        fastStartBonus: "75 000 ₽ (в 1–5 мес.)",
      },
    ],
  },
  {
    id: "presidential",
    tabLabel: "06–07 · Президент",
    subtitle: "Полная ставка 12% в 4-м поколении, выход на Gen 5–6 и пулы лидерства",
    ranks: [
      {
        code: "06",
        name: "Президент",
        l3v: "L3V ≥ 10 000 LP",
        ov: "Без порога OV",
        personalL1: "8 активных (≥ 100 LP)",
        legsRule: "2 ветки от ранга Даймонд",
        depthRates: "Gen 4 = 12% · Gen 5 = 3% · Leadership Pool (1 доля)",
        fastStartBonus: "150 000 ₽ (в 1–6 мес.)",
      },
      {
        code: "07",
        name: "Президент Элит",
        l3v: "L3V ≥ 15 000 LP",
        ov: "Без порога OV",
        personalL1: "8 активных (≥ 100 LP)",
        legsRule: "2 ветки от ранга Даймонд Элит",
        depthRates: "Gen 4 = 12% · Gen 5 = 3% · Leadership Pool (2 доли)",
        fastStartBonus: "200 000 ₽ (в 1–7 мес.)",
      },
    ],
  },
  {
    id: "bronze",
    tabLabel: "08–09 · Бронза",
    subtitle: "Международный уровень: учёт всего организационного объёма (OV) и Premier Pool",
    ranks: [
      {
        code: "08",
        name: "Бронза",
        l3v: "L3V ≥ 20 000 LP",
        ov: "OV ≥ 50 000 LP",
        personalL1: "10 активных (≥ 100 LP)",
        legsRule: "2 ветки Президент (макс. 60% OV в одной)",
        depthRates: "Gen 4 = 12% · Gen 5–6 = 3% · Premier Pool (1 доля) + Leadership Pool",
        fastStartBonus: "300 000 ₽ (в 1–9 мес.)",
      },
      {
        code: "09",
        name: "Бронза Элит",
        l3v: "L3V ≥ 20 000 LP",
        ov: "OV ≥ 75 000 LP",
        personalL1: "10 активных (≥ 100 LP)",
        legsRule: "2 ветки Президент Элит",
        depthRates: "Gen 4 = 12% · Gen 5–6 = 3% · Premier Pool (2 доли) + Leadership Pool",
        fastStartBonus: "400 000 ₽ (в 1–10 мес.)",
      },
    ],
  },
  {
    id: "silver",
    tabLabel: "10–11 · Сильвер",
    subtitle: "Открытие 7–8 поколений глубины (Gen 7–8 = 2%) и кратных долей Premier Pool",
    ranks: [
      {
        code: "10",
        name: "Сильвер",
        l3v: "L3V ≥ 20 000 LP",
        ov: "OV ≥ 125 000 LP",
        personalL1: "10 активных (≥ 100 LP)",
        legsRule: "3 ветки Президент",
        depthRates: "Gen 4 = 12% · Gen 5–6 = 3% · Gen 7 = 2% · Premier Pool (4 доли)",
        fastStartBonus: "800 000 ₽ (суммарно Fast Start до 2 012 500 ₽ за 12 мес.)",
      },
      {
        code: "11",
        name: "Сильвер Элит",
        l3v: "L3V ≥ 20 000 LP",
        ov: "OV ≥ 175 000 LP",
        personalL1: "10 активных (≥ 100 LP)",
        legsRule: "3 ветки Бронза",
        depthRates: "Gen 4 = 12% · Gen 5–6 = 3% · Gen 7–8 = 2% · Premier Pool (6 долей)",
        fastStartBonus: "Участие в международных президентских советах",
      },
    ],
  },
  {
    id: "gold-platinum",
    tabLabel: "12–15 · Голд и Платина",
    subtitle: "Высшие мировые эшелоны: 10 поколений вглубь, Premier Pool (2%) и Platinum Pool (1%)",
    ranks: [
      {
        code: "12",
        name: "Голд",
        l3v: "L3V ≥ 20 000 LP",
        ov: "OV ≥ 250 000 LP",
        personalL1: "12 активных (≥ 100 LP)",
        legsRule: "3 ветки Бронза Элит",
        depthRates: "Gen 4 = 12% · Gen 5–6 = 3% · Gen 7–9 = 2% · Premier Pool (8 долей)",
        fastStartBonus: "Международное участие в распределении 2% мирового LP",
      },
      {
        code: "13",
        name: "Голд Элит",
        l3v: "L3V ≥ 20 000 LP",
        ov: "OV ≥ 500 000 LP",
        personalL1: "12 активных (≥ 100 LP)",
        legsRule: "3 ветки Сильвер",
        depthRates: "Gen 4 = 12% · Gen 5–6 = 3% · Gen 7–10 = 2% · Premier Pool (16 долей)",
        fastStartBonus: "Расширенные доли мирового Premier Pool",
      },
      {
        code: "14",
        name: "Платина",
        l3v: "L3V ≥ 20 000 LP",
        ov: "OV ≥ 1 000 000 LP",
        personalL1: "12 активных (≥ 100 LP)",
        legsRule: "3 ветки Голд",
        depthRates: "Полная глубина Gen 4–10 + Premier Pool (24 доли) + Platinum Pool (1 доля, 1% мир. LP)",
        fastStartBonus: "Высший совет партнёров 4Life Research",
      },
      {
        code: "15",
        name: "Платина Элит",
        l3v: "L3V ≥ 20 000 LP",
        ov: "OV ≥ 2 000 000 LP",
        personalL1: "12 активных (≥ 100 LP)",
        legsRule: "3 ветки Голд Элит",
        depthRates: "Максимум плана: Gen 4–10 + Premier Pool (32 доли) + Platinum Pool (2 доли)",
        fastStartBonus: "Максимальное долевое участие в глобальном обороте 4Life",
      },
    ],
  },
] as const;

const PartnershipPage: React.FC = () => {
  const tier = usePerformanceTier();
  const palette = useMemo(() => getPalette(), []);

  const [activeChapter, setActiveChapter] = useState<number>(0);
  const [distributionMode, setDistributionMode] = useState<"4life" | "retail">("4life");
  const [placementMode, setPlacementMode] = useState<"width" | "lever12">("lever12");
  const [activeEchelonId, setActiveEchelonId] = useState<string>("start");

  const ref0 = useRef<HTMLElement>(null);
  const ref1 = useRef<HTMLElement>(null);
  const ref2 = useRef<HTMLElement>(null);
  const ref3 = useRef<HTMLElement>(null);
  const ref4 = useRef<HTMLElement>(null);
  const ref5 = useRef<HTMLElement>(null);
  const ref6 = useRef<HTMLElement>(null);

  const chapterRefs = useMemo(
    () => [ref0, ref1, ref2, ref3, ref4, ref5, ref6],
    [],
  );

  useEffect(() => {
    const elements = chapterRefs
      .map((r) => r.current)
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = elements.indexOf(entry.target as HTMLElement);
            if (idx !== -1) setActiveChapter(idx);
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.01 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chapterRefs]);

  const activeEchelon =
    RANK_ECHELONS.find((g) => g.id === activeEchelonId) ?? RANK_ECHELONS[0]!;

  return (
    <div className="relative min-h-screen bg-[#03050a] text-[#F0EDE8] overflow-x-clip">
      <AtmosphericBackdrop variant="gold" />

      <SEO
        title="Партнёрство 4Life в России — План Life Rewards, 15 рангов ЕАЭС и вывод НПД 6%"
        description="Полный разбор партнёрской модели 4Life в России и Евразии 2026: 64% в выплаты, 2%/12%/5% и Gen 4–10, стратегия Инроллер/Спонсор, 15 рангов, Fast Start до 2 012 500 ₽ и официальный вывод через НПД 6% и ИП."
        path="/partnership"
      />

      {/* Right Desktop Liquid-Gold Chapter Navigation Rail */}
      <ChapterNav
        active={activeChapter}
        tier={tier}
        palette={palette}
        visible
        chapters={PAGE_CHAPTERS}
        chapterRefs={chapterRefs}
        onSelectChapter={setActiveChapter}
      />

      {/* ================================================================
          CHAPTER 01: ГОРИЗОНТ (CINEMA HERO + 4 EAEU COORDINATES)
          ================================================================ */}
      <section
        ref={ref0}
        id="horizon"
        className="relative z-10 min-h-[86svh] flex items-end pt-36 pb-16 md:pb-24 overflow-hidden"
      >
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <img
            src={heroGoldHorizonImg}
            alt="Архитектурный горизонт в сумерках с золотым отражением на спокойной воде"
            width={1920}
            height={1080}
            {...({ fetchpriority: "high" } as Record<string, string>)}
            decoding="async"
            className="w-full h-full object-cover object-center opacity-55"
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(3,5,10,0.68) 0%, rgba(3,5,10,0.34) 45%, rgba(3,5,10,0.95) 92%, #03050a 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 66% 52% at 24% 48%, rgba(201,166,89,0.14), transparent 72%)",
            }}
          />
        </div>

        <PageEntrance className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-8 lg:pr-24 space-y-12">
          <div className="max-w-4xl space-y-6">
            <div data-entrance="badge" className="flex items-center gap-3">
              <span className="w-8 h-px bg-[#C9A659]" aria-hidden="true" />
              <span className="typography-label text-[#C9A659]">
                01 · Партнёрская монография 4Life ЕАЭС
              </span>
            </div>

            <div data-entrance="title">
              <h1 className="typography-h1 text-[#F0EDE8] leading-[1.05] text-balance">
                Дело, которое растёт{" "}
                <span className="typography-editorial-italic font-normal text-[#C9A659] block sm:inline">
                  из живого результата и точных цифр
                </span>
              </h1>
            </div>

            <div data-entrance="lead" className="max-w-2xl">
              <p className="typography-lead text-[#F0EDE8]/75 text-pretty">
                Ниже — полная и честная экономика Life Rewards в России и Евразии: откуда
                берётся 64% фонда выплат, как работает рычаг 12% со второго круга, все 15
                официальных рангов и порядок вывода денег на карту РФ.
              </p>
            </div>
          </div>

          <div
            data-entrance="buttons"
            className="pt-8 border-t border-white/[0.12] grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8"
          >
            {HORIZON_COORDINATES.map((coord) => (
              <div key={coord.value} className="space-y-1">
                <span className="font-heading text-2xl sm:text-3xl font-light text-[#C9A659] tabular-nums block">
                  {coord.value}
                </span>
                <span className="text-xs text-[#F0EDE8]/60 leading-snug block">
                  {coord.label}
                </span>
              </div>
            ))}
          </div>
        </PageEntrance>
      </section>

      {/* ================================================================
          CHAPTER 02: ЭКОНОМИКА (DISTRIBUTION BAR + LP ANATOMY)
          ================================================================ */}
      <section
        ref={ref1}
        id="economics"
        className="relative z-10 py-20 md:py-32 border-t border-white/[0.08]"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:pr-24 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-4">
              <span className="typography-label text-[#C9A659] block">
                02 · Откуда берутся деньги в системе
              </span>
              <h2 className="typography-h2 text-[#F0EDE8] text-balance">
                Не наценка на воздух, а перераспределение{" "}
                <span className="text-[#C9A659]">рекламного и сетевого бюджета</span>
              </h2>
            </div>
            <p className="lg:col-span-5 typography-body text-[#F0EDE8]/65 text-pretty">
              В традиционной торговле вы платите за полки, дистрибьюторов и рекламу. 4Life
              направляет эту долю обратно участникам, которые лично рекомендуют формулы.
            </p>
          </div>

          {/* Interactive Distribution Comparison Bar */}
          <div
            data-distribution-bar
            className="border-y border-white/[0.12] py-8 md:py-10 space-y-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="typography-mono text-[11px] uppercase tracking-[0.2em] text-[#F0EDE8]/55">
                Структура цены 100%
              </span>
              <div role="tablist" aria-label="Сравнение моделей дистрибуции" className="flex gap-2">
                <button
                  type="button"
                  role="tab"
                  aria-selected={distributionMode === "4life"}
                  onClick={() => setDistributionMode("4life")}
                  className={`px-4 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    distributionMode === "4life"
                      ? "bg-[#C9A659]/18 border-[#C9A659] text-[#F0EDE8]"
                      : "bg-transparent border-white/[0.12] text-[#F0EDE8]/55 hover:text-[#F0EDE8]"
                  }`}
                >
                  Модель 4Life (36% / 64%)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={distributionMode === "retail"}
                  onClick={() => setDistributionMode("retail")}
                  className={`px-4 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    distributionMode === "retail"
                      ? "bg-white/[0.1] border-white/40 text-[#F0EDE8]"
                      : "bg-transparent border-white/[0.12] text-[#F0EDE8]/55 hover:text-[#F0EDE8]"
                  }`}
                >
                  Обычная розница (25% / 75%)
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="h-3 w-full bg-white/[0.06] overflow-hidden flex rounded-full">
                <div
                  className="h-full bg-[#F0EDE8]/45 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{ width: distributionMode === "4life" ? "36%" : "25%" }}
                />
                <div
                  className={`h-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    distributionMode === "4life"
                      ? "bg-gradient-to-r from-[#B9974A] to-[#F0EDE8]"
                      : "bg-white/15"
                  }`}
                  style={{ width: distributionMode === "4life" ? "64%" : "75%" }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div>
                  <span className="typography-mono text-xs text-[#F0EDE8] tabular-nums block mb-1">
                    {distributionMode === "4life"
                      ? "36% — Завод NSF cGMP в Юте, R&D и логистика"
                      : "25% — Производство и сырьё"}
                  </span>
                  <p className="text-xs text-[#F0EDE8]/55 leading-relaxed">
                    {distributionMode === "4life"
                      ? "Собственные лаборатории в Сэнди, завод в Виньярде, сертификация ЕАЭС и склад в Москве."
                      : "Меньшая часть финальной цены на полке уходит в сам состав и контроль качества."}
                  </p>
                </div>
                <div>
                  <span
                    className={`typography-mono text-xs tabular-nums block mb-1 ${
                      distributionMode === "4life" ? "text-[#C9A659]" : "text-[#F0EDE8]/65"
                    }`}
                  >
                    {distributionMode === "4life"
                      ? "64% — Фонд выплат партнёрам и клиентам"
                      : "75% — Торговые сети, оптовики и реклама"}
                  </span>
                  <p className="text-xs text-[#F0EDE8]/55 leading-relaxed">
                    {distributionMode === "4life"
                      ? "Возвращается через −25% скидку, Баллы Лояльности, Rapid Rewards, L1–L3, Gen 4–10 и мировые пулы."
                      : "Эти деньги безвозвратно уходят посредникам, рекламным агентствам и аренде витрин."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Plain-Russian Anatomy of LP */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2">
            <div className="space-y-2">
              <span className="typography-mono text-[11px] uppercase tracking-[0.18em] text-[#C9A659] block">
                Пример на 1 баночке
              </span>
              <p className="font-heading text-3xl font-light text-[#F0EDE8] tabular-nums">
                4 850 ₽ = 40 LP
              </p>
              <p className="text-xs text-[#F0EDE8]/60 leading-relaxed">
                Трай-Фактор Формула на складе РЦ 67 стоит 4 850 ₽ и приносит ровно 40 баллов LP в оборот.
              </p>
            </div>
            <div className="space-y-2">
              <span className="typography-mono text-[11px] uppercase tracking-[0.18em] text-[#C9A659] block">
                Расчётная единица
              </span>
              <p className="font-heading text-3xl font-light text-[#F0EDE8] tabular-nums">
                1 LP ≈ $1 базы
              </p>
              <p className="text-xs text-[#F0EDE8]/60 leading-relaxed">
                Все проценты плана (25%, 2%, 12%, 5%, 6–12%) считаются от LP, а затем переводятся в рубли по внутреннему курсу компании.
              </p>
            </div>
            <div className="space-y-2">
              <span className="typography-mono text-[11px] uppercase tracking-[0.18em] text-[#C9A659] block">
                Зачем нужны LP
              </span>
              <p className="font-heading text-3xl font-light text-[#F0EDE8]">
                Единый стандарт
              </p>
              <p className="text-xs text-[#F0EDE8]/60 leading-relaxed">
                Если ваш знакомый сделал заказ в Казахстане, Армении или Германии — баллы LP мгновенно суммируются с вашим российским оборотом.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          CHAPTER 03: МЕХАНИКА (4 STREAMS + ENROLLER/SPONSOR BENCH)
          ================================================================ */}
      <section
        ref={ref2}
        id="streams"
        className="relative z-10 py-20 md:py-32 border-t border-white/[0.08]"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:pr-24 space-y-16">
          <div className="max-w-3xl space-y-4">
            <span className="typography-label text-[#C9A659] block">
              03 · Архитектура выплат Life Rewards
            </span>
            <h2 className="typography-h2 text-[#F0EDE8] text-balance">
              Четыре потока дохода и{" "}
              <span className="text-[#C9A659]">стратегия расстановки команды</span>
            </h2>
          </div>

          {/* 4 Boxless Streams */}
          <div className="border-y border-white/[0.12] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-white/[0.1]">
            {INCOME_STREAMS.map((stream) => (
              <article
                key={stream.index}
                className="py-8 md:px-6 first:md:pl-0 last:md:pr-0 flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="typography-mono text-xs text-[#C9A659] tabular-nums">
                      {stream.index}
                    </span>
                    <span className="typography-mono text-[10px] tracking-[0.16em] text-[#F0EDE8]/45">
                      {stream.code}
                    </span>
                  </div>
                  <h3 className="font-heading text-xl font-medium text-[#F0EDE8]">
                    {stream.title}
                  </h3>
                  <p className="text-sm text-[#F0EDE8]/75 leading-relaxed text-pretty">
                    {stream.summary}
                  </p>
                </div>
                <p className="text-xs text-[#F0EDE8]/50 pt-4 border-t border-white/[0.08] leading-relaxed">
                  {stream.nuance}
                </p>
              </article>
            ))}
          </div>

          {/* Interactive Enroller vs Sponsor Strategy Bench */}
          <div
            data-enroller-sponsor-bench
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
          >
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-3">
                <span className="typography-mono text-[11px] uppercase tracking-[0.2em] text-[#C9A659] block">
                  Инженерный рычаг плана · Инроллер vs Спонсор
                </span>
                <h3 className="typography-h3 text-[#F0EDE8] leading-snug">
                  Как получать 12% вместо 2% на повторных заказах и помогать партнёрам расти
                </h3>
                <p className="text-sm text-[#F0EDE8]/65 leading-relaxed text-pretty">
                  В 4Life разделены две роли: <strong>Инроллер</strong> (кто лично пригласил человека —
                  получает 25% Rapid Rewards и зачёт для своего ранга) и <strong>Спонсор</strong>{" "}
                  (над кем человек расположен в дереве расчёта уровней).
                </p>
              </div>

              <div role="tablist" aria-label="Стратегия размещения" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  role="tab"
                  data-placement-mode="width"
                  aria-selected={placementMode === "width"}
                  onClick={() => setPlacementMode("width")}
                  className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                    placementMode === "width"
                      ? "bg-[#C9A659]/15 border-[#C9A659] text-[#F0EDE8]"
                      : "bg-white/[0.02] border-white/[0.1] text-[#F0EDE8]/60 hover:text-[#F0EDE8]"
                  }`}
                >
                  <span className="typography-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A659] block">
                    Режим A · Ширина (L1)
                  </span>
                  <span className="block text-sm font-medium mt-1">
                    Инроллер = Спонсор = Вы
                  </span>
                </button>

                <button
                  type="button"
                  role="tab"
                  data-placement-mode="lever12"
                  aria-selected={placementMode === "lever12"}
                  onClick={() => setPlacementMode("lever12")}
                  className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                    placementMode === "lever12"
                      ? "bg-[#C9A659]/15 border-[#C9A659] text-[#F0EDE8]"
                      : "bg-white/[0.02] border-white/[0.1] text-[#F0EDE8]/60 hover:text-[#F0EDE8]"
                  }`}
                >
                  <span className="typography-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A659] block">
                    Режим B · Рычаг 12% (L2)
                  </span>
                  <span className="block text-sm font-medium mt-1">
                    Инроллер = Вы, Спонсор = L1
                  </span>
                </button>
              </div>

              <div className="border-t border-white/[0.1] pt-5 space-y-2.5 text-sm">
                {placementMode === "width" ? (
                  <>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-[#F0EDE8]/60">Первый заказ нового участника:</span>
                      <span className="typography-mono text-[#F0EDE8] tabular-nums">25% вам</span>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-[#F0EDE8]/60">Повторные заказы со 2-го месяца:</span>
                      <span className="typography-mono text-[#F0EDE8]/80 tabular-nums">2% (1-й уровень)</span>
                    </div>
                    <p className="text-xs text-[#F0EDE8]/55 pt-2 leading-relaxed">
                      Используется для формирования базовой ширины 1-й линии (3 / 6 / 8 / 10 активных веток под квалификацию рангов).
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-[#F0EDE8]/60">Первый заказ нового участника:</span>
                      <span className="typography-mono text-[#C9A659] tabular-nums">
                        25% остаются у вас (вы Инроллер)
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-[#F0EDE8]/60">Повторные заказы со 2-го месяца:</span>
                      <span className="typography-mono text-[#C9A659] font-semibold tabular-nums">
                        12% вместо 2% (6-кратный рост!)
                      </span>
                    </div>
                    <p className="text-xs text-[#F0EDE8]/65 pt-2 leading-relaxed">
                      Вы сохраняете личный зачёт для ранга и 25% первого месяца, одновременно усиливаете
                      объём своего партнёра L1 и получаете в 6 раз больше процентов с каждого повторного заказа.
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <ParallaxImage
                src={streamsAtriumImg}
                alt="Вечерний зал переговоров с видом на Москву и золотым контурным светом"
                caption="Осознанная архитектура структуры · без гонки и холодных звонков"
                aspectClassName="aspect-[16/10]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          CHAPTER 04: РАСЧЁТ (GROWTH MODEL SIMULATOR)
          ================================================================ */}
      <section
        ref={ref3}
        id="simulator"
        className="relative z-10 py-20 md:py-32 border-t border-white/[0.08]"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:pr-24 space-y-12">
          <div className="max-w-3xl space-y-4">
            <span className="typography-label text-[#C9A659] block">
              04 · Калькулятор модели Life Rewards
            </span>
            <h2 className="typography-h2 text-[#F0EDE8] text-balance">
              Проверьте цифры под любой масштаб —{" "}
              <span className="text-[#C9A659]">от первых 3 семей до международной сети</span>
            </h2>
          </div>

          <GrowthModelSimulator palette={palette} tier={tier} />
        </div>
      </section>

      {/* ================================================================
          CHAPTER 05: ВЫПЛАТЫ РФ (CLOUD DB + 3 LEGAL FORMATS + ПК vs ПАРТНЁР)
          ================================================================ */}
      <section
        ref={ref4}
        id="payouts"
        className="relative z-10 py-20 md:py-32 border-t border-white/[0.08]"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:pr-24 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-4">
              <span className="typography-label text-[#C9A659] block">
                05 · Легальные выплаты в России
              </span>
              <h2 className="typography-h2 text-[#F0EDE8] text-balance">
                Единая облачная база и{" "}
                <span className="text-[#C9A659]">три официальных способа получения дохода</span>
              </h2>
            </div>
            <p className="lg:col-span-5 typography-body text-[#F0EDE8]/65 text-pretty">
              Личный кабинет на russia.4life.com и приложение 4Life App в реальном времени
              фиксируют все заказы. Официальное юридическое лицо в РФ — ООО «ФорЛайф Ресерч Русс»
              (ОГРН 1147746624948, Москва, Рождественский б-р, д. 19).
            </p>
          </div>

          {/* 3 Legal RF Payout Formats */}
          <div
            data-rf-payout-formats
            className="border-y border-white/[0.12] grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.1]"
          >
            <article className="py-8 lg:pr-8 space-y-4">
              <div className="flex items-baseline justify-between">
                <span className="typography-mono text-xs text-[#C9A659]">01 · СТАРТ БЕЗ ИП</span>
                <span className="typography-mono text-[11px] text-[#F0EDE8]/50">П. 6.3 ПОЛИТИКИ</span>
              </div>
              <h3 className="font-heading text-xl font-medium text-[#F0EDE8]">
                Товарная скидка на складе РЦ 67
              </h3>
              <p className="text-sm text-[#F0EDE8]/70 leading-relaxed text-pretty">
                Начисленные бонусы на внутреннем счёте ID можно направлять на оплату до 100%
                стоимости ваших заказов в Региональном Центре. Идеально на старте, чтобы полностью
                перекрыть семейный курс формул.
              </p>
            </article>

            <article className="py-8 lg:px-8 space-y-4 bg-[#C9A659]/[0.025]">
              <div className="flex items-baseline justify-between">
                <span className="typography-mono text-xs text-[#C9A659]">02 · НА КАРТУ РФ</span>
                <span className="typography-mono text-[11px] text-[#C9A659]">НПД 6%</span>
              </div>
              <h3 className="font-heading text-xl font-medium text-[#F0EDE8]">
                Самозанятость (с 1-го месяца)
              </h3>
              <p className="text-sm text-[#F0EDE8]/75 leading-relaxed text-pretty">
                Прямой официальный перевод на карту любого российского банка без порога в 50 000 ₽.
                Договор заключается с ООО «ФорЛайф Ресерч Русс» онлайн, налог 6% формируется
                автоматически в приложении «Мой налог».
              </p>
            </article>

            <article className="py-8 lg:pl-8 space-y-4">
              <div className="flex items-baseline justify-between">
                <span className="typography-mono text-xs text-[#C9A659]">03 · МАСШТАБ</span>
                <span className="typography-mono text-[11px] text-[#F0EDE8]/50">УСН 6%</span>
              </div>
              <h3 className="font-heading text-xl font-medium text-[#F0EDE8]">
                Расчётный счёт ИП
              </h3>
              <p className="text-sm text-[#F0EDE8]/70 leading-relaxed text-pretty">
                Для устойчивых региональных команд и оборотов выше лимита НПД (2,4 млн ₽/год).
                Ежемесячные официальные выплаты по актам на расчётный счёт предпринимателя в РФ.
              </p>
            </article>
          </div>

          {/* Monochrome vs Gold Comparison: ПК vs Партнёр */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-2">
            <div className="p-6 sm:p-8 rounded-[1.5rem] bg-[#060b15] border border-white/[0.1] space-y-4">
              <div className="flex items-baseline justify-between">
                <span className="typography-mono text-[11px] uppercase tracking-[0.18em] text-[#F0EDE8]/65">
                  Приоритетный клиент (ПК)
                </span>
                <span className="typography-mono text-xs text-[#F0EDE8]/55">Бесплатно</span>
              </div>
              <p className="text-sm text-[#F0EDE8]/75 leading-relaxed">
                Для тех, кто покупает формулы для себя и семьи: цена склада −25%, возврат 10–15%
                Баллами Лояльности (1 БЛ = 1 LP) и бесплатный «Продукт месяца» от 125 LP.
              </p>
            </div>

            <div className="p-6 sm:p-8 rounded-[1.5rem] bg-[#060b15] border border-[#C9A659]/35 space-y-4">
              <div className="flex items-baseline justify-between">
                <span className="typography-mono text-[11px] uppercase tracking-[0.18em] text-[#C9A659]">
                  Партнёр 4Life (Дистрибьютор)
                </span>
                <span className="typography-mono text-xs text-[#C9A659]">Все выплаты плана</span>
              </div>
              <p className="text-sm text-[#F0EDE8]/80 leading-relaxed">
                Все привилегии ПК плюс право строить команду в 70+ странах, получать Rapid Rewards
                25%, 12% со второго круга, Бонус Строителя до $800, Fast Start и вывод на карту РФ.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          CHAPTER 06: УРОВНИ (3 CORE RULES + ALL 15 EAEU 2026 RANK PASSPORTS)
          ================================================================ */}
      <section
        ref={ref5}
        id="ranks"
        className="relative z-10 py-20 md:py-32 border-t border-white/[0.08]"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:pr-24 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-4">
              <span className="typography-label text-[#C9A659] block">
                06 · Паспорт 15 официальных рангов ЕАЭС 2026
              </span>
              <h2 className="typography-h2 text-[#F0EDE8] text-balance">
                От первого шага «Ассошиэйт» до{" "}
                <span className="text-[#C9A659]">«Платина Элит» и Fast Start 2 012 500 ₽</span>
              </h2>
            </div>
            <p className="lg:col-span-5 typography-body text-[#F0EDE8]/65 text-pretty">
              В России и Евразии действует 15 последовательных ступеней. Переключайте эшелоны,
              чтобы увидеть точные требования по объёму L3V, OV, веткам и глубине выплат.
            </p>
          </div>

          {/* 3 Architectural Rules Before the 15-Rank Directory */}
          <div className="border-y border-white/[0.1] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/[0.1]">
            <div className="py-6 md:pr-6 space-y-2">
              <span className="typography-mono text-[11px] uppercase tracking-[0.18em] text-[#C9A659] block">
                Правило 01 · Открытие Gen 4
              </span>
              <p className="text-sm font-medium text-[#F0EDE8]">
                Бесконечность глубины включается с 04 Даймонд
              </p>
              <p className="text-xs text-[#F0EDE8]/60 leading-relaxed">
                До Даймонда оплачиваются 3 уровня (2% / 12% / 5%). На Даймонде открывается Gen 4 = 6%,
                на Даймонд Элит — 8%, а с Президента — полные 12% в 4-м поколении.
              </p>
            </div>

            <div className="py-6 md:px-6 space-y-2">
              <span className="typography-mono text-[11px] uppercase tracking-[0.18em] text-[#C9A659] block">
                Правило 02 · Порядок эшелонов
              </span>
              <p className="text-sm font-medium text-[#F0EDE8]">
                Почему Бронза–Платина (08–15) выше Даймонда
              </p>
              <p className="text-xs text-[#F0EDE8]/60 leading-relaxed">
                В номенклатуре 4Life «Даймонд» и «Президент» — национальный фундамент (L3V), а
                Бронза, Сильвер, Голд и Платина — международные ранги по всему объёму OV с долями
                мировых пулов (до 3% глобального LP).
              </p>
            </div>

            <div className="py-6 md:pl-6 space-y-2">
              <span className="typography-mono text-[11px] uppercase tracking-[0.18em] text-[#C9A659] block">
                Правило 03 · Paid-As и «Ветка»
              </span>
              <p className="text-sm font-medium text-[#F0EDE8]">
                Титульный ранг vs фактический ранг месяца
              </p>
              <p className="text-xs text-[#F0EDE8]/60 leading-relaxed">
                Титул закрепляет ваше лучшее достижение, а проценты начисляются по фактической
                квалификации месяца (Paid-As). «Ветка» — отдельная линия команды от одного вашего
                приглашённого партнёра L1.
              </p>
            </div>
          </div>

          {/* 6-Echelon Interactive Tabs (All 15 Official Ranks) */}
          <div className="space-y-8">
            <div
              role="tablist"
              aria-label="Шесть эшелонов рангов 4Life ЕАЭС"
              className="flex flex-wrap gap-2"
            >
              {RANK_ECHELONS.map((group) => {
                const isSelected = group.id === activeEchelonId;
                return (
                  <button
                    key={group.id}
                    type="button"
                    role="tab"
                    data-rank-tab={group.id}
                    aria-selected={isSelected}
                    onClick={() => setActiveEchelonId(group.id)}
                    className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border tabular-nums transition-colors cursor-pointer active:scale-[0.97] ${
                      isSelected
                        ? "bg-[#C9A659]/18 border-[#C9A659] text-[#F0EDE8]"
                        : "bg-white/[0.02] border-white/[0.1] text-[#F0EDE8]/60 hover:border-white/[0.26] hover:text-[#F0EDE8]"
                    }`}
                  >
                    {group.tabLabel}
                  </button>
                );
              })}
            </div>

            <p className="text-sm text-[#F0EDE8]/70">{activeEchelon.subtitle}</p>

            {/* Active Echelon Rank Passports */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {activeEchelon.ranks.map((rank) => (
                <article
                  key={rank.code}
                  data-rank-passport={rank.code}
                  className="p-6 sm:p-7 rounded-[1.5rem] bg-[#060b15] border border-white/[0.1] flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.08] pb-4">
                      <h3 className="font-heading text-2xl font-medium text-[#F0EDE8]">
                        {rank.name}
                      </h3>
                      <span className="typography-mono text-xs text-[#C9A659] tabular-nums">
                        РАНГ {rank.code} / 15
                      </span>
                    </div>

                    <dl className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <dt className="text-[#F0EDE8]/45 uppercase tracking-[0.14em] typography-mono text-[10px]">
                          Объём 3 уровней (L3V)
                        </dt>
                        <dd className="text-[#F0EDE8] font-medium mt-1 tabular-nums">{rank.l3v}</dd>
                      </div>
                      <div>
                        <dt className="text-[#F0EDE8]/45 uppercase tracking-[0.14em] typography-mono text-[10px]">
                          Общий объём (OV)
                        </dt>
                        <dd className="text-[#F0EDE8] font-medium mt-1 tabular-nums">{rank.ov}</dd>
                      </div>
                      <div>
                        <dt className="text-[#F0EDE8]/45 uppercase tracking-[0.14em] typography-mono text-[10px]">
                          Личная ширина L1
                        </dt>
                        <dd className="text-[#F0EDE8]/85 mt-1">{rank.personalL1}</dd>
                      </div>
                      <div>
                        <dt className="text-[#F0EDE8]/45 uppercase tracking-[0.14em] typography-mono text-[10px]">
                          Требование по веткам
                        </dt>
                        <dd className="text-[#F0EDE8]/85 mt-1">{rank.legsRule}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="pt-4 border-t border-white/[0.08] space-y-2 text-xs">
                    <p className="text-[#F0EDE8]/85 leading-relaxed">
                      <span className="text-[#C9A659] font-medium">Выплаты: </span>
                      {rank.depthRates}
                    </p>
                    <p className="text-[#F0EDE8]/60 leading-relaxed">
                      <span className="text-[#F0EDE8]/85 font-medium">Fast Start / статус: </span>
                      {rank.fastStartBonus}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Architectural Monolith Visual Aperture */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-4">
            <div className="lg:col-span-6">
              <ParallaxImage
                src={ranksMonolithImg}
                alt="Пятнадцать ступенчатых золотых и титановых плоскостей рангов 4Life"
                caption="15 ступеней ЕАЭС · Программа ускорения Fast Start до 2 012 500 ₽ за 12 месяцев"
                aspectClassName="aspect-[4/3]"
              />
            </div>

            <div className="lg:col-span-6 space-y-5">
              <span className="typography-mono text-[11px] uppercase tracking-[0.2em] text-[#C9A659] block">
                Программа ускорения · Fast Start ЕАЭС
              </span>
              <h3 className="typography-h3 text-[#F0EDE8] leading-snug">
                Суммарные денежные премии до 2 012 500 ₽ в первые 12 месяцев
              </h3>
              <p className="text-sm text-[#F0EDE8]/70 leading-relaxed text-pretty">
                При последовательном закрытии ступеней от «Билдера» (12 500 ₽) до «Сильвера»
                (800 000 ₽) в установленные сроки первых 12 месяцев компания выплачивает
                дополнительные фиксированные премии поверх основного комиссионного дохода.
              </p>
              <p className="text-xs text-[#F0EDE8]/50 leading-relaxed">
                Все ранги и суммы приведены по официальным правилам 4Life Research Евразия на 2026 год.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          CHAPTER 07: ДИАЛОГ (DIRECT CONTACT + MANDATORY DISCLOSURES)
          ================================================================ */}
      <section
        ref={ref6}
        id="dialogue"
        className="relative z-10 py-20 md:py-32 border-t border-white/[0.08]"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:pr-24 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7 space-y-5">
              <span className="typography-label text-[#C9A659] block">
                07 · Личный диалог без давления
              </span>
              <h2 className="typography-h1 text-[#F0EDE8] leading-[1.06] text-balance">
                Обсудить старт лично с{" "}
                <span className="typography-editorial-italic font-normal text-[#C9A659]">
                  Александром Тощевым
                </span>
              </h2>
              <p className="typography-lead text-[#F0EDE8]/70 max-w-2xl text-pretty">
                Расскажу без прикрас, с чего лучше начать в вашем городе, как выстроить первые
                3–5 семей без навязывания и как подключить вывод через Самозанятость.
              </p>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="border-y border-white/[0.1] py-4 flex items-baseline justify-between gap-4">
                <span className="typography-mono text-xs text-[#F0EDE8]/55">Наставник · ID</span>
                <span className="typography-mono text-base text-[#C9A659] tabular-nums selectable-text">
                  {siteConfig.distributor.rank} · {siteConfig.distributor.fourLifeId}
                </span>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  href={siteConfig.contact.telegram}
                  isExternal
                  variant="gold"
                  size="lg"
                  icon={<Icons.Telegram className="w-4 h-4" />}
                >
                  Написать в Telegram
                </Button>
                <Button
                  href={siteConfig.contact.whatsapp}
                  isExternal
                  variant="secondary"
                  size="lg"
                  icon={<Icons.WhatsApp className="w-4 h-4 text-emerald-400" />}
                >
                  WhatsApp
                </Button>
                <Button to="/contact" variant="secondary" size="lg">
                  Все контакты
                </Button>
              </div>
            </div>
          </div>

          {/* Mandatory БАД & Income Disclosure Rail */}
          <div className="pt-8 border-t border-white/[0.08] flex flex-col md:flex-row md:items-baseline justify-between gap-4 text-xs text-[#F0EDE8]/45">
            <p className="leading-relaxed max-w-3xl">
              Продукция 4Life является биологически активной добавкой к пище (БАД), не является
              лекарственным средством. Все расчёты дохода носят иллюстративный характер и не являются
              гарантией заработка: фактическое вознаграждение зависит от личных усилий и товарооборота.
            </p>
            <a
              href="https://russia.4life.com/corp/policies/income_disclosure"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-white/25 hover:text-[#F0EDE8] transition-colors flex-shrink-0"
            >
              Официальное раскрытие доходов 4Life
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default React.memo(PartnershipPage);
