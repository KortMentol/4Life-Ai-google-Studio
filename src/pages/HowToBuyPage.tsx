/**
 * @module src/pages/HowToBuyPage.tsx
 * @description Clean-slate 4-Act Swiss Editorial Buyer Concierge (`/how-to-buy`) in Clinical Obsidian + Scoped Cyan:
 *  - Act 01: Cinema Hero (`htb-hero-moscow-rc67.webp`), live MSK RC 67 status, Zero-CLS ID 12299550 pass,
 *            direct Utah -> Moscow supply chain clarity (why 4Life is not on marketplaces).
 *  - Act 02: Boxless 3-column RUB comparison (Retail vs ID 12299550 −25% vs Priority Customer ПК)
 *            + `htb-supply-chain-vault.webp` in `<ParallaxImage />`.
 *  - Act 03: Interactive Buyer Savings Simulator (`data-buyer-savings-calculator`) with
 *            Interactive Optical Bottle Shelf (1..6 real `.webp` bottles + highlighted 4th Gift Slot
 *            `riovida-burst.webp` at >= 3 bottles / >= 125 LP) & explicit `1 БЛ = 1 LP` ledger.
 *  - Act 04: `InteractiveRouteStage` (Moscow RC 67 vs CDEK 89 regions) + RC 67 warehouse passport + hydraulic FAQ.
 */

import heroMoscowRc67Img from "@/assets/images/htb-hero-moscow-rc67.webp";
import supplyChainVaultImg from "@/assets/images/htb-supply-chain-vault.webp";
import { InteractiveRouteStage } from "@/components/sections/HowToBuy/InteractiveRouteStage";
import { PageEntrance } from "@/components/transitions/PageEntrance";
import { AtmosphericBackdrop, Button, FAQItem, ParallaxImage } from "@/components/ui";
import LpInfoPopover from "@/components/ui/LpInfoPopover";
import { productsData } from "@/data/productsData";
import { siteConfig } from "@/site-config/site";
import { SEO } from "@/seo/SEO";
import { formatRub } from "@/utils/catalogHelpers";
import { Icons } from "@/utils/icons";
import { getRc67OfficeStatus } from "@/utils/officeHours";
import {
  calculateBuyerLoyaltySavings,
  LOYALTY_MONTHLY_CAP_BL,
  type LoyaltyTenureId,
} from "@/utils/partnershipEconomics";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

const SHELF_PRODUCT_IDS = [
  "tf-trifactor",
  "tf-plus",
  "renuvo",
  "cardio",
  "recall",
  "pre-o-biotics",
] as const;

const SHELF_SHORT_LABELS: Record<string, string> = {
  "tf-trifactor": "Трай-Фактор",
  "tf-plus": "Плюс",
  renuvo: "Ренуво",
  cardio: "Кардио",
  recall: "Реколл",
  "pre-o-biotics": "Пре/О Биотикс",
};

const GIFT_PRODUCT_ID = "riovida-burst";

const BOTTLE_COUNTS = [1, 2, 3, 4, 5, 6] as const;

const TENURE_OPTIONS: readonly { id: LoyaltyTenureId; label: string; rate: string }[] = [
  { id: "m1_3", label: "1–3 мес.", rate: "10% БЛ" },
  { id: "m4_12", label: "4–12 мес.", rate: "12% БЛ" },
  { id: "m13_plus", label: "13+ мес.", rate: "15% БЛ" },
];

