/**
 * @module SectionFluidEffect
 * @description Оптимизированный WebGL fluid эффект с мягким засыпанием.
 *
 * ИСПРАВЛЕНИЯ ПРОСАДКИ FPS НА 144HZ (Zero Layout-Thrashing):
 * 1. [Eliminate getBoundingClientRect]: Полностью удален synchronous layout call
 *    из requestAnimationFrame цикла. Координаты секции кэшируются при скролле
 *    и ресайзе, спасая движок Firefox от принудительного reflow.
 * 2. [Single WebGL Warm-up]: Защита от повторной перекомпиляции и аллокации FBO
 *    при первом активном взмахе мыши после прелоадера.
 *
 * @author Geminis AI & Kort
 * @version 9.2.0
 */

import { FluidInstance } from "@/context/FluidContext.types";
import { useFeatureFlag } from "@/hooks/useEffectsDebug";
import { useFluid } from "@/hooks/useFluid";
import { useDeviceProfile } from "@/hooks/usePerformanceTier";
import { rafLoop } from "@/lib/rafLoop";
import WebGLFluidEnhanced from "@/lib/webgl-fluid/index";
import { getStickyProofDocTop } from "@/utils/documentGeometry";
import { markHomeWarmupReady } from "@/utils/homeWarmupBarrier";
import React, { useCallback, useEffect, useRef, useState } from "react";

const TRANSITION_COVERED = "menu-transition-covered";

interface SectionFluidEffectProps {
  sectionRef: React.RefObject<HTMLElement | null>;
}

