/**
 * @module src/components/ui/ProductListModal.tsx
 * @description Singleton Clinical Obsidian Order List Modal (v8.0 — Awwwards SOTY Edition).
 * Mounted ONCE at app root (inside Router + ProductListProvider) so desktop & mobile Header icons,
 * Contextual Bottom LP Loyalty Dock, and ProductDetailModal all share one clean modal instance.
 */

import LpInfoPopover from "@/components/ui/LpInfoPopover";
import SmoothModalScroll from "@/components/ui/SmoothModalScroll";
import { MAX_QTY_PER_PRODUCT, MAX_TOTAL_CART_ITEMS } from "@/context/ProductListProvider";
import { productsData } from "@/data/productsData";
import { usePerformanceTier } from "@/hooks";
import { useProductList } from "@/hooks/useProductList";
import { lenis } from "@/lib/lenis";
import { siteConfig } from "@/site-config/site";
import {
  buildCompactQrOrderPayload,
  buildConsultationMessage,
  buildRc67OrderMessage,
  buildTelegramOrderUrl,
  calculateTotalLp,
  calculateTotalRub,
  estimateRetailRub,
  formatRub,
  getLoyaltyProgress,
} from "@/utils/catalogHelpers";
import { Icons } from "@/utils/icons";
import { generateQrMatrix, qrMatrixToSvgPath } from "@/utils/qrCodeSvg";
import { acquireScrollLock } from "@/utils/scrollLock";
import {
  BOTTLE_FALLBACK_COLORS,
  computeVaporizeFade,
  CONTROLS_ZONE_COLORS,
  createTelegramParticle,
  extractPaletteFromRgba,
  getVaporizeParticleCount,
  stepTelegramParticles,
  TEXT_ZONE_COLORS,
  VAPORIZE_EROSION_MS,
  VAPORIZE_REMOVE_DELAY_MS,
  type TelegramParticle,
} from "@/utils/telegramVaporize";
import { AnimatePresence, motion, useIsPresent } from "framer-motion";
import React, { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";

type CartToolTab = "none" | "text" | "qr";

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
    return true;
  } catch {
    return false;
  }
}

const BOTTLE_SAMPLE_SIZE = 32;

function CartPresenceBridge({ children }: { children: (isPresent: boolean) => ReactNode }) {
  const isPresent = useIsPresent();
  return <>{children(isPresent)}</>;
}

