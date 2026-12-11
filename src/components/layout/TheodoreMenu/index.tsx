import DynamicLogo from "@/components/ui/DynamicLogo";
import SoundWaveToggle from "@/components/ui/SoundWaveToggle";
import { useDeviceProfile } from "@/hooks/usePerformanceTier";
import { mainNav } from "@/site-config/site";
import { preloadRouteChunk } from "@/utils/routeChunkPreloader";
import { scrollToTop } from "@/utils/navigationUtils";
import { gsap } from "gsap";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./style.css";

import img1 from "@/assets/images/MobileMenu/1.jpg";
import img2 from "@/assets/images/MobileMenu/2.jpg";
import img3 from "@/assets/images/MobileMenu/3.jpg";
import img4 from "@/assets/images/MobileMenu/4.jpg";
import img5 from "@/assets/images/MobileMenu/5.jpg";
import img6 from "@/assets/images/MobileMenu/6.jpg";
import img7 from "@/assets/images/MobileMenu/7.jpg";
import img8 from "@/assets/images/MobileMenu/8.jpg";
import img9 from "@/assets/images/MobileMenu/9.jpg";

const SHIELD_ON_TIME = 1.1;
const FULL_BLACK_TIME = 1.13;
const MENU_REVEAL_TIME = 1.14;
const ROOT_HIDE_TIME = 1.16;
const SHIELD_OFF_TIME = 1.18;
const WAVE_2_DURATION = 1.1; // 1.18 -> 2.28 (exact match with 8 staggered menu targets!)
const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

declare global {
  interface Window {
    __menuTransitionInProgress?: boolean;
  }
}

interface TheodoreMenuProps {
  isOpen: boolean;
  onClose: (isNavigatingAway?: boolean) => void;
}

function useScramble(text: string, disabled = false) {
  const [display, setDisplay] = useState(text);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const scramble = useCallback(() => {
    if (disabled) return;
    if (timerRef.current) clearInterval(timerRef.current);
    let frame = 0;
    const totalFrames = text.length * 3;

    timerRef.current = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      const revealed = Math.floor(progress * text.length);
      setDisplay(
        text
          .split("")
          .map((char, i) => {
            if (char === " ") return " ";
            if (i < revealed) return text[i];
            return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
          })
          .join(""),
      );
      if (frame >= totalFrames) {
        clearInterval(timerRef.current!);
        timerRef.current = null;
        setDisplay(text);
      }
    }, 30);
  }, [text, disabled]);

  useEffect(
    () => () => {
      if (timerRef.current) clearInterval(timerRef.current);
    },
    [],
  );

  return { display, scramble };
}

const MenuItem: React.FC<{
  title: string;
  href: string;
  isActive: boolean;
  disableScramble?: boolean;
  onClick: (e: React.MouseEvent, href: string) => void;
}> = ({ title, href, isActive, disableScramble = false, onClick }) => {
  const { display, scramble } = useScramble(title, disableScramble);

  return (
    <Link
      to={href}
      className={`menu__item${isActive ? " menu__item--active" : ""}`}
      onClick={(e) => {
        scramble();
        onClick(e, href);
      }}
    >
      <span className="menu__item-text">{display}</span>
      <span className="menu__item-line" aria-hidden="true" />
    </Link>
  );
};

const NeonArrowButton: React.FC<{ onClick: () => void; disableGlow?: boolean }> = ({ onClick, disableGlow = false }) => (
  <button type="button" onClick={onClick} aria-label="Закрыть меню" className="unbutton button-close">
    <svg width="60" height="60" viewBox="0 0 100 100">
      {!disableGlow && (
        <defs>
          <filter id="neon-glow">
            <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      )}
      <path
        d="M 20 70 L 50 40 L 80 70"
        stroke="#00f0ff"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="neon-arrow-path"
        filter={disableGlow ? undefined : "url(#neon-glow)"}
      />
    </svg>
  </button>
);

