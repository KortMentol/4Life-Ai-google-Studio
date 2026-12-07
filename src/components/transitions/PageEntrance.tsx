/**
 * @module PageEntrance
 * @description Global staged hero entrance orchestrator (Awwwards SOTY 2026+).
 *
 * Calibrated transition sync delays (mathematically matched to ease inflection points):
 * - Preloader (`index.html` outroTl: fade starts at 200ms, 1300ms power3.inOut -> 50% open at 850ms): 700ms
 * - Elastic GPU Wave (`WaveTransition` out: WAAPI C∞ cubic-bezier -> center arch opens ~67vh at ~35% of outTotalSec): dynamic `entranceDelayMs` (fallback 270ms)
 * - Browser POP Veil (`PopTransitionOverlay` exit: 850ms [0.32,0.72,0,1] -> ~50% translucent around 160ms): 160ms
 * - Mobile Menu Wave (`TheodoreMenu` reverse from fullBlack: 300ms power2.in hinge -> 800ms power4.out drop): 300ms
 *
 * Supports:
 * - Masked line-clip H1 reveal (`[data-entrance-line]`) + horizontal Swiss hairline draw (`[data-entrance-line-rule]`)
 * - 100% backward-compatible standard reveal (`[data-entrance="badge|title|lead|buttons"]`) on secondary pages
 * - Zero-FOUC `useLayoutEffect` GSAP choreography + instant static render on `tier === "low"` / reduced motion.
 */

import { usePerformanceTier } from "@/hooks/usePerformanceTier";
import { gsap } from "gsap";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigationType } from "react-router-dom";

const PRELOADER_DELAY = 700;
const PC_ROUTE_DELAY = 270;
const POP_DELAY = 160;
const MOBILE_MENU_SYNC_DELAY = 300;

interface PageEntranceProps {
  children: React.ReactNode;
  className?: string;
}

type WindowWithTransitionFlags = Window & {
  __preloaderFinished?: boolean;
  __lastPopTimestamp?: number;
};

type EntranceTriggerType = "preload" | "route" | "pop" | "mobile-menu" | "immediate";

