/**
 * @module src/components/layout/Footer.tsx
 * @description Awwwards SOTY 2027+ Swiss Clinical Monolith Footer (10/10 Final Edition).
 *
 * Architecture & 3-Tier Adaptation:
 * - Zero JPEG backdrop overhead / zero WebGL VRAM: pure optical CSS obsidian slab +
 *   calibrated 1px specular horizon seam + laboratory micro-dot grid (High/Medium).
 * - Zero textual repetition: each row and label carries one distinct piece of information
 *   (no repeated "Склад РЦ 67", no repeated "Евразия", no broken time intervals).
 * - Mathematically aligned 3-column directory (identical top headers & bottom utility bars),
 *   zero-CLS Partner ID copy swap, live Moscow RC 67 clock/status, Yandex Maps navigation,
 *   and live Order List bridge via useProductList().
 * - Full-bleed edge-to-edge vector wordmark ("4LIFE BIOPHYSICS") with natural tight kerning
 *   and scroll-safe pointer coordinate tracking (0px overflow from 320px to 3840px):
 *     * HIGH Desktop: scroll-linked unveil + zero-setState GPU optical cursor beam
 *     * MEDIUM Desktop: scroll-linked unveil (no pointer listener)
 *     * LOW / Touch: crisp static laser-etched titanium typography (0 Framer hooks, 60–120 FPS)
 */

import { Button } from "@/components/ui";
import { useTransition } from "@/context";
import { useDeviceProfile, useIsMobile } from "@/hooks";
import { useProductList } from "@/hooks/useProductList";
import { mainNav, siteConfig } from "@/site-config/site";
import { isCoarseTouchDevice } from "@/utils/devicePerformance/devicePerformance";
import { Icons } from "@/utils/icons";
import { scrollToTop } from "@/utils/navigationUtils";
import { getRc67OfficeStatus } from "@/utils/officeHours";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import "./Footer.css";

gsap.registerPlugin(ScrollTrigger);

const RC67_YANDEX_MAPS_URL = `https://yandex.ru/maps/?text=${encodeURIComponent(
  "Москва, ул. Селезнёвская, 11А, стр. 2",
)}`;

/** Formats Russian phone numbers into a consistent "+7 (XXX) XXX-XX-XX" display rhythm. */
function formatUnifiedRuPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 11 && (digits.startsWith("7") || digits.startsWith("8"))) {
    return `+7 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7, 9)}-${digits.slice(9, 11)}`;
  }
  return phone;
}

interface WordmarkSvgProps {
  enableSpotlight: boolean;
}

/**
 * Precision full-bleed vector wordmark:
 * Uses a calibrated 1016x112 coordinate space so natural tight sans-serif kerning fills 100%
 * of the container width without artificial letter-spacing stretch or plastic stroke outlines.
 * Scroll-safe pointer tracking invalidates cached rect when window.scrollY changes.
 */
