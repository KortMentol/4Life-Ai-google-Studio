/**
 * @module ContentPanel
 * @description Swiss Clinical Editorial Product Dossier (Awwwards GOTY 2027+ Craft).
 * Unboxed hairline architecture (zero cards-inside-cards):
 *   Title -> Baseline-aligned 3-column Passport -> Lead -> Unboxed Active Specimen Matrix ->
 *   Indexed Properties (01–03) -> Daily Protocol -> Pure CSS Grid (0fr -> 1fr) Disclosures ->
 *   Unboxed Official Eurasia PDF row + discreet legal footnote.
 */

import LpInfoPopover from "@/components/ui/LpInfoPopover";
import { getProductIngredients } from "@/data/ingredientsData";
import { DetailedProduct } from "@/data/productsData";
import { siteConfig } from "@/site-config/site";
import {
  calculateProductCourseMetrics,
  estimateRetailRub,
  formatRub,
} from "@/utils/catalogHelpers";
import { Icons } from "@/utils/icons";
import React, { useEffect, useMemo, useState } from "react";
import { IngredientsMatrix } from "./IngredientsMatrix";

interface ContentPanelProps {
  product: DetailedProduct;
  onClose?: () => void;
}

interface DisclosureRowProps {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

/**
 * Pure CSS Grid (0fr -> 1fr) accordion row — zero JS layout reflow per frame at 144–240Hz.
 */
const DisclosureRow: React.FC<DisclosureRowProps> = ({
  title,
  isOpen,
  onToggle,
  children,
}) => {
  return (
    <div className="border-t border-white/[0.08]">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full py-4 flex items-center justify-between gap-4 text-left group cursor-pointer focus-visible:outline-none focus-visible:text-white"
      >
        <span
          className={`text-[11px] uppercase tracking-[0.16em] font-semibold transition-colors ${
            isOpen ? "text-white" : "text-slate-300 group-hover:text-white"
          }`}
        >
          {title}
        </span>
        <span
          aria-hidden="true"
          className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors flex-shrink-0 ${
            isOpen
              ? "border-cyan-400/45 bg-cyan-400/[0.08] text-cyan-300"
              : "border-white/[0.11] bg-white/[0.02] text-slate-400 group-hover:border-white/25 group-hover:text-white"
          }`}
        >
          {isOpen ? (
            <Icons.Minus className="w-3.5 h-3.5" />
          ) : (
            <Icons.Plus className="w-3.5 h-3.5" />
          )}
        </span>
      </button>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="pb-5 pt-0.5">{children}</div>
        </div>
      </div>
    </div>
  );
};

export const ContentPanel: React.FC<ContentPanelProps> = ({ product, onClose }) => {
  const [openScience, setOpenScience] = useState(false);
  const [openComposition, setOpenComposition] = useState(false);

  // Reset collapsible disclosures cleanly when navigating between formulas
  useEffect(() => {
    setOpenScience(false);
    setOpenComposition(false);
  }, [product.id]);

  const qty = product.capsules
    ? `${product.capsules}\u00A0капсул`
    : product.servings
      ? `${product.servings}\u00A0порций`
      : "—";

  const primaryFocus = product.mainSupport[0] ?? product.categories[0] ?? "Системная поддержка";
  const secondaryFocus = product.mainSupport[1] ?? product.secondarySupport?.[0] ?? null;
  const retailRub = estimateRetailRub(product.priceRub);

  const course = useMemo(() => calculateProductCourseMetrics(product), [product]);
  const ingredients = useMemo(() => getProductIngredients(product.id), [product.id]);

  return (
    <div className="space-y-7 pb-8">
      {/* Editorial Product Title */}
      <div className="space-y-2">
        <h2 className="typography-h2 text-white leading-[1.1] text-balance">{product.name}</h2>
        {product.uniqueFeatures && product.uniqueFeatures.length > 0 && (
          <p className="text-[13px] text-slate-400 leading-snug">
            {product.uniqueFeatures.slice(0, 2).join(" · ")}
          </p>
        )}
      </div>

      {/* Baseline-Aligned 3-Column Swiss Passport (zero orphan wraps, calm breathing rhythm) */}
      <div className="border-y border-white/[0.09] py-4 grid grid-cols-1 sm:grid-cols-[1.25fr_0.92fr_1fr] gap-4 sm:gap-0">
        {/* Col 1: Partner ID price + LP */}
        <div className="sm:pr-4">
          <span className="block text-[11px] uppercase tracking-[0.1em] text-slate-400 whitespace-nowrap mb-1.5">
            ID {siteConfig.distributor.fourLifeId} · −25%
          </span>
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-heading text-[21px] font-bold text-white tabular-nums leading-none whitespace-nowrap">
              ≈&nbsp;{formatRub(product.priceRub)}
            </span>
            {retailRub > product.priceRub && (
              <span
                data-modal-retail-price="true"
                className="text-xs text-slate-500 line-through tabular-nums whitespace-nowrap"
              >
                {formatRub(retailRub)}
              </span>
            )}
          </div>
          <div className="mt-2 flex items-center gap-1.5 typography-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap">
            <span>{product.lp} LP</span>
            <LpInfoPopover
              context="modal"
              align="left"
              placement="bottom"
              onNavigateBefore={onClose}
            />
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span>от 1 шт.</span>
          </div>
        </div>

        {/* Col 2: Pack volume & course duration */}
        <div className="sm:border-l sm:border-white/[0.08] sm:px-4">
          <span className="block text-[11px] uppercase tracking-[0.1em] text-slate-400 whitespace-nowrap mb-1.5">
            Упаковка
          </span>
          <span className="block text-[17px] font-semibold text-slate-100 tabular-nums leading-tight whitespace-nowrap">
            {qty}
          </span>
          {course.durationLabel && (
            <span
              data-modal-course-meta="true"
              className="mt-2 block text-xs text-slate-400 tabular-nums leading-snug whitespace-nowrap"
            >
              {course.durationLabel}
            </span>
          )}
        </div>

        {/* Col 3: Primary support focus */}
        <div className="sm:border-l sm:border-white/[0.08] sm:pl-4 min-w-0">
          <span className="block text-[11px] uppercase tracking-[0.1em] text-slate-400 whitespace-nowrap mb-1.5">
            Назначение
          </span>
          <span className="block text-[17px] font-semibold text-slate-100 leading-tight">
            {primaryFocus}
          </span>
          {secondaryFocus && (
            <span className="mt-2 block text-xs text-slate-400 leading-snug">
              {secondaryFocus}
            </span>
          )}
        </div>
      </div>

      {/* Editorial Lead Description */}
      <p className="selectable-text text-[15.5px] text-slate-200/90 leading-[1.68] text-pretty">
        {product.mainDescription}
      </p>

      {/* Unboxed Visual Active Specimen (Obsidian Macro Medallion) */}
      <IngredientsMatrix ingredients={ingredients} />

      {/* Key Benefits — Swiss indexed hairline list */}
      {product.keyBenefits.length > 0 && (
        <div className="space-y-2.5">
          <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-slate-400">
            Ключевые свойства
          </p>
          <ol className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
            {product.keyBenefits.slice(0, 5).map((benefit, idx) => (
              <li key={idx} className="py-3.5 flex items-baseline gap-4">
                <span className="typography-mono text-xs font-semibold text-cyan-400/85 tabular-nums w-6 flex-shrink-0">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="selectable-text text-[14.5px] text-slate-100 leading-relaxed text-pretty">
                  {benefit}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Structured Daily Protocol */}
      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-slate-400">
            Схема приёма
          </p>
          {course.dailyDoseShort && (
            <span className="typography-mono text-xs text-cyan-300/90 tabular-nums whitespace-nowrap">
              {course.dailyDoseShort}
            </span>
          )}
        </div>
        <p className="selectable-text text-[14.5px] text-slate-200 leading-relaxed text-pretty">
          {product.howToUse}
        </p>
      </div>

      {/* Pure CSS Grid Technical Disclosures + Unboxed Official Eurasia PDF Row */}
      <div>
        {product.scientificEvidence && (
          <DisclosureRow
            title="Научная основа"
            isOpen={openScience}
            onToggle={() => setOpenScience((prev) => !prev)}
          >
            <p className="selectable-text text-[14.5px] text-slate-300 leading-relaxed text-pretty">
              {product.scientificEvidence}
            </p>
          </DisclosureRow>
        )}

        {product.composition && (
          <DisclosureRow
            title="Полный состав"
            isOpen={openComposition}
            onToggle={() => setOpenComposition((prev) => !prev)}
          >
            <p className="selectable-text text-sm text-slate-300 leading-relaxed text-pretty">
              {product.composition}
            </p>
          </DisclosureRow>
        )}

        {product.pdfUrl && (
          <a
            href={product.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group border-y border-white/[0.08] py-4 flex items-center justify-between gap-4 transition-colors hover:border-white/[0.16]"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <Icons.FileText className="w-4 h-4 text-slate-400 group-hover:text-cyan-300 flex-shrink-0 transition-colors" />
              <div className="min-w-0">
                <span className="block text-sm font-medium text-slate-100 group-hover:text-white truncate transition-colors">
                  Официальный лист продукта (PDF)
                </span>
                <span className="block text-xs text-slate-400 truncate mt-0.5">
                  Спецификация 4Life Eurasia · состав и СГР
                </span>
              </div>
            </div>
            <Icons.ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-white flex-shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        )}

        <p className="pt-4 text-[11px] text-slate-500 leading-relaxed">
          Биологически активная добавка (БАД). Не является лекарственным средством.
        </p>
      </div>
    </div>
  );
};
