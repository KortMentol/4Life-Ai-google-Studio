import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const EXPECTED_CATALOG: readonly { id: string; lp: number; priceRub: number }[] = [
  { id: "tf-classic", lp: 38, priceRub: 4650 },
  { id: "tf-trifactor", lp: 40, priceRub: 4850 },
  { id: "tf-plus", lp: 55, priceRub: 6350 },
  { id: "renuvo", lp: 42, priceRub: 5500 },
  { id: "riovida-burst", lp: 27, priceRub: 4350 },
  { id: "protf-chocolate", lp: 26, priceRub: 6500 },
  { id: "protf-vanilla", lp: 26, priceRub: 6500 },
  { id: "burn", lp: 38, priceRub: 5500 },
  { id: "transform-men", lp: 29, priceRub: 4100 },
  { id: "cardio", lp: 50, priceRub: 5950 },
  { id: "glucoach", lp: 50, priceRub: 5950 },
  { id: "recall", lp: 42, priceRub: 5500 },
  { id: "bellevie", lp: 43, priceRub: 5500 },
  { id: "super-detox", lp: 21, priceRub: 2850 },
  { id: "pre-o-biotics", lp: 32, priceRub: 4500 },
  { id: "collagen", lp: 28, priceRub: 4450 },
  { id: "energy-go-stix", lp: 36, priceRub: 4550 },
];

const sourcePath = path.resolve(process.cwd(), "src/data/productsData.ts");
const source = fs.readFileSync(sourcePath, "utf8");

function getProductBlock(id: string): string {
  const startMarker = `id: "${id}"`;
  const startIdx = source.indexOf(startMarker);
  assert.notEqual(startIdx, -1, `Missing product id "${id}" in productsData.ts`);
  const nextIdx = source.indexOf('\n    id: "', startIdx + startMarker.length);
  return nextIdx === -1 ? source.slice(startIdx) : source.slice(startIdx, nextIdx);
}

test("productsData contains exactly the 17 verified EAEU products with exact LP and RUB prices", () => {
  const idMatches = [...source.matchAll(/^\s{4}id:\s*"([^"]+)"/gm)].map((m) => m[1]);
  assert.equal(idMatches.length, 17, `Expected 17 products, found ${idMatches.length}`);
  assert.deepEqual(
    idMatches,
    EXPECTED_CATALOG.map((item) => item.id),
  );

  for (const item of EXPECTED_CATALOG) {
    const block = getProductBlock(item.id);
    const lpMatch = block.match(/lp:\s*(\d+)/);
    const priceMatch = block.match(/priceRub:\s*(\d+)/);
    assert.equal(Number(lpMatch?.[1]), item.lp, `LP mismatch for ${item.id}`);
    assert.equal(Number(priceMatch?.[1]), item.priceRub, `RUB price mismatch for ${item.id}`);
  }
});

test("EAEU Renuvo and Energy Go Stix compositions match RF rules with zero US-only ingredients", () => {
  const renuvo = getProductBlock("renuvo").toLowerCase();
  assert.ok(renuvo.includes("чёрного перца"), "EAEU Renuvo must include black pepper extract");
  assert.ok(!renuvo.includes("ашваганд"), "EAEU Renuvo must NOT include US ashwagandha");
  assert.ok(!renuvo.includes("ресвератрол"), "EAEU Renuvo must NOT include US resveratrol");

  const energy = getProductBlock("energy-go-stix").toLowerCase();
  assert.ok(energy.includes("бета-каротин"), "EAEU Energy Go Stix must include beta-carotene");
  assert.ok(!energy.includes("женьшен"), "EAEU Energy Go Stix must NOT include US ginseng");
});

test("productsData obeys RF domain guardrails (zero MyShop, zero medical cure claims)", () => {
  const lower = source.toLowerCase();
  assert.ok(!lower.includes("myshop"), "Must never reference MyShop in RF catalog");
  assert.ok(!/\bлечит\b|\bисцеляет\b/.test(lower), "Must frame strictly as БАД without medical cure claims");
});
