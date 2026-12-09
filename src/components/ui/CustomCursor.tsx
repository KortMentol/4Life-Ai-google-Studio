/**
 * @module src/components/ui/CustomCursor.tsx
 * @description Event-driven fixed video cursor ("Смотреть").
 * Driven strictly by CustomEvents (`video-cursor-hover`, `modal-state-change`) and passive pointer
 * coordinates — zero `rafLoop`, zero synchronous `document.elementFromPoint()` 3D hit-testing.
 */

import { useDeviceProfile } from "@/hooks/usePerformanceTier";
import { motion, useMotionValue, useSpring } from "framer-motion";
import React, { useEffect, useRef, useState } from "react";

export const CustomCursor: React.FC = () => {
  const [active, setActive] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { tier, inputClass } = useDeviceProfile();
  const isTouchDevice = inputClass === "touch";

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const springX = useSpring(mouseX, { stiffness: 800, damping: 35, mass: 0.5 });
  const springY = useSpring(mouseY, { stiffness: 800, damping: 35, mass: 0.5 });

  const activeRef = useRef(false);

  // Modal state listener
  useEffect(() => {
    const handleModalState = (e: Event) => {
      const customEvent = e as CustomEvent<{ isOpen?: boolean }>;
      setIsModalOpen(Boolean(customEvent.detail?.isOpen));
    };

    window.addEventListener("modal-state-change", handleModalState);
    return () => window.removeEventListener("modal-state-change", handleModalState);
  }, []);

  // Event-driven video hover listener (0 mousemove / 0 spring RAF / 0 click setState while inactive)
  useEffect(() => {
    if (isTouchDevice) return;

    const handleVideoHover = (e: Event) => {
      const customEvent = e as CustomEvent<{ active?: boolean; x?: number; y?: number }>;
      const nextActive = Boolean(customEvent.detail?.active);
      if (nextActive && typeof customEvent.detail?.x === "number" && typeof customEvent.detail?.y === "number") {
        mouseX.jump(customEvent.detail.x);
        mouseY.jump(customEvent.detail.y);
      }
      if (!nextActive) {
        setIsClicked(false);
      }
      if (activeRef.current !== nextActive) {
        activeRef.current = nextActive;
        setActive(nextActive);
      }
    };

    window.addEventListener("video-cursor-hover", handleVideoHover);
    return () => {
      window.removeEventListener("video-cursor-hover", handleVideoHover);
    };
  }, [mouseX, mouseY, isTouchDevice]);

  // Attach mousemove / click listeners STRICTLY while cursor is active over a video card
  useEffect(() => {
    if (isTouchDevice || !active || isModalOpen) return;

    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    const onDown = () => setIsClicked(true);
    const onUp = () => setIsClicked(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown, { passive: true });
    window.addEventListener("mouseup", onUp, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
    };
  }, [active, isModalOpen, isTouchDevice, mouseX, mouseY]);

  if (isTouchDevice) return null;

  // Force-hide cursor whenever modal is open
  const cursorScale = active && !isModalOpen ? (isClicked ? 0.85 : 1) : 0;
  const cursorOpacity = active && !isModalOpen ? 1 : 0;

  return (
    <motion.div
      aria-hidden
      className="fixed top-0 left-0 z-[150] pointer-events-none flex items-center justify-center"
      style={{
        x: springX,
        y: springY,
        translateX: "-50%",
        translateY: "-50%",
        willChange: active && !isModalOpen ? "transform" : "auto",
      }}
    >
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: cursorScale, opacity: cursorOpacity }}
        transition={{ type: "spring", stiffness: 400, damping: 30, mass: 0.8 }}
        className={[
          "w-24 h-24 rounded-full flex items-center justify-center border transition-colors duration-300",
          tier === "low"
            ? "bg-[#0b0f19]/95 border-cyan-500/80 shadow-[0_8px_32px_rgba(0,0,0,0.6),_inset_0_1px_1px_rgba(255,255,255,0.1)]"
            : "bg-[#040914]/82 border-cyan-400/40 shadow-[0_8px_28px_rgba(0,0,0,0.55),_0_0_22px_rgba(6,182,212,0.22),_inset_0_1px_1px_rgba(255,255,255,0.2)]",
        ].join(" ")}
      >
        <span
          className="text-white text-[10px] font-bold uppercase tracking-[0.2em] select-none"
          style={{ textShadow: "0 2px 6px rgba(0,0,0,0.8)" }}
        >
          Смотреть
        </span>
      </motion.div>
    </motion.div>
  );
};

export default CustomCursor;
