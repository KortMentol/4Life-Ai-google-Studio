/**
 * Параллакс через глобальный RAF синглтон — один loop на всё приложение.
 * Никакого собственного requestAnimationFrame — подписываемся на rafLoop.
 */
import { rafLoop } from "@/lib/rafLoop";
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

    let winH = window.innerHeight;
    let containerTop = 0;
    let containerH = 0;
    let lastScroll = -1;

    const applyTransform = (scroll: number) => {
      const relTop = containerTop - scroll;
      if (relTop > winH + 240 || relTop + containerH < -240) return;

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

    const cacheGeometry = () => {
      winH = window.innerHeight;
      containerH = container.offsetHeight;
      containerTop = container.getBoundingClientRect().top + window.scrollY;
      lastScroll = -1;
      applyTransform(window.scrollY);
    };

    cacheGeometry();
    const initTimer = setTimeout(cacheGeometry, 150);

    let resizeTimer: ReturnType<typeof setTimeout>;
    const scheduleRecache = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(cacheGeometry, 150);
    };
    window.addEventListener("resize", scheduleRecache, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(scheduleRecache);
      resizeObserver.observe(container);
      if (document.body) resizeObserver.observe(document.body);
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
      window.removeEventListener("resize", scheduleRecache);
      if (el) el.style.transform = "";
    };
  }, [ref, containerRef, strength, disabled, direction]);
}
