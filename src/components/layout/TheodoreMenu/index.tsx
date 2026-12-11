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

const WAVE_OPEN_DOWN_1 = 0.8;
const WAVE_OPEN_DOWN_2 = 0.3;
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

function useScramble(text: string) {
  const [display, setDisplay] = useState(text);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const scramble = useCallback(() => {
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
  }, [text]);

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
  onClick: (e: React.MouseEvent, href: string) => void;
}> = ({ title, href, isActive, onClick }) => {
  const { display, scramble } = useScramble(title);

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
  const [hasOpenedOnce, setHasOpenedOnce] = useState(isOpen);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuWrapRef = useRef<HTMLDivElement>(null);
  const overlayPathRef = useRef<SVGPathElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const pendingHrefRef = useRef<string | null>(null);
  const commitResolverRef = useRef<(() => void) | null>(null);
  const expectedPathRef = useRef<string | null>(null);
  const deviceInfoRef = useRef({ tier, isTouch: isTouchEnv });
  deviceInfoRef.current = { tier, isTouch: isTouchEnv };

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
    menuWrap.classList.toggle("low-performance", tier === "low");
  }, [tier]);

  const handleMobileLinkClick = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    if (pendingHrefRef.current) return;

    const isSame = location.pathname === href;

    if (isSame) {
      onClose();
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
    if (!menuWrapRef.current || !overlayPathRef.current || !containerRef.current) return;

    const container = containerRef.current;
    const menuWrap = menuWrapRef.current;
    const overlayPath = overlayPathRef.current;
    const menuItems = gsap.utils.toArray<HTMLElement>(".menu__item", menuWrap);

    gsap.set(menuWrap, { autoAlpha: 0, pointerEvents: "none" });
    container.style.visibility = "hidden";
    container.style.willChange = "auto";

    timelineRef.current = gsap.timeline({
      paused: true,
      onStart: () => {
        container.style.visibility = "visible";
        container.style.willChange = "transform";
        container.dataset.tilesActive = "true";
        document.body.classList.add("menu-open");
        document.documentElement.classList.add("menu-open");
        window.dispatchEvent(new CustomEvent("custom-scrollbar-update", { detail: { action: "hide" } }));
      },
      onReverseComplete: () => {
        gsap.set(menuWrap, { autoAlpha: 0, pointerEvents: "none" });
        container.style.visibility = "hidden";
        container.style.willChange = "auto";
        container.dataset.tilesActive = "false";
        document.body.classList.remove("menu-open");
        document.documentElement.classList.remove("menu-open");

        if (!pendingHrefRef.current) {
          window.__menuTransitionInProgress = false;
          window.dispatchEvent(new CustomEvent("menu-transition-complete"));
        }

        window.dispatchEvent(new CustomEvent("custom-scrollbar-update", { detail: { action: "show" } }));
      },
    });

    const tl = timelineRef.current;

    tl.set(overlayPath, {
      attr: { d: "M 0 100 V 100 Q 50 100 100 100 V 100 z" },
    });
    tl.to(
      overlayPath,
      {
        duration: 0.8,
        ease: "power4.in",
        attr: { d: "M 0 100 V 50 Q 50 0 100 50 V 100 z" },
      },
      0,
    );
    tl.to(overlayPath, {
      duration: 0.3,
      ease: "power2",
      attr: { d: "M 0 100 V 0 Q 50 0 100 0 V 100 z" },
    });
    tl.addLabel("fullBlack");
    tl.set(menuWrap, { autoAlpha: 1, pointerEvents: "auto" });
    tl.set(overlayPath, { attr: { d: "M 0 0 V 100 Q 50 100 100 100 V 0 z" } })
      .to(overlayPath, {
        duration: 0.3,
        ease: "power2.in",
        attr: { d: "M 0 0 V 50 Q 50 0 100 50 V 0 z" },
      })
      .to(overlayPath, {
        duration: 0.8,
        ease: "power4",
        attr: { d: "M 0 0 V 0 Q 50 0 100 0 V 0 z" },
      });
    tl.fromTo(
      menuItems,
      { y: 150, opacity: 0 },
      { duration: 1.1, ease: "power4", y: 0, opacity: 1, stagger: 0.05 },
      "-=1.1",
    );

    return () => {
      tl.kill();
      container.style.visibility = "hidden";
      container.style.willChange = "auto";
    };
  }, []);

  useEffect(() => {
    const tl = timelineRef.current;
    const container = containerRef.current;
    if (!tl || !container) return;

    if (isOpen) {
      pendingHrefRef.current = null;
      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      tl.timeScale(prefersReducedMotion ? 2.5 : 1);
      container.style.visibility = "visible";
      container.style.willChange = "transform";
      container.dataset.tilesActive = "true";
      tl.play();
      return;
    }

    if (!pendingHrefRef.current) {
      if (tl.progress() > 0) {
        tl.reverse();
      } else {
        container.style.visibility = "hidden";
        container.style.willChange = "auto";
        container.dataset.tilesActive = "false";
      }
      return;
    }

    gsap.killTweensOf(tl);
    const labelTime = tl.labels["fullBlack"] ?? WAVE_OPEN_DOWN_1 + WAVE_OPEN_DOWN_2;
    let lastTime = tl.time();
    let handledBlack = false;
    let cancelled = false;
    const prevUpdate = tl.eventCallback("onUpdate") as gsap.Callback | null;
    const targetHref = pendingHrefRef.current;

    const atBlack = () => {
      if (handledBlack) return;
      handledBlack = true;
      tl.pause(labelTime);
      window.__menuTransitionInProgress = true;
      window.dispatchEvent(new CustomEvent("menu-transition-start"));
      window.dispatchEvent(new CustomEvent("menu-transition-covered"));

      const runUnderBlack = async () => {
        try {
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

          // 4. Wait 2 clean frames so DOM settles behind the wave before opening
          await new Promise<void>((resolve) => {
            requestAnimationFrame(() => {
              requestAnimationFrame(() => resolve());
            });
          });
          if (cancelled) return;
        } finally {
          tl.eventCallback("onUpdate", prevUpdate || null);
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

    const onUpdate = () => {
      const t = tl.time();
      if (lastTime > labelTime && t <= labelTime) atBlack();
      lastTime = t;
    };

    tl.eventCallback("onUpdate", onUpdate);
    if (lastTime <= labelTime) {
      atBlack();
    } else {
      tl.reverse();
    }

    return () => {
      cancelled = true;
      if (handledBlack) {
        window.__menuTransitionInProgress = false;
      }
      if (tl.eventCallback("onUpdate") === onUpdate) {
        tl.eventCallback("onUpdate", prevUpdate || null);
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
          <NeonArrowButton onClick={() => onClose(false)} disableGlow={tier === "low"} />
        </div>
        <div className="menu-logo-container">
          <DynamicLogo />
        </div>
        {/* Defer downloading 9 background menu JPEGs on mobile until user actually opens the menu */}
        {(isOpen || hasOpenedOnce) && (
          <div className="tiles">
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
              onClick={handleMobileLinkClick}
            />
          ))}
        </nav>
        <div className="menu-footer">
          <SoundWaveToggle variant="menu" />
        </div>
      </div>
      <svg className="overlay" width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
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