const THREE_WAYS = [
  {
    index: "01",
    tag: "Розница «с улицы»",
    priceLabel: "6 450 ₽",
    unitNote: "на примере Трай-Фактор (40 LP)",
    accent: "muted" as const,
    points: [
      "Полная розничная цена без партнёрской скидки",
      "Бонусные баллы БЛ не начисляются",
      "Подарочный «Продукт месяца» не открывается",
    ],
    verdict: "Имеет смысл только если покупать без номера ID — переплата около 1 600 ₽ с каждой упаковки.",
  },
  {
    index: "02",
    tag: "Быстрый заказ по ID 12299550",
    priceLabel: "4 850 ₽",
    unitNote: "партнёрская цена −25% от 1 упаковки",
    accent: "standard" as const,
    points: [
      "Скидка склада −25% действует сразу от первой баночки",
      "Без обязательной регистрации и анкет",
      "Самовывоз в Москве (РЦ 67) или СДЭК в 89 регионов РФ",
    ],
    verdict: "Лучший вариант для первого знакомства и разовой покупки 1–2 формул.",
  },
  {
    index: "03",
    tag: "Приоритетный клиент (ПК)",
    priceLabel: "4 850 ₽ + до 15% БЛ",
    unitNote: "−25% + возврат баллами + 4-я банка в подарок",
    accent: "cyan" as const,
    points: [
      "Бесплатное оформление кабинета на russia.4life.com",
      "От 50 LP/мес — возврат 10% → 12% → 15% баллами (1 БЛ = 1 LP)",
      "От 125 LP/мес (~3 банки) — бесплатный «Продукт месяца» (≈ 4 200 ₽)",
    ],
    verdict: "Максимальная выгода для семейного и курсового приёма от 2–3 формул в месяц.",
  },
] as const;

const HTB_FAQ = [
  {
    question: "Почему продукции 4Life нет на маркетплейсах?",
    answer:
      "4Life запрещает стороннюю перепродажу на маркетплейсах, чтобы исключить подделки и нарушение температурного режима хранения. Официальные партии поступают с завода в Виньярде (штат Юта) напрямую в авторизованные Региональные Центры (в Москве — РЦ 67 на Новослободской) с регистрацией СГР ЕАЭС и кодом DataMatrix «Честный ЗНАК» на каждой упаковке.",
  },
  {
    question: "Что такое БЛ и как поменять их на бесплатные формулы?",
    answer:
      `Баллы Лояльности (БЛ) начисляются Приоритетным клиентам (ПК) при заказах от 50 LP в месяц: 10% в 1–3 месяц, 12% в 4–12 месяц и 15% с 13-го месяца (максимум ${LOYALTY_MONTHLY_CAP_BL} БЛ/мес). Курс обмена простой и прозрачный: 1 БЛ = 1 LP. Например, 40 накопленных БЛ полностью оплачивают баночку Трай-Фактор (40 LP) — вы забираете её со склада за 0 ₽.`,
  },
  {
    question: "Нужно ли регистрироваться, чтобы получить цену склада −25%?",
    answer:
      "Для разового заказа регистрироваться не обязательно: достаточно указать партнёрский ID 12299550 при оформлении заявки на склад РЦ 67 (или отправить собранный список из каталога — ID подставится автоматически). Если вы планируете брать от 2–3 формул регулярно, выгоднее бесплатно открыть статус Приоритетного клиента (ПК), чтобы копить БЛ и получать Продукт месяца.",
  },
  {
    question: "Как быстро доходит доставка СДЭК по России и как проходит оплата?",
    answer:
      "Склад РЦ 67 в Москве подтверждает наличие свежей партии и выставляет официальный расчёт со скидкой −25%. По Москве доступен самовывоз в день заказа (м. Новослободская) или курьер; в регионы РФ посылки отправляются СДЭК или Почтой России с трек-номером в день оплаты (в среднем 2–5 рабочих дней по европейской части РФ).",
  },
] as const;

