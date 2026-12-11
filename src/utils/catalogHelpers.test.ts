import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  buildCompactQrOrderPayload,
  buildNormalizedGallery,
  calculateProductCourseMetrics,
  filterProducts,
  formatCompactFormulaName,
  formatDaysRu,
  type OrderLineItem,
} from "./catalogHelpers";
import { generateQrMatrix, MAX_QR_BYTE_CAPACITY } from "./qrCodeSvg";

const ALL_17_PRODUCT_IDS = [
  "tf-classic",
  "tf-trifactor",
  "tf-plus",
  "renuvo",
  "riovida-burst",
  "protf-chocolate",
  "protf-vanilla",
  "burn",
  "transform-men",
  "cardio",
  "glucoach",
  "recall",
  "bellevie",
  "super-detox",
  "pre-o-biotics",
  "collagen",
  "energy-go-stix",
] as const;

test("formatCompactFormulaName shortens long 4Life titles cleanly for modal dock", () => {
  assert.equal(formatCompactFormulaName("Трансфер Фактор Классик"), "ТФ Классик");
  assert.equal(formatCompactFormulaName("Трай-Фактор Формула"), "Трай-Фактор");
  assert.equal(formatCompactFormulaName("Трансфер Фактор Плюс"), "ТФ Плюс");
  assert.equal(formatCompactFormulaName("4Life Коллаген"), "Коллаген");
  assert.equal(formatCompactFormulaName("Ренуво"), "Ренуво");
});

test("formatDaysRu pluralizes Russian day counts accurately", () => {
  assert.equal(formatDaysRu(1), "1 день");
  assert.equal(formatDaysRu(2), "2 дня");
  assert.equal(formatDaysRu(4), "4 дня");
  assert.equal(formatDaysRu(5), "5 дней");
  assert.equal(formatDaysRu(11), "11 дней");
  assert.equal(formatDaysRu(14), "14 дней");
  assert.equal(formatDaysRu(21), "21 день");
  assert.equal(formatDaysRu(23), "23 дня");
  assert.equal(formatDaysRu(30), "30 дней");
  assert.equal(formatDaysRu(60), "60 дней");
  assert.equal(formatDaysRu(80), "80 дней");
});

test("calculateProductCourseMetrics computes all 17 4Life Eurasia pack/dosage patterns cleanly", () => {
  const cases = [
    {
      name: "tf-classic",
      input: {
        priceRub: 4650,
        capsules: 90,
        howToUse:
          "Взрослым принимать по 3\u00A0капсулы в день во время еды, запивая стаканом воды (240\u00A0мл).",
      },
      days: 30,
      dose: "3 капс./день",
    },
    {
      name: "burn (капсуле)",
      input: {
        priceRub: 5500,
        capsules: 80,
        howToUse:
          "Взрослым принимать по 1\u00A0капсуле в день во время еды, запивая стаканом воды (240\u00A0мл).",
      },
      days: 80,
      dose: "1 капс./день",
    },
    {
      name: "cardio (2x2)",
      input: {
        priceRub: 5950,
        capsules: 120,
        howToUse:
          "Взрослым принимать по 2\u00A0капсулы 2\u00A0раза в день во время еды, запивая стаканом воды (240\u00A0мл).",
      },
      days: 30,
      dose: "4 капс./день",
    },
    {
      name: "renuvo (120 / 2)",
      input: {
        priceRub: 5500,
        capsules: 120,
        howToUse:
          "Взрослым принимать по 2\u00A0капсулы в день во время еды, запивая стаканом воды (240\u00A0мл).",
      },
      days: 60,
      dose: "2 капс./день",
    },
    {
      name: "riovida-burst",
      input: {
        priceRub: 4350,
        servings: 15,
        howToUse: "Взрослым принимать по 1\u00A0пакету в день во время еды.",
      },
      days: 15,
      dose: "1 пакет/день",
    },
    {
      name: "protf",
      input: {
        priceRub: 6500,
        servings: 46,
        howToUse:
          "Растворить 1\u00A0мерную ложку в 240\u00A0мл холодной воды. Принимать две порции в день.",
      },
      days: 23,
      dose: "2 порции/день",
    },
    {
      name: "pre-o-biotics",
      input: {
        priceRub: 4500,
        servings: 15,
        howToUse:
          "Взрослым принимать содержимое 1\u00A0стика 1\u00A0раз в день после еды, запивая водой.",
      },
      days: 15,
      dose: "1 стик/день",
    },
    {
      name: "collagen",
      input: {
        priceRub: 4450,
        servings: 15,
        howToUse: "Размешать содержимое 1\u00A0пакета в 240\u00A0мл воды. Принимать 1\u00A0раз в день до еды.",
      },
      days: 15,
      dose: "1 пакет/день",
    },
    {
      name: "energy-go-stix",
      input: {
        priceRub: 4550,
        servings: 30,
        howToUse: "Растворить содержимое 1\u00A0стика в 240–300\u00A0мл прохладной воды.",
      },
      days: 30,
      dose: "1 стик/день",
    },
  ];

  for (const c of cases) {
    const result = calculateProductCourseMetrics(c.input);
    assert.equal(result.durationDays, c.days, `${c.name}: expected ${c.days} days`);
    assert.equal(result.dailyDoseShort, c.dose, `${c.name}: expected ${c.dose}`);
    assert.ok(result.durationLabel, `${c.name}: durationLabel should be populated`);
  }
});

