import cellularMacroImg from "@/assets/images/cellular_macro_obsidian_1795192950822.jpg";
import showcaseOpticsImg from "@/assets/images/showcase_immune_optics_1795221771793.jpg";
import utahLabImg from "@/assets/images/utah_cgmp_laboratory_1795192951687.jpg";
import chapterQualityImg from "@/assets/images/video_chapter_quality_1795221773477.jpg";
import chapterScienceImg from "@/assets/images/video_chapter_science_1795221772449.jpg";
import chapterVitalityImg from "@/assets/images/video_chapter_vitality_1795221772807.jpg";
import { why4LifePoster, why4LifeVideo } from "@/assets/mediaAssets";
import { DetailedProduct, GalleryItem } from "@/data/productsData";
import { buildNormalizedGallery } from "@/utils/catalogHelpers";
import { isCoarseTouchDevice } from "@/utils/devicePerformance/devicePerformance";

const LOCAL_GALLERY_POOL = [
  chapterScienceImg,
  chapterQualityImg,
  cellularMacroImg,
  utahLabImg,
  showcaseOpticsImg,
  chapterVitalityImg,
] as const;

function hashString(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h;
}

/**
 * Normalizes product gallery into 4 crisp local-asset-backed slots
 * (zero broken external Unsplash or third-party demo video URLs).
 */
export function buildGallery(product: DetailedProduct): GalleryItem[] {
  const normalized = buildNormalizedGallery(product, {
    videoSrc: why4LifeVideo,
    videoPoster: why4LifePoster,
  });
  const seed = hashString(product.id);
  const localPhoto1 = LOCAL_GALLERY_POOL[seed % LOCAL_GALLERY_POOL.length] ?? chapterScienceImg;
  const localPhoto2 = LOCAL_GALLERY_POOL[(seed + 2) % LOCAL_GALLERY_POOL.length] ?? chapterQualityImg;

  return normalized.map((item, idx) => {
    if (idx === 0) return item;
    if (item.type === "video") {
      const safeSrc = item.src.includes("w3schools.com") ? why4LifeVideo : item.src;
      const safePoster =
        item.poster && !item.poster.includes("unsplash.com") ? item.poster : why4LifePoster;
      return {
        ...item,
        src: safeSrc,
        poster: safePoster,
      };
    }
    const isExternalStock = item.src.includes("unsplash.com");
    if (!isExternalStock) return item;
    return {
      ...item,
      src: idx === 1 ? localPhoto1 : localPhoto2,
    };
  });
}

export const IS_TOUCH = isCoarseTouchDevice();
