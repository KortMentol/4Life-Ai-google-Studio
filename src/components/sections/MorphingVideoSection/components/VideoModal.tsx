/**
 * @module VideoModal
 * @description Модальное окно для воспроизведения видео (Kinescope embed) с рендером через React Portal в document.body
 * (гарантирует кликабельность при root.inert = true от acquireScrollLock()) и унифицированной
 * блокировкой скролла для Desktop Lenis и Touch.
 * Для Low-тира блюр отключен, но сохранено плотное затемнение 85%.
 * @version 4.3.0
 */

import SciFiCloseButton from "@/components/ui/SciFiCloseButton";
import { acquireScrollLock } from "@/utils/scrollLock";
import { AnimatePresence, motion, useIsPresent } from "framer-motion";
import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  tier: "low" | "medium" | "high";
  videoUrl: string;
}

interface VideoModalDialogProps {
  onClose: () => void;
  overlayBg: string;
  overlayBlur: string;
  videoUrl: string;
}

const VideoModalDialog: React.FC<VideoModalDialogProps> = ({
  onClose,
  overlayBg,
  overlayBlur,
  videoUrl,
}) => {
  // Flips to false on frame 0 of AnimatePresence exit so pointer-events and iframe audio stop immediately
  const isPresent = useIsPresent();

  return (
    <motion.div className="absolute inset-0">
      {/* 1. ИЗОЛИРОВАННЫЙ СЛОЙ МАСКИ (Без внутренних transform) */}
      <motion.div
        key="video-modal-overlay"
        data-testid="video-modal-backdrop"
        className={`absolute inset-0 ${isPresent ? "cursor-pointer pointer-events-auto" : "pointer-events-none"}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        style={{
          backgroundColor: overlayBg,
          backdropFilter: overlayBlur,
          WebkitBackdropFilter: overlayBlur,
        }}
        onClick={isPresent ? onClose : undefined}
      />

      {/* 2. СЛОЙ КОНТЕНТА */}
      <motion.div
        key="video-modal-content"
        role="dialog"
        aria-modal="true"
        aria-label="Видеопрезентация 4Life"
        className="absolute inset-0 flex items-center justify-center p-4 md:p-12 pointer-events-none"
      >
        <motion.div
          className={`relative w-full max-w-6xl ${isPresent ? "pointer-events-auto" : "pointer-events-none"}`}
          initial={{ scale: 0.95, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.95, y: 20, opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="absolute -top-14 right-0 md:-top-10 md:-right-10 z-50">
            <SciFiCloseButton onClick={onClose} />
          </div>

          <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-[#03050a] shadow-2xl border border-cyan-500/20">
            {isPresent && videoUrl && (
              <iframe
                src={videoUrl}
                allow="autoplay; fullscreen; encrypted-media; gyroscope; accelerometer; clipboard-write; screen-wake-lock;"
                frameBorder="0"
                allowFullScreen
                className="absolute inset-0 w-full h-full border-0"
                title="4Life Presentation"
              />
            )}
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export const VideoModal: React.FC<VideoModalProps> = ({ isOpen, onClose, tier, videoUrl }) => {
  const modalRef = useRef<HTMLDivElement>(null);

  // Ref-counted scroll lock (safe with Header/Menu/Lenis/Touch; portal stays outside #root inert)
  // Hard-mutes ambient sound to 0% while video is open (even after returning from another tab)
  useEffect(() => {
    if (!isOpen) return;
    const release = acquireScrollLock({ audioMode: "mute" });
    return () => {
      release();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    const el = modalRef.current;
    if (!el || !isOpen) return;
    const preventWheel = (e: WheelEvent) => e.preventDefault();
    el.addEventListener("wheel", preventWheel, { passive: false });
    return () => el.removeEventListener("wheel", preventWheel);
  }, [isOpen]);

  if (typeof document === "undefined") return null;

  const isLow = tier === "low";
  const overlayBg = isLow ? "rgba(3, 5, 10, 0.85)" : "rgba(3, 5, 10, 0.4)";
  const overlayBlur = isLow
    ? "none"
    : tier === "high"
      ? "blur(24px) saturate(150%)"
      : "blur(8px) saturate(125%)";

  return createPortal(
    <div
      ref={modalRef}
      data-testid="video-modal-portal"
      className={`fixed inset-0 z-[10010] touch-action-none ${
        isOpen ? "pointer-events-auto" : "pointer-events-none [&_*]:!pointer-events-none"
      }`}
    >
      <AnimatePresence>
        {isOpen && (
          <VideoModalDialog
            key="video-modal-dialog"
            onClose={onClose}
            overlayBg={overlayBg}
            overlayBlur={overlayBlur}
            videoUrl={videoUrl}
          />
        )}
      </AnimatePresence>
    </div>,
    document.body,
  );
};
