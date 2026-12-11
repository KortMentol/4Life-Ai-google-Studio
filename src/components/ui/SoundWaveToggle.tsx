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
}

const SoundWaveToggle: React.FC<SoundWaveToggleProps> = ({
  className = "",
  variant = "header",
}) => {
  const { inputClass } = useDeviceProfile();
  const isTouchEnv = inputClass === "touch";
  const isTouchRef = useRef(isTouchEnv);
  isTouchRef.current = isTouchEnv;

  const [isPlaying, setIsPlaying] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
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
    if (isTabHiddenRef.current) return;

    const tick = (now: number) => {
      if (isTabHiddenRef.current) {
        rafIdRef.current = null;
        lastFrameTimeRef.current = null;
        return;
      }

      const prev = lastFrameTimeRef.current ?? now;
      lastFrameTimeRef.current = now;
      const dt = (now - prev) / 1000;

      const duck = resolveAudioDucking(
        modalAudioModeRef.current,
        isTabHiddenRef.current,
        isTouchRef.current,
      );
      const step = stepEqualizerPhysics(eqStateRef.current, {
        dt,
        nowMs: now,
        isPlaying: isPlayingRef.current,
        isHovered: isHoveredRef.current,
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

      if (isTabHiddenRef.current) {
        stopRaf();
      } else if (
        isPlayingRef.current ||
        isHoveredRef.current ||
        eqStateRef.current.energy >= 0.018
      ) {
        runEqualizerLoop();
      }

      if (!isPlayingRef.current || !audioElRef.current) return;
      rampVolume(audioElRef.current, resolved.volume, durationMs, resolved.volume <= 0.001);
    },
    [rampVolume, runEqualizerLoop, stopRaf],
  );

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

  const equalizerSvg = (
    <svg
      width="20"
      height="18"
      viewBox="0 0 20 18"
      fill="none"
      aria-hidden="true"
      className="overflow-visible shrink-0"
    >
      {BAR_CENTERS_X.map((cx, idx) => {
        const idleH = IDLE_BAR_HEIGHTS[idx]!;
        const fill = isPlaying
          ? idx === 1 || idx === 2 || idx === 3
            ? "#67e8f9"
            : "#22d3ee"
          : isHovered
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
            className="transition-[fill] duration-300"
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
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        aria-label={isPlaying ? "Выключить фоновый звук" : "Включить фоновый звук"}
        aria-pressed={isPlaying}
        data-sound-toggle="true"
        data-sound-variant="menu"
        data-sound-playing={isPlaying ? "true" : "false"}
        data-audio-mode={resolvedMode}
        className={`inline-flex items-center gap-3 h-11 px-5 rounded-full border shadow-[0_8px_24px_rgba(0,0,0,0.55)] transition-colors duration-300 active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 ${
          isPlaying
            ? "bg-[#04101d]/88 border-cyan-400/55 text-white"
            : "bg-[#03050a]/78 border-white/20 text-white/90"
        } ${className}`}
      >
        {equalizerSvg}
        <span className="text-[11px] font-medium uppercase tracking-[0.16em] whitespace-nowrap">
          Атмосфера
        </span>
        <span
          className={`text-[10px] font-mono uppercase tracking-[0.14em] px-2 py-0.5 rounded-full ${
            isPlaying ? "bg-cyan-400/20 text-cyan-200" : "bg-white/[0.10] text-slate-200"
          }`}
        >
          {isPlaying ? "Вкл" : "Выкл"}
        </span>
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
