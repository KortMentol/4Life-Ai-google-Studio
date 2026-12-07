/**
 * @module src/components/sections/PartnershipSection/zoomPortalData.ts
 * @description Binds Vite-hashed WebP assets (4 visual frames + static Act I/III silk backdrop)
 * to the pure geometry & Layer-1 copy core. Swapping final bespoke visuals requires ONLY replacing
 * `s4-portal-center.webp` and `s4-tile-01/02/03.webp` inside `src/assets/images/partnership-s4/`.
 */

import goldSilkBackdropImg from "@/assets/images/partnership-s4/s4-gold-silk-backdrop.webp";
import portalCenterImg from "@/assets/images/partnership-s4/s4-portal-center.webp";
import tile01Img from "@/assets/images/partnership-s4/s4-tile-01.webp";
import tile02Img from "@/assets/images/partnership-s4/s4-tile-02.webp";
import tile03Img from "@/assets/images/partnership-s4/s4-tile-03.webp";
import {
  ZOOM_TILE_SPECS,
  type ZoomTileId,
  type ZoomTileSpecBase,
} from "./zoomPortalUtils";

export interface ZoomTileAsset extends ZoomTileSpecBase {
  readonly imageSrc?: string;
  readonly imgWidth?: number;
  readonly imgHeight?: number;
}

export const ACT_SILK_BACKDROP_SRC = goldSilkBackdropImg;

const VISUAL_MEDIA_MAP: Partial<
  Record<ZoomTileId, { src: string; width: number; height: number }>
> = {
  "center-portal": { src: portalCenterImg, width: 1920, height: 1080 },
  "top-wide": { src: tile01Img, width: 800, height: 600 },
  "right-mid": { src: tile02Img, width: 800, height: 600 },
  "bottom-center": { src: tile03Img, width: 800, height: 600 },
};

export const ZOOM_TILES: readonly ZoomTileAsset[] = ZOOM_TILE_SPECS.map((spec) => {
  const media = VISUAL_MEDIA_MAP[spec.id];
  if (!media) return spec;
  return {
    ...spec,
    imageSrc: media.src,
    imgWidth: media.width,
    imgHeight: media.height,
  };
});

export const STATIC_LOW_MEDIA = {
  heroSrc: portalCenterImg,
  heroAlt: ZOOM_TILE_SPECS[0]?.alt ?? "Горизонт партнёрства 4Life",
  heroWidth: 1920,
  heroHeight: 1080,
  secondary1Src: tile01Img,
  secondary1Alt: ZOOM_TILE_SPECS[1]?.alt ?? "Производство 4Life",
  secondary2Src: tile02Img,
  secondary2Alt: ZOOM_TILE_SPECS[3]?.alt ?? "Живой разговор",
  tileWidth: 800,
  tileHeight: 600,
} as const;

export * from "./zoomPortalUtils";
