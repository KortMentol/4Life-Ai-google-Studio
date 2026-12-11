/**
 * @module src/components/ui/ImmersiveProductShowcase.tsx
 * @description Section 3 — Glassmorphic SotaCard v33.0.0 Flagship Showcase with Dual Frosted HUD Plates.
 *
 * Architecture & 3-Tier Adaptation:
 * - Desktop High / Medium: Frosted glass `aspect-[4/5] rounded-[2rem]` chambers (`bg-slate-900/40`,
 *   `backdrop-filter: blur(18px / 12px) saturate(135%)`) refracting the parallax crystals behind Section 3.
 *   Resting state shows a large, stately bottle + clean title + strictly 2-line description (zero top eyebrow).
 *   Direction-aware GSAP hover smoothly recedes the bottle (`scale: 0.85`), fades in `darkOverlayRef`
 *   (`opacity: 0.5`) for crisp frosted-glass contrast, hides the resting caption, and glides two beveled
 *   frosted HUD plates (`Box A` pack passport top-left, `Box D` short title + −25% price + `ПОДРОБНЕЕ →`
 *   bottom-right) in from the pointer entry edge (`0.85s power3.out`).
 * - Desktop Low / Touch: Solid `#050811` mineral obsidian (zero `backdrop-filter`), visible partner price
 *   and `ПОДРОБНЕЕ →` link, zero GSAP hover overhead.
 * - Mobile (`isMobile`): Fast native horizontal CSS Scroll-Snap gallery (`MobileSnapGallery`) with 120Hz inertia.
 */

import { useTransition } from "@/context";
import { productsData, type DetailedProduct } from "@/data/productsData";
import { useDeviceProfile, useIsMobile } from "@/hooks";
import { estimateRetailRub, formatPackSize, formatRub } from "@/utils/catalogHelpers";
import { Icons } from "@/utils/icons";
import "@/styles/components/s3-mobile-snap.css";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";

interface ImmersiveProductShowcaseProps {
  products?: unknown;
}

interface ProductMarketingInfo {
  readonly num: string;
  readonly shortName: string;
  readonly specLines: readonly [string, string];
  readonly restingDesc: string;
  readonly mobileRole: string;
}

const PRODUCT_MARKETING_INFO: Record<string, ProductMarketingInfo> = {
  "tf-trifactor": {
    num: "01",
    shortName: "ТРАЙ-ФАКТОР",
    specLines: ["60 КАПСУЛ", "КУРС 30 ДНЕЙ"],
    restingDesc:
      "Базовый комплекс клеточной памяти: обучает иммунитет точно распознавать угрозы и держать баланс.",
    mobileRole: "Базовый комплекс",
  },
  "tf-plus": {
    num: "02",
    shortName: "ТФ ПЛЮС",
    specLines: ["90 КАПСУЛ", "КУРС 30 ДНЕЙ"],
    restingDesc:
      "Усиленный комплекс с цинком, кордицепсом и шиитаке для максимальной защиты в сезон нагрузок.",
    mobileRole: "Усиленный резерв",
  },
  renuvo: {
    num: "03",
    shortName: "РЕНУВО",
    specLines: ["120 КАПСУЛ", "КУРС 60 ДНЕЙ"],
    restingDesc:
      "Адаптогенный комплекс для защиты нервной системы от стресса, глубокого сна и дневного тонуса.",
    mobileRole: "Защита от стресса",
  },
};

const SOTA_CLIP_STYLE: React.CSSProperties = {
  clipPath:
    "polygon(0 0, calc(100% - 24px) 0, 100% 24px, 100% 100%, 24px 100%, 0 calc(100% - 24px))",
};

function getDirection(e: React.MouseEvent, el: HTMLElement): "top" | "right" | "bottom" | "left" {
  const rect = el.getBoundingClientRect();
  const w = rect.width;
  const h = rect.height;
  const x = (e.clientX - rect.left - w / 2) * (w > h ? h / w : 1);
  const y = (e.clientY - rect.top - h / 2) * (h > w ? w / h : 1);
  const d = Math.round(Math.atan2(y, x) / 1.57079633 + 5) % 4;
  const dirs = ["top", "right", "bottom", "left"] as const;
  return dirs[d] ?? "top";
}

