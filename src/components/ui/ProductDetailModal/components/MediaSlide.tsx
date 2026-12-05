/**
 * @module MediaSlide
 * @description Renders a single modal media slot:
 * Slot 0 (isBottleSlide): unified monochrome architectural studio lightbox (matches catalog cards).
 * Slots 1–2: editorial macro & daily ritual photography without text overlays.
 * Slot 3: on-demand local video player (preload="none" until active) with a SINGLE play affordance
 * when paused, minimal circular icon controls when playing, and GPU hairline progress bar.
 */

import { GalleryItem } from "@/data/productsData";
import { Icons } from "@/utils/icons";
import React, { useCallback, useEffect, useRef, useState } from "react";

interface MediaSlideProps {
  item: GalleryItem;
  isActive: boolean;
  isBottleSlide?: boolean;
  auraColor?: string;
}

const MODAL_LIGHTBOX_BG =
  "radial-gradient(ellipse 74% 58% at 50% 24%, rgba(186, 230, 253, 0.085) 0%, rgba(14, 165, 233, 0.028) 44%, rgba(5, 10, 20, 0) 78%), linear-gradient(180deg, rgba(255, 255, 255, 0.03) 0%, rgba(5, 10, 20, 0) 36%)";

export const MediaSlide: React.FC<MediaSlideProps> = ({
  item,
  isActive,
  isBottleSlide = false,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    if (isActive) {
      const playPromise = v.play();
      if (playPromise) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
    } else {
      v.pause();
      v.currentTime = 0;
      setIsPlaying(false);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = "scaleX(0)";
      }
    }
  }, [isActive]);

  const handleTogglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      v.pause();
      setIsPlaying(false);
    }
  }, []);

  const handleToggleMute = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    const nextMuted = !v.muted;
    v.muted = nextMuted;
    setIsMuted(nextMuted);
  }, []);

  const handleTimeUpdate = useCallback(() => {
    const v = videoRef.current;
    const bar = progressBarRef.current;
    if (!v || !bar || !v.duration || !Number.isFinite(v.duration)) return;
    const ratio = Math.min(1, Math.max(0, v.currentTime / v.duration));
    bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }, []);

  if (item.type === "video") {
    return (
      <div className="relative w-full h-full bg-[#03050a] flex items-center justify-center overflow-hidden">
        <video
          ref={videoRef}
          src={isActive ? item.src : undefined}
          poster={item.poster}
          muted={isMuted}
          loop
          playsInline
          preload={isActive ? "metadata" : "none"}
          onTimeUpdate={handleTimeUpdate}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onClick={handleTogglePlay}
          className="w-full h-full object-cover cursor-pointer"
        />

        {/* Soft edge scrim for legible controls */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#03050a]/80 via-[#03050a]/25 to-transparent"
        />

        {/* Single sculptural play affordance when paused (zero duplicate play button) */}
        {!isPlaying && (
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label="Воспроизвести видео"
            className="absolute inset-0 flex items-center justify-center bg-black/20 cursor-pointer focus-visible:outline-none group"
          >
            <span className="w-14 h-14 rounded-full bg-[#040811]/85 border border-white/25 group-hover:border-white/55 group-hover:scale-105 flex items-center justify-center transition-[border-color,transform] duration-200">
              <Icons.Play fill="currentColor" stroke="none" className="w-5 h-5 text-white ml-0.5" />
            </span>
          </button>
        )}

        {/* Minimal icon-only playback controls while active & playing */}
        {isActive && isPlaying && (
          <div className="absolute bottom-3.5 right-3.5 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label="Поставить видео на паузу"
              className="h-9 w-9 rounded-full bg-[#040811]/80 hover:bg-[#081224] border border-white/15 hover:border-white/30 text-slate-200 hover:text-white inline-flex items-center justify-center cursor-pointer transition-colors active:scale-95"
            >
              <Icons.Pause className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? "Включить звук видео" : "Выключить звук видео"}
              className="h-9 w-9 rounded-full bg-[#040811]/80 hover:bg-[#081224] border border-white/15 hover:border-white/30 text-slate-200 hover:text-white inline-flex items-center justify-center cursor-pointer transition-colors active:scale-95"
            >
              {isMuted ? (
                <Icons.VolumeX className="w-4 h-4 text-slate-300" />
              ) : (
                <Icons.Volume2 className="w-4 h-4 text-cyan-300" />
              )}
            </button>
          </div>
        )}

        {/* GPU-composited hairline video progress bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/10"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-cyan-400/85"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    );
  }

  if (isBottleSlide) {
    return (
      <div
        className="relative w-full h-full bg-[#050a14] flex items-center justify-center overflow-hidden p-7 md:p-11"
        style={{ backgroundImage: MODAL_LIGHTBOX_BG }}
      >
        {/* Pure pre-baked radial contact shadow under bottle (centered without translateX) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-6 inset-x-0 mx-auto w-48 h-7 rounded-full"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at center, rgba(0, 0, 0, 0.88) 0%, rgba(0, 0, 0, 0.34) 48%, transparent 74%)",
          }}
        />
        <img
          src={item.src}
          alt={item.alt ?? ""}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          className="relative z-10 max-h-[86%] max-w-[82%] w-auto h-auto object-contain"
        />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#050912] flex items-center justify-center overflow-hidden">
      <img
        src={item.src}
        alt={item.alt ?? ""}
        loading={isActive ? "eager" : "lazy"}
        decoding="async"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#03050a]/40 via-transparent to-[#03050a]/12"
      />
    </div>
  );
};
