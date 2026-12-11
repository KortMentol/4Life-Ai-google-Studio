/**
 * Параллакс через глобальный RAF синглтон — один loop на всё приложение.
 * Никакого собственного requestAnimationFrame — подписываемся на rafLoop.
 * На мобильных тачах защищён от вертикальных resize-скачков при скрытии/показе адресной строки.
 */
import { rafLoop } from "@/lib/rafLoop";
import { isCoarseTouchDevice } from "@/utils/devicePerformance/devicePerformance";
import { computeTouchParallaxOffset } from "@/utils/parallaxMath";
import { useEffect } from "react";

interface Options {
  strength?: number;
  disabled?: boolean;
  /** -1 = обратное направление (контент движется против фона) */
  direction?: 1 | -1;
}

export function useParallaxLenis(
  ref: React.RefObject<HTMLElement | null>,
  containerRef: React.RefObject<HTMLElement | null>,
  options: Options = {},
) {
  const { strength = 60, disabled = false, direction = 1 } = options;

  useEffect(() => {
    const el = ref.current;
    const container = containerRef.current;
    if (!el || !container || disabled || strength === 0) return;

    const isTouch = isCoarseTouchDevice();
    let lastWidth = window.innerWidth;
    let winH = window.innerHeight;
    let containerTop = 0;
    let containerH = 0;
    let lastScroll = -1;

    const applyTransform = (scroll: number) => {
      const relTop = containerTop - scroll;
      if (relTop > winH + 280 || relTop + containerH < -280) return;

      const offset = computeTouchParallaxOffset(
        scroll,
        containerTop,
        containerH,
        winH,
        strength,
        direction,
      );
      el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    };

    const cacheGeometry = (updateViewportHeight = true) => {
      if (updateViewportHeight) {
        winH = window.innerHeight;
      }
      containerH = container.offsetHeight;
      containerTop = container.getBoundingClientRect().top + window.scrollY;
      lastScroll = -1;
      applyTransform(window.scrollY);
    };

    cacheGeometry(true);
    const initTimer = setTimeout(() => cacheGeometry(false), 180);

    let resizeTimer: ReturnType<typeof setTimeout>;
    const onWindowResize = () => {
      const currentW = window.innerWidth;
      // Ignore vertical-only mobile browser URL-bar hide/show resize events so background never jumps
      if (isTouch && currentW === lastWidth) return;
      lastWidth = currentW;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => cacheGeometry(true), 150);
    };
    window.addEventListener("resize", onWindowResize, { passive: true });

    const onExplicitSync = () => {
      cacheGeometry(false);
    };
    window.addEventListener("scroll-restoration-complete", onExplicitSync);
    window.addEventListener("sync-curtain-sticky", onExplicitSync);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        const nextH = container.offsetHeight;
        if (Math.abs(nextH - containerH) < 4) return;
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => cacheGeometry(false), 120);
      });
      resizeObserver.observe(container);
    }

    const onTick = (scroll: number) => {
      if (scroll === lastScroll) return;
      lastScroll = scroll;
      applyTransform(scroll);
    };

    const unsub = rafLoop.subscribe(onTick, { idleSleep: true });

    return () => {
      unsub();
      clearTimeout(initTimer);
      clearTimeout(resizeTimer);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", onWindowResize);
      window.removeEventListener("scroll-restoration-complete", onExplicitSync);
      window.removeEventListener("sync-curtain-sticky", onExplicitSync);
      if (el) el.style.transform = "";
    };
  }, [ref, containerRef, strength, disabled, direction]);
}
