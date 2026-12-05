/**
 * @module src/components/sandbox/partnership-s4/portalCinemaData.ts
 * @description Binds the 3 verified 4:3 editorial WebP photographs in src/assets/images/partnership-s4/
 * with the pure Layer-1 copy core in portalCinemaUtils.ts.
 */

import blade01Infrastructure from "@/assets/images/partnership-s4/s4-blade-01-infrastructure.webp";
import blade02Dialogue from "@/assets/images/partnership-s4/s4-blade-02-dialogue.webp";
import blade03Atelier from "@/assets/images/partnership-s4/s4-blade-03-atelier.webp";
import { PORTAL_CHAPTER_COPY, type PortalChapterCopy } from "./portalCinemaUtils";

export interface PortalChapterAsset extends PortalChapterCopy {
  readonly imageSrc: string;
  readonly width: number;
  readonly height: number;
}

const CHAPTER_IMAGE_MAP: readonly [string, string, string] = [
  blade01Infrastructure,
  blade02Dialogue,
  blade03Atelier,
] as const;

export const PORTAL_CHAPTERS: readonly [
  PortalChapterAsset,
  PortalChapterAsset,
  PortalChapterAsset,
] = [
  {
    ...PORTAL_CHAPTER_COPY[0],
    imageSrc: CHAPTER_IMAGE_MAP[0],
    width: 1600,
    height: 1200,
  },
  {
    ...PORTAL_CHAPTER_COPY[1],
    imageSrc: CHAPTER_IMAGE_MAP[1],
    width: 1600,
    height: 1200,
  },
  {
    ...PORTAL_CHAPTER_COPY[2],
    imageSrc: CHAPTER_IMAGE_MAP[2],
    width: 1600,
    height: 1200,
  },
] as const;
