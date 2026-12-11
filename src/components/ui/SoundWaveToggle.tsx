/**
 * @module src/components/ui/SoundWaveToggle.tsx
 * @description Precision 5-bar vertical acoustic equalizer controller.
 * Renders as a compact 38px circle inside the Desktop Header capsule (`variant="header"`)
 * or as an editorial ambient dock pill at the bottom of TheodoreMenu on mobile (`variant="menu"`).
 * Applies +30% touch speaker loudness automatically on touch devices while leaving desktop untouched.
 */

import { backgroundAmbientAudio } from "@/assets/mediaAssets";
import { useDeviceProfile } from "@/hooks/usePerformanceTier";
import {
  resolveAudioDucking,
  type ModalAudioMode,
  type ResolvedAudioMode,
} from "@/utils/audioDucking";
import { getActiveModalAudioMode, type ModalStateChangeDetail } from "@/utils/scrollLock";
import {
  BAR_CENTER_Y,
  BAR_CENTERS_X,
  BAR_COUNT,
  BAR_RADIUS,
  BAR_WIDTH,
  createInitialEqualizerState,
  IDLE_BAR_HEIGHTS,
  stepEqualizerPhysics,
  type EqualizerPhysicsState,
} from "@/utils/soundWavePhysics";
import React, { useCallback, useEffect, useRef, useState } from "react";

const AUDIO_SRC = backgroundAmbientAudio;

/**
 * Probes whether `HTMLMediaElement.volume` is writable (iOS Safari forces `volume === 1` read-only).
 */
function isAudioVolumeWritable(audio: HTMLAudioElement): boolean {
  const prev = audio.volume;
  const probe = prev > 0.5 ? 0.42 : 0.62;
  try {
    audio.volume = probe;
    const changed = Math.abs(audio.volume - probe) < 0.05;
    audio.volume = prev;
    return changed;
  } catch {
    return false;
  }
}

interface SoundWaveToggleProps {
  className?: string;
  variant?: "header" | "menu";
  /** When false (e.g. inside a closed mobile menu), pauses the SVG bar rAF loop (0% CPU) while audio keeps playing. */
  isVisualVisible?: boolean;
}

