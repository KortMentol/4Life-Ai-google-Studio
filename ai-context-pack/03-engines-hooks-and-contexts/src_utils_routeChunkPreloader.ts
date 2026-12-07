/**
 * @module src/utils/routeChunkPreloader.ts
 * @description On-demand lazy route chunk loader executed strictly under the opaque black
 * transition curtain (never during Wave `in` motion). Resolves in <1ms when the chunk was
 * already prefetched during idle warm-up, and prevents `<Suspense fallback={null}>` flashes
 * on slow 4G / saveData / immediate first clicks.
 */

import type { PerformanceTier } from "@/utils/devicePerformance/devicePerformance";

type ChunkLoader = () => Promise<unknown>;

const ROUTE_CHUNK_LOADERS: Readonly<Record<string, ChunkLoader>> = {
  "/products": () => import("@/pages/ProductsPage"),
  "/about": () => import("@/pages/AboutPage"),
  "/about-me": () => import("@/pages/AboutMePage"),
  "/contact": () => import("@/pages/ContactPage"),
  "/partnership": () => import("@/pages/PartnershipPage"),
  "/how-to-buy": () => import("@/pages/HowToBuyPage"),
};

const loadedKeys = new Set<string>();

export interface RoutePreloadOptions {
  readonly tier?: PerformanceTier;
  readonly isTouch?: boolean;
}

const getLoadersForRoute = (
  cleanPath: string,
  options?: RoutePreloadOptions,
): ReadonlyArray<{ readonly key: string; readonly load: ChunkLoader }> => {
  if (cleanPath === "/") {
    const loaders: Array<{ readonly key: string; readonly load: ChunkLoader }> = [
      { key: "home:showcase", load: () => import("@/components/ui/ImmersiveProductShowcase") },
    ];
    // Load heavy WebGL sub-chunks strictly for Desktop Medium/High (0 bytes on Touch & Low PC)
    if (options && !options.isTouch && options.tier && options.tier !== "low") {
      loaders.push(
        { key: "home:fluid", load: () => import("@/components/effects/SectionFluidEffect") },
        { key: "home:grid3d", load: () => import("@/components/sections/MorphingVideoSection/components/Grid3DCanvas") },
      );
    }
    return loaders;
  }

  const routeLoader = ROUTE_CHUNK_LOADERS[cleanPath];
  return routeLoader ? [{ key: `route:${cleanPath}`, load: routeLoader }] : [];
};

/**
 * Ensures the target route's lazy JS chunks are loaded & parsed before revealing the route.
 * Never throws and always settles within `timeoutMs` so transitions can never hang.
 */
export const preloadRouteChunk = (
  pathname: string,
  timeoutMs = 1400,
  options?: RoutePreloadOptions,
): Promise<void> => {
  const cleanPath = pathname.split("?")[0]?.split("#")[0] || "/";
  const pending = getLoadersForRoute(cleanPath, options).filter((item) => !loadedKeys.has(item.key));

  if (pending.length === 0) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timerId);
      resolve();
    };

    const timerId = window.setTimeout(finish, timeoutMs);

    Promise.allSettled(
      pending.map((item) =>
        item.load().then(() => {
          loadedKeys.add(item.key);
        }),
      ),
    ).finally(finish);
  });
};
