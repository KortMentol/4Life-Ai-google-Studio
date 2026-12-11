import assert from "node:assert/strict";
import test from "node:test";
import type { DetailedProduct } from "@/data/productsData";
import { hydrateCartItems, serializeCartItems } from "./ProductListUtils";

function makeMockProduct(
  id: string,
  name: string,
  priceRub: number,
  lp: number,
  image: string,
): DetailedProduct {
  return {
    id,
    name,
    image,
    shortDescription: "",
    mainDescription: "",
    lp,
    priceRub,
    mainSupport: ["Иммунитет"],
    howToUse: "",
    composition: "",
    keyIngredients: [],
    keyBenefits: [],
    scientificEvidence: "",
    categories: ["Иммунитет"],
  };
}

const MOCK_CATALOG: readonly DetailedProduct[] = [
  makeMockProduct("tf-classic", "Трансфер Фактор Классик", 4650, 38, "/assets/img/tf-classic-NEWHASH.webp"),
  makeMockProduct("tf-plus", "Трансфер Фактор Плюс", 6950, 50, "/assets/img/tf-plus-NEWHASH.webp"),
  makeMockProduct("renuvo", "Ренуво", 5500, 44, "/assets/img/renuvo-NEWHASH.webp"),
];

test("serializeCartItems stores minimal { id, quantity } entries without stale URLs or prices", () => {
  const serialized = serializeCartItems([
    { ...MOCK_CATALOG[0]!, quantity: 2 },
    { ...MOCK_CATALOG[1]!, quantity: 0 },
    { ...MOCK_CATALOG[2]!, quantity: 1.9 },
  ]);

  assert.deepEqual(serialized, [
    { id: "tf-classic", quantity: 2 },
    { id: "renuvo", quantity: 1 },
  ]);
  assert.equal("image" in (serialized[0] as object), false);
  assert.equal("priceRub" in (serialized[0] as object), false);
});

test("hydrateCartItems refreshes stale legacy localStorage snapshots from current catalog", () => {
  const legacyPayload = [
    {
      id: "tf-plus",
      name: "Старое название",
      image: "/assets/img/tf-plus-BROKEN_OLD_HASH.webp",
      priceRub: 4000,
      lp: 45,
      quantity: 3,
    },
    { id: "removed-product-id", quantity: 2 },
    { id: "renuvo", quantity: 2 },
  ];

  const hydrated = hydrateCartItems(legacyPayload, MOCK_CATALOG);
  assert.equal(hydrated.length, 2);
  assert.equal(hydrated[0]?.id, "tf-plus");
  assert.equal(hydrated[0]?.image, "/assets/img/tf-plus-NEWHASH.webp");
  assert.equal(hydrated[0]?.priceRub, 6950);
  assert.equal(hydrated[0]?.lp, 50);
  assert.equal(hydrated[0]?.quantity, 3);
  assert.equal(hydrated[1]?.id, "renuvo");
  assert.equal(hydrated[1]?.quantity, 2);
});

test("hydrateCartItems merges duplicate IDs and enforces per-item & global quantity caps", () => {
  const raw = [
    { id: "tf-classic", quantity: 7 },
    { id: "tf-classic", quantity: 8 },
    { id: "tf-plus", quantity: 10 },
    { id: "renuvo", quantity: 20 },
    { id: "renuvo", quantity: -5 },
    { id: "renuvo", quantity: Number.NaN },
  ];

  const hydrated = hydrateCartItems(raw, MOCK_CATALOG, 10, 25);
  assert.equal(hydrated.length, 3);
  assert.equal(hydrated[0]?.quantity, 10); // clamped per-item max 10
  assert.equal(hydrated[1]?.quantity, 10);
  assert.equal(hydrated[2]?.quantity, 5); // clamped by remaining global cap (25 - 20 = 5)
});