const SoundWaveToggle: React.FC<SoundWaveToggleProps> = ({
  className = "",
  variant = "header",
  isVisualVisible = true,
}) => {
  const { inputClass, tier } = useDeviceProfile();
  const isTouchEnv = inputClass === "touch";
  const isLowTier = tier === "low";
  const isTouchRef = useRef(isTouchEnv);
  isTouchRef.current = isTouchEnv;
  const isLowTouchRef = useRef(isTouchEnv && isLowTier);
  isLowTouchRef.current = isTouchEnv && isLowTier;
  const isVisualVisibleRef = useRef(isVisualVisible);
  isVisualVisibleRef.current = isVisualVisible;

  const [isPlaying, setIsPlaying] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [resolvedMode, setResolvedMode] = useState<ResolvedAudioMode>(() =>
    resolveAudioDucking(
      getActiveModalAudioMode(),
      typeof document !== "undefined" ? document.hidden : false,
      isTouchEnv,
    ).mode,
  );

  const barRefs = useRef<(SVGRectElement | null)[]>([null, null, null, null, null]);

  const isPlayingRef = useRef(false);
  const isHoveredRef = useRef(false);
  const isPressedRef = useRef(false);
  const modalAudioModeRef = useRef<ModalAudioMode>(getActiveModalAudioMode());
  const isTabHiddenRef = useRef<boolean>(typeof document !== "undefined" ? document.hidden : false);
  const rafIdRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number | null>(null);
  const eqStateRef = useRef<EqualizerPhysicsState>(createInitialEqualizerState());

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const canRampVolumeRef = useRef<boolean | null>(null);
  const fadeIntervalRef = useRef<number | null>(null);

  const stopRaf = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    lastFrameTimeRef.current = null;
  }, []);

  const clearFadeTimer = useCallback(() => {
    if (fadeIntervalRef.current !== null) {
      window.clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
  }, []);

  const applyBarHeights = useCallback((heights: readonly number[]) => {
    for (let i = 0; i < BAR_COUNT; i++) {
      const rect = barRefs.current[i];
      if (!rect) continue;
      const h = heights[i] ?? IDLE_BAR_HEIGHTS[i]!;
      const y = BAR_CENTER_Y - h / 2;
      rect.setAttribute("y", y.toFixed(2));
      rect.setAttribute("height", h.toFixed(2));
    }
  }, []);

  const runEqualizerLoop = useCallback(() => {
    if (isTabHiddenRef.current || !isVisualVisibleRef.current) return;

    const tick = (now: number) => {
      if (isTabHiddenRef.current || !isVisualVisibleRef.current) {
        rafIdRef.current = null;
        lastFrameTimeRef.current = null;
        return;
      }

      const prev = lastFrameTimeRef.current ?? now;
      const elapsedMs = now - prev;

      // Throttle touch-low SVG attribute writes to ~33fps (fluid motion at half CPU cost)
      if (isLowTouchRef.current && elapsedMs > 0 && elapsedMs < 30) {
        rafIdRef.current = requestAnimationFrame(tick);
        return;
      }

      lastFrameTimeRef.current = now;
      const dt = elapsedMs / 1000;

      const duck = resolveAudioDucking(
        modalAudioModeRef.current,
        isTabHiddenRef.current,
        isTouchRef.current,
      );
      const step = stepEqualizerPhysics(eqStateRef.current, {
        dt,
        nowMs: now,
        isPlaying: isPlayingRef.current,
        isHovered: isHoveredRef.current || isPressedRef.current,
        duckMode: duck.mode,
        duckAmplitude: duck.waveAmplitude,
      });

      eqStateRef.current = {
        phase: step.phase,
        energy: step.energy,
        heights: step.heights,
      };

      applyBarHeights(step.heights);

      if (step.isSettled) {
        rafIdRef.current = null;
        lastFrameTimeRef.current = null;
        return;
      }

      rafIdRef.current = requestAnimationFrame(tick);
    };

    if (rafIdRef.current === null) {
      lastFrameTimeRef.current = performance.now();
      rafIdRef.current = requestAnimationFrame(tick);
    }
  }, [applyBarHeights]);

  const rampVolume = useCallback(
    (audio: HTMLAudioElement, targetVol: number, durationMs: number, pauseAtEnd = false) => {
      clearFadeTimer();

      if (canRampVolumeRef.current === null) {
        canRampVolumeRef.current = isAudioVolumeWritable(audio);
      }

      // iOS Safari enforces read-only audio.volume === 1: duck cleanly via pause/resume
      if (!canRampVolumeRef.current) {
        if (pauseAtEnd || targetVol <= 0.01) {
          audio.pause();
        } else if (audio.paused && isPlayingRef.current) {
          audio.play().catch(() => {});
        }
        return;
      }

      if (targetVol > 0.01 && audio.paused && isPlayingRef.current) {
        audio.play().catch(() => {});
      }

      const steps = 24;
      const stepMs = Math.max(16, Math.round(durationMs / steps));
      const startVol = audio.volume;
      let currentStep = 0;

      fadeIntervalRef.current = window.setInterval(() => {
        currentStep++;
        const progress = Math.min(1, currentStep / steps);
        audio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * progress));
        if (progress >= 1) {
          clearFadeTimer();
          if (pauseAtEnd || targetVol <= 0.001) {
            audio.pause();
          }
        }
      }, stepMs);
    },
    [clearFadeTimer],
  );

  const syncAudioPolicy = useCallback(
    (durationMs = 450) => {
      const resolved = resolveAudioDucking(
        modalAudioModeRef.current,
        isTabHiddenRef.current,
        isTouchRef.current,
      );
      setResolvedMode(resolved.mode);

      if (isTabHiddenRef.current || !isVisualVisibleRef.current) {
        stopRaf();
      } else if (
        isPlayingRef.current ||
        isHoveredRef.current ||
        isPressedRef.current ||
        eqStateRef.current.energy >= 0.018
      ) {
        runEqualizerLoop();
      }

      if (!isPlayingRef.current || !audioElRef.current) return;
      rampVolume(audioElRef.current, resolved.volume, durationMs, resolved.volume <= 0.001);
    },
    [rampVolume, runEqualizerLoop, stopRaf],
  );

  // Pause hidden SVG bar loop (0% CPU) when inside a closed mobile menu; resume seamlessly on open
  useEffect(() => {
    if (!isVisualVisible) {
      isPressedRef.current = false;
      setIsPressed(false);
      stopRaf();
      return;
    }
    if (
      !isTabHiddenRef.current &&
      (isPlayingRef.current ||
        isHoveredRef.current ||
        isPressedRef.current ||
        eqStateRef.current.energy >= 0.018)
    ) {
      runEqualizerLoop();
    }
  }, [isVisualVisible, runEqualizerLoop, stopRaf]);

  // Sync live volume if inputClass changes (e.g. QA desktop <-> touch toggle)
  useEffect(() => {
    syncAudioPolicy(260);
  }, [isTouchEnv, syncAudioPolicy]);

  const startAudio = useCallback(async () => {
    if (!audioElRef.current) {
      const el = new Audio(AUDIO_SRC);
      el.loop = true;
      el.preload = "auto";
      canRampVolumeRef.current = isAudioVolumeWritable(el);
      if (canRampVolumeRef.current) {
        el.volume = 0;
      }
      audioElRef.current = el;
    }

    try {
      await audioElRef.current.play();
      if (!isPlayingRef.current) {
        audioElRef.current.pause();
        return;
      }
      const resolved = resolveAudioDucking(
        modalAudioModeRef.current,
        isTabHiddenRef.current,
        isTouchRef.current,
      );
      rampVolume(audioElRef.current, resolved.volume, 1200, resolved.volume <= 0.001);
    } catch {
      isPlayingRef.current = false;
      setIsPlaying(false);
    }
  }, [rampVolume]);

  const stopAudio = useCallback(() => {
    if (audioElRef.current) {
      rampVolume(audioElRef.current, 0, 800, true);
    }
  }, [rampVolume]);

  const handleToggle = useCallback(() => {
    const next = !isPlayingRef.current;
    isPlayingRef.current = next;
    setIsPlaying(next);

    if (next) {
      try {
        const navWithAudio = navigator as Navigator & { audioSession?: { type: string } };
        if (navWithAudio.audioSession) {
          navWithAudio.audioSession.type = "playback";
        }
      } catch {
        // Ignore on unsupported browsers
      }
      runEqualizerLoop();
      void startAudio();
    } else {
      stopAudio();
      runEqualizerLoop();
    }
  }, [runEqualizerLoop, startAudio, stopAudio]);

  const handleMouseEnter = useCallback(() => {
    isHoveredRef.current = true;
    setIsHovered(true);
    if (!isTabHiddenRef.current) {
      runEqualizerLoop();
    }
  }, [runEqualizerLoop]);

  const handleMouseLeave = useCallback(() => {
    isHoveredRef.current = false;
    setIsHovered(false);
    if (!isPlayingRef.current && !isTabHiddenRef.current) {
      runEqualizerLoop();
    }
  }, [runEqualizerLoop]);

  const handleMenuPointerDown = useCallback(() => {
    isPressedRef.current = true;
    setIsPressed(true);
    if (!isTabHiddenRef.current && isVisualVisibleRef.current) {
      runEqualizerLoop();
    }
  }, [runEqualizerLoop]);

  const releaseMenuPress = useCallback(() => {
    if (!isPressedRef.current) return;
    isPressedRef.current = false;
    setIsPressed(false);
    if (!isPlayingRef.current && !isTabHiddenRef.current && isVisualVisibleRef.current) {
      runEqualizerLoop();
    }
  }, [runEqualizerLoop]);

  const handleMenuPointerEnter = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.pointerType !== "mouse") return;
      handleMouseEnter();
    },
    [handleMouseEnter],
  );

  const handleMenuPointerLeave = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      releaseMenuPress();
      if (e.pointerType !== "mouse") return;
      handleMouseLeave();
    },
    [handleMouseLeave, releaseMenuPress],
  );

  // Independent tracking of modal audio policy vs browser tab visibility
  useEffect(() => {
    const handleModalState = (e: Event) => {
      const detail = (e as CustomEvent<ModalStateChangeDetail>).detail;
      if (!detail || !detail.isOpen) {
        modalAudioModeRef.current = "none";
      } else {
        modalAudioModeRef.current = detail.audioMode ?? "soft";
      }
      syncAudioPolicy(450);
    };

    const handleVisibility = () => {
      isTabHiddenRef.current = document.hidden;
      syncAudioPolicy(document.hidden ? 260 : 500);
    };

    window.addEventListener("modal-state-change", handleModalState);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("modal-state-change", handleModalState);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [syncAudioPolicy]);

  // Strict resource cleanup on unmount
  useEffect(() => {
    return () => {
      stopRaf();
      clearFadeTimer();
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current.src = "";
        audioElRef.current = null;
      }
    };
  }, [stopRaf, clearFadeTimer]);

  const isEngaged = isHovered || isPressed;

  const equalizerSvg = (
    <svg
      width={variant === "menu" ? "22" : "20"}
      height={variant === "menu" ? "20" : "18"}
      viewBox="0 0 20 18"
      fill="none"
      aria-hidden="true"
      className="relative z-10 overflow-visible shrink-0"
    >
      {BAR_CENTERS_X.map((cx, idx) => {
        const idleH = IDLE_BAR_HEIGHTS[idx]!;
        const fill = isPlaying
          ? idx === 1 || idx === 2 || idx === 3
            ? "#67e8f9"
            : "#22d3ee"
          : isEngaged
            ? "#67e8f9"
            : "#cbd5e1";

        return (
          <rect
            key={cx}
            ref={(el) => {
              barRefs.current[idx] = el;
            }}
            x={(cx - BAR_WIDTH / 2).toFixed(3)}
            y={(BAR_CENTER_Y - idleH / 2).toFixed(2)}
            width={BAR_WIDTH}
            height={idleH}
            rx={BAR_RADIUS}
            fill={fill}
            className="transition-[fill] duration-300 ease-out"
          />
        );
      })}
    </svg>
  );

  if (variant === "menu") {
    return (
      <button
        type="button"
        onClick={handleToggle}
        onPointerDown={handleMenuPointerDown}
        onPointerUp={releaseMenuPress}
        onPointerCancel={releaseMenuPress}
        onPointerEnter={handleMenuPointerEnter}
        onPointerLeave={handleMenuPointerLeave}
        aria-label={isPlaying ? "Выключить фоновый звук" : "Включить фоновый звук"}
        aria-pressed={isPlaying}
        data-sound-toggle="true"
        data-sound-variant="menu"
        data-sound-playing={isPlaying ? "true" : "false"}
        data-pressed={isPressed ? "true" : "false"}
        data-tier={tier}
        data-audio-mode={resolvedMode}
        className={`sound-medallion focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 ${className}`}
      >
        <span className="sound-medallion__surface" aria-hidden="true">
          <span className="sound-medallion__glint" />
          <span className="sound-medallion__halo" />
          <span className="sound-medallion__ring" />
        </span>
        {equalizerSvg}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      aria-label={isPlaying ? "Выключить фоновый звук" : "Включить фоновый звук"}
      aria-pressed={isPlaying}
      title={isPlaying ? "Выключить звук" : "Включить фоновый звук"}
      data-sound-toggle="true"
      data-sound-variant="header"
      data-sound-playing={isPlaying ? "true" : "false"}
      data-audio-mode={resolvedMode}
      className={`w-[38px] h-[38px] rounded-full flex items-center justify-center relative group focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 bg-white/[0.035] hover:bg-white/[0.08] border ${
        isPlaying ? "border-cyan-400/50" : "border-white/[0.13] hover:border-cyan-400/40"
      } transition-colors duration-300 active:scale-95 cursor-pointer ${className}`}
    >
      {equalizerSvg}
    </button>
  );
};

export default React.memo(SoundWaveToggle);