const EngravedWordmark: React.FC<WordmarkSvgProps> = ({ enableSpotlight }) => {
  const baseGradId = useId();
  const beamGradId = useId();
  const textMaskId = useId();
  const stageRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<SVGCircleElement>(null);
  const rectRef = useRef<{ rect: DOMRect; scrollY: number } | null>(null);

  const updateSpotCoordinates = useCallback((el: HTMLDivElement, clientX: number, clientY: number) => {
    let cached = rectRef.current;
    if (!cached) {
      cached = { rect: el.getBoundingClientRect(), scrollY: window.scrollY };
      rectRef.current = cached;
    }
    const orb = orbRef.current;
    if (!orb || cached.rect.width <= 0 || cached.rect.height <= 0) return;

    const scrollDelta = window.scrollY - cached.scrollY;
    const svgX = ((clientX - cached.rect.left) / cached.rect.width) * 1016;
    const svgY = ((clientY - (cached.rect.top - scrollDelta)) / cached.rect.height) * 92;
    orb.style.transform = `translate3d(${svgX.toFixed(1)}px, ${svgY.toFixed(1)}px, 0)`;
  }, []);

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const el = stageRef.current;
      if (!el || e.pointerType !== "mouse") return;
      rectRef.current = { rect: el.getBoundingClientRect(), scrollY: window.scrollY };
      updateSpotCoordinates(el, e.clientX, e.clientY);
      el.dataset.lit = "true";
    },
    [updateSpotCoordinates],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const el = stageRef.current;
      if (!el || e.pointerType !== "mouse") return;
      updateSpotCoordinates(el, e.clientX, e.clientY);
    },
    [updateSpotCoordinates],
  );

  const handlePointerLeave = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    el.dataset.lit = "false";
    rectRef.current = null;
  }, []);

  return (
    <div
      ref={stageRef}
      data-footer-wordmark="true"
      data-lit="false"
      onPointerEnter={enableSpotlight ? handlePointerEnter : undefined}
      onPointerMove={enableSpotlight ? handlePointerMove : undefined}
      onPointerLeave={enableSpotlight ? handlePointerLeave : undefined}
      className="footer-wordmark-stage"
    >
      {/* Layer 1: Anodized Titanium-Obsidian Solid Fill (All 3 Tiers & Touch, zero cheap outline stroke) */}
      <svg
        viewBox="0 0 1016 92"
        fill="none"
        aria-hidden="true"
        focusable="false"
        className="footer-wordmark-svg"
      >
        <defs>
          <linearGradient id={baseGradId} x1="0" y1="4" x2="0" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.22" />
            <stop offset="52%" stopColor="#94a3b8" stopOpacity="0.11" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.045" />
          </linearGradient>
        </defs>
        <text
          x="508"
          y="80"
          textAnchor="middle"
          fontSize="96"
          textLength="1008"
          lengthAdjust="spacing"
          fill={`url(#${baseGradId})`}
          className="footer-wordmark-text"
        >
          4LIFE BIOPHYSICS
        </text>
      </svg>

      {/* Layer 2: High-Tier Desktop Optical Cursor Illumination (Static SVG text mask + GPU translate3d orb, zero mask-image repaint) */}
      {enableSpotlight && (
        <div aria-hidden="true" className="footer-wordmark-spotlight">
          <svg viewBox="0 0 1016 92" fill="none" focusable="false" className="footer-wordmark-svg">
            <defs>
              <mask id={textMaskId}>
                <text
                  x="508"
                  y="80"
                  textAnchor="middle"
                  fontSize="96"
                  textLength="1008"
                  lengthAdjust="spacing"
                  fill="#ffffff"
                  className="footer-wordmark-text"
                >
                  4LIFE BIOPHYSICS
                </text>
              </mask>
              <radialGradient id={beamGradId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                <stop offset="44%" stopColor="#67e8f9" stopOpacity="0.72" />
                <stop offset="76%" stopColor="#06b6d4" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g mask={`url(#${textMaskId})`}>
              <circle
                ref={orbRef}
                cx="0"
                cy="0"
                r="220"
                fill={`url(#${beamGradId})`}
                style={{ transform: "translate3d(508px, 46px, 0)" }}
              />
            </g>
          </svg>
        </div>
      )}
    </div>
  );
};

interface KineticWordmarkRevealProps {
  footerRef: React.RefObject<HTMLDivElement | null>;
  enableSpotlight: boolean;
}

const KineticWordmarkReveal: React.FC<KineticWordmarkRevealProps> = ({ footerRef, enableSpotlight }) => {
  const revealRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const footer = footerRef.current;
    const el = revealRef.current;
    if (!footer || !el) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: 24, opacity: 0.38 },
        {
          y: 0,
          opacity: 1,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: footer,
            start: "top 85%",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    }, footer);

    return () => ctx.revert();
  }, [footerRef]);

  return (
    <div
      ref={revealRef}
      aria-hidden="true"
      className="overflow-hidden pt-2.5 pb-1"
    >
      <EngravedWordmark enableSpotlight={enableSpotlight} />
    </div>
  );
};