const SectionFluidEffect: React.FC<SectionFluidEffectProps> = ({ sectionRef }) => {
  const { tier, inputClass } = useDeviceProfile();
  const { setFluidInstance, resetKey } = useFluid();

  const isTouchDevice = inputClass === "touch";

  const isFluidEnabled = useFeatureFlag("webglFluid", tier !== "low");
  const isPressureHigh = useFeatureFlag("webglFluidPressureHigh", tier === "high");
  const isSunrays = useFeatureFlag("webglFluidSunrays", tier === "high");
  const isShading = useFeatureFlag("webglFluidShading", tier !== "low");

  const containerRef = useRef<HTMLDivElement>(null);

  const simulationRef = useRef<WebGLFluidEnhanced | null>(null);
  const stopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isRunningRef = useRef<boolean>(false);
  const isInViewportRef = useRef<boolean>(false);
  const isVisibleRef = useRef<boolean>(false);
  const [isVisible, setIsVisible] = useState(false);
  const [fluidReadyTick, setFluidReadyTick] = useState(0);

  const setVisibleSync = useCallback((next: boolean) => {
    if (isVisibleRef.current === next) return;
    isVisibleRef.current = next;
    setIsVisible(next);
  }, []);

  const outerWrapperRef = useRef<HTMLDivElement>(null);
  const tabHiddenTimeRef = useRef<number>(0);
  const wasRunningBeforeHideRef = useRef<boolean>(false);

  // КЭШИРОВАННАЯ ГЕОМЕТРИЯ СЕКЦИИ (Спасает от Layout Thrashing в Firefox на 144Hz)
  const cachedGeometryRef = useRef<{ top: number; height: number; width: number; left: number }>({
    top: 0,
    height: 0,
    width: 0,
    left: 0,
  });

  const updateGeometryCache = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return;
    const rect = section.getBoundingClientRect();
    cachedGeometryRef.current = {
      top: getStickyProofDocTop(section),
      height: rect.height,
      width: rect.width,
      left: rect.left,
    };
  }, [sectionRef]);

  const startAnimation = useCallback(() => {
    if (outerWrapperRef.current) {
      outerWrapperRef.current.style.transition = "opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1)";
      outerWrapperRef.current.style.opacity = "";
    }
    if (simulationRef.current && !isRunningRef.current) {
      simulationRef.current.start();
      isRunningRef.current = true;
    }
    if (stopTimerRef.current) {
      clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
    setVisibleSync(true);
  }, [setVisibleSync]);

  const scheduleStopAnimation = useCallback(() => {
    if (stopTimerRef.current) clearTimeout(stopTimerRef.current);

    stopTimerRef.current = setTimeout(() => {
      setVisibleSync(false);

      stopTimerRef.current = setTimeout(() => {
        if (simulationRef.current && isRunningRef.current) {
          simulationRef.current.stop();
          isRunningRef.current = false;
        }
        // Wrapper is now opacity: 0 — flush residual dye/velocity in VRAM so next wake starts clean
        simulationRef.current?.clear();
      }, 500);
    }, 4500);
  }, [setVisibleSync]);

  // TIME-SLICED ИНИЦИАЛИЗАЦИЯ И ОДНОКРАТНЫЙ ПРОГРЕВ WEBGL ШЕЙДЕРОВ ПОД ПРЕЛОАДЕРОМ ИЛИ ЧЁРНОЙ ШТОРКОЙ
  useEffect(() => {
    const container = containerRef.current;
    if (isTouchDevice || !isFluidEnabled || !container) {
      setFluidInstance(null);
      markHomeWarmupReady("fluid");
      return;
    }

    let cancelled = false;
    let initRafId: number | null = null;
    let warmupStopRafId: number | null = null;

    const initFluid = () => {
      if (cancelled) return;

      try {
        const instance = new WebGLFluidEnhanced(container);
        simulationRef.current = instance;

        const fluidConfig = {
          dyeResolution: tier === "high" ? 1024 : 512,
          simResolution: 200,
          densityDissipation: 1.7,
          velocityDissipation: 0.2,
          pressure: 0.01,
          pressureIterations: isPressureHigh ? 40 : 15,
          curl: 30,
          splatRadius: 0.22,
          splatForce: 7000,
          shading: isShading,
          sunrays: isSunrays,
        };

        const commonConfig = {
          transparent: true,
          brightness: 0.7,
          colorPalette: ["#2563eb", "#4f46e5", "#7c3aed", "#8b5cf6", "#6366f1"],
          colorful: true,
          colorUpdateSpeed: 10,
          hover: true,
          backgroundColor: "#000000",
          inverted: false,
          bloom: false,
          sunraysResolution: 196,
          sunraysWeight: 1.0,
        };

        instance.setConfig({ ...fluidConfig, ...commonConfig });

        // Однокадровый прогрев FBO/шейдеров под прелоадером или чёрным экраном перехода
        instance.start();
        warmupStopRafId = requestAnimationFrame(() => {
          warmupStopRafId = null;
          if (!cancelled && simulationRef.current === instance) {
            instance.stop();
            isRunningRef.current = false;
          }
          markHomeWarmupReady("fluid");
        });

        setFluidInstance(instance as unknown as FluidInstance);
        setFluidReadyTick((tick) => tick + 1);
      } catch (error) {
        console.error("[SectionFluidEffect] WebGL Init Error:", error);
        markHomeWarmupReady("fluid");
      }
    };

    // Under an opaque black wave curtain, initialize immediately so shader compilation
    // finishes inside the black pause instead of spilling into Wave `out`.
    if (window.__menuTransitionInProgress) {
      initFluid();
    } else {
      initRafId = requestAnimationFrame(() => {
        initRafId = null;
        initFluid();
      });
    }

    return () => {
      cancelled = true;
      if (initRafId !== null) cancelAnimationFrame(initRafId);
      if (warmupStopRafId !== null) cancelAnimationFrame(warmupStopRafId);
      try {
        if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
        if (simulationRef.current) {
          simulationRef.current.destroy();
          simulationRef.current = null;
        }
        container.innerHTML = "";
        setFluidInstance(null);
        isRunningRef.current = false;
      } catch (error) {
        console.error("[SectionFluidEffect] WebGL Cleanup Error:", error);
      }
    };
  }, [
    setFluidInstance,
    isTouchDevice,
    resetKey,
    isFluidEnabled,
    isPressureHigh,
    isSunrays,
    isShading,
    tier,
  ]);

  // SCISSOR TEST БЕЗ LAYOUT THRASHING
  useEffect(() => {
    const simulation = simulationRef.current;
    const container = containerRef.current;
    if (!simulation || !isFluidEnabled || !container) return;

    updateGeometryCache();
    window.addEventListener("resize", updateGeometryCache, { passive: true });

    let lastScroll = -1;

    const updateScissor = (scrollY: number) => {
      if (!isInViewportRef.current) return;
      if (scrollY === lastScroll) return;
      lastScroll = scrollY;

      const geom = cachedGeometryRef.current;
      const vh = window.innerHeight;
      const relTop = geom.top - scrollY;
      const relBottom = relTop + geom.height;
      const top = Math.max(0, relTop);
      const bottom = Math.min(vh, relBottom);
      const visibleHeight = bottom - top;

      // Immediately sleep Navier-Stokes when Section 2 leaves viewport or has <80px visible
      // so Scene 03 Earth parallax + frosted cards never compete with trailing WebGL frames.
      if (visibleHeight < 80 || relBottom <= 0 || relTop >= vh) {
        if (stopTimerRef.current) {
          clearTimeout(stopTimerRef.current);
          stopTimerRef.current = null;
        }
        if (isRunningRef.current) {
          simulation.stop();
          isRunningRef.current = false;
        }
        simulation.clearScissor();
        if (relBottom <= 0 || relTop >= vh) {
          simulation.clear();
        }
        setVisibleSync(false);
      } else {
        const left = Math.max(0, geom.left);
        const right = Math.min(window.innerWidth, geom.left + geom.width);

        simulation.setScissor(left, vh - bottom, right - left, visibleHeight);
      }
    };

    const unsub = rafLoop.subscribe(updateScissor, { idleSleep: true });
    return () => {
      unsub();
      window.removeEventListener("resize", updateGeometryCache);
      simulation.clearScissor();
    };
  }, [sectionRef, isFluidEnabled, updateGeometryCache, resetKey, fluidReadyTick, setVisibleSync]);

  // INTERSECTION OBSERVER
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !isFluidEnabled) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isInViewportRef.current = entry.isIntersecting;
          if (entry.isIntersecting) {
            updateGeometryCache();
          } else {
            if (stopTimerRef.current) {
              clearTimeout(stopTimerRef.current);
              stopTimerRef.current = null;
            }
            if (simulationRef.current && isRunningRef.current) {
              simulationRef.current.stop();
              isRunningRef.current = false;
            }
            // Section is >200px off-screen: clear frozen GPU buffers & pointer history immediately
            // so scrolling back never resurrects an old full-screen fluid cloud.
            simulationRef.current?.clear();
            setVisibleSync(false);
          }
        });
      },
      { threshold: 0, rootMargin: "200px 0px 200px 0px" },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [sectionRef, isFluidEnabled, updateGeometryCache, setVisibleSync]);

  // СЛУШАТЕЛЬ МЫШИ (На window с проверкой границ секции, чтобы флюид мягко работал и за матовым стеклом VideoModal)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !isFluidEnabled) return;

    let animationFrameId: number | null = null;
    let lastMouseEvent: MouseEvent | null = null;
    let isDispatchingSynthetic = false;

    const updateAnimation = () => {
      animationFrameId = null;
      const evt = lastMouseEvent;
      lastMouseEvent = null;
      if (!evt) return;

      if (
        !isInViewportRef.current ||
        document.body.classList.contains("menu-open") ||
        window.__menuTransitionInProgress ||
        (window.__waveWebglHold && window.scrollY <= 150)
      ) {
        return;
      }

      if (cachedGeometryRef.current.height <= 0) {
        updateGeometryCache();
      }
      const geom = cachedGeometryRef.current;
      const vh = window.innerHeight;
      const relTop = geom.top - window.scrollY;
      const relBottom = relTop + geom.height;
      const visibleHeight = Math.min(vh, relBottom) - Math.max(0, relTop);
      if (visibleHeight < 80 || evt.clientY < relTop || evt.clientY > relBottom) {
        return;
      }

      const canvas = containerRef.current?.querySelector("canvas");
      if (canvas) {
        startAnimation();
        scheduleStopAnimation();
        isDispatchingSynthetic = true;
        try {
          canvas.dispatchEvent(
            new MouseEvent(evt.type, {
              clientX: evt.clientX,
              clientY: evt.clientY,
              bubbles: false,
              cancelable: true,
              view: window,
              button: evt.button,
              buttons: evt.buttons,
            }),
          );
        } finally {
          isDispatchingSynthetic = false;
        }
      }
    };

    const throttledMouseMoveHandler = (event: MouseEvent) => {
      if (isDispatchingSynthetic || !isInViewportRef.current) return;
      lastMouseEvent = event;
      if (animationFrameId === null) {
        animationFrameId = requestAnimationFrame(updateAnimation);
      }
    };

    window.addEventListener("mousemove", throttledMouseMoveHandler, { passive: true });
    return () => {
      if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);
      window.removeEventListener("mousemove", throttledMouseMoveHandler);
    };
  }, [sectionRef, startAnimation, scheduleStopAnimation, isFluidEnabled, updateGeometryCache]);

  // ИНТЕГРАЦИЯ С ПЕРЕХОДАМИ СТРАНИЦ: чистим GPU-буферы ТОЛЬКО когда чёрная шторка уже 100% накрыла экран
  // (во время подъёма SVG-волны новые всплески курсора заблокированы, а живой флюид плавно доплывает под шторку)
  useEffect(() => {
    const onCovered = () => {
      if (stopTimerRef.current) {
        clearTimeout(stopTimerRef.current);
        stopTimerRef.current = null;
      }
      if (simulationRef.current && isRunningRef.current) {
        simulationRef.current.stop();
        isRunningRef.current = false;
      }
      simulationRef.current?.clear();
      setVisibleSync(false);
    };
    window.addEventListener(TRANSITION_COVERED, onCovered);
    return () => {
      window.removeEventListener(TRANSITION_COVERED, onCovered);
    };
  }, [setVisibleSync]);

  // VISIBILITY API
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        tabHiddenTimeRef.current = Date.now();
        wasRunningBeforeHideRef.current = isRunningRef.current;

        if (stopTimerRef.current) {
          clearTimeout(stopTimerRef.current);
          stopTimerRef.current = null;
        }
        // Immediately halt Navier-Stokes WebGL simulation while tab is hidden (0% background GPU leak)
        if (simulationRef.current && isRunningRef.current) {
          simulationRef.current.stop();
          isRunningRef.current = false;
        }
      } else {
        const timeAway = (Date.now() - tabHiddenTimeRef.current) / 1000;

        if (timeAway > 4.5 && wasRunningBeforeHideRef.current) {
          if (simulationRef.current && isRunningRef.current) {
            simulationRef.current.stop();
            isRunningRef.current = false;
          }
          simulationRef.current?.clear();

          if (outerWrapperRef.current) {
            outerWrapperRef.current.style.transition = "none";
            outerWrapperRef.current.style.opacity = "0";
            requestAnimationFrame(() => {
              if (outerWrapperRef.current) {
                outerWrapperRef.current.style.transition = "opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1)";
                outerWrapperRef.current.style.opacity = "";
              }
            });
          }

          setVisibleSync(false);
        } else if (wasRunningBeforeHideRef.current) {
          if (simulationRef.current && !isRunningRef.current) {
            simulationRef.current.start();
            isRunningRef.current = true;
          }
          setVisibleSync(true);
          scheduleStopAnimation();
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [scheduleStopAnimation, setVisibleSync]);

  if (isTouchDevice || !isFluidEnabled) return null;

  // Rendered directly inside the section's shared Backdrop Root (zIndex: 1, clipped via WebGL setScissor)
  // so Firefox Gecko WebRender & Blink backdrop-filter genuinely refract and blur the fluid behind glass cards.
  return (
    <div
      ref={outerWrapperRef}
      data-testid="section-fluid-layer"
      className="fixed inset-0 w-full pointer-events-none"
      style={{
        zIndex: 1,
        height: "100lvh",
        maxHeight: "100vh",
        backgroundColor: "transparent",
        opacity: isVisible ? 1 : 0,
        transition: "opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
      aria-hidden="true"
    >
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
};

export default SectionFluidEffect;