interface SotaCardProps {
  product: DetailedProduct;
  tier: "low" | "medium" | "high";
  isTouchEnv: boolean;
}

const SotaCard: React.FC<SotaCardProps> = ({ product, tier, isTouchEnv }) => {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const imgWrapperRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const darkOverlayRef = useRef<HTMLDivElement>(null);
  const staticDescRef = useRef<HTMLDivElement>(null);
  const boxARef = useRef<HTMLDivElement>(null);
  const boxDRef = useRef<HTMLDivElement>(null);

  const { transitionTo } = useTransition();

  const isLow = tier === "low";
  const isLowOrTouch = isLow || isTouchEnv;
  const isHigh = tier === "high" && !isTouchEnv;

  const targetLink = `/products?productId=${product.id}`;
  const mInfo = PRODUCT_MARKETING_INFO[product.id] ?? {
    num: "01",
    shortName: product.name.toUpperCase(),
    specLines: [formatPackSize(product).toUpperCase(), "КУРС 30 ДНЕЙ"] as const,
    restingDesc: product.shortDescription,
    mobileRole: "Комплекс 4Life",
  };
  const partnerPrice = formatRub(product.priceRub);
  const retailPrice = formatRub(estimateRetailRub(product.priceRub));
  const numChars = useMemo(() => mInfo.num.split(""), [mInfo.num]);
  const shortNameChars = useMemo(() => mInfo.shortName.split(""), [mInfo.shortName]);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault();
      transitionTo(targetLink);
    },
    [targetLink, transitionTo],
  );

  useEffect(() => {
    const card = cardRef.current;
    const targets = [
      imgWrapperRef.current,
      darkOverlayRef.current,
      staticDescRef.current,
      boxARef.current,
      boxDRef.current,
    ];
    return () => {
      gsap.killTweensOf(targets);
      if (card) {
        gsap.killTweensOf(card.querySelectorAll(".sota-char, .sota-category-char"));
      }
    };
  }, []);

  const handleMouseEnter = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (isLowOrTouch) return;
      const el = cardRef.current;
      const imgWrapper = imgWrapperRef.current;
      const darkOverlay = darkOverlayRef.current;
      const staticDesc = staticDescRef.current;
      const boxA = boxARef.current;
      const boxD = boxDRef.current;
      if (!el || !imgWrapper || !darkOverlay || !staticDesc || !boxA || !boxD) return;

      const direction = getDirection(e, el);
      el.dataset.direction = direction;

      const startX = direction === "left" ? -48 : direction === "right" ? 48 : 0;
      const startY = direction === "top" ? -48 : direction === "bottom" ? 48 : 0;

      const chars = boxA.querySelectorAll(".sota-char");
      const categoryChars = boxD.querySelectorAll(".sota-category-char");

      gsap.killTweensOf([imgWrapper, darkOverlay, staticDesc, boxA, boxD, chars, categoryChars]);
      gsap.set([boxA, boxD], { visibility: "visible" });

      gsap.to(imgWrapper, {
        scale: 0.85,
        x: 0,
        y: 0,
        duration: 0.85,
        ease: "power3.out",
        force3D: isHigh,
      });

      gsap.to(darkOverlay, {
        opacity: 0.5,
        duration: 0.65,
        ease: "power2.out",
      });

      gsap.to(staticDesc, {
        opacity: 0,
        y: 15,
        duration: 0.35,
        ease: "power2.out",
      });

      gsap.fromTo(
        [boxA, boxD],
        {
          opacity: 0,
          x: startX,
          y: startY,
          scale: 0.94,
        },
        {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.85,
          stagger: 0.05,
          ease: "power3.out",
          force3D: isHigh,
        },
      );

      if (chars.length > 0) {
        gsap.fromTo(
          chars,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.06,
            delay: 0.1,
            ease: "power3.out",
          },
        );
      }

      if (categoryChars.length > 0) {
        gsap.fromTo(
          categoryChars,
          { opacity: 0, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.42,
            stagger: 0.025,
            delay: 0.12,
            ease: "power3.out",
          },
        );
      }
    },
    [isLowOrTouch, isHigh],
  );

  const handleMouseLeave = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (isLowOrTouch) return;
      const el = cardRef.current;
      const imgWrapper = imgWrapperRef.current;
      const darkOverlay = darkOverlayRef.current;
      const staticDesc = staticDescRef.current;
      const boxA = boxARef.current;
      const boxD = boxDRef.current;
      if (!el || !imgWrapper || !darkOverlay || !staticDesc || !boxA || !boxD) return;

      const direction = getDirection(e, el);
      const endX = direction === "left" ? -42 : direction === "right" ? 42 : 0;
      const endY = direction === "top" ? -42 : direction === "bottom" ? 42 : 0;

      const chars = boxA.querySelectorAll(".sota-char");
      const categoryChars = boxD.querySelectorAll(".sota-category-char");

      gsap.killTweensOf([imgWrapper, darkOverlay, staticDesc, boxA, boxD, chars, categoryChars]);

      gsap.to(imgWrapper, {
        scale: 1,
        x: 0,
        y: 0,
        duration: 0.72,
        ease: "power3.out",
        force3D: isHigh,
      });

      gsap.to(darkOverlay, {
        opacity: 0,
        duration: 0.5,
        ease: "power2.out",
      });

      gsap.to(staticDesc, {
        opacity: 1,
        y: 0,
        duration: 0.45,
        delay: 0.08,
        ease: "power2.out",
      });

      gsap.to([boxA, boxD], {
        opacity: 0,
        x: endX,
        y: endY,
        scale: 0.94,
        duration: 0.45,
        ease: "power3.out",
        force3D: isHigh,
        onComplete: () => {
          gsap.set([boxA, boxD], { visibility: "hidden" });
        },
      });
    },
    [isLowOrTouch, isHigh],
  );

  return (
    <motion.a
      ref={cardRef}
      href={targetLink}
      data-sota-card={product.id}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative isolate block w-full aspect-[4/5] rounded-[2rem] overflow-hidden cursor-pointer group outline-none border border-white/[0.08] shadow-2xl transition-transform active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-cyan-400 select-none"
      style={{ WebkitTapHighlightColor: "transparent" }}
    >
      {/* Card Glass / Solid Background Layer (zero backdrop-filter on low or touch tablets) */}
      {isLowOrTouch ? (
        <div className="absolute inset-0 -z-10 bg-[#050912]/95" />
      ) : (
        <div
          data-sota-glass-bg="true"
          className="absolute inset-0 -z-10 bg-slate-900/40"
          style={{
            backdropFilter: `blur(${isHigh ? "12px" : "8px"}) saturate(${isHigh ? "130%" : "125%"})`,
            WebkitBackdropFilter: `blur(${isHigh ? "12px" : "8px"}) saturate(${isHigh ? "130%" : "125%"})`,
            boxShadow: "inset 0 1px 1px rgba(255,255,255,0.12)",
          }}
        />
      )}

      {/* Low Tier / Non-Hover Touch Top Pack Row */}
      {isLowOrTouch && (
        <div className="absolute inset-x-0 top-0 z-20 flex items-baseline justify-between gap-2 px-5 xl:px-6 pt-5 pb-2 border-b border-white/[0.07]">
          <span className="typography-mono text-sm font-medium text-cyan-400 tabular-nums shrink-0">
            {mInfo.num}
          </span>
          <span className="typography-mono text-[10px] uppercase tracking-[0.12em] text-slate-300/85 tabular-nums whitespace-nowrap">
            {mInfo.specLines[0]} · {mInfo.specLines[1]}
          </span>
        </div>
      )}

      {/* Center Stately Bottle Stage */}
      <div
        className={`relative w-full flex items-center justify-center z-10 pointer-events-none ${
          isLowOrTouch ? "h-[56%] mt-10 p-6 pb-2" : "h-[62%] mt-6 p-8 md:p-10 pb-2"
        }`}
      >
        {/* Ambient cyan backlight behind bottle (closest-side guarantees zero edge clipping) */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle closest-side at 50% 50%, rgba(6,182,212,0.12) 0%, transparent 100%)",
          }}
        />

        <div
          ref={imgWrapperRef}
          className="relative w-full h-full flex items-center justify-center"
        >
          <img
            ref={imgRef}
            src={product.image}
            alt={product.name}
            width={600}
            height={600}
            loading="eager"
            decoding="async"
            className={`relative z-10 w-full h-full object-contain ${
              isLow ? "scale-[1.16]" : "scale-[1.3] md:scale-[1.65]"
            }`}
          />
        </div>
      </div>

      {/* Full-card zero-filter hover contrast wash behind frosted HUD plates (clipped seamlessly by card rounded-[2rem]) */}
      {!isLowOrTouch && (
        <div
          ref={darkOverlayRef}
          data-sota-dark-overlay="true"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#02050c]/60 opacity-0 z-20"
        />
      )}

      {/* Resting Bottom Text Block (.sota-static-desc — clean title + full unclipped description, zero top eyebrow) */}
      <div
        ref={staticDescRef}
        className="sota-static-desc absolute inset-x-0 bottom-0 px-6 md:px-7 pb-6 md:pb-7 pt-36 bg-gradient-to-t from-[#03050a] via-[#03050a]/95 to-transparent z-20 pointer-events-none flex flex-col justify-end text-left"
      >
        <div className="h-[34px] flex items-end mb-2">
          <h3 className="text-white font-bold text-xl leading-snug line-clamp-1">
            {product.name}
          </h3>
        </div>

        <div className="min-h-[60px] mb-1">
          <p className="text-slate-400 text-[13px] xl:text-[13.5px] font-normal leading-[1.48] text-pretty">
            {mInfo.restingDesc}
          </p>
        </div>

        {/* Price + Link shown ONLY on Low/Touch where hover HUD is disabled */}
        {isLowOrTouch && (
          <div className="mt-3 pt-3 border-t border-white/[0.08] flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-base font-bold text-white">{partnerPrice}</span>
              <span className="text-xs text-slate-400 line-through">{retailPrice}</span>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.14em] text-cyan-400 whitespace-nowrap">
              <span>ПОДРОБНЕЕ</span>
              <Icons.ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        )}
      </div>

      {/* Dual Diagonal Frosted Glass Beveled HUD Plates (Desktop Medium & High only) */}
      {!isLowOrTouch && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 grid grid-cols-2 grid-rows-2 gap-2"
          style={{
            gridTemplateAreas: '"box-a box-b" "box-c box-d"',
          }}
        >
          {/* Box A — Top-Left Frosted Pack Passport (visibility: hidden at rest -> 0ms scroll cost, authentic glass on hover) */}
          <div
            ref={boxARef}
            data-sota-box="a"
            className="sota-box sota-box--a flex flex-col justify-between p-5 xl:p-6 bg-white/[0.03] border border-white/[0.1] rounded-[1.2rem] opacity-0 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),_0_10px_20px_rgba(0,0,0,0.3)]"
            style={{
              gridArea: "box-a",
              ...SOTA_CLIP_STYLE,
              backdropFilter: isHigh ? "blur(12px) saturate(120%)" : "blur(8px) saturate(118%)",
              WebkitBackdropFilter: isHigh ? "blur(12px) saturate(120%)" : "blur(8px) saturate(118%)",
              margin: "12px 0 0 12px",
              visibility: "hidden",
            }}
          >
            <div className="text-5xl md:text-6xl font-extralight text-cyan-400 tracking-tight font-heading tabular-nums leading-none">
              {numChars.map((ch, idx) => (
                <span key={`${product.id}-ch-${idx}`} className="sota-char inline-block">
                  {ch}
                </span>
              ))}
            </div>

            <div className="text-[10px] uppercase tracking-[0.15em] text-slate-300 font-bold leading-relaxed tabular-nums">
              <span className="block whitespace-nowrap">{mInfo.specLines[0]}</span>
              <span className="block whitespace-nowrap text-cyan-300/90">{mInfo.specLines[1]}</span>
            </div>
          </div>

          {/* Box D — Bottom-Right Frosted Short Title, −25% Price & CTA (authentic frosted glass on hover) */}
          <div
            ref={boxDRef}
            data-sota-box="d"
            className="sota-box sota-box--d flex flex-col justify-between p-5 xl:p-6 bg-white/[0.03] border border-white/[0.1] rounded-[1.2rem] opacity-0 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),_0_10px_20px_rgba(0,0,0,0.3)]"
            style={{
              gridArea: "box-d",
              ...SOTA_CLIP_STYLE,
              backdropFilter: isHigh ? "blur(12px) saturate(120%)" : "blur(8px) saturate(118%)",
              WebkitBackdropFilter: isHigh ? "blur(12px) saturate(120%)" : "blur(8px) saturate(118%)",
              margin: "0 12px 12px 0",
              visibility: "hidden",
            }}
          >
            <div className="whitespace-nowrap text-xs font-bold text-slate-300 uppercase tracking-[0.14em]">
              {shortNameChars.map((ch, idx) => (
                <span key={`${product.id}-cat-${idx}`} className="sota-category-char inline-block">
                  {ch === " " ? "\u00A0" : ch}
                </span>
              ))}
            </div>

            <div className="my-auto pt-2">
              <span className="block text-[9.5px] uppercase tracking-[0.16em] text-slate-400 mb-0.5 whitespace-nowrap">
                Цена −25%
              </span>
              <div className="flex items-baseline gap-1.5 tabular-nums whitespace-nowrap">
                <span className="text-lg font-bold text-white">{partnerPrice}</span>
                <span className="text-[11px] text-slate-400 line-through">{retailPrice}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-widest mt-2 whitespace-nowrap">
              <span>ПОДРОБНЕЕ</span>
              <Icons.ArrowRight className="w-4 h-4 shrink-0" />
            </div>
          </div>
        </div>
      )}

      {/* Outer Cyan Hover Glow Ring */}
      {!isLowOrTouch && (
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none ring-1 ring-cyan-400/25 shadow-[0_0_40px_rgba(6,182,212,0.12)] z-40"
        />
      )}
    </motion.a>
  );
};

