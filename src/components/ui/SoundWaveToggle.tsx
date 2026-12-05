/**
 * @module src/components/ui/SoundWaveToggle.tsx
 * @description Precision 5-bar vertical acoustic equalizer controller for the Header capsule.
 * Syncs with fullscreen preloader sound unlock, plays /audio/backgroundSound.mp3
 * with smooth volume ramping, automatic ducking when video modals open or tab is hidden,
 * and refresh-rate-independent (60Hz-240Hz+) zero-idle-CPU SVG bar physics.
 */

import { backgroundAmbientAudio } from "@/assets/mediaAssets";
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

interface PreloaderAudioWindow extends Window {
  __preloadSoundEnabled?: boolean;
  __preloadAudio?: HTMLAudioElement;
  __preloaderFinished?: boolean;
}

const SoundWaveToggle: React.FC<{ className?: string }> = ({ className = "" }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [resolvedMode, setResolvedMode] = useState<ResolvedAudioMode>(() =>
    resolveAudioDucking(
      getActiveModalAudioMode(),
      typeof document !== "undefined" ? document.hidden : false,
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
  const fadeIntervalRef = useRef<number | null>(null);
  const preloaderFadeTriggeredRef = useRef(false);

  const stopRaf = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    lastFrameTimeRef.current = null;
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

      const duck = resolveAudioDucking(modalAudioModeRef.current, isTabHiddenRef.current);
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
      if (fadeIntervalRef.current !== null) {
        window.clearInterval(fadeIntervalRef.current);
        fadeIntervalRef.current = null;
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
          if (fadeIntervalRef.current !== null) {
            window.clearInterval(fadeIntervalRef.current);
            fadeIntervalRef.current = null;
          }
          if (pauseAtEnd) audio.pause();
        }
      }, stepMs);
    },
    [],
  );

  const syncAudioPolicy = useCallback(
    (durationMs = 450) => {
      const resolved = resolveAudioDucking(modalAudioModeRef.current, isTabHiddenRef.current);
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
      rampVolume(audioElRef.current, resolved.volume, durationMs, false);
    },
    [rampVolume, runEqualizerLoop, stopRaf],
  );

  const adoptPreloaderAudio = useCallback(
    (shouldFadeInImmediately: boolean) => {
      const win = window as PreloaderAudioWindow;
      if (!win.__preloadSoundEnabled) return;

      if (!audioElRef.current) {
        if (win.__preloadAudio) {
          audioElRef.current = win.__preloadAudio;
        } else {
          const el = new Audio(AUDIO_SRC);
          el.loop = true;
          el.preload = "auto";
          el.volume = 0;
          audioElRef.current = el;
          win.__preloadAudio = el;
        }
      }

      if (!isPlayingRef.current) {
        isPlayingRef.current = true;
        setIsPlaying(true);
        runEqualizerLoop();
      }

      if (shouldFadeInImmediately && !preloaderFadeTriggeredRef.current && audioElRef.current) {
        preloaderFadeTriggeredRef.current = true;
        const audio = audioElRef.current;
        const resolved = resolveAudioDucking(modalAudioModeRef.current, isTabHiddenRef.current);
        if (audio.paused) {
          audio.play().catch(() => {});
        }
        rampVolume(audio, resolved.volume, 1400, false);
      }
    },
    [rampVolume, runEqualizerLoop],
  );

  const startAudio = useCallback(async () => {
    const win = window as PreloaderAudioWindow;
    if (!audioElRef.current) {
      if (win.__preloadAudio) {
        audioElRef.current = win.__preloadAudio;
      } else {
        const el = new Audio(AUDIO_SRC);
        el.loop = true;
        el.preload = "auto";
        el.volume = 0;
        audioElRef.current = el;
      }
    }

    try {
      await audioElRef.current.play();
      if (!isPlayingRef.current) {
        audioElRef.current.pause();
        return;
      }
      const resolved = resolveAudioDucking(modalAudioModeRef.current, isTabHiddenRef.current);
      rampVolume(audioElRef.current, resolved.volume, 1200, false);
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
      preloaderFadeTriggeredRef.current = true;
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

  // Preloader sound handoff: adopt unlocked audio and smoothly ramp volume on outro start
  useEffect(() => {
    const win = window as PreloaderAudioWindow;

    if (win.__preloadSoundEnabled) {
      adoptPreloaderAudio(Boolean(win.__preloaderFinished));
    }

    const handlePreloaderSoundUnlock = () => {
      adoptPreloaderAudio(Boolean(win.__preloaderFinished));
    };

    const handlePreloaderOutroStart = () => {
      if (!win.__preloadSoundEnabled || !isPlayingRef.current) return;
      adoptPreloaderAudio(true);
    };

    window.addEventListener("preloader-sound-unlock", handlePreloaderSoundUnlock);
    window.addEventListener("preloader-outro-start", handlePreloaderOutroStart);

    return () => {
      window.removeEventListener("preloader-sound-unlock", handlePreloaderSoundUnlock);
      window.removeEventListener("preloader-outro-start", handlePreloaderOutroStart);
    };
  }, [adoptPreloaderAudio]);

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
      if (fadeIntervalRef.current !== null) {
        window.clearInterval(fadeIntervalRef.current);
      }
      if (audioElRef.current) {
        const win = window as PreloaderAudioWindow;
        if (win.__preloadAudio === audioElRef.current) {
          win.__preloadAudio = undefined;
        }
        audioElRef.current.pause();
        audioElRef.current.src = "";
        audioElRef.current = null;
      }
    };
  }, [stopRaf]);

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
      data-sound-playing={isPlaying ? "true" : "false"}
      data-audio-mode={resolvedMode}
      className={`w-[38px] h-[38px] rounded-full flex items-center justify-center relative group focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 bg-white/[0.035] hover:bg-white/[0.08] border ${
        isPlaying ? "border-cyan-400/50" : "border-white/[0.13] hover:border-cyan-400/40"
      } transition-colors duration-300 active:scale-95 cursor-pointer ${className}`}
    >
      <svg
        width="20"
        height="18"
        viewBox="0 0 20 18"
        fill="none"
        aria-hidden="true"
        className="overflow-visible"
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
    </button>
  );
};

export default React.memo(SoundWaveToggle);