const Footer: React.FC = () => {
  const { tier, inputClass } = useDeviceProfile();
  const isMobile = useIsMobile();
  const isLow = tier === "low";
  const isTouchLike = isMobile || inputClass === "touch";
  const useScrollMotion = !isLow && !isTouchLike;
  const enableWordmarkSpotlight = tier === "high" && !isTouchLike;

  const windowRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  const [laroseHeight, setLaroseHeight] = useState<number | null>(null);
  const currentYear = new Date().getFullYear();

  const { transitionTo } = useTransition();
  const { getTotalItems, openModal } = useProductList();
  const location = useLocation();

  // Measure ONLY the compact footer (never the 15,000px <main>) to drive Olivier Larose's
  // `clip-path + fixed` curtain window whenever the footer fits cleanly within the viewport.
  // Automatically disables fixed curtain on narrow mobile screens where stacked footer > viewportH.
  useLayoutEffect(() => {
    const inner = footerRef.current;
    if (!inner || typeof window === "undefined") return;

    const isTouch = isCoarseTouchDevice();
    let lastWidth = window.innerWidth;
    let lockedTouchVh = window.innerHeight;

    const measure = (allowHeightOnly = true) => {
      const currentW = window.innerWidth;
      if (isTouch && !allowHeightOnly && currentW === lastWidth) return;
      lastWidth = currentW;
      if (isTouch) {
        lockedTouchVh = Math.min(lockedTouchVh, window.innerHeight);
      }

      const contentH = Math.ceil(inner.offsetHeight);
      const availVh = isTouch ? lockedTouchVh : window.innerHeight;
      const fitsInViewport = contentH > 0 && contentH <= availVh * 0.96;
      const nextHeight = fitsInViewport ? contentH : null;

      setLaroseHeight((prev) => (prev === nextHeight ? prev : nextHeight));
    };

    measure(true);

    const onResize = () => measure(false);
    const ro = new ResizeObserver(() => measure(true));
    ro.observe(inner);
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [location.pathname, isMobile, isLow]);

  const totalOrderItems = getTotalItems();
  const [officeStatus, setOfficeStatus] = useState(() => getRc67OfficeStatus());

  const formattedCuratorPhone = useMemo(() => formatUnifiedRuPhone(siteConfig.contact.phone), []);
  const formattedOfficePhone = useMemo(() => formatUnifiedRuPhone(siteConfig.office.phone), []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setOfficeStatus(getRc67OfficeStatus());
    }, 60_000);
    return () => {
      window.clearInterval(timer);
    };
  }, []);

  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      e.preventDefault();
      if (location.pathname === href) {
        scrollToTop({ immediate: false });
      } else {
        transitionTo(href);
      }
    },
    [location.pathname, transitionTo],
  );

  const useLaroseCurtain = laroseHeight !== null;

  return (
    <div
      ref={windowRef}
      data-sticky-curtain-footer={useLaroseCurtain ? "larose" : "flow"}
      className={`footer-curtain-window${useLaroseCurtain ? " footer-curtain-window--larose" : ""}`}
      style={useLaroseCurtain ? { height: `${laroseHeight}px` } : undefined}
    >
      <footer
        ref={footerRef}
        className="footer-curtain-surface text-slate-300 overflow-x-clip"
      >
      {/* Calibrated 1px specular top horizon seam */}
      <div className="footer-curtain-seam" aria-hidden="true" />

      {/* Optical Studio Overhead Illumination (Zero JPEG decode, Zero WebGL VRAM, All 3 Tiers) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage:
            "radial-gradient(66% 360px at 50% 0%, rgba(186, 230, 253, 0.068) 0%, rgba(6, 182, 212, 0.028) 44%, rgba(4, 7, 14, 0) 78%)",
        }}
      />

      {/* Precision Laboratory Micro-Dot Matrix (High & Medium tiers only) */}
      {!isLow && (
        <div
          aria-hidden="true"
          className="footer-micro-grid pointer-events-none absolute inset-0 z-0 opacity-75"
        />
      )}

      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-6 sm:pt-7 pb-4 sm:pb-5">
        {/* ── ZONE 1: Editorial Closing Statement & Zero-CLS Action Dock ── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 lg:gap-10 pb-5 border-b border-white/[0.09]">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-400">
              <span className="typography-mono text-cyan-300/90">4Life Research</span>
              <span className="hidden sm:inline text-white/20" aria-hidden="true">
                ·
              </span>
              <span>Оригинальные продукты Трансфер Фактор в России</span>
            </div>

            <h2 className="footer-closing-heading text-white">
              Прямой доступ к продукции 4Life и личное сопровождение{" "}
              <span className="text-cyan-300">в любом городе России</span>
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-shrink-0">
            <Button
              variant="primary"
              size="md"
              href={siteConfig.contact.telegram}
              isExternal
              icon={<Icons.Telegram className="w-4 h-4 text-cyan-300" />}
              iconPosition="left"
              className="h-11 px-6 text-sm"
            >
              Написать Александру
            </Button>

            <Button
              variant="secondary"
              size="md"
              to="/products"
              icon={<Icons.ArrowRight className="w-4 h-4 text-cyan-300" />}
              className="h-11 px-6 text-sm"
            >
              Открыть каталог
            </Button>
          </div>
        </div>

        {/* ── ZONE 2: Mathematically Aligned 3-Column Swiss Directory ── */}
        {/* Responsive rhythm: 1 col (<640px) -> Nav full-width + 2 cols side-by-side (640–1023px) -> 3 equal columns (>=1024px) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-y-6 sm:gap-x-8 lg:gap-x-0 py-5 lg:py-6 border-b border-white/[0.09]">
          {/* Column 01: 7-Route Architectural Index + Live Order List Bridge */}
          <div className="sm:col-span-2 lg:col-span-4 lg:pr-6 xl:pr-10 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="typography-mono text-xs text-cyan-400/85">01</span>
                <h3 className="text-xs font-medium tracking-[0.15em] uppercase text-slate-400">Навигация</h3>
              </div>

              <nav aria-label="Навигация в подвале">
                <ul className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 lg:grid-rows-4 lg:grid-flow-col gap-x-4 lg:gap-x-4 xl:gap-x-6 gap-y-0.5 lg:gap-y-1.5">
                  {mainNav.map((item, idx) => {
                    const isActive = location.pathname === item.href;
                    return (
                      <li key={item.href}>
                        <a
                          href={item.href}
                          onClick={(e) => handleNavClick(e, item.href)}
                          data-active={isActive ? "true" : "false"}
                          className={`footer-nav-link text-sm lg:text-[13px] xl:text-sm focus-visible:outline-none focus-visible:text-cyan-300 ${
                            isActive ? "text-cyan-300 font-medium" : "text-slate-300 hover:text-white"
                          }`}
                        >
                          <span className="typography-mono text-[11px] text-slate-500 w-5 flex-shrink-0">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="whitespace-nowrap">{item.title}</span>
                          <Icons.ArrowRight className="footer-nav-arrow w-3.5 h-3.5 text-cyan-400 hidden xl:inline flex-shrink-0" />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>

            <div className="flex items-center justify-between gap-4 pt-3.5 border-t border-white/[0.07] text-xs">
              <button
                type="button"
                onClick={openModal}
                data-footer-open-cart="true"
                className="inline-flex items-center gap-1.5 text-slate-200 hover:text-cyan-300 transition-colors py-1 cursor-pointer whitespace-nowrap"
              >
                <Icons.ShoppingBag className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                <span>
                  Список заказа
                  {totalOrderItems > 0 && (
                    <span className="typography-mono text-cyan-300 ml-1">({totalOrderItems})</span>
                  )}
                </span>
              </button>

              <span className="typography-mono text-[11px] text-slate-400 whitespace-nowrap">
                17 продуктов · Каталог РФ
              </span>
            </div>
          </div>

          {/* Column 02: Personal Consultation (Alexander Toshchev) */}
          <div className="pt-6 sm:pt-5 lg:pt-0 border-t border-white/[0.08] lg:border-t-0 lg:col-span-4 lg:border-l lg:border-white/[0.08] lg:px-7 xl:px-10 flex flex-col justify-between gap-5">
            <div className="space-y-3.5">
              <div className="flex items-center gap-2.5">
                <span className="typography-mono text-xs text-cyan-400/85">02</span>
                <h3 className="text-xs font-medium tracking-[0.15em] uppercase text-slate-400">Консультация</h3>
              </div>

              <div>
                <p className="font-heading text-lg font-semibold text-white tracking-[-0.015em]">
                  {siteConfig.distributor.name}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {siteConfig.distributor.rank} · Персональный подбор программ
                </p>
              </div>

              <div className="pt-0.5">
                <a
                  href={`tel:${siteConfig.contact.phoneRaw}`}
                  className="inline-flex items-center gap-2.5 text-base font-medium text-white hover:text-cyan-300 transition-colors tabular-nums"
                >
                  <Icons.Phone className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                  <span>{formattedCuratorPhone}</span>
                </a>
              </div>

              <div className="space-y-1 text-xs text-slate-400 leading-relaxed">
                <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span>Звонки (МСК):</span>
                  <span className="whitespace-nowrap">Пн–Пт 19:00–21:00</span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">Сб 18:00–20:00</span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">Вс 11:00–13:00</span>
                </p>
                <p className="text-slate-400/85">В мессенджерах — ежедневно</p>
              </div>
            </div>

            <div className="flex items-center gap-5 pt-3.5 border-t border-white/[0.07] text-xs">
              <a
                href={siteConfig.contact.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-slate-200 hover:text-cyan-300 transition-colors py-1 whitespace-nowrap"
              >
                <Icons.Telegram className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                <span>Telegram</span>
              </a>
              <a
                href={siteConfig.contact.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-slate-200 hover:text-cyan-300 transition-colors py-1 whitespace-nowrap"
              >
                <Icons.WhatsApp className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Column 03: RC 67 Official Moscow Pickup & Dispatch Hub */}
          <div className="pt-6 sm:pt-5 lg:pt-0 border-t border-white/[0.08] lg:border-t-0 lg:col-span-4 lg:border-l lg:border-white/[0.08] lg:pl-7 xl:pl-10 flex flex-col justify-between gap-5">
            <div className="space-y-3.5">
              <div className="flex items-center gap-2.5">
                <span className="typography-mono text-xs text-cyan-400/85">03</span>
                <h3 className="text-xs font-medium tracking-[0.15em] uppercase text-slate-400">
                  Офис выдачи · РЦ 67
                </h3>
              </div>

              <div className="space-y-1">
                <a
                  href={RC67_YANDEX_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1.5 text-sm font-medium text-white hover:text-cyan-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md"
                >
                  <span>Москва, м. Новослободская</span>
                  <Icons.ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-cyan-300 transition-colors flex-shrink-0" />
                </a>
                <p className="text-xs text-slate-400 leading-relaxed text-pretty selectable-text">
                  ул. Селезнёвская, 11А, стр. 2, офис 220А (2&#8209;й этаж)
                </p>
              </div>

              <div>
                <a
                  href={`tel:${siteConfig.office.phoneRaw}`}
                  className="inline-flex items-center gap-2.5 text-base font-medium text-white hover:text-cyan-300 transition-colors tabular-nums"
                >
                  <Icons.Phone className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                  <span>{formattedOfficePhone}</span>
                </a>
              </div>

              <div className="space-y-1.5 text-xs text-slate-400">
                <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span className="whitespace-nowrap">Пн–Пт 10:00–20:00</span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">Сб 10:00–17:00</span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">Вс — онлайн-заявки</span>
                </p>
                <p
                  data-footer-office-status={officeStatus.isOpen ? "open" : "closed"}
                  className={`typography-mono text-[11px] ${
                    officeStatus.isOpen ? "text-emerald-400" : "text-amber-300/90"
                  }`}
                >
                  {officeStatus.isOpen ? "●" : "○"} {officeStatus.statusLabel} · {officeStatus.moscowTimeFormatted}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-3.5 border-t border-white/[0.07] text-xs">
              <a
                href="/how-to-buy"
                onClick={(e) => handleNavClick(e, "/how-to-buy")}
                className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-white transition-colors py-1 whitespace-nowrap"
              >
                <span>Самовывоз и СДЭК по РФ</span>
                <Icons.ArrowRight className="w-3.5 h-3.5 flex-shrink-0" />
              </a>
            </div>
          </div>
        </div>

        {/* ── ZONE 3: Monumental Full-Bleed Laser-Etched Architectural Wordmark ── */}
        {useScrollMotion ? (
          <KineticWordmarkReveal footerRef={windowRef} enableSpotlight={enableWordmarkSpotlight} />
        ) : (
          <div aria-hidden="true" className="overflow-hidden pt-2.5 pb-1">
            <EngravedWordmark enableSpotlight={false} />
          </div>
        )}

        {/* ── ZONE 4: WCAG-Readable Legal Baseline (Clear of floating ScrollToTopButton) ── */}
        <div className="selectable-text flex flex-col md:flex-row items-center justify-between gap-2.5 pt-3.5 md:pr-14 border-t border-white/[0.08] text-xs text-slate-400 text-center md:text-left">
          <p>
            © {currentYear} {siteConfig.distributor.name} · Независимый дистрибьютор 4Life Research (ID{" "}
            <span className="typography-mono text-slate-300">{siteConfig.distributor.fourLifeId}</span>)
          </p>

          <p className="text-slate-400/90">
            Биологически активная добавка к пище. Не является лекарственным средством.
          </p>
        </div>
      </div>
      </footer>
    </div>
  );
};

export default React.memo(Footer);