const getPrefersReducedMotion = (): boolean =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const PageEntrance: React.FC<PageEntranceProps> = ({ children, className }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const tier = usePerformanceTier();
  const navigationType = useNavigationType();
  const prefersReducedMotion = getPrefersReducedMotion();
  const isStatic = tier === "low" || prefersReducedMotion;

  const [isActive, setIsActive] = useState(isStatic);
  const eventTriggeredRef = useRef(isStatic);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (isStatic) {
      eventTriggeredRef.current = true;
      setIsActive(true);
      return;
    }

    const win = window as WindowWithTransitionFlags;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const triggerStart = (type: EntranceTriggerType, customDelayMs?: number) => {
      if (eventTriggeredRef.current) return;
      eventTriggeredRef.current = true;
      if (timerId) clearTimeout(timerId);

      let delay = PC_ROUTE_DELAY;
      if (typeof customDelayMs === "number") {
        delay = customDelayMs;
      } else if (type === "preload") {
        delay = PRELOADER_DELAY;
      } else if (type === "pop") {
        delay = POP_DELAY;
      } else if (type === "mobile-menu") {
        delay = MOBILE_MENU_SYNC_DELAY;
      } else if (type === "immediate") {
        delay = 0;
      }

      if (delay <= 0) {
        setIsActive(true);
        return;
      }

      timerId = setTimeout(() => {
        setIsActive(true);
      }, delay);
    };

    const handlePreloaderStart = () => triggerStart("preload");
    const handlePopTransition = () => triggerStart("pop");
    const handleRouteTransition = (e: Event) => {
      const customEvent = e as CustomEvent<{ fromMobileMenu?: boolean; entranceDelayMs?: number }>;
      if (customEvent.detail?.fromMobileMenu) {
        triggerStart("mobile-menu");
      } else if (typeof customEvent.detail?.entranceDelayMs === "number") {
        triggerStart("route", customEvent.detail.entranceDelayMs);
      } else {
        triggerStart("route");
      }
    };

    window.addEventListener("preloader-outro-start", handlePreloaderStart);
    window.addEventListener("menu-transition-complete", handleRouteTransition);
    window.addEventListener("pop-transition-complete", handlePopTransition);

    // Race-free readiness check: respects in-progress preloader outro opacity & active route transitions
    const checkReady = (isInitialSyncCheck: boolean) => {
      if (eventTriggeredRef.current) return true;
      const isTransitionActive = Boolean(window.__menuTransitionInProgress || window.__popTransitionInProgress);
      if (isTransitionActive) return false;

      const preloaderEl = document.getElementById("preloader");
      if (!preloaderEl) {
        // React Router mounts POP routes BEFORE RouteChangeHandler's window popstate listener runs (~5ms later).
        // Defer one poll tick on POP so RouteChangeHandler sets __popTransitionInProgress first.
        if (isInitialSyncCheck && navigationType === "POP") {
          return false;
        }
        const recentPop =
          typeof win.__lastPopTimestamp === "number" && performance.now() - win.__lastPopTimestamp < 900;
        if (recentPop) {
          triggerStart("pop");
        } else {
          // Preloader already removed and no route transition is running (e.g. lazy chunk mounted late)
          triggerStart("immediate");
        }
        return true;
      }

      if (win.__preloaderFinished) {
        // Preloader outro is already underway when PageEntrance mounted: align to live opacity
        const currentOpacity = parseFloat(window.getComputedStyle(preloaderEl).opacity || "1");
        const remainingDelay = currentOpacity > 0.78 ? 420 : currentOpacity > 0.45 ? 120 : 0;
        triggerStart("preload", remainingDelay);
        return true;
      }

      return false;
    };

    const immediate = checkReady(true);
    const pollingInterval = immediate
      ? null
      : setInterval(() => {
          if (checkReady(false) && pollingInterval) {
            clearInterval(pollingInterval);
          }
        }, 50);

    return () => {
      if (timerId) clearTimeout(timerId);
      if (pollingInterval) clearInterval(pollingInterval);
      window.removeEventListener("preloader-outro-start", handlePreloaderStart);
      window.removeEventListener("menu-transition-complete", handleRouteTransition);
      window.removeEventListener("pop-transition-complete", handlePopTransition);
    };
  }, [isStatic, navigationType]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const badge = container.querySelector<HTMLElement>('[data-entrance="badge"]');
    const title = container.querySelector<HTMLElement>('[data-entrance="title"]');
    const lead = container.querySelector<HTMLElement>('[data-entrance="lead"]');
    const buttonsContainer = container.querySelector<HTMLElement>('[data-entrance="buttons"]');
    const lines = Array.from(container.querySelectorAll<HTMLElement>("[data-entrance-line]"));
    const lineRule = container.querySelector<HTMLElement>("[data-entrance-line-rule]");

    const allNodes = [badge, title, lead, buttonsContainer, ...lines, lineRule].filter(
      (el): el is HTMLElement => el !== null,
    );

    if (isStatic) {
      gsap.set(container, { clearProps: "opacity" });
      if (allNodes.length > 0) {
        gsap.set(allNodes, { clearProps: "transform,opacity,willChange" });
      }
      return;
    }

    if (!isActive || allNodes.length === 0) return;

    const isHigh = tier === "high";

    const ctx = gsap.context(() => {
      // Reveal wrapper synchronously inside useLayoutEffect before paint so children never flash
      gsap.set(container, { opacity: 1 });

      if (lines.length > 0) {
        if (title) {
          gsap.set(title, { opacity: 1, y: 0 });
        }

        const animatedNodes: HTMLElement[] = [...lines];
        const tl = gsap.timeline({
          onComplete: () => {
            gsap.set(container, { clearProps: "opacity" });
            gsap.set(animatedNodes, { clearProps: "transform,opacity,willChange" });
          },
        });

        if (badge) {
          animatedNodes.push(badge);
          tl.fromTo(
            badge,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: isHigh ? 1.05 : 0.85,
              ease: "power3.out",
              force3D: true,
            },
            0,
          );
        }

        tl.fromTo(
          lines,
          { yPercent: 108, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: isHigh ? 1.15 : 0.95,
            stagger: 0.09,
            ease: "power4.out",
            force3D: true,
          },
          0.06,
        );

        const counterweightTargets = [lead, buttonsContainer].filter(
          (el): el is HTMLElement => el !== null,
        );
        if (counterweightTargets.length > 0) {
          animatedNodes.push(...counterweightTargets);
          tl.fromTo(
            counterweightTargets,
            { opacity: 0, y: 22 },
            {
              opacity: 1,
              y: 0,
              duration: isHigh ? 1.05 : 0.85,
              stagger: 0.11,
              ease: "power3.out",
              force3D: true,
            },
            0.22,
          );
        }

        if (lineRule) {
          animatedNodes.push(lineRule);
          tl.fromTo(
            lineRule,
            { scaleX: 0, transformOrigin: "left center" },
            {
              scaleX: 1,
              duration: 1.15,
              ease: "power3.out",
              force3D: true,
            },
            0.18,
          );
        }
      } else {
        const legacyTargets = [badge, title, lead, buttonsContainer].filter(
          (el): el is HTMLElement => el !== null,
        );
        if (legacyTargets.length === 0) return;

        gsap.fromTo(
          legacyTargets,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: isHigh ? 1.35 : 1.05,
            stagger: 0.12,
            ease: "power3.out",
            force3D: true,
            onComplete: () => {
              gsap.set(container, { clearProps: "opacity" });
              gsap.set(legacyTargets, { clearProps: "transform,opacity,willChange" });
            },
          },
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [isActive, isStatic, tier]);

  const initialStyle = !isActive && !isStatic ? { opacity: 0 } : undefined;

  return (
    <div ref={containerRef} className={className} style={initialStyle}>
      {children}
    </div>
  );
};

export default PageEntrance;
