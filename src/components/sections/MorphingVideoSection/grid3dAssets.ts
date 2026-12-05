/**
 * @module src/components/sections/MorphingVideoSection/grid3dAssets.ts
 * @description Single source of truth for Section 2 3D flying gallery textures.
 *
 * Uses Vite's compile-time `import.meta.glob` to collect every image inside
 * `src/assets/images/grid3d/`, automatically content-hash each file for immutable
 * browser caching, and expose a deterministic, filename-agnostic ordered array.
 * Adding, renaming, or replacing files in `src/assets/images/grid3d/` requires
 * zero code changes in `Grid3DCanvas` or `Grid3D`.
 */

const rawGridModules = import.meta.glob<string>(
  "../../../assets/images/grid3d/*.{jpg,jpeg,png,webp,avif}",
  {
    eager: true,
    import: "default",
  },
);

const naturalCollator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

export const GRID_3D_IMAGE_URLS: readonly string[] = Object.entries(rawGridModules)
  .sort(([pathA], [pathB]) => naturalCollator.compare(pathA, pathB))
  .map(([, url]) => url);

/**
 * Safely resolves any non-negative or negative tile index to a hashed Vite asset URL.
 * Works identically regardless of file names or total file count in `src/assets/images/grid3d/`.
 */
export function getGrid3DImageUrl(index: number): string {
  const total = GRID_3D_IMAGE_URLS.length;
  if (total === 0) return "";
  const normalized = ((index % total) + total) % total;
  return GRID_3D_IMAGE_URLS[normalized] ?? "";
}