const HowToBuyPage: React.FC = () => {
  const [bottlesPerMonth, setBottlesPerMonth] = useState<number>(3);
  const [loyaltyTenure, setLoyaltyTenure] = useState<LoyaltyTenureId>("m4_12");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const [officeStatus, setOfficeStatus] = useState(() => getRc67OfficeStatus());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setOfficeStatus(getRc67OfficeStatus());
    }, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const shelfProducts = useMemo(() => {
    return SHELF_PRODUCT_IDS.map((id) => productsData.find((p) => p.id === id)).filter(
      (p): p is (typeof productsData)[number] => Boolean(p),
    );
  }, []);

  const giftProduct = useMemo(
    () => productsData.find((p) => p.id === GIFT_PRODUCT_ID) ?? productsData[0],
    [],
  );

  const savings = useMemo(
    () => calculateBuyerLoyaltySavings({ bottlesPerMonth, loyaltyTenure }),
    [bottlesPerMonth, loyaltyTenure],
  );

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyPartnerId = useCallback(async () => {
    const idText = siteConfig.distributor.fourLifeId;
    try {
      await navigator.clipboard.writeText(idText);
    } catch {
      const temp = document.createElement("textarea");
      temp.value = idText;
      temp.style.position = "fixed";
      temp.style.opacity = "0";
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      document.body.removeChild(temp);
    }
    setCopiedId(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopiedId(false), 2400);
  }, []);

  const handleFaqToggle = useCallback((idx: number) => {
    setOpenFaqIndex((prev) => (prev === idx ? null : idx));
  }, []);

  const visibleShelfBottles = shelfProducts.slice(0, bottlesPerMonth);
  const bottlesToGift = Math.max(0, 3 - bottlesPerMonth);

  return (
    <div className="relative min-h-[100svh] bg-[#03050a] text-slate-300 overflow-x-clip">
      <AtmosphericBackdrop variant="cyan" />

      <SEO
        title="Как купить 4Life в России со скидкой −25% — Склад РЦ 67 Москва и СДЭК"
        description="Официальная покупка Трансфер Фактор 4Life в РФ: цена склада −25% от 1 упаковки по ID 12299550, статус Приоритетного клиента (ПК), возврат 10–15% БЛ (1 БЛ = 1 LP) и Продукт месяца в подарок."
        path="/how-to-buy"
      />

      {/* ================================================================
          ACT 01: CINEMA HERO + LIVE MSK STATUS + ZERO-CLS ID PASS
          ================================================================ */}
      <section className="relative z-10 min-h-[82svh] flex items-end pt-36 pb-16 md:pb-24 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <img
            src={heroMoscowRc67Img}
            alt="Интерьер официального Регионального Центра 4Life РЦ 67 в Москве"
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
                "linear-gradient(180deg, rgba(3,5,10,0.72) 0%, rgba(3,5,10,0.38) 44%, rgba(3,5,10,0.95) 92%, #03050a 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 65% 55% at 22% 45%, rgba(6,182,212,0.14), transparent 72%)",
            }}
          />
        </div>

        <PageEntrance className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-8 space-y-10">
          <div className="max-w-4xl space-y-6">
            {/* Live MSK RC 67 Status Line */}
            <div data-entrance="badge" className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="inline-flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className={`w-2 h-2 rounded-full ${
                    officeStatus.isOpen ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
                <span className="typography-mono text-[11px] uppercase tracking-[0.18em] text-slate-200">
                  Москва · Официальный склад · {officeStatus.statusLabel}
                </span>
              </div>
              <span className="typography-mono text-[11px] text-slate-400 tabular-nums">
                {officeStatus.moscowTimeFormatted}
              </span>
            </div>

            <div data-entrance="title">
              <h1 className="typography-h1 text-white leading-[1.05] text-balance">
                Оригинальные формулы 4Life в России —{" "}
                <span className="typography-editorial-italic font-normal text-cyan-300">
                  напрямую со склада в Москве
                </span>
              </h1>
            </div>

            <div data-entrance="lead" className="max-w-2xl space-y-3">
              <p className="typography-lead text-slate-300 text-pretty">
                4Life не продаётся на маркетплейсах, чтобы гарантировать заводской срок годности
                и подлинность каждой партии. Оформляйте заказы напрямую через официальный склад
                в Москве со скидкой −25% от первой упаковки.
              </p>
              <p className="text-xs text-slate-400 leading-relaxed">
                {officeStatus.detailLabel}. Маркировка «Честный ЗНАК» и государственная регистрация ЕАЭС на каждой баночке.
              </p>
            </div>
          </div>

          {/* Zero-CLS ID 12299550 Pass Bar */}
          <div
            data-entrance="buttons"
            className="pt-7 border-t border-white/[0.12] flex flex-col lg:flex-row lg:items-center justify-between gap-6"
          >
            <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
              <div>
                <span className="typography-mono text-[10px] uppercase tracking-[0.2em] text-cyan-400 block">
                  Партнёрский ID для цены −25%
                </span>
                <span className="typography-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums selectable-text">
                  {siteConfig.distributor.fourLifeId}
                </span>
              </div>

              <button
                type="button"
                data-htb-copy-id
                onClick={handleCopyPartnerId}
                className="inline-grid items-center justify-items-center px-4 py-2 rounded-xl border border-white/[0.16] bg-white/[0.04] hover:border-cyan-400/50 hover:bg-white/[0.08] text-xs font-medium text-white transition-colors cursor-pointer active:scale-[0.96]"
              >
                <span
                  className={`col-start-1 row-start-1 inline-flex items-center gap-2 transition-opacity duration-200 ${
                    copiedId ? "opacity-0" : "opacity-100"
                  }`}
                  aria-hidden={copiedId}
                >
                  <Icons.Copy className="w-3.5 h-3.5 text-cyan-300" />
                  <span>Скопировать ID</span>
                </span>
                <span
                  className={`col-start-1 row-start-1 inline-flex items-center gap-2 text-emerald-300 transition-opacity duration-200 ${
                    copiedId ? "opacity-100" : "opacity-0"
                  }`}
                  aria-hidden={!copiedId}
                >
                  <Icons.Check className="w-3.5 h-3.5" />
                  <span>ID скопирован</span>
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                to="/products"
                variant="primary"
                size="md"
                icon={<Icons.ArrowRight className="w-4 h-4" />}
              >
                Собрать заказ в каталоге
              </Button>
              <Button
                href={siteConfig.distributor.signupUrl}
                isExternal
                variant="secondary"
                size="md"
              >
                Открыть статус ПК бесплатно
              </Button>
            </div>
          </div>
        </PageEntrance>
      </section>

      {/* ================================================================
          ACT 02: BOXLESS 3-WAY RUB COMPARISON + SUPPLY CHAIN APERTURE
          ================================================================ */}
      <section className="relative z-10 py-20 md:py-32 border-t border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-4">
              <span className="typography-label text-cyan-400 block">
                02 · Прозрачная цена без переплат
              </span>
              <h2 className="typography-h2 text-white text-balance">
                Три способа покупки в России —{" "}
                <span className="text-cyan-300">в чём разница в рублях</span>
              </h2>
            </div>
            <p className="lg:col-span-5 typography-body text-slate-400 text-pretty">
              Одна и та же баночка со склада РЦ 67 стоит по-разному в зависимости от того,
              указан ли партнёрский ID и подключена ли Программа Лояльности.
            </p>
          </div>

          {/* Boxless Swiss 3-Column Comparison Ledger */}
          <div
            data-purchase-modes
            className="border-y border-white/[0.1] grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.1]"
          >
            {THREE_WAYS.map((way) => {
              const isHighlight = way.accent === "cyan";
              return (
                <article
                  key={way.index}
                  className={`py-8 lg:py-10 flex flex-col justify-between gap-7 ${
                    way.index === "01"
                      ? "lg:pr-8"
                      : way.index === "02"
                        ? "lg:px-8"
                        : "lg:pl-8 bg-cyan-500/[0.025]"
                  }`}
                >
                  <div className="space-y-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <span
                        className={`typography-mono text-[11px] uppercase tracking-[0.18em] ${
                          isHighlight ? "text-cyan-300" : "text-slate-400"
                        }`}
                      >
                        {way.index} · {way.tag}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <p
                        className={`font-heading text-3xl sm:text-4xl font-light tabular-nums leading-tight ${
                          isHighlight
                            ? "text-cyan-200"
                            : way.accent === "muted"
                              ? "text-slate-400 line-through decoration-white/25"
                              : "text-white"
                        }`}
                      >
                        {way.priceLabel}
                      </p>
                      <span className="text-xs text-slate-400 block">{way.unitNote}</span>
                    </div>

                    <ul className="space-y-2.5 pt-3 border-t border-white/[0.08]">
                      {way.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2.5 text-sm text-slate-300">
                          <Icons.Check
                            className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                              isHighlight
                                ? "text-cyan-400"
                                : way.accent === "muted"
                                  ? "text-slate-600"
                                  : "text-slate-300"
                            }`}
                          />
                          <span className="leading-relaxed text-pretty">{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="text-xs text-slate-400 pt-4 border-t border-white/[0.08] leading-relaxed">
                    {way.verdict}
                  </p>
                </article>
              );
            })}
          </div>

          {/* Direct Supply Chain Visual Aperture (`ParallaxImage`) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-4">
            <div className="lg:col-span-7">
              <ParallaxImage
                src={supplyChainVaultImg}
                alt="Контролируемая прямая поставка формул 4Life с завода в Юте на склад в Москве"
                caption="Vineyard, Utah (NSF cGMP) → Москва, РЦ 67 · «Честный ЗНАК»"
                aspectClassName="aspect-[16/10]"
              />
            </div>

            <div className="lg:col-span-5 space-y-6">
              <span className="typography-mono text-[11px] uppercase tracking-[0.2em] text-cyan-400 block">
                Контроль происхождения
              </span>
              <h3 className="typography-h3 text-white leading-snug">
                От лаборатории в Юте до пункта выдачи без единого посредника
              </h3>
              <dl className="border-t border-white/[0.1] divide-y divide-white/[0.08] text-sm">
                <div className="py-3.5 space-y-1">
                  <dt className="font-medium text-white">Завод NSF cGMP в Виньярде (США)</dt>
                  <dd className="text-xs text-slate-400 leading-relaxed">
                    Каждая партия проходит хроматографический контроль пептидной фракции перед отправкой.
                  </dd>
                </div>
                <div className="py-3.5 space-y-1">
                  <dt className="font-medium text-white">СГР ЕАЭС и «Честный ЗНАК»</dt>
                  <dd className="text-xs text-slate-400 leading-relaxed">
                    Код DataMatrix на крышке проверяется за 3 секунды в официальном приложении на телефоне.
                  </dd>
                </div>
                <div className="py-3.5 space-y-1">
                  <dt className="font-medium text-white">Температурный склад РЦ 67</dt>
                  <dd className="text-xs text-slate-400 leading-relaxed">
                    Свежие сроки годности и прямая выдача по Москве или быстрая отправка СДЭК в 89 регионов.
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          ACT 03: INTERACTIVE BUYER SAVINGS SIMULATOR + OPTICAL BOTTLE SHELF
          ================================================================ */}
      <section
        id="loyalty-calculator"
        data-buyer-savings-calculator
        className="relative z-10 py-20 md:py-32 border-t border-white/[0.08]"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-4">
              <span className="typography-label text-cyan-400 block">
                03 · Симулятор выгоды и 4-я банка в подарок
              </span>
              <h2 className="typography-h2 text-white text-balance">
                Посчитайте реальную экономию{" "}
                <span className="text-cyan-300">и увидьте состав своей коробки</span>
              </h2>
            </div>
            <p className="lg:col-span-5 typography-body text-slate-400 text-pretty">
              Выберите, сколько баночек вы планируете брать в месяц. При объёме от 3 упаковок
              (≥ 125 LP) склад автоматически добавляет 4-ю формулу бесплатно как «Продукт месяца».
            </p>
          </div>

          {/* Interactive Optical Bottle Shelf (Real .webp Bottles + 4th Gift Bottle Slot) */}
          <div
            data-bottle-shelf
            className="relative rounded-[1.75rem] bg-[#060b15] border border-white/[0.1] px-5 sm:px-8 py-8 overflow-hidden"
          >
            {/* Soft overhead clinical studio light */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-40"
              style={{
                backgroundImage:
                  "radial-gradient(ellipse 65% 80% at 50% 0%, rgba(186,230,253,0.085), transparent 72%)",
              }}
            />

            <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-8">
              {/* Selected Bottles Row */}
              <div className="flex-1 min-w-0 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <span className="typography-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">
                    Ваша полка заказа · {savings.bottles}{" "}
                    {savings.bottles === 1 ? "упаковка" : savings.bottles < 5 ? "упаковки" : "упаковок"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 typography-mono text-xs text-cyan-300 tabular-nums">
                    <span>≈ {savings.estimatedLp} LP</span>
                    <LpInfoPopover context="cart" align="right" placement="bottom" />
                  </span>
                </div>

                {/* Optical Dark Glass Shelf Surface */}
                <div className="relative pt-4 pb-6 px-4 rounded-2xl bg-[#03050a]/80 border border-white/[0.07]">
                  <div className="flex flex-wrap items-end justify-center sm:justify-start gap-3 sm:gap-5 min-h-[112px]">
                    {visibleShelfBottles.map((product) => (
                      <div
                        key={product.id}
                        data-shelf-bottle={product.id}
                        className="group flex flex-col items-center gap-2 transition-transform duration-300"
                      >
                        <div className="relative flex items-end justify-center h-20 sm:h-24">
                          <img
                            src={product.image}
                            alt={product.name}
                            width={160}
                            height={200}
                            loading="lazy"
                            decoding="async"
                            className="h-20 sm:h-24 w-auto object-contain transition-transform duration-300 group-hover:-translate-y-1"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-1.5 w-14 h-2 rounded-full opacity-75"
                            style={{
                              backgroundImage:
                                "radial-gradient(ellipse at center, rgba(0,0,0,0.85) 0%, transparent 72%)",
                            }}
                          />
                        </div>
                        <span className="text-[11px] text-slate-300 text-center whitespace-nowrap">
                          {SHELF_SHORT_LABELS[product.id] ?? product.name.replace("Трансфер Фактор ", "")}
                        </span>
                      </div>
                    ))}
                  </div>
                  {/* Anodized Shelf Rail Hairline */}
                  <div
                    aria-hidden="true"
                    className="mt-3 h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent"
                  />
                </div>
              </div>

              {/* "+" Divider & Highlighted 4th Gift Slot */}
              <div className="flex flex-col sm:flex-row xl:flex-row items-center gap-5 flex-shrink-0">
                <div
                  aria-hidden="true"
                  className={`w-9 h-9 rounded-full border flex items-center justify-center typography-mono text-lg transition-colors duration-300 ${
                    savings.hasBonusProduct
                      ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
                      : "border-white/[0.12] bg-white/[0.02] text-slate-500"
                  }`}
                >
                  +
                </div>

                {savings.hasBonusProduct && giftProduct ? (
                  <div
                    data-gift-bottle-slot="unlocked"
                    className="w-full sm:w-[290px] rounded-2xl border border-cyan-400/45 bg-cyan-500/[0.07] p-4 flex items-center gap-4 transition-all duration-300"
                  >
                    <div className="relative flex-shrink-0">
                      <img
                        src={giftProduct.image}
                        alt={giftProduct.name}
                        width={160}
                        height={200}
                        loading="lazy"
                        decoding="async"
                        className="h-20 sm:h-24 w-auto object-contain"
                      />
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <span className="typography-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300 block leading-snug">
                        Продукт месяца в подарок
                      </span>
                      <p className="text-sm font-semibold text-white leading-snug">
                        {giftProduct.name}
                      </p>
                      <p className="typography-mono text-xs text-cyan-200 tabular-nums">
                        0 ₽ <span className="text-slate-400">(≈ 4 200 ₽)</span>
                      </p>
                      <p className="text-[11px] text-slate-300 leading-snug">
                        Добавляется бесплатно к заказу от 125 LP.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div
                    data-gift-bottle-slot="locked"
                    className="w-full sm:w-[290px] rounded-2xl border border-dashed border-white/[0.15] bg-white/[0.015] p-4 flex items-center gap-4"
                  >
                    <div className="w-16 h-20 rounded-xl border border-white/[0.08] bg-white/[0.02] flex items-center justify-center flex-shrink-0 text-slate-500">
                      <Icons.Gift className="w-6 h-6" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <span className="typography-mono text-[10px] uppercase tracking-[0.16em] text-slate-400 block">
                        Продукт месяца · от 125 LP
                      </span>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Добавьте ещё {bottlesToGift}{" "}
                        {bottlesToGift === 1 ? "упаковку" : "упаковки"}, чтобы получить 4-ю формулу
                        бесплатно (≈ 4 200 ₽).
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Controls + Transparent 1 БЛ = 1 LP Breakdown Ledger */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left 6 cols: Interactive Selectors */}
            <div className="lg:col-span-6 space-y-8">
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm font-medium text-white">
                    Количество упаковок в месяц
                  </span>
                  <span className="typography-mono text-sm text-cyan-300 tabular-nums">
                    {bottlesPerMonth} шт. · ≈ {savings.estimatedLp} LP
                  </span>
                </div>
                <div
                  role="group"
                  aria-label="Количество упаковок в месяц"
                  className="grid grid-cols-6 gap-2"
                >
                  {BOTTLE_COUNTS.map((count) => {
                    const isSelected = bottlesPerMonth === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        data-bottles-btn={count}
                        aria-pressed={isSelected}
                        onClick={() => setBottlesPerMonth(count)}
                        className={`py-3 rounded-xl text-sm font-medium border tabular-nums transition-colors cursor-pointer active:scale-[0.96] ${
                          isSelected
                            ? "bg-cyan-500/18 border-cyan-400 text-white"
                            : "bg-white/[0.02] border-white/[0.1] text-slate-400 hover:border-white/[0.26] hover:text-white"
                        }`}
                      >
                        {count}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {savings.tierLabel}
                </p>
              </div>

              <div className="space-y-3 pt-6 border-t border-white/[0.08]">
                <span className="text-sm font-medium text-white block">
                  Стаж в Программе Лояльности ПК
                </span>
                <div
                  role="group"
                  aria-label="Стаж в Программе Лояльности"
                  className="grid grid-cols-3 gap-2.5"
                >
                  {TENURE_OPTIONS.map((opt) => {
                    const isSelected = loyaltyTenure === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-tenure-btn={opt.id}
                        aria-pressed={isSelected}
                        onClick={() => setLoyaltyTenure(opt.id)}
                        className={`py-3 px-3 rounded-xl border text-left transition-colors cursor-pointer active:scale-[0.96] ${
                          isSelected
                            ? "bg-cyan-500/15 border-cyan-400 text-white"
                            : "bg-white/[0.02] border-white/[0.1] text-slate-400 hover:border-white/[0.26] hover:text-white"
                        }`}
                      >
                        <span className="block text-xs font-medium">{opt.label}</span>
                        <span className="block typography-mono text-[11px] text-cyan-300 mt-0.5 tabular-nums">
                          {opt.rate}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Курс обмена фиксирован: <strong className="text-slate-200">1 БЛ = 1 LP</strong>{" "}
                  (максимум {LOYALTY_MONTHLY_CAP_BL} БЛ/мес). Накопленные БЛ полностью оплачивают
                  любые формулы со склада РЦ 67.
                </p>
              </div>
            </div>

            {/* Right 6 cols: Transparent 3-Row Ledger */}
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-1.5">
                <span className="typography-mono text-[11px] uppercase tracking-[0.2em] text-cyan-400 block">
                  Совокупная выгода за месяц
                </span>
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span
                    data-savings-total-rub
                    className="font-heading text-4xl sm:text-5xl font-light text-white tabular-nums leading-none"
                  >
                    ≈ {formatRub(savings.totalMonthlyBenefitRub)}
                  </span>
                  <span className="typography-mono text-xs text-slate-400 tabular-nums">
                    при цене склада {formatRub(savings.wholesalePriceRub)} вместо розницы{" "}
                    {formatRub(savings.retailPriceRub)}
                  </span>
                </div>
              </div>

              <dl className="border-y border-white/[0.1] divide-y divide-white/[0.08] text-sm">
                <div className="py-3.5 flex items-baseline justify-between gap-4">
                  <dt className="text-slate-300">
                    01 · Прямая скидка склада −25% по ID 12299550
                  </dt>
                  <dd className="typography-mono font-medium text-white tabular-nums flex-shrink-0">
                    + {formatRub(savings.wholesaleDiscountRub)}
                  </dd>
                </div>
                <div className="py-3.5 flex items-baseline justify-between gap-4">
                  <dt className="text-slate-300">
                    02 · Возврат БЛ ({savings.loyaltyRatePercent}%, 1 БЛ = 1 LP)
                  </dt>
                  <dd className="typography-mono font-medium text-cyan-300 tabular-nums flex-shrink-0">
                    {savings.loyaltyPointsBl > 0
                      ? `+ ${savings.loyaltyPointsBl} БЛ (≈ ${formatRub(savings.loyaltyValueRub)})`
                      : "от 2 банок (≥ 50 LP)"}
                  </dd>
                </div>
                <div className="py-3.5 flex items-baseline justify-between gap-4">
                  <dt className="text-slate-300">
                    03 · Бесплатный «Продукт месяца» (4-я банка)
                  </dt>
                  <dd
                    className={`typography-mono font-medium tabular-nums flex-shrink-0 ${
                      savings.hasBonusProduct ? "text-cyan-200" : "text-slate-500"
                    }`}
                  >
                    {savings.hasBonusProduct
                      ? `+ ${formatRub(savings.bonusProductValueRub)}`
                      : "от 3 банок (≥ 125 LP)"}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  to="/products"
                  variant="primary"
                  size="md"
                  icon={<Icons.ArrowRight className="w-4 h-4" />}
                >
                  Выбрать формулы в каталоге
                </Button>
                <Button
                  href={siteConfig.distributor.signupUrl}
                  isExternal
                  variant="secondary"
                  size="md"
                >
                  Оформить статус ПК
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          ACT 04: ROUTE STAGE (MOSCOW RC 67 vs CDEK 89 REGIONS) + FAQ
          ================================================================ */}
      <section className="relative z-10 py-20 md:py-32 border-t border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-20">
          <InteractiveRouteStage officeStatus={officeStatus} />

          {/* RC 67 Warehouse Passport + Hydraulic 4-Item FAQ */}
          <div
            style={{ overflowAnchor: "none" }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 pt-12 border-t border-white/[0.08] items-start"
          >
            <div className="lg:col-span-5 space-y-6">
              <span className="typography-label text-cyan-400 block">
                Паспорт склада · Москва РЦ 67
              </span>
              <h2 className="typography-h2 text-white leading-tight">
                Частые вопросы о покупке и доставке
              </h2>

              <dl className="border-y border-white/[0.1] divide-y divide-white/[0.08] text-sm">
                <div className="py-3.5 space-y-1">
                  <dt className="typography-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">
                    Адрес выдачи в Москве
                  </dt>
                  <dd className="text-slate-200 selectable-text">
                    {siteConfig.office.address}
                  </dd>
                </div>
                <div className="py-3.5 space-y-1">
                  <dt className="typography-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">
                    График работы (МСК)
                  </dt>
                  <dd className="text-slate-200">
                    Пн–Пт 10:00–20:00 · Сб 10:00–17:00 · Вс — приём онлайн-заявок
                  </dd>
                </div>
                <div className="py-3.5 space-y-1">
                  <dt className="typography-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">
                    Партнёрский номер скидки
                  </dt>
                  <dd className="typography-mono text-white tabular-nums selectable-text">
                    ID {siteConfig.distributor.fourLifeId} ({siteConfig.distributor.name})
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap gap-3">
                <Button
                  href={siteConfig.contact.telegram}
                  isExternal
                  variant="secondary"
                  size="sm"
                  icon={<Icons.Telegram className="w-4 h-4 text-sky-400" />}
                >
                  Задать вопрос в Telegram
                </Button>
                <Button to="/about" variant="secondary" size="sm">
                  Наука и сертификаты РФ
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7 lg:min-h-[520px]">
              {HTB_FAQ.map((item, idx) => (
                <FAQItem
                  key={item.question}
                  question={item.question}
                  answer={item.answer}
                  index={idx}
                  isOpen={openFaqIndex === idx}
                  onToggle={handleFaqToggle}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default React.memo(HowToBuyPage);