test("buildNormalizedGallery guarantees 4 slots, removes redundant Видео prefix, and never duplicates Slot 2 as video poster", () => {
  const gallery = buildNormalizedGallery({
    id: "test-formula",
    name: "Трансфер Фактор Классик",
    image: "/pack.webp",
    shortDescription: "",
    mainDescription: "",
    lp: 38,
    priceRub: 4650,
    mainSupport: ["Иммунитет"],
    howToUse: "",
    composition: "",
    keyIngredients: [],
    keyBenefits: [],
    scientificEvidence: "",
    categories: ["Иммунитет"],
    gallery: [
      { type: "image", src: "/macro.jpg", alt: "Макро", caption: "Макро" },
      { type: "image", src: "/ritual.jpg", alt: "Порция", caption: "Порция" },
      { type: "video", src: "https://www.w3schools.com/html/mov_bbb.mp4", poster: "/macro.jpg" },
    ],
  });

  assert.equal(gallery.length, 4);
  assert.equal(gallery[0]?.src, "/pack.webp");
  assert.equal(gallery[1]?.src, "/macro.jpg");
  assert.equal(gallery[2]?.src, "/ritual.jpg");
  assert.equal(gallery[3]?.type, "video");
  assert.equal(gallery[3]?.src, "/videos/why-4life-transfer-factor.webm");
  assert.equal(gallery[3]?.poster, "/videos/why-4life-poster.webp");
  assert.notEqual(gallery[3]?.poster, gallery[1]?.src);
  assert.ok(!gallery[3]?.caption?.startsWith("Видео"), "Video caption must not start with redundant 'Видео'");
});

