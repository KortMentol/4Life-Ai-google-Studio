import type { DetailedProduct } from "@/data/productsData";
import type { ProductListItem } from "./ProductListContext.helpers";

/** @description Ключ для хранения списка продуктов в `localStorage`. */
export const STORAGE_KEY = "productList4life";

export interface StoredCartEntry {
  readonly id: string;
  readonly quantity: number;
}

export const DEFAULT_MAX_QTY_PER_PRODUCT = 10;
export const DEFAULT_MAX_TOTAL_CART_ITEMS = 30;

/**
 * Serializes active cart items to minimal `{ id, quantity }` tuples so cached
 * product thumbnails (Vite content-hashed URLs) and prices never go stale across deploys.
 */
export function serializeCartItems(
  items: ReadonlyArray<Pick<ProductListItem, "id" | "quantity">>,
): StoredCartEntry[] {
  const result: StoredCartEntry[] = [];
  for (const item of items) {
    if (!item || typeof item.id !== "string" || !item.id.trim()) continue;
    const qty = Math.floor(item.quantity);
    if (!Number.isFinite(qty) || qty <= 0) continue;
    result.push({ id: item.id, quantity: qty });
  }
  return result;
}

/**
 * Hydrates stored cart payloads (both compact `{ id, quantity }` and legacy full
 * `DetailedProduct` snapshots) strictly from the current `catalog` by product `id`.
 * Drops unknown/removed IDs, merges duplicates, and enforces per-item & global caps.
 */
export function hydrateCartItems(
  raw: unknown,
  catalog: readonly DetailedProduct[],
  maxQtyPerProduct: number = DEFAULT_MAX_QTY_PER_PRODUCT,
  maxTotalItems: number = DEFAULT_MAX_TOTAL_CART_ITEMS,
): ProductListItem[] {
  if (!Array.isArray(raw) || catalog.length === 0) return [];

  const byId = new Map<string, DetailedProduct>();
  for (const product of catalog) {
    byId.set(product.id, product);
  }

  const orderedIds: string[] = [];
  const qtyById = new Map<string, number>();
  let totalCount = 0;

  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as { id?: unknown; quantity?: unknown };
    if (typeof record.id !== "string") continue;

    const product = byId.get(record.id);
    if (!product) continue;

    const parsedQty =
      typeof record.quantity === "number" ? Math.floor(record.quantity) : 0;
    if (!Number.isFinite(parsedQty) || parsedQty <= 0) continue;

    const existingQty = qtyById.get(product.id) ?? 0;
    const remainingForItem = Math.max(0, maxQtyPerProduct - existingQty);
    const remainingGlobal = Math.max(0, maxTotalItems - totalCount);
    const delta = Math.min(parsedQty, remainingForItem, remainingGlobal);
    if (delta <= 0) continue;

    if (existingQty === 0) {
      orderedIds.push(product.id);
    }
    qtyById.set(product.id, existingQty + delta);
    totalCount += delta;
  }

  const hydrated: ProductListItem[] = [];
  for (const id of orderedIds) {
    const product = byId.get(id);
    const quantity = qtyById.get(id) ?? 0;
    if (!product || quantity <= 0) continue;
    hydrated.push({ ...product, quantity });
  }

  return hydrated;
}

/**
 * Loads cart entries from `localStorage` and hydrates them against the live catalog.
 */
export const loadFromStorage = (
  catalog: readonly DetailedProduct[],
): ProductListItem[] => {
  if (typeof window === "undefined") return [];
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    return hydrateCartItems(parsed, catalog);
  } catch {
    return [];
  }
};

/**
 * Persists minimal `{ id, quantity }` entries to `localStorage`.
 */
export const saveToStorage = (
  items: ReadonlyArray<Pick<ProductListItem, "id" | "quantity">>,
): void => {
  if (typeof window === "undefined") return;
  try {
    const compact = serializeCartItems(items);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
  } catch {
    /* silent in sandboxed iframes */
  }
};