const ProductListModal: React.FC = () => {
  const tier = usePerformanceTier();
  const isLow = tier === "low";
  const location = useLocation();
  const navigate = useNavigate();

  const {
    items,
    removeFromList,
    updateItemQuantity,
    getTotalItems,
    clearList,
    isModalOpen: isOpen,
    closeModal: closeContextModal,
  } = useProductList();

  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [copiedOrder, setCopiedOrder] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [activeToolTab, setActiveToolTab] = useState<CartToolTab>("none");
  const [renderedToolTab, setRenderedToolTab] = useState<"text" | "qr">("text");
  const [vaporizingIds, setVaporizingIds] = useState<ReadonlySet<string>>(() => new Set());
  const noticeTimerRef = useRef<number | null>(null);
  const copyResetTimerRef = useRef<number | null>(null);
  const idResetTimerRef = useRef<number | null>(null);

  // Canvas 2D Telegram Pixel-Sampling Vaporize refs
  const panelRef = useRef<HTMLDivElement>(null);
  const dustCanvasRef = useRef<HTMLCanvasElement>(null);
  const sampleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rowRefs = useRef<Map<string, HTMLLIElement>>(new Map());
  const particlesRef = useRef<TelegramParticle[]>([]);
  const dustRafRef = useRef<number | null>(null);
  const dustLastTsRef = useRef<number>(0);
  const pendingRemovalsRef = useRef<Map<string, number>>(new Map());
  const pendingClearTimerRef = useRef<number | null>(null);

  const totalItems = getTotalItems();

  const enrichedItems = useMemo(() => {
    const byId = new Map(productsData.map((p) => [p.id, p]));
    return items.map((item) => {
      const fresh = byId.get(item.id);
      return {
        ...item,
        lp: fresh?.lp ?? item.lp,
        image: fresh?.image ?? item.image,
        priceRub: fresh?.priceRub ?? item.priceRub ?? 0,
      };
    });
  }, [items]);

  const totalLp = useMemo(() => calculateTotalLp(enrichedItems), [enrichedItems]);
  const totalRub = useMemo(() => calculateTotalRub(enrichedItems), [enrichedItems]);
  const totalRetailRub = useMemo(
    () => enrichedItems.reduce((sum, item) => sum + estimateRetailRub(item.priceRub) * item.quantity, 0),
    [enrichedItems],
  );

  const rc67OrderText = useMemo(
    () =>
      buildRc67OrderMessage(
        enrichedItems,
        siteConfig.distributor.fourLifeId,
        siteConfig.distributor.shortName,
      ),
    [enrichedItems],
  );

  const consultationText = useMemo(() => buildConsultationMessage(enrichedItems), [enrichedItems]);

  const rc67WhatsAppUrl = useMemo(
    () => `${siteConfig.office.whatsapp}?text=${encodeURIComponent(rc67OrderText)}`,
    [rc67OrderText],
  );

  const rc67TelegramUrl = useMemo(
    () => buildTelegramOrderUrl(siteConfig.office.telegram, rc67OrderText),
    [rc67OrderText],
  );

  const qrPayload = useMemo(() => {
    const digits = siteConfig.office.phoneRaw.replace(/\D/g, "");
    return buildCompactQrOrderPayload(enrichedItems, digits, siteConfig.distributor.fourLifeId);
  }, [enrichedItems]);

  const alexTelegramUrl = useMemo(
    () => buildTelegramOrderUrl(siteConfig.contact.telegram, consultationText),
    [consultationText],
  );

  const qrData = useMemo(() => {
    if (!isOpen || enrichedItems.length === 0) return null;
    const matrix = generateQrMatrix(qrPayload.url);
    return {
      version: matrix.version,
      size: matrix.size,
      pathD: qrMatrixToSvgPath(matrix.modules),
      isTruncated: qrPayload.isTruncated,
      omittedCount: qrPayload.omittedCount,
    };
  }, [isOpen, enrichedItems.length, qrPayload]);

  const stopDustLoop = useCallback(() => {
    if (dustRafRef.current !== null) {
      cancelAnimationFrame(dustRafRef.current);
      dustRafRef.current = null;
    }
    particlesRef.current = [];
    const canvas = dustCanvasRef.current;
    if (canvas) {
      canvas.dataset.vaporizeActive = "false";
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, []);

  const flushPendingVaporizeRemovals = useCallback(
    (commitChanges: boolean) => {
      if (pendingClearTimerRef.current !== null) {
        window.clearTimeout(pendingClearTimerRef.current);
        pendingClearTimerRef.current = null;
        if (commitChanges) clearList();
      }
      if (pendingRemovalsRef.current.size > 0) {
        const idsToCommit = Array.from(pendingRemovalsRef.current.keys());
        pendingRemovalsRef.current.forEach((timerId) => window.clearTimeout(timerId));
        pendingRemovalsRef.current.clear();
        if (commitChanges) {
          idsToCommit.forEach((id) => removeFromList(id));
        }
      }
      setVaporizingIds((prev) => (prev.size === 0 ? prev : new Set()));
    },
    [clearList, removeFromList],
  );

  const sampleBottlePalette = useCallback((imgEl: HTMLImageElement | null): readonly string[] => {
    if (!imgEl || !imgEl.complete || imgEl.naturalWidth === 0 || imgEl.naturalHeight === 0) {
      return BOTTLE_FALLBACK_COLORS;
    }
    try {
      if (!sampleCanvasRef.current) {
        const offscreen = document.createElement("canvas");
        offscreen.width = BOTTLE_SAMPLE_SIZE;
        offscreen.height = BOTTLE_SAMPLE_SIZE;
        sampleCanvasRef.current = offscreen;
      }
      const sCtx = sampleCanvasRef.current.getContext("2d", { willReadFrequently: true });
      if (!sCtx) return BOTTLE_FALLBACK_COLORS;
      sCtx.clearRect(0, 0, BOTTLE_SAMPLE_SIZE, BOTTLE_SAMPLE_SIZE);
      sCtx.drawImage(imgEl, 0, 0, BOTTLE_SAMPLE_SIZE, BOTTLE_SAMPLE_SIZE);
      const { data } = sCtx.getImageData(0, 0, BOTTLE_SAMPLE_SIZE, BOTTLE_SAMPLE_SIZE);
      const sampled = extractPaletteFromRgba(data);
      return sampled.length > 0 ? sampled : BOTTLE_FALLBACK_COLORS;
    } catch {
      return BOTTLE_FALLBACK_COLORS;
    }
  }, []);

  const spawnTelegramVaporize = useCallback(
    (rowEl: HTMLElement | null, extraDelayMs = 0) => {
      const particleCount = getVaporizeParticleCount(tier);
      if (particleCount === 0 || !rowEl) return;
      if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }
      const panel = panelRef.current;
      const canvas = dustCanvasRef.current;
      if (!panel || !canvas) return;

      const panelRect = panel.getBoundingClientRect();
      const rowRect = rowEl.getBoundingClientRect();
      if (panelRect.width <= 0 || panelRect.height <= 0 || rowRect.width <= 0 || rowRect.height <= 0) {
        return;
      }

      const dpr = tier === "high" ? Math.min(window.devicePixelRatio || 1, 2) : 1;
      const targetW = Math.round(panelRect.width * dpr);
      const targetH = Math.round(panelRect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const relRowLeft = rowRect.left - panelRect.left;
      const relRowWidth = Math.max(1, rowRect.width);

      const imgEl = rowEl.querySelector<HTMLImageElement>("[data-cart-row-img]");
      const textEl = rowEl.querySelector<HTMLElement>("[data-cart-row-text]");
      const controlsEl = rowEl.querySelector<HTMLElement>("[data-cart-row-controls]");
      const trashEl = rowEl.querySelector<HTMLElement>("[data-cart-remove]");

      const bottlePalette = sampleBottlePalette(imgEl);
      const imgRect = imgEl?.getBoundingClientRect() ?? null;
      const textRect = textEl?.getBoundingClientRect() ?? null;
      const controlsRect = controlsEl?.getBoundingClientRect() ?? null;
      const trashRect = trashEl?.getBoundingClientRect() ?? null;

      const bottleShare = Math.round(particleCount * 0.34);
      const textShare = Math.round(particleCount * 0.44);
      const controlsShare = particleCount - bottleShare - textShare;

      const emitFromRect = (
        rect: DOMRect | null,
        count: number,
        palette: readonly string[],
        verticalInsetRatio = 0.08,
      ) => {
        const box = rect && rect.width > 2 && rect.height > 2 ? rect : rowRect;
        const left = box.left - panelRect.left;
        const top = box.top - panelRect.top + box.height * verticalInsetRatio;
        const width = box.width;
        const height = box.height * (1 - verticalInsetRatio * 2);

        for (let i = 0; i < count; i++) {
          const px = left + Math.random() * width;
          const py = top + Math.random() * height;
          const normX = (px - relRowLeft) / relRowWidth;
          const color = palette[Math.floor(Math.random() * palette.length)] ?? "#22d3ee";

          particlesRef.current.push(
            createTelegramParticle({
              x: px,
              y: py,
              normX,
              color,
              randA: Math.random(),
              randB: Math.random(),
              randC: Math.random(),
              randD: Math.random(),
              randE: Math.random(),
              extraDelayMs,
            }),
          );
        }
      };

      emitFromRect(imgRect, bottleShare, bottlePalette, 0.05);
      emitFromRect(textRect, textShare, TEXT_ZONE_COLORS, 0.14);

      const trashShare = Math.round(controlsShare * 0.35);
      emitFromRect(controlsRect, controlsShare - trashShare, CONTROLS_ZONE_COLORS, 0.12);
      emitFromRect(trashRect, trashShare, ["#fb7185", "#fda4af", "#f43f5e", "#e2e8f0"], 0.1);

      canvas.dataset.vaporizeActive = "true";

      if (dustRafRef.current !== null) return;
      dustLastTsRef.current = performance.now();

      const step = (ts: number) => {
        const dt = Math.min(40, Math.max(4, ts - dustLastTsRef.current));
        dustLastTsRef.current = ts;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          stopDustLoop();
          return;
        }

        const logicalW = canvas.width / dpr;
        const logicalH = canvas.height / dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, logicalW, logicalH);

        const nextAlive = stepTelegramParticles(particlesRef.current, dt);
        for (let i = 0; i < nextAlive.length; i++) {
          const p = nextAlive[i]!;
          if (p.age < 0) continue;

          const progress = p.age / p.life;
          const fade = computeVaporizeFade(progress);
          const drawSize = p.size * (0.45 + 0.55 * fade);
          if (fade <= 0.01 || drawSize <= 0.2) continue;

          ctx.globalAlpha = p.alpha * fade;
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, drawSize, drawSize);
        }
        ctx.globalAlpha = 1;
        particlesRef.current = nextAlive;

        if (nextAlive.length > 0 && !document.hidden) {
          dustRafRef.current = requestAnimationFrame(step);
        } else {
          particlesRef.current = [];
          ctx.clearRect(0, 0, logicalW, logicalH);
          canvas.dataset.vaporizeActive = "false";
          dustRafRef.current = null;
        }
      };

      dustRafRef.current = requestAnimationFrame(step);
    },
    [tier, sampleBottlePalette, stopDustLoop],
  );

  const showNotice = useCallback((msg: string) => {
    setActionNotice(msg);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setActionNotice(null);
    }, 5500);
  }, []);

  const toggleToolTab = useCallback((tab: "text" | "qr") => {
    setActiveToolTab((prev) => {
      if (prev === tab) return "none";
      setRenderedToolTab(tab);
      return tab;
    });
  }, []);

  const closeModal = useCallback(() => {
    flushPendingVaporizeRemovals(true);
    stopDustLoop();
    setActiveToolTab("none");
    closeContextModal();
  }, [flushPendingVaporizeRemovals, stopDustLoop, closeContextModal]);

  useEffect(() => {
    if (!isOpen) return;
    const releaseScrollLock = acquireScrollLock();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      stopDustLoop();
      releaseScrollLock();
    };
  }, [isOpen, closeModal, stopDustLoop]);

  useEffect(() => {
    return () => {
      flushPendingVaporizeRemovals(false);
      stopDustLoop();
      if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
      if (copyResetTimerRef.current !== null) window.clearTimeout(copyResetTimerRef.current);
      if (idResetTimerRef.current !== null) window.clearTimeout(idResetTimerRef.current);
    };
  }, [flushPendingVaporizeRemovals, stopDustLoop]);

  const handleGoToCatalog = useCallback(() => {
    closeModal();
    if (location.pathname === "/products") {
      window.setTimeout(() => {
        const archive = document.getElementById("catalog-archive");
        if (!archive) return;
        if (lenis) {
          lenis.scrollTo(archive, { offset: -76, duration: 0.9 });
        } else {
          const top = archive.getBoundingClientRect().top + window.scrollY - 76;
          window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
        }
      }, 180);
    } else {
      navigate("/products");
    }
  }, [closeModal, location.pathname, navigate]);

  const handleRemoveWithDust = useCallback(
    (productId: string) => {
      if (pendingRemovalsRef.current.has(productId) || pendingClearTimerRef.current !== null) {
        return;
      }

      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const rowEl = rowRefs.current.get(productId) ?? null;

      if (isLow || reducedMotion || !rowEl) {
        removeFromList(productId);
        return;
      }

      spawnTelegramVaporize(rowEl, 0);
      setVaporizingIds((prev) => {
        const next = new Set(prev);
        next.add(productId);
        return next;
      });

      const timerId = window.setTimeout(() => {
        pendingRemovalsRef.current.delete(productId);
        removeFromList(productId);
        setVaporizingIds((prev) => {
          if (!prev.has(productId)) return prev;
          const next = new Set(prev);
          next.delete(productId);
          return next;
        });
      }, VAPORIZE_REMOVE_DELAY_MS);

      pendingRemovalsRef.current.set(productId, timerId);
    },
    [isLow, removeFromList, spawnTelegramVaporize],
  );

  const handleClearWithDust = useCallback(() => {
    if (pendingClearTimerRef.current !== null) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (isLow || reducedMotion || enrichedItems.length === 0) {
      flushPendingVaporizeRemovals(false);
      clearList();
      return;
    }

    // Cancel individual timers so clear owns the synchronized wipe
    pendingRemovalsRef.current.forEach((timerId) => window.clearTimeout(timerId));
    pendingRemovalsRef.current.clear();

    const allIds = new Set<string>();
    enrichedItems.forEach((item, index) => {
      allIds.add(item.id);
      const rowEl = rowRefs.current.get(item.id) ?? null;
      spawnTelegramVaporize(rowEl, Math.min(index * 45, 180));
    });
    setVaporizingIds(allIds);

    pendingClearTimerRef.current = window.setTimeout(() => {
      pendingClearTimerRef.current = null;
      clearList();
      setVaporizingIds(new Set());
    }, VAPORIZE_REMOVE_DELAY_MS + 60);
  }, [clearList, enrichedItems, flushPendingVaporizeRemovals, isLow, spawnTelegramVaporize]);

  const handleCopyOrder = useCallback(async () => {
    await copyTextSafe(rc67OrderText);
    setCopiedOrder(true);
    if (copyResetTimerRef.current !== null) window.clearTimeout(copyResetTimerRef.current);
    copyResetTimerRef.current = window.setTimeout(() => setCopiedOrder(false), 3000);
    showNotice("Текст заказа скопирован в буфер обмена — вставьте его в любой мессенджер или SMS.");
  }, [rc67OrderText, showNotice]);

  const handleCopyPartnerId = useCallback(async () => {
    await copyTextSafe(siteConfig.distributor.fourLifeId);
    setCopiedId(true);
    if (idResetTimerRef.current !== null) window.clearTimeout(idResetTimerRef.current);
    idResetTimerRef.current = window.setTimeout(() => setCopiedId(false), 2600);
    showNotice(`Партнёрский ID ${siteConfig.distributor.fourLifeId} скопирован в буфер.`);
  }, [showNotice]);

  const handleWhatsAppRc67Click = useCallback(() => {
    void copyTextSafe(rc67OrderText);
    showNotice("Заказ подставлен в WhatsApp РЦ 67 (и на всякий случай скопирован в буфер).");
  }, [rc67OrderText, showNotice]);

  const handleTelegramRc67Click = useCallback(() => {
    void copyTextSafe(rc67OrderText);
    showNotice(
      "Заказ подставлен в Telegram РЦ 67 (и скопирован в буфер на случай, если приложение откроет пустое поле).",
    );
  }, [rc67OrderText, showNotice]);

  const handleAlexTelegramClick = useCallback(() => {
    void copyTextSafe(consultationText);
    showNotice("Список подставлен в Telegram Александра (и продублирован в буфер обмена).");
  }, [consultationText, showNotice]);

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <CartPresenceBridge key="product-list-modal">
          {(isPresent) => (
            <div className="pointer-events-none fixed inset-0 z-[9995] flex items-center justify-center p-2.5 sm:p-5">
              {/* Backdrop — flips wheel-through synchronously on exit frame 0 via useIsPresent() */}
              <motion.div
                key="cart-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                onClick={isPresent ? closeModal : undefined}
                onWheel={isPresent ? (e) => e.stopPropagation() : undefined}
                data-lenis-prevent={isPresent ? "" : undefined}
                style={{ pointerEvents: isPresent ? "auto" : "none" }}
                className={`fixed inset-0 ${tier === "high" ? "bg-[#03050a]/82 backdrop-blur-[8px]" : "bg-[#03050a]/92"}`}
              />

              {/* Clinical Obsidian Invoice Dialog */}
              <motion.div
                ref={panelRef}
                key="cart-panel"
                role="dialog"
                aria-modal="true"
                aria-label="Ваш список заказа"
                data-lenis-prevent={isPresent ? "" : undefined}
                initial={{ opacity: 0, scale: 0.97, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 12 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                style={{ pointerEvents: isPresent ? "auto" : "none" }}
                className="relative z-10 w-full max-w-3xl max-h-[92dvh] flex flex-col overflow-hidden rounded-3xl bg-[#060b16] border border-white/[0.1] shadow-[0_32px_90px_rgba(0,0,0,0.85)] text-white"
              >
            {/* Canvas 2D Bio-Particle Disintegration Overlay (High/Medium only) */}
            {!isLow && (
              <canvas
                ref={dustCanvasRef}
                aria-hidden="true"
                data-cart-dust-canvas
                className="pointer-events-none absolute inset-0 w-full h-full z-30"
              />
            )}

            {/* Fixed Clean Top Header (Zero redundant ID/discount pill) */}
            <div className="flex items-start justify-between gap-3 px-5 sm:px-7 py-4 border-b border-white/[0.08] bg-[#050912] flex-shrink-0">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="typography-h3 text-white">Ваш список заказа</h2>
                  {totalItems > 0 && (
                    <span className="typography-mono text-xs text-cyan-300/90 tabular-nums">
                      ({totalItems} шт.)
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400">
                  Цены склада РЦ 67 по ID {siteConfig.distributor.fourLifeId} (−25% от 1 шт.)
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Закрыть список заказа"
                className="w-9 h-9 rounded-full flex items-center justify-center bg-white/[0.05] hover:bg-white/[0.11] border border-white/[0.1] text-slate-300 hover:text-white transition-colors cursor-pointer flex-shrink-0"
              >
                <Icons.X className="w-4 h-4" />
              </button>
            </div>

            {/* Single Smooth Inertial Scrollable Body with GPU Overlay Scrollbar */}
            <SmoothModalScroll
              className="flex-1 min-h-0"
              contentClassName="px-4 sm:px-7 py-4 sm:py-5 pr-5 sm:pr-8"
              showTopFade
              showBottomFade
              fadeColor="#060b16"
              dataScrollAttr="data-cart-content-scroll"
            >
              {enrichedItems.length === 0 ? (
                <div className="py-10 sm:py-12 text-center space-y-6">
                  <div
                    className="w-16 h-16 rounded-2xl bg-[#081224] border border-cyan-300/20 flex items-center justify-center mx-auto"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle at 50% 35%, rgba(34,211,238,0.16), rgba(8,18,36,0.95) 75%)",
                    }}
                  >
                    <Icons.ShoppingBag className="w-7 h-7 text-cyan-300/80" />
                  </div>

                  <div className="space-y-2 max-w-md mx-auto">
                    <p className="typography-h3 text-white">Список заказа пока пуст</p>
                    <p className="text-sm text-slate-400 leading-relaxed text-pretty">
                      Выберите нужные продукты в каталоге — партнёрская скидка −25% и готовый текст заявки сформируются
                      автоматически.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleGoToCatalog}
                      data-cart-empty-cta="true"
                      className="h-11 px-6 rounded-full inline-flex items-center justify-center gap-2 bg-cyan-400/18 hover:bg-cyan-400/28 border border-cyan-300/55 text-sm font-semibold text-white transition-colors active:scale-95 cursor-pointer"
                    >
                      <span>Перейти в каталог</span>
                      <Icons.ArrowRight className="w-4 h-4 text-cyan-300" />
                    </button>

                    <a
                      href={siteConfig.contact.telegram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-11 px-5 rounded-full inline-flex items-center justify-center gap-2 bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.1] text-sm font-medium text-slate-200 hover:text-white transition-colors"
                    >
                      <Icons.Telegram className="w-4 h-4 text-sky-400" />
                      <span>Помочь с выбором</span>
                    </a>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 sm:space-y-5">
                  {/* Items List */}
                  <ul className="divide-y divide-white/[0.07]">
                    <AnimatePresence initial={false}>
                      {enrichedItems.map((item) => {
                        const isVaporizing = vaporizingIds.has(item.id);
                        return (
                          <motion.li
                            key={item.id}
                            ref={(el) => {
                              if (el) rowRefs.current.set(item.id, el);
                              else rowRefs.current.delete(item.id);
                            }}
                            layout={!isLow}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0, overflow: "hidden" }}
                            transition={{ duration: isLow ? 0.16 : 0.26, ease: [0.16, 1, 0.3, 1] }}
                            data-cart-row={item.id}
                            data-vaporizing={isVaporizing ? "true" : "false"}
                            style={{
                              clipPath: isVaporizing ? "inset(0 100% 0 0)" : "inset(0 0% 0 0)",
                              transition: isVaporizing
                                ? `clip-path ${VAPORIZE_EROSION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
                                : undefined,
                            }}
                            className={`py-3 first:pt-0 flex items-center gap-3 sm:gap-4 ${
                              isVaporizing ? "pointer-events-none select-none" : ""
                            }`}
                          >
                            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#091326] border border-white/[0.08] flex items-center justify-center flex-shrink-0 p-1">
                              <img
                                src={item.image}
                                alt={item.name}
                                data-cart-row-img
                                className="w-full h-full object-contain"
                              />
                            </div>

                            <div data-cart-row-text className="flex-1 min-w-0">
                              <h4 className="text-sm sm:text-[15px] font-semibold text-white leading-snug line-clamp-2 sm:truncate">
                                {item.name}
                              </h4>
                              <div className="text-xs sm:text-sm tabular-nums mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                                {item.priceRub > 0 && (
                                  <span className="text-slate-200 font-medium">
                                    ≈ {formatRub(item.priceRub * item.quantity)}
                                  </span>
                                )}
                                <span className="typography-mono text-xs text-slate-400">
                                  {item.lp * item.quantity} LP
                                </span>
                              </div>
                            </div>

                            <div data-cart-row-controls className="flex items-center gap-1.5 flex-shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  if (item.quantity <= 1) {
                                    handleRemoveWithDust(item.id);
                                  } else {
                                    updateItemQuantity(item.id, item.quantity - 1);
                                  }
                                }}
                                aria-label={`Уменьшить количество ${item.name}`}
                                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.09] flex items-center justify-center text-white transition-colors cursor-pointer active:scale-90"
                              >
                                <Icons.Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="text-sm font-semibold tabular-nums min-w-[1.5rem] text-center">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                                disabled={item.quantity >= MAX_QTY_PER_PRODUCT || totalItems >= MAX_TOTAL_CART_ITEMS}
                                aria-label={`Увеличить количество ${item.name}`}
                                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.09] flex items-center justify-center text-white transition-colors cursor-pointer active:scale-90 disabled:opacity-35 disabled:cursor-not-allowed"
                              >
                                <Icons.Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemoveWithDust(item.id)}
                              aria-label={`Удалить ${item.name}`}
                              data-cart-remove={item.id}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 transition-colors cursor-pointer flex-shrink-0"
                            >
                              <Icons.Trash2 className="w-4 h-4" />
                            </button>
                          </motion.li>
                        );
                      })}
                    </AnimatePresence>
                  </ul>

                  {/* Clean Totals Row (no misleading LP loyalty bar) */}
                  <div className="py-3.5 border-y border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={handleClearWithDust}
                      data-cart-clear
                      className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-400 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
                    >
                      <Icons.Trash2 className="w-3.5 h-3.5" />
                      <span>Очистить список</span>
                    </button>

                    <div className="flex items-baseline justify-between sm:justify-end gap-3">
                      <span className="text-xs uppercase tracking-[0.16em] text-slate-400">Итого:</span>
                      <div className="flex items-baseline gap-2.5 flex-wrap justify-end">
                        {totalRub > 0 && (
                          <span
                            data-cart-total-rub
                            className="font-heading text-xl sm:text-2xl font-bold text-white tabular-nums"
                          >
                            ≈ {formatRub(totalRub)}
                          </span>
                        )}
                        {totalRetailRub > totalRub && (
                          <span
                            data-cart-total-retail
                            className="text-xs text-slate-500 line-through tabular-nums"
                          >
                            {formatRub(totalRetailRub)}
                          </span>
                        )}
                        <span
                          data-cart-total-lp
                          className="inline-flex items-center gap-1.5 typography-mono text-sm font-medium text-cyan-300/90 tabular-nums"
                        >
                          <span>· {totalLp} LP</span>
                          <LpInfoPopover
                            context="cart"
                            align="right"
                            placement="top"
                            onNavigateBefore={closeModal}
                          />
                        </span>
                      </div>
                    </div>
                  </div>
                  {totalLp > 0 && (
                    <div
                      data-cart-loyalty-hint
                      className="flex items-center justify-between gap-3 text-[11px] text-slate-400 leading-snug"
                    >
                      <span>{getLoyaltyProgress(totalLp).detailLabel} (1 БЛ = 1 LP)</span>
                      <span className="typography-mono text-cyan-300/85 tabular-nums flex-shrink-0">
                        {getLoyaltyProgress(totalLp).shortLabel}
                      </span>
                    </div>
                  )}

                  {/* COMPACT MOSCOW WAREHOUSE ORDERING BLOCK (Clinical Obsidian Restraint) */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#080f1e] border border-white/[0.09] space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs uppercase tracking-[0.16em] text-cyan-400/90 font-semibold">
                          Официальный склад в Москве · СДЭК по РФ
                        </span>
                        <span className="text-xs text-slate-400">
                          Пн–Сб · Выдача и отправка по РФ
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-heading font-semibold text-white">
                        Отправить список на оформление
                      </h3>
                      <p className="text-sm text-slate-400 leading-relaxed text-pretty">
                        Менеджер склада РЦ 67 подтвердит наличие свежей партии, итоговую сумму со скидкой −25% и
                        доставку — партнёрский ID подставится автоматически.
                      </p>
                    </div>

                    {/* Inline Status Confirmation Banner */}
                    <AnimatePresence>
                      {actionNotice && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          role="status"
                          data-cart-action-notice="true"
                          className="px-3.5 py-2.5 rounded-xl bg-cyan-500/12 border border-cyan-400/35 text-xs sm:text-sm text-cyan-100 flex items-start gap-2 leading-relaxed"
                        >
                          <Icons.Check className="w-4 h-4 text-cyan-300 flex-shrink-0 mt-0.5" />
                          <span>{actionNotice}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* 2 Symmetric Monochrome Obsidian Glass Messenger Buttons */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <a
                        href={rc67WhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cart-whatsapp-rc67="true"
                        onClick={handleWhatsAppRc67Click}
                        className="flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-xl bg-white/[0.045] hover:bg-white/[0.095] border border-white/[0.11] hover:border-white/[0.22] text-white text-sm font-semibold transition-colors active:scale-[0.98]"
                      >
                        <Icons.WhatsApp className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        <span>Отправить в WhatsApp</span>
                      </a>

                      <a
                        href={rc67TelegramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cart-telegram-rc67="true"
                        onClick={handleTelegramRc67Click}
                        className="flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-xl bg-white/[0.045] hover:bg-white/[0.095] border border-white/[0.11] hover:border-white/[0.22] text-white text-sm font-semibold transition-colors active:scale-[0.98]"
                      >
                        <Icons.Telegram className="w-4 h-4 text-sky-400 flex-shrink-0" />
                        <span>Отправить в Telegram</span>
                      </a>
                    </div>

                    {/* Secondary Tool Controls: Copy + Mutually Exclusive Hydraulic Accordion Tabs */}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleCopyOrder}
                          data-cart-copy-order="true"
                          className={`flex-1 min-w-[200px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-sm font-medium transition-colors cursor-pointer active:scale-[0.99] ${
                            copiedOrder
                              ? "bg-emerald-500/15 border-emerald-400/45 text-emerald-200"
                              : "bg-white/[0.05] hover:bg-white/[0.09] border-white/[0.1] text-slate-100"
                          }`}
                        >
                          {copiedOrder ? (
                            <>
                              <Icons.Check className="w-4 h-4 text-emerald-400" />
                              <span>Текст заказа скопирован</span>
                            </>
                          ) : (
                            <>
                              <Icons.Copy className="w-4 h-4 text-cyan-400" />
                              <span>Скопировать заказ</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleToolTab("text")}
                          aria-expanded={activeToolTab === "text"}
                          data-cart-toggle-text="true"
                          className={`py-2.5 px-4 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            activeToolTab === "text"
                              ? "bg-white/[0.09] border-cyan-400/40 text-white"
                              : "bg-white/[0.03] hover:bg-white/[0.07] border-white/[0.08] text-slate-300 hover:text-white"
                          }`}
                        >
                          {activeToolTab === "text" ? "Скрыть текст" : "Проверить текст"}
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleToolTab("qr")}
                          aria-expanded={activeToolTab === "qr"}
                          data-cart-toggle-bridge="true"
                          className={`hidden md:inline-flex items-center gap-1.5 py-2.5 px-4 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            activeToolTab === "qr"
                              ? "bg-white/[0.09] border-cyan-400/40 text-white"
                              : "bg-white/[0.03] hover:bg-white/[0.07] border-white/[0.08] text-slate-300 hover:text-white"
                          }`}
                        >
                          <Icons.QrCode className="w-3.5 h-3.5 text-cyan-400" />
                          <span>{activeToolTab === "qr" ? "Скрыть QR / звонок" : "QR / Заказ звонком"}</span>
                        </button>
                      </div>

                      {/* Single Hydraulic CSS Grid Accordion (0fr <-> 1fr, zero sudden layout jumps) */}
                      <div
                        data-cart-tool-accordion={activeToolTab}
                        aria-hidden={activeToolTab === "none"}
                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          activeToolTab !== "none"
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0 pointer-events-none"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="pt-3.5">
                            {renderedToolTab === "text" ? (
                              <pre className="selectable-text p-3.5 rounded-xl bg-[#040812] border border-white/[0.08] text-xs text-slate-300 whitespace-pre-wrap font-mono leading-relaxed select-all">
                                {rc67OrderText}
                              </pre>
                            ) : (
                              <div className="hidden md:grid grid-cols-2 gap-4 pt-3.5 border-t border-white/[0.08]">
                                <div className="p-4 rounded-xl bg-[#050a15] border border-white/[0.08] flex items-center gap-4">
                                  {qrData && (
                                    <div
                                      className="bg-white p-2 rounded-xl flex-shrink-0 shadow-md"
                                      aria-label="QR-код для отправки заказа в WhatsApp"
                                    >
                                      <svg
                                        width="136"
                                        height="136"
                                        viewBox={`-4 -4 ${qrData.size + 8} ${qrData.size + 8}`}
                                        shapeRendering="crispEdges"
                                        role="img"
                                        aria-label="QR-код заказа WhatsApp"
                                        data-cart-qr-svg
                                        data-qr-version={qrData.version}
                                        data-qr-truncated={qrData.isTruncated ? "true" : "false"}
                                      >
                                        <rect
                                          x="-4"
                                          y="-4"
                                          width={qrData.size + 8}
                                          height={qrData.size + 8}
                                          fill="#ffffff"
                                        />
                                        <path d={qrData.pathD} fill="#03050a" />
                                      </svg>
                                    </div>
                                  )}
                                  <div className="space-y-1.5">
                                    <div className="inline-flex items-center gap-1.5 text-cyan-400">
                                      <Icons.QrCode className="w-4 h-4" />
                                      <span className="text-xs uppercase tracking-[0.14em] font-semibold">
                                        Перенос на телефон
                                      </span>
                                    </div>
                                    <p className="text-xs text-slate-300 leading-relaxed text-pretty">
                                      {qrData?.isTruncated
                                        ? "Заказ очень большой для QR — удобнее отправить полный список кнопкой WhatsApp/Telegram или скопировать текст."
                                        : "Наведите камеру смартфона — готовый чек сразу откроется в WhatsApp."}
                                    </p>
                                  </div>
                                </div>

                                <div className="p-4 rounded-xl bg-[#050a15] border border-white/[0.08] flex flex-col justify-between gap-2.5">
                                  <div className="space-y-0.5">
                                    <span className="text-xs text-slate-400 block">Заказ звонком на склад:</span>
                                    <a
                                      href={`tel:${siteConfig.office.phoneRaw}`}
                                      className="selectable-text font-heading text-xl font-bold text-white hover:text-cyan-400 transition-colors tabular-nums block"
                                    >
                                      {siteConfig.office.phone}
                                    </a>
                                    <span className="text-xs text-slate-400 block">
                                      Пн–Пт 10:00–20:00 · Сб 10:00–17:00 (МСК)
                                    </span>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={handleCopyPartnerId}
                                    title="Нажмите, чтобы скопировать партнёрский ID"
                                    className="w-full text-left p-2.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/16 border border-cyan-400/25 transition-colors flex items-center justify-between gap-2 cursor-pointer active:scale-[0.99]"
                                  >
                                    <div className="min-w-0">
                                      <span className="text-xs text-cyan-300/90 block">Назовите при звонке:</span>
                                      <span className="selectable-text font-heading text-sm font-bold text-white tabular-nums block truncate">
                                        {copiedId
                                          ? `ID ${siteConfig.distributor.fourLifeId} скопирован`
                                          : `ID ${siteConfig.distributor.fourLifeId} (${siteConfig.distributor.shortName})`}
                                      </span>
                                    </div>
                                    {copiedId ? (
                                      <Icons.Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                                    ) : (
                                      <Icons.Copy className="w-3.5 h-3.5 text-cyan-300/80 flex-shrink-0" />
                                    )}
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* MOBILE-ONLY DIRECT CALL CARD */}
                    <div className="md:hidden pt-3 border-t border-white/[0.08] space-y-2">
                      <a
                        href={`tel:${siteConfig.office.phoneRaw}`}
                        className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.12] text-sm font-semibold text-white transition-colors active:scale-[0.98]"
                      >
                        <Icons.Phone className="w-4 h-4 text-cyan-300 flex-shrink-0" />
                        <span className="selectable-text tabular-nums">
                          Позвонить на склад · {siteConfig.office.phone}
                        </span>
                      </a>
                      <p className="text-xs text-slate-400 text-center">
                        При звонке назовите ID{" "}
                        <span className="selectable-text text-slate-200 font-semibold tabular-nums">
                          {siteConfig.distributor.fourLifeId}
                        </span>{" "}
                        ({siteConfig.distributor.shortName})
                      </p>
                    </div>
                  </div>

                  {/* Slim Personal Consultation Footer */}
                  <div className="pt-2 border-t border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm text-slate-400">
                    <span>Нужен совет по сочетанию формул до заказа?</span>
                    <a
                      href={alexTelegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleAlexTelegramClick}
                      data-cart-consult-alex="true"
                      className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 font-medium transition-colors whitespace-nowrap"
                    >
                      <span>Обсудить состав с Александром</span>
                      <Icons.ArrowRight className="w-3.5 h-3.5 flex-shrink-0" />
                    </a>
                  </div>
                </div>
              )}
            </SmoothModalScroll>
              </motion.div>
            </div>
          )}
        </CartPresenceBridge>
      )}
    </AnimatePresence>,
    document.body,
  );
};

export default React.memo(ProductListModal);
