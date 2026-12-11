/**
 * Compile-time debug tools switch:
 * - `npm run dev` (`DEV === true`): enabled
 * - `npm run build:qa` / `npm run preview:qa` (`MODE === "qa"`): enabled in minified bundle
 * - `npm run build` (`MODE === "production"`): statically folds to `false`, allowing Rollup
 *   to tree-shake 100% of debug panels, `effectsDebugStore`, `FLAGS_METADATA`, and localStorage reads.
 */
export const IS_DEBUG_TOOLS_ENABLED: boolean =
  import.meta.env.DEV || import.meta.env.MODE === "qa";