test("Catalog source files contain zero stock URLs, zero banned MLM/medical claims, and map all 17 products", () => {
  const root = process.cwd();
  const productsSrc = fs.readFileSync(path.join(root, "src/data/productsData.ts"), "utf8");
  const ingredientsSrc = fs.readFileSync(path.join(root, "src/data/ingredientsData.ts"), "utf8");
  const helpersSrc = fs.readFileSync(path.join(root, "src/utils/catalogHelpers.ts"), "utf8");

  // 1. Zero Unsplash or W3Schools stock placeholders in data files or fallback URLs
  for (const [name, content] of [
    ["productsData.ts", productsSrc],
    ["ingredientsData.ts", ingredientsSrc],
  ] as const) {
    assert.ok(!content.includes("unsplash.com"), `${name} must not contain unsplash.com URLs`);
    assert.ok(!content.includes("w3schools.com"), `${name} must not contain w3schools.com URLs`);
  }
  assert.ok(
    !helpersSrc.includes("https://images.unsplash.com"),
    "catalogHelpers.ts must not contain hardcoded Unsplash fallback URLs",
  );

  // 2. Zero banned clichés, negative framing, or RF ФЗ-38 medical claims in productsData.ts
  const bannedPhrases = [
    "Единственное желе в мире",
    "Изысканный вкус",
    "как в годы молодости",
    "гепатопротекторные",
    "снижению уровня глюкозы",
    "чувствительность к инсулину",
    "эректильную",
    "Без перевозбуждения",
    "Без Трансфер Факторов",
    "Ежедневный ритуал",
    "Видео ·",
    "ашваганд",
    "ускоренной трансформации тела",
  ];
  for (const phrase of bannedPhrases) {
    assert.ok(
      !productsSrc.toLowerCase().includes(phrase.toLowerCase()),
      `productsData.ts must not contain banned phrase: "${phrase}"`,
    );
  }

  // 3. All 17 products present in both productsData.ts and ingredientsData.ts
  for (const id of ALL_17_PRODUCT_IDS) {
    assert.ok(
      productsSrc.includes(`id: "${id}"`),
      `productsData.ts missing product id: ${id}`,
    );
    assert.ok(
      ingredientsSrc.includes(`"${id}":`) || ingredientsSrc.includes(`${id}:`),
      `ingredientsData.ts missing active ingredient mapping for: ${id}`,
    );
  }

  // 4. Strict 4 + 3 + 4 + 3 + 3 = 17 exclusive single-category partition & zero chemical jargon on covers
  const categoryMatches = [...productsSrc.matchAll(/categories:\s*\[([^\]]+)\]/g)].map((m) =>
    [...(m[1] ?? "").matchAll(/"([^"]+)"/g)].map((q) => q[1] ?? ""),
  );
  assert.equal(categoryMatches.length, 17, "Expected 17 product category arrays");

  const countsByCategory = new Map<string, number>();
  for (const cats of categoryMatches) {
    assert.equal(cats.length, 1, `Each product must belong to exactly 1 filter category, got: ${cats.join(", ")}`);
    const cat = cats[0] ?? "";
    countsByCategory.set(cat, (countsByCategory.get(cat) ?? 0) + 1);
  }
  assert.equal(countsByCategory.get("Иммунитет"), 4);
  assert.equal(countsByCategory.get("Энергия и фокус"), 3);
  assert.equal(countsByCategory.get("Сердце и баланс"), 4);
  assert.equal(countsByCategory.get("Пищеварение и детокс"), 3);
  assert.equal(countsByCategory.get("Спорт и метаболизм"), 3);

  const shortDescMatches = [...productsSrc.matchAll(/shortDescription:\s*\n?\s*"([^"]+)"/g)].map((m) => m[1] ?? "");
  assert.equal(shortDescMatches.length, 17, "Expected 17 product shortDescriptions");
  const bannedCoverTerms = [
    "коэнзим q10",
    "фосфатидилсерин",
    "силимарин",
    "l-цитруллин",
    "джимнем",
    "форсколин",
    "фитоэстроген",
    "индол",
    "пептидн",
    "формул",
  ];
  for (const desc of shortDescMatches) {
    const lower = desc.toLowerCase();
    for (const term of bannedCoverTerms) {
      assert.ok(
        !lower.includes(term),
        `Card shortDescription must not contain jargon or 'формул' ("${term}"): "${desc}"`,
      );
    }
  }
});