interface MobileSnapGalleryProps {
  products: readonly DetailedProduct[];
  tier: "low" | "medium" | "high";
}

const MobileSnapGallery: React.FC<MobileSnapGalleryProps> = ({ products, tier }) => {
  const { transitionTo } = useTransition();
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const enableInlineDepth = tier !== "low";

  const handleScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const viewportCenter = el.scrollLeft + el.clientWidth * 0.5;
    let closestIdx = 0;
    let minDist = Infinity;
    for (let i = 0; i < el.children.length; i++) {
      const child = el.children[i] as HTMLElement | undefined;
      if (!child) continue;
      const cardCenter = child.offsetLeft + child.offsetWidth * 0.5;
      const dist = Math.abs(cardCenter - viewportCenter);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = i;
      }
    }
    setActiveIdx(Math.min(products.length - 1, Math.max(0, closestIdx)));
  }, [products.length]);

  const scrollToIndex = useCallback((idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const child = el.children[idx] as HTMLElement | undefined;
    if (!child) return;
    const targetLeft = child.offsetLeft - (el.clientWidth - child.offsetWidth) * 0.5;
    el.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, []);

  // Lightweight iOS Safari edge-swipe guard strictly inside horizontal carousel bounds:
  // prevents accidental left/right browser-back triggers when swiping cards near screen edges
  // while leaving vertical page scrolling and top pull-to-refresh 100% untouched.
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    let startX = 0;
    let startY = 0;
    let isNearEdge = false;

    const onTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      startX = touch.clientX;
      startY = touch.clientY;
      isNearEdge = startX < 28 || startX > window.innerWidth - 28;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isNearEdge) return;
      const touch = e.touches[0];
      if (!touch) return;
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 6) {
        const atLeftBoundary = el.scrollLeft <= 1 && dx > 0;
        const atRightBoundary = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 && dx < 0;
        if (atLeftBoundary || atRightBoundary) {
          e.preventDefault();
        }
      }
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
    };
  }, []);

  return (
    <div className="w-full">
      <div
        ref={trackRef}
        onScroll={handleScroll}
        data-inline-depth={enableInlineDepth ? "true" : "false"}
        className="s3-mobile-snap-track flex gap-3.5 overflow-x-auto px-[8vw] pb-4"
        style={{
          touchAction: "pan-x pan-y",
        }}
      >
        {products.map((product) => {
          const mInfo = PRODUCT_MARKETING_INFO[product.id] ?? {
            num: "01",
            shortName: product.name,
            specLines: [formatPackSize(product), "Курс 30 дней"] as const,
            restingDesc: product.shortDescription,
            mobileRole: "Комплекс 4Life",
          };
          const partnerPrice = formatRub(product.priceRub);
          const retailPrice = formatRub(estimateRetailRub(product.priceRub));
          const packSize = formatPackSize(product);

          return (
            <a
              key={product.id}
              href={`/products?productId=${product.id}`}
              onClick={(e) => {
                e.preventDefault();
                transitionTo(`/products?productId=${product.id}`);
              }}
              className="s3-mobile-snap-card shrink-0 w-[84vw] max-w-[340px] relative overflow-hidden rounded-[1.75rem] bg-[#060b15] border border-white/[0.11] p-6 flex flex-col justify-between gap-4 shadow-[0_14px_34px_rgba(0,0,0,0.48)] active:scale-[0.98] transition-transform duration-150"
              style={{ WebkitTapHighlightColor: "transparent" }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px"
                style={{
                  backgroundImage:
                    "linear-gradient(90deg, transparent 8%, rgba(186,230,253,0.38) 50%, transparent 92%)",
                }}
              />

              <div className="flex items-baseline justify-between gap-2 border-b border-white/[0.08] pb-3">
                <span className="typography-label text-cyan-300/90">{mInfo.mobileRole}</span>
                <span className="typography-mono text-xs text-slate-400 tabular-nums">
                  {mInfo.num} / 03
                </span>
              </div>

              <div className="relative flex h-[196px] items-center justify-center my-1">
                <div
                  aria-hidden="true"
                  className="absolute bottom-1 left-1/2 -translate-x-1/2 h-7 w-[64%] rounded-full"
                  style={{
                    backgroundImage:
                      "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.36) 55%, transparent 100%)",
                  }}
                />
                <img
                  src={product.image}
                  alt={product.name}
                  width={600}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="relative z-10 h-full w-auto max-w-[78%] object-contain"
                />
              </div>

              <div className="space-y-2.5 border-t border-white/[0.08] pt-3.5">
                <h3 className="typography-h3 text-white text-lg leading-snug line-clamp-1">
                  {product.name}
                </h3>
                <p className="min-h-[54px] text-xs text-slate-300/90 leading-relaxed text-pretty">
                  {mInfo.restingDesc}
                </p>

                <div className="flex items-baseline justify-between gap-2 pt-1.5">
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span className="text-base font-semibold text-white">{partnerPrice}</span>
                    <span className="text-xs text-slate-500 line-through">{retailPrice}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 whitespace-nowrap">
                    <span>{packSize || "Открыть"}</span>
                    <Icons.ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </a>
          );
        })}
      </div>

      {/* Crisp interactive segmented progress rail */}
      <div
        className="mt-4 flex items-center justify-center gap-2.5 px-5"
        role="tablist"
        aria-label="Выбор продукта"
      >
        {products.map((product, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={product.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`Показать ${product.name}`}
              onClick={() => scrollToIndex(idx)}
              className="h-8 px-1 flex items-center justify-center cursor-pointer"
            >
              <span
                className={`block h-1 rounded-full transition-all duration-300 ${
                  isActive ? "w-10 bg-cyan-300" : "w-4 bg-white/20"
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};

const ImmersiveProductShowcase: React.FC<ImmersiveProductShowcaseProps> = () => {
  const { tier, inputClass } = useDeviceProfile();
  const isMobile = useIsMobile();
  const isTouchEnv = inputClass === "touch";

  const showcaseProducts = useMemo(() => {
    return [
      productsData.find((p) => p.id === "tf-trifactor"),
      productsData.find((p) => p.id === "tf-plus"),
      productsData.find((p) => p.id === "renuvo"),
    ].filter((p): p is DetailedProduct => p !== undefined);
  }, []);

  return (
    <div className="w-full">
      {isMobile ? (
        <div className="-mx-5 sm:-mx-8">
          <MobileSnapGallery products={showcaseProducts} tier={tier} />
        </div>
      ) : (
        <div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 xl:gap-8 items-stretch"
          style={{ contain: "layout style" }}
        >
          {showcaseProducts.map((product) => (
            <SotaCard key={`${product.id}-${tier}-${inputClass}`} product={product} tier={tier} isTouchEnv={isTouchEnv} />
          ))}
        </div>
      )}
    </div>
  );
};

export default memo(ImmersiveProductShowcase);
