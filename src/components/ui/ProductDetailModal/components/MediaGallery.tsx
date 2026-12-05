/**
 * @module MediaGallery
 * @description 4-slot Swiss editorial product media gallery:
 * Slot 0: Original packshot on monochrome obsidian lightbox
 * Slots 1–2: Bespoke macro essence & daily ritual photography
 * Slot 3: On-demand video player with dedicated video poster thumbnail (never duplicates Slot 2)
 */

import { why4LifePoster } from "@/assets/mediaAssets";
import { GalleryItem } from "@/data/productsData";
import { Icons } from "@/utils/icons";
import React, { useCallback, useEffect, useRef } from "react";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import { Swiper, SwiperSlide } from "swiper/react";
import { MediaSlide } from "./MediaSlide";

interface MediaGalleryProps {
  gallery: GalleryItem[];
  activeIndex: number;
  onIndexChange: (index: number) => void;
  isMobile: boolean;
  auraColor: string;
}

export const MediaGallery: React.FC<MediaGalleryProps> = ({
  gallery,
  activeIndex,
  onIndexChange,
  isMobile,
  auraColor,
}) => {
  const swiperRef = useRef<SwiperType | null>(null);

  useEffect(() => {
    const s = swiperRef.current;
    if (!s || s.destroyed) return;
    if (s.activeIndex !== activeIndex) s.slideTo(activeIndex, 240);
  }, [activeIndex]);

  const handleSlideChange = useCallback(
    (s: SwiperType) => {
      onIndexChange(s.activeIndex);
    },
    [onIndexChange],
  );

  if (!gallery.length) return null;

  const activeItem = gallery[activeIndex];
  const captionText =
    activeItem?.caption ??
    activeItem?.alt ??
    (activeIndex === 0 ? "Упаковка · оригинал 4Life" : `Кадр ${activeIndex + 1}`);

  return (
    <div className="flex flex-col w-full h-full gap-2.5">
      {/* Main viewport */}
      <div className="relative flex-1 min-h-0 w-full rounded-2xl overflow-hidden bg-[#050a14] border border-white/[0.08]">
        <Swiper
          onSwiper={(s) => {
            swiperRef.current = s;
          }}
          onSlideChange={handleSlideChange}
          initialSlide={activeIndex}
          allowTouchMove={isMobile}
          speed={280}
          style={{ width: "100%", height: "100%" }}
          className="modal-gallery-swiper"
        >
          {gallery.map((item, i) => (
            <SwiperSlide key={`${item.type}-${i}`} style={{ width: "100%", height: "100%" }}>
              <MediaSlide
                item={item}
                isActive={i === activeIndex}
                isBottleSlide={i === 0}
                auraColor={auraColor}
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Quiet museum-grade caption bar */}
      <div className="flex items-center justify-between gap-3 px-0.5 flex-shrink-0">
        <span className="text-xs text-slate-400 truncate">{captionText}</span>
        <span className="typography-mono text-[11px] text-slate-500 tabular-nums flex-shrink-0">
          {String(activeIndex + 1).padStart(2, "0")} / {String(gallery.length).padStart(2, "0")}
        </span>
      </div>

      {/* 4-slot media switcher: crisp 1px architectural border, distinct video poster frame */}
      <div className="grid grid-cols-4 gap-2.5 flex-shrink-0">
        {gallery.map((item, i) => {
          const active = i === activeIndex;
          const isVideo = item.type === "video";
          const thumb = isVideo ? (item.poster ?? why4LifePoster) : item.src;

          return (
            <button
              key={`thumb-${i}`}
              type="button"
              onClick={() => onIndexChange(i)}
              aria-label={
                isVideo
                  ? "Смотреть видео о продукте"
                  : (item.caption ?? item.alt ?? `Фото ${i + 1}`)
              }
              aria-pressed={active}
              className={`relative h-14 md:h-[62px] rounded-xl overflow-hidden border transition-[border-color,opacity] duration-200 cursor-pointer flex items-center justify-center bg-[#050a14] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 ${
                active
                  ? "border-cyan-400/80 opacity-100"
                  : "border-white/[0.08] opacity-60 hover:opacity-100 hover:border-white/25"
              }`}
            >
              {isVideo ? (
                <>
                  <img
                    src={thumb}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-55"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-[#03050a]/35"
                  />
                  <span
                    aria-hidden="true"
                    className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center border transition-colors ${
                      active
                        ? "bg-cyan-400/20 border-cyan-300/70 text-cyan-200"
                        : "bg-[#03050a]/75 border-white/25 text-white"
                    }`}
                  >
                    <Icons.Play fill="currentColor" stroke="none" className="w-2.5 h-2.5 ml-0.5" />
                  </span>
                </>
              ) : (
                <img
                  src={thumb}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className={`w-full h-full ${i === 0 ? "object-contain p-1.5" : "object-cover"}`}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
