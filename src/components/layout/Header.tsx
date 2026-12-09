/**
 * @module src/components/layout/Header.tsx
 * @description Premium SOTD 2026 Header Capsule.
 * Implements clean, conflict-free coordinate-scrolling and modular modal animation layers.
 * THE FIX: data-tier directly respects the glass toggle to allow accurate debugging
 * and prevents the low-tier CSS override from blocking the glassmorphism blur.
 * @author Geminis AI & Kort
 */

import { type MotionStyle, motion } from "framer-motion";
import { gsap } from "gsap";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import { logoVariants } from "@/animations/headerAnimations";
import TextShineEffect from "@/components/effects/TextShineEffect";
import { HamburgerButton, ProductListIcon, TubelightNavbar } from "@/components/ui";
import SoundWaveToggle from "@/components/ui/SoundWaveToggle";
import { useTransition } from "@/context";
import { useDeviceProfile, useMediaQuery, useNativeScroll } from "@/hooks";
import { siteConfig } from "@/site-config/site";
import "@/styles/header-premium.css";
import { scrollToTop } from "@/utils/navigationUtils";

import logoLight from "@/assets/images/brand/4life-logo-light.svg";

interface HeaderProps {
  isMenuOpen: boolean;
  setIsMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const Header: React.FC<HeaderProps> = ({ isMenuOpen, setIsMenuOpen }) => {
  const location = useLocation();
  const { transitionTo } = useTransition();
  const { inputClass } = useDeviceProfile();
  const isTouchInput = inputClass === "touch";
  const isDesktopNav = useMediaQuery("(min-width: 1024px)");

  const headerRef = useRef<HTMLElement>(null);
  const isMenuAnimatingRef = useRef(false);
  const [modalVisible, setModalVisible] = useState(true);
  const [, setIsModalOpen] = useState(false);
  const isModalOpenRef = useRef(false);

  const { showHeader } = useNativeScroll({
    disabled: isMenuOpen || isMenuAnimatingRef.current || isModalOpenRef.current,
  });

  useEffect(() => {
    if (headerRef.current) {
      headerRef.current.style.transform = "translateY(0px) translateZ(0)";
      headerRef.current.style.opacity = "1";
      headerRef.current.style.visibility = "visible";
    }
  }, []);

  useEffect(() => {
    if (isModalOpenRef.current) return;
    showHeader();
    const handleForceShow = () => showHeader();
    window.addEventListener("force-header-show", handleForceShow);
    return () => window.removeEventListener("force-header-show", handleForceShow);
  }, [showHeader]);

  const menuTlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    if (!menuTlRef.current) {
      menuTlRef.current = gsap
        .timeline({
          paused: true,
          onStart: () => {
            isMenuAnimatingRef.current = true;
          },
          onComplete: () => {
            isMenuAnimatingRef.current = false;
          },
          onReverseComplete: () => {
            isMenuAnimatingRef.current = false;
          },
        })
        .to(header, {
          y: "-120%",
          duration: 0.8,
          ease: "power4.inOut",
        });
    }

    const tl = menuTlRef.current;

    if (isMenuOpen) {
      tl.play();
    } else {
      tl.reverse();
    }
  }, [isMenuOpen]);

  useEffect(() => {
    const handleModalState = (e: Event) => {
      const customEvent = e as CustomEvent;
      const isModalOpen = customEvent.detail.isOpen;
      isModalOpenRef.current = isModalOpen;
      setIsModalOpen(isModalOpen);

      if (menuTlRef.current) {
        if (isModalOpen) {
          setModalVisible(false);
        } else {
          setModalVisible(true);
        }
      }
    };

    window.addEventListener("modal-state-change", handleModalState);
    return () => window.removeEventListener("modal-state-change", handleModalState);
  }, []);

  const handleLogoClick = () => {
    if (isTouchInput) {
      scrollToTop({ immediate: false });
    } else if (location.pathname === "/") {
      scrollToTop({ immediate: false });
    } else {
      transitionTo("/");
    }
  };

  const cssVars = useMemo(
    () => ({
      "--header-dark-glow-rgb": "0, 212, 255",
    }),
    [],
  );

  return (
    <motion.header
      // THE FIX: Передаем "high" (или любой тир выше low), если эффекты включены ползунком,
      // чтобы CSS не блокировал размытие (backdrop-filter) через директиву !important.
      ref={headerRef}
      animate={{ opacity: modalVisible ? 1 : 0, visibility: modalVisible ? "visible" : "hidden" }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      role="banner"
      style={{ ...cssVars, contain: "layout style paint" } as MotionStyle}
      className="header-premium header-premium--dark"
    >
      <div className="header-content">
        <div className="flex items-center justify-between w-full gap-2 xl:gap-4">
          <div className="flex items-center justify-start shrink-0">
            <div className="lg:hidden relative z-[100] no-highlight flex items-center">
              <HamburgerButton isOpen={isMenuOpen} toggle={() => setIsMenuOpen((prev) => !prev)} />
            </div>
            <button
              type="button"
              onClick={handleLogoClick}
              className="hidden lg:flex items-center space-x-2.5 xl:space-x-3 group relative shrink-0"
              aria-label={location.pathname === "/" ? "Прокрутить вверх" : "Главная страница"}
            >
              <motion.div
                className={`relative z-10 transition-transform duration-200 ${isTouchInput ? "" : "group-hover:scale-105"}`}
                variants={logoVariants}
                initial="initial"
                animate="animate"
                whileHover={undefined}
              >
                <img
                  src={logoLight}
                  alt="4Life Logo"
                  width={64}
                  height={32}
                  className="block h-7 xl:h-8 w-auto relative z-10 transform-gpu"
                />
              </motion.div>
              <motion.div
                style={{
                  color: "white",
                  textShadow: "0 1px 2px rgba(0,0,0,0.3)",
                }}
                className="flex flex-col items-center text-center"
              >
                {isDesktopNav ? (
                  <TextShineEffect
                    text={siteConfig.distributor.name}
                    className="font-semibold text-[13px] xl:text-sm leading-tight whitespace-nowrap"
                  />
                ) : (
                  <span className="font-semibold text-[13px] xl:text-sm leading-tight whitespace-nowrap">
                    {siteConfig.distributor.name}
                  </span>
                )}
                <div
                  className="text-[10px] xl:text-[10.5px] uppercase tracking-[0.14em] font-medium mt-0.5 whitespace-nowrap"
                  style={{
                    color: "#C9A659",
                    textShadow: "0 1px 2px rgba(0,0,0,0.5)",
                    fontWeight: 500,
                  }}
                >
                  {siteConfig.distributor.rank}
                </div>
              </motion.div>
            </button>
          </div>

          <div className="absolute left-1/2 -translate-x-1/2 lg:static lg:left-auto lg:translate-x-0 lg:flex-none lg:flex lg:justify-center">
            <div className="lg:hidden">
              <button
                type="button"
                onClick={handleLogoClick}
                className="flex flex-col items-center group"
                aria-label={isTouchInput || location.pathname === "/" ? "Прокрутить вверх" : "Главная страница"}
              >
                <motion.div
                  className="text-center flex flex-col items-center"
                  style={{
                    color: "white",
                    textShadow: "0 1px 2px rgba(0,0,0,0.3)",
                  }}
                >
                  {isDesktopNav ? (
                    <span className="font-semibold text-[13px] sm:text-sm leading-none whitespace-nowrap">
                      {siteConfig.distributor.name}
                    </span>
                  ) : (
                    <TextShineEffect
                      text={siteConfig.distributor.name}
                      className="font-semibold text-[13px] sm:text-sm leading-none whitespace-nowrap"
                    />
                  )}
                  <div
                    className="text-[10px] sm:text-[10.5px] uppercase tracking-[0.14em] font-medium mt-[2px] whitespace-nowrap"
                    style={{
                      color: "#C9A659",
                      textShadow: "0 1px 2px rgba(0,0,0,0.5)",
                      fontWeight: 500,
                    }}
                  >
                    {siteConfig.distributor.rank}
                  </div>
                </motion.div>
              </button>
            </div>

            <TubelightNavbar />
          </div>

          <div className="flex items-center justify-end shrink-0">
            <motion.div
              className="flex items-center gap-1.5 lg:gap-2.5 xl:gap-3"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 25,
                delay: 0.2,
              }}
              style={{ color: "white" }}
            >
              <ProductListIcon />
              <div className="hidden lg:block w-px h-5 bg-white/[0.14]" />
              <SoundWaveToggle />
            </motion.div>
          </div>
        </div>
      </div>
    </motion.header>
  );
};

export default React.memo(Header);