test("buildCompactQrOrderPayload uses Russian for small orders and fits ALL 17 products (and 25 items) without truncation", () => {
  // 1. Small 2-item order -> crisp Russian text
  const smallItems: OrderLineItem[] = [
    { id: "tf-classic", name: "Трансфер Фактор Классик", quantity: 1, lp: 38 },
    { id: "tf-plus", name: "Трансфер Фактор Плюс", quantity: 2, lp: 50 },
  ];
  const smallPayload = buildCompactQrOrderPayload(smallItems, "79296811022", "12299550");
  assert.equal(smallPayload.encoding, "ru");
  assert.equal(smallPayload.isTruncated, false);
  assert.equal(smallPayload.omittedCount, 0);
  assert.ok(smallPayload.text.includes("ТФ Классик x1"));
  assert.ok(smallPayload.text.includes("ТФ Плюс x2"));

  // 2. Full 17-product 4Life RF catalog simultaneously -> zero truncation, fits QR <= Version 14
  const all17Items: OrderLineItem[] = ALL_17_PRODUCT_IDS.map((id, index) => ({
    id,
    name: `Продукт ${index + 1}`,
    quantity: (index % 3) + 1,
    lp: 40,
  }));
  const full17 = buildCompactQrOrderPayload(all17Items, "79296811022", "12299550");
  assert.equal(full17.encoding, "ascii");
  assert.equal(full17.isTruncated, false);
  assert.equal(full17.omittedCount, 0);
  assert.ok(full17.url.length <= MAX_QR_BYTE_CAPACITY, `17-item QR URL too long: ${full17.url.length}`);
  assert.ok(full17.text.includes("TF Classic x1"));
  assert.ok(full17.text.includes("Energy Go Stix x2"));
  assert.ok(!full17.text.includes("+"), "17-item QR payload must never truncate with +N");

  const matrix17 = generateQrMatrix(full17.url);
  assert.ok(matrix17.version <= 14, `Expected 17-item QR version <= 14, got v${matrix17.version}`);
  assert.equal(matrix17.size, matrix17.version * 4 + 17);

  // 3. Large 25-item order -> still fits cleanly inside QR Versions 15–18 with zero truncation
  const large25Items: OrderLineItem[] = Array.from({ length: 25 }, (_, i) => ({
    name: `Комплекс ${i + 1}`,
    quantity: 1,
    lp: 30,
  }));
  const full25 = buildCompactQrOrderPayload(large25Items, "79296811022", "12299550");
  assert.equal(full25.isTruncated, false);
  assert.equal(full25.omittedCount, 0);
  assert.ok(full25.url.length <= MAX_QR_BYTE_CAPACITY);
  const matrix25 = generateQrMatrix(full25.url);
  assert.ok(matrix25.version <= 18, `Expected 25-item QR version <= 18, got v${matrix25.version}`);
  assert.equal(matrix25.modules.length, matrix25.size);

  // 4. Verify QR Versions 15..18 dimensions & corner finder patterns explicitly
  for (const [len, expectedVersion] of [
    [480, 15],
    [550, 16],
    [610, 17],
    [680, 18],
  ] as const) {
    const m = generateQrMatrix("A".repeat(len));
    assert.equal(m.version, expectedVersion);
    assert.equal(m.size, expectedVersion * 4 + 17);
    assert.equal(m.modules[0]?.[0], true);
    assert.equal(m.modules[0]?.[m.size - 1], true);
    assert.equal(m.modules[m.size - 1]?.[0], true);
  }
});

test("filterProducts matches both Russian names and Latin 4Life bottle names / IDs", () => {
  const sample = [
    {
      id: "renuvo",
      name: "Ренуво",
      image: "",
      shortDescription: "Адаптогенный комплекс",
      mainDescription: "",
      lp: 44,
      priceRub: 5500,
      mainSupport: ["Энергия"],
      howToUse: "",
      composition: "",
      keyIngredients: [],
      keyBenefits: [],
      scientificEvidence: "",
      categories: ["Энергия и фокус"],
    },
    {
      id: "tf-plus",
      name: "Трансфер Фактор Плюс",
      image: "",
      shortDescription: "Иммунная поддержка",
      mainDescription: "",
      lp: 50,
      priceRub: 6950,
      mainSupport: ["Иммунитет"],
      howToUse: "",
      composition: "",
      keyIngredients: [],
      keyBenefits: [],
      scientificEvidence: "",
      categories: ["Иммунитет"],
    },
  ];
  assert.equal(filterProducts(sample, "all", "renuvo").length, 1);
  assert.equal(filterProducts(sample, "all", "TF Plus").length, 1);
  assert.equal(filterProducts(sample, "all", "ренуво").length, 1);
});