const TheodoreMenu: React.FC<TheodoreMenuProps> = ({ isOpen, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { tier, inputClass } = useDeviceProfile();
  const isTouchEnv = inputClass === "touch";
  const isLowTier = tier === "low";
  const [hasOpenedOnce, setHasOpenedOnce] = useState(isOpen);
  const [isSoundVisualVisible, setIsSoundVisualVisible] = useState(isOpen);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuWrapRef = useRef<HTMLDivElement>(null);
  const blackShieldRef = useRef<HTMLDivElement>(null);
  const overlayPathRef = useRef<SVGPathElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const pendingHrefRef = useRef<string | null>(null);
  const commitResolverRef = useRef<(() => void) | null>(null);
  const expectedPathRef = useRef<string | null>(null);
  const routeCrossingHandlerRef = useRef<((time: number, prevTime: number) => void) | null>(null);
  const deviceInfoRef = useRef({ tier, isTouch: isTouchEnv });
  deviceInfoRef.current = { tier, isTouch: isTouchEnv };

  // Deterministic phase refs (0 redundant DOM writes per frame)
  const shieldVisibleRef = useRef(false);
  const tilesActiveRef = useRef(false);
  const rootHiddenRef = useRef(false);
  const revealDispatchedRef = useRef(false);
  const lastTimelineTimeRef = useRef(0);

  const [activeHref, setActiveHref] = useState(location.pathname);

  useEffect(() => {
    if (isOpen) {
      setActiveHref(location.pathname);
      setHasOpenedOnce(true);
    }
  }, [isOpen, location.pathname]);

  // Resolve pending route-commit promise once React commits the navigated mobile route
  useEffect(() => {
    if (expectedPathRef.current && location.pathname === expectedPathRef.current) {
      expectedPathRef.current = null;
      const resolver = commitResolverRef.current;
      commitResolverRef.current = null;
      resolver?.();
    }
  }, [location.pathname]);

  // Keep `.low-performance` reactive if hardware tier changes after initial mount
  useEffect(() => {
    const menuWrap = menuWrapRef.current;
    if (!menuWrap) return;
    menuWrap.classList.toggle("low-performance", isLowTier);
  }, [isLowTier]);

  const handleMobileLinkClick = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    if (pendingHrefRef.current) return;

    const isSame = location.pathname === href;

    if (isSame) {
      onClose(false);
      setTimeout(() => {
        scrollToTop({ duration: 1.2 });
      }, 1000);
    } else {
      setActiveHref(href);
      pendingHrefRef.current = href;
      onClose(true);
    }
  };

  useEffect(() => {
    if (
      !menuWrapRef.current ||
      !overlayPathRef.current ||
      !containerRef.current ||
      !blackShieldRef.current
    ) {
      return;
    }

    const container = containerRef.current;
    const menuWrap = menuWrapRef.current;
    const blackShield = blackShieldRef.current;
    const overlayPath = overlayPathRef.current;
    const staggerTargets = gsap.utils.toArray<HTMLElement>(".menu__item, .menu__sound-dock", menuWrap);
    const chromeTargets = gsap.utils.toArray<HTMLElement>(".menu-header, .menu-logo-inner", menuWrap);

    const setShieldVisible = (visible: boolean) => {
      if (shieldVisibleRef.current === visible) return;
      shieldVisibleRef.current = visible;
      blackShield.style.visibility = visible ? "visible" : "hidden";
      blackShield.style.opacity = visible ? "1" : "0";
    };

    const setTilesActive = (active: boolean) => {
      if (tilesActiveRef.current === active) return;
      tilesActiveRef.current = active;
      container.dataset.tilesActive = active ? "true" : "false";
      setIsSoundVisualVisible(active);
    };

    const setRootHidden = (hidden: boolean) => {
      if (rootHiddenRef.current === hidden) return;
      rootHiddenRef.current = hidden;
      const root = document.getElementById("root");
      if (root) {
        // `visibility: hidden` preserves exact scrollY & sticky geometry (unlike display/overflow)
        // while releasing Section 4's 5 giant GPU tile surfaces on mobile while the menu is open.
        root.style.visibility = hidden ? "hidden" : "";
      }
    };

    const syncPhaseAtTime = (t: number, reversed: boolean) => {
      const prevT = lastTimelineTimeRef.current;
      lastTimelineTimeRef.current = t;

      // 1. Solid GPU black shield spans the entire 80ms Wave 1 <-> Wave 2 seam (1.10s .. 1.18s)
      setShieldVisible(t >= SHIELD_ON_TIME && t <= SHIELD_OFF_TIME);

      // 2. Run diagonal `.tiles` strictly while `menuWrap` is visible (starts/stops behind solid shield
      //    so the user NEVER sees the background freeze, yet Wave 1/Wave 2 have 0% tile GPU contention).
      setTilesActive(t >= MENU_REVEAL_TIME);

      // 3. Hide `#root` strictly behind opaque menu (`>= 1.16s`); restores 60ms BEFORE shield drops
      //    on close so Section 4 re-composites invisibly behind `#03050a` with zero flicker.
      setRootHidden(t >= ROOT_HIDE_TIME);

      // 4. Signal Header to glide smoothly back down right as closing Wave 1 begins uncovering top
      if (reversed && !revealDispatchedRef.current && prevT > SHIELD_ON_TIME && t <= SHIELD_ON_TIME) {
        revealDispatchedRef.current = true;
        window.dispatchEvent(new CustomEvent("theodore-menu-reveal"));
      }

      routeCrossingHandlerRef.current?.(t, prevT);
    };

    gsap.set(menuWrap, { autoAlpha: 0, pointerEvents: "none" });
    container.style.visibility = "hidden";
    container.style.willChange = "auto";
    container.dataset.visible = "false";
    container.dataset.tilesActive = "false";

    const tl = gsap.timeline({
      paused: true,
      onStart: () => {
        container.style.visibility = "visible";
        container.style.willChange = "transform";
        container.dataset.visible = "true";
        document.body.classList.add("menu-open");
        document.documentElement.classList.add("menu-open");
        window.dispatchEvent(new CustomEvent("custom-scrollbar-update", { detail: { action: "hide" } }));
      },
      onUpdate: () => {
        syncPhaseAtTime(tl.time(), tl.reversed());
      },
      onReverseComplete: () => {
        setShieldVisible(false);
        setTilesActive(false);
        setRootHidden(false);
        gsap.set(menuWrap, { autoAlpha: 0, pointerEvents: "none" });
        container.style.visibility = "hidden";
        container.style.willChange = "auto";
        container.dataset.visible = "false";
        document.body.classList.remove("menu-open");
        document.documentElement.classList.remove("menu-open");

        if (!revealDispatchedRef.current) {
          revealDispatchedRef.current = true;
          window.dispatchEvent(new CustomEvent("theodore-menu-reveal"));
        }
        window.dispatchEvent(new CustomEvent("theodore-menu-closed"));

        if (!pendingHrefRef.current) {
          window.__menuTransitionInProgress = false;
          window.dispatchEvent(new CustomEvent("menu-transition-complete"));
        }

        window.dispatchEvent(new CustomEvent("custom-scrollbar-update", { detail: { action: "show" } }));
      },
    });

    timelineRef.current = tl;

    // Phase 1 (0.00 -> 1.10s): Wave 1 sweeps up to cover 100% of screen in #03050a
    tl.set(
      overlayPath,
      { attr: { d: "M 0 100 V 100 Q 50 100 100 100 V 100 z" } },
      0,
    );
    tl.to(
      overlayPath,
      {
        duration: 0.8,
        ease: "power4.in",
        attr: { d: "M 0 100 V 50 Q 50 0 100 50 V 100 z" },
      },
      0,
    );
    tl.to(
      overlayPath,
      {
        duration: 0.3,
        ease: "power2",
        attr: { d: "M 0 100 V 0 Q 50 0 100 0 V 100 z" },
      },
      0.8,
    );

    // Phase 1.5 (1.10 -> 1.18s): 80ms opaque GPU black shield bridge (`fullBlack` parked at 1.13s)
    tl.addLabel("fullBlack", FULL_BLACK_TIME);
    tl.set(menuWrap, { autoAlpha: 1, pointerEvents: "auto" }, MENU_REVEAL_TIME);
    tl.set(
      overlayPath,
      { attr: { d: "M 0 0 V 100 Q 50 100 100 100 V 0 z" } },
      MENU_REVEAL_TIME,
    );

    // Phase 2 (1.18 -> 2.28s): Wave 2 peels up cleanly revealing flowing tiles + menu choreography
    tl.to(
      overlayPath,
      {
        duration: 0.3,
        ease: "power2.in",
        attr: { d: "M 0 0 V 50 Q 50 0 100 50 V 0 z" },
      },
      SHIELD_OFF_TIME,
    );
    tl.to(
      overlayPath,
      {
        duration: 0.8,
        ease: "power4",
        attr: { d: "M 0 0 V 0 Q 50 0 100 0 V 0 z" },
      },
      SHIELD_OFF_TIME + 0.3,
    );

    // Synchronized menu items + minimalist sound icon (0.00s overhang: starts at 1.18s, ends at 2.28s)
    const staggerStep = 0.045;
    const itemCount = Math.max(1, staggerTargets.length);
    const itemDuration = Math.max(0.55, WAVE_2_DURATION - staggerStep * (itemCount - 1));

    tl.fromTo(
      staggerTargets,
      { y: 120, opacity: 0 },
      {
        duration: itemDuration,
        ease: "power4.out",
        y: 0,
        opacity: 1,
        stagger: staggerStep,
      },
      SHIELD_OFF_TIME,
    );

    // Synchronized top close arrow & 4Life logo float-in / dissolve-out inside the same wave window
    if (chromeTargets.length > 0) {
      tl.fromTo(
        chromeTargets,
        { y: -22, opacity: 0 },
        {
          duration: 0.72,
          ease: "power3.out",
          y: 0,
          opacity: 1,
          stagger: 0.06,
        },
        SHIELD_OFF_TIME + 0.06,
      );
    }

    return () => {
      routeCrossingHandlerRef.current = null;
      tl.kill();
      setShieldVisible(false);
      setTilesActive(false);
      setRootHidden(false);
      container.style.visibility = "hidden";
      container.style.willChange = "auto";
      container.dataset.visible = "false";
    };
  }, []);

  useEffect(() => {
    const tl = timelineRef.current;
    const container = containerRef.current;
    if (!tl || !container) return;

    if (isOpen) {
      pendingHrefRef.current = null;
      routeCrossingHandlerRef.current = null;
      revealDispatchedRef.current = false;
      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      tl.timeScale(prefersReducedMotion ? 2.5 : 1);
      container.style.visibility = "visible";
      container.style.willChange = "transform";
      container.dataset.visible = "true";
      tl.play();
      return;
    }

    if (!pendingHrefRef.current) {
      routeCrossingHandlerRef.current = null;
      if (tl.progress() > 0) {
        if (tl.time() <= SHIELD_ON_TIME && !revealDispatchedRef.current) {
          revealDispatchedRef.current = true;
          window.dispatchEvent(
            new CustomEvent("theodore-menu-reveal", { detail: { earlyCancel: true } }),
          );
        }
        tl.reverse();
      } else {
        container.style.visibility = "hidden";
        container.style.willChange = "auto";
        container.dataset.visible = "false";
        container.dataset.tilesActive = "false";
        const root = document.getElementById("root");
        if (root && rootHiddenRef.current) {
          rootHiddenRef.current = false;
          root.style.visibility = "";
        }
        window.dispatchEvent(new CustomEvent("theodore-menu-reveal"));
        window.dispatchEvent(new CustomEvent("theodore-menu-closed"));
      }
      return;
    }

    gsap.killTweensOf(tl);
    const labelTime = tl.labels["fullBlack"] ?? FULL_BLACK_TIME;
    let handledBlack = false;
    let cancelled = false;
    const targetHref = pendingHrefRef.current;

    const atBlack = () => {
      if (handledBlack) return;
      handledBlack = true;
      routeCrossingHandlerRef.current = null;
      tl.pause(labelTime);
      window.__menuTransitionInProgress = true;
      window.dispatchEvent(new CustomEvent("menu-transition-start"));
      window.dispatchEvent(new CustomEvent("menu-transition-covered"));

      const runUnderBlack = async () => {
        try {
          // Ensure `#root` is visible behind the opaque 100% black shield before route commit & ScrollTrigger refresh
          const root = document.getElementById("root");
          if (root && rootHiddenRef.current) {
            rootHiddenRef.current = false;
            root.style.visibility = "";
          }

          // 1. Ensure target route lazy chunk is ready while screen is 100% opaque #03050a
          await preloadRouteChunk(targetHref, 1400, {
            tier: deviceInfoRef.current.tier,
            isTouch: deviceInfoRef.current.isTouch,
          });
          if (cancelled) return;

          // 2. Navigate & wait for actual React route commit (bounded by 550ms safety ceiling)
          const routeCommitPromise = new Promise<void>((resolve) => {
            let done = false;
            const finish = () => {
              if (done) return;
              done = true;
              window.clearTimeout(fallbackTimer);
              if (commitResolverRef.current === finish) {
                commitResolverRef.current = null;
              }
              expectedPathRef.current = null;
              resolve();
            };
            const fallbackTimer = window.setTimeout(finish, 550);
            expectedPathRef.current = targetHref.split("?")[0] || "/";
            commitResolverRef.current = finish;
          });

          navigate(targetHref, { replace: true });
          await routeCommitPromise;
          if (cancelled) return;

          // 3. Reset scroll, sync sticky curtain & refresh ScrollTrigger under full black cover
          window.scrollTo(0, 0);
          window.dispatchEvent(new CustomEvent("sync-curtain-sticky"));
          if (window.ScrollTrigger) {
            window.ScrollTrigger.refresh(true);
          }
          window.dispatchEvent(new CustomEvent("sync-curtain-sticky"));
          window.dispatchEvent(new CustomEvent("scroll-restoration-complete"));

          // 4. Wait 2 clean frames so DOM settles behind the solid black shield before revealing
          await new Promise<void>((resolve) => {
            requestAnimationFrame(() => {
              requestAnimationFrame(() => resolve());
            });
          });
          if (cancelled) return;
        } finally {
          pendingHrefRef.current = null;
          window.__menuTransitionInProgress = false;
          if (!cancelled) {
            tl.resume();
            window.dispatchEvent(
              new CustomEvent("menu-transition-complete", { detail: { fromMobileMenu: true } }),
            );
          }
        }
      };

      void runUnderBlack();
    };

    const onCrossing = (t: number, prevT: number) => {
      if (prevT > labelTime && t <= labelTime) {
        atBlack();
      }
    };

    routeCrossingHandlerRef.current = onCrossing;
    if (tl.time() <= labelTime) {
      atBlack();
    } else {
      tl.reverse();
    }

    return () => {
      cancelled = true;
      if (handledBlack) {
        window.__menuTransitionInProgress = false;
      }
      if (routeCrossingHandlerRef.current === onCrossing) {
        routeCrossingHandlerRef.current = null;
      }
    };
  }, [isOpen, navigate]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={containerRef}
      role="dialog"
      aria-modal={isOpen ? "true" : undefined}
      aria-label="Навигация по сайту"
      className="theodore-menu-container"
      data-open={isOpen ? "true" : "false"}
    >
      <div ref={menuWrapRef} className="menu-wrap">
        <div className="menu-header">
          <NeonArrowButton onClick={() => onClose(false)} disableGlow={isLowTier} />
        </div>
        <div className="menu-logo-container">
          <div className="menu-logo-inner">
            <DynamicLogo />
          </div>
        </div>
        {/* Defer downloading background menu JPEGs on mobile until user actually opens the menu.
            All 3 touch tiers render the full-bleed 3-band diagonal editorial mosaic (0 narrow gaps);
            `#root` is hidden behind the menu & bands pause behind the black shield for 60 FPS on touch-low. */}
        {(isOpen || hasOpenedOnce) && (
          <div className="tiles" aria-hidden="true">
            <div className="tiles__line">
              <div className="tiles__line-img tiles__line-img--large" style={{ backgroundImage: `url(${img4})` }}></div>
              <div className="tiles__line-img" style={{ backgroundImage: `url(${img5})` }}></div>
              <div className="tiles__line-img" style={{ backgroundImage: `url(${img6})` }}></div>
              <div className="tiles__line-img tiles__line-img--large" style={{ backgroundImage: `url(${img4})` }}></div>
              <div className="tiles__line-img" style={{ backgroundImage: `url(${img5})` }}></div>
              <div className="tiles__line-img" style={{ backgroundImage: `url(${img6})` }}></div>
            </div>
            <div className="tiles__line">
              <div className="tiles__line-img" style={{ backgroundImage: `url(${img1})` }}></div>
              <div className="tiles__line-img" style={{ backgroundImage: `url(${img2})` }}></div>
              <div className="tiles__line-img tiles__line-img--large" style={{ backgroundImage: `url(${img3})` }}></div>
              <div className="tiles__line-img" style={{ backgroundImage: `url(${img1})` }}></div>
              <div className="tiles__line-img" style={{ backgroundImage: `url(${img2})` }}></div>
              <div className="tiles__line-img tiles__line-img--large" style={{ backgroundImage: `url(${img3})` }}></div>
            </div>
            <div className="tiles__line">
              <div className="tiles__line-img" style={{ backgroundImage: `url(${img7})` }}></div>
              <div className="tiles__line-img tiles__line-img--large" style={{ backgroundImage: `url(${img8})` }}></div>
              <div className="tiles__line-img" style={{ backgroundImage: `url(${img9})` }}></div>
              <div className="tiles__line-img" style={{ backgroundImage: `url(${img7})` }}></div>
              <div className="tiles__line-img tiles__line-img--large" style={{ backgroundImage: `url(${img8})` }}></div>
              <div className="tiles__line-img" style={{ backgroundImage: `url(${img9})` }}></div>
            </div>
          </div>
        )}
        <nav className="menu">
          {mainNav.map((item) => (
            <MenuItem
              key={item.href}
              title={item.title}
              href={item.href}
              isActive={activeHref === item.href}
              disableScramble={isLowTier}
              onClick={handleMobileLinkClick}
            />
          ))}
        </nav>
        <div className="menu-footer">
          <div className="menu__sound-dock">
            <SoundWaveToggle variant="menu" isVisualVisible={isSoundVisualVisible} />
          </div>
        </div>
      </div>
      <div ref={blackShieldRef} className="menu-black-shield" aria-hidden="true" />
      <svg className="overlay" width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        {/* Stable full-viewport bounding rect prevents mobile Blink from evicting the SVG surface when path collapses to 0px */}
        <rect width="100" height="100" fill="transparent" />
        <path
          ref={overlayPathRef}
          className="overlay__path"
          vectorEffect="non-scaling-stroke"
          d="M 0 100 V 100 Q 50 100 100 100 V 100 z"
        />
      </svg>
    </div>,
    document.body,
  );
};

export default React.memo(TheodoreMenu);
