/**
 * @module src/components/ui/ProductDetailModal/components/IngredientsMatrix.tsx
 * @description Unboxed Swiss architectural active-ingredient ledger (zero nested "card inside a card").
 * Adapts cleanly between a mono-formula monograph plate (1–2 core actives like TF Classic / Tri-Factor)
 * and a balanced 2-column botanical ledger (3+ actives like TF Plus / Renuvo).
 */

import type { ProductIngredientView } from "@/data/ingredientsData";
import React from "react";

interface IngredientsMatrixProps {
  ingredients: readonly ProductIngredientView[];
}

export const IngredientsMatrix: React.FC<IngredientsMatrixProps> = ({ ingredients }) => {
  if (ingredients.length === 0) return null;

  const isSingle = ingredients.length === 1;
  const isMultiColumn = ingredients.length >= 3;
  const sectionTitle = isSingle ? "Активная основа" : "Ключевые компоненты";

  return (
    <section aria-label={sectionTitle} className="space-y-3">
      <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-slate-400">
        {sectionTitle}
      </p>

      <div
        data-modal-ingredients-matrix="true"
        className={
          isMultiColumn
            ? "grid grid-cols-1 sm:grid-cols-2 border-y border-white/[0.08]"
            : "border-y border-white/[0.08] divide-y divide-white/[0.08]"
        }
      >
        {ingredients.map((item, index) => (
          <article
            key={item.id}
            className={`py-4 ${
              isMultiColumn
                ? `flex flex-col gap-2.5 ${index >= 1 ? "border-t border-white/[0.08]" : ""} ${
                    index === 1 ? "sm:border-t-0" : ""
                  } ${
                    index % 2 === 1
                      ? "sm:pl-5 sm:border-l sm:border-white/[0.08]"
                      : "sm:pr-5"
                  }`
                : "flex items-start gap-4"
            }`}
          >
            {isMultiColumn ? (
              <>
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-11 h-11 rounded-xl overflow-hidden flex-shrink-0 bg-[#050912] border border-white/[0.1]">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[14.5px] font-semibold text-white leading-snug">
                      {item.name}
                    </h3>
                    <span className="block typography-mono text-[11px] text-cyan-300/90 tabular-nums mt-0.5 truncate">
                      {item.dosage}
                    </span>
                  </div>
                </div>

                <p className="selectable-text text-[13.5px] text-slate-300 leading-relaxed text-pretty">
                  {item.role}
                </p>

                <p className="text-[11px] text-slate-500 leading-snug">{item.origin}</p>
              </>
            ) : (
              <>
                {/* Studio-matched dark obsidian macro specimen medallion */}
                <div
                  className={`relative rounded-2xl overflow-hidden flex-shrink-0 bg-[#050912] border border-white/[0.1] ${
                    isSingle ? "w-[72px] h-[72px]" : "w-14 h-14"
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-baseline justify-between gap-3 flex-wrap">
                    <h3 className="text-[15.5px] font-semibold text-white leading-snug">
                      {item.name}
                    </h3>
                    <span className="typography-mono text-xs text-cyan-300/90 tabular-nums whitespace-nowrap">
                      {item.dosage}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 leading-snug">{item.subtitle}</p>

                  <p className="selectable-text text-[14px] text-slate-300 leading-relaxed text-pretty pt-1">
                    {item.role}
                  </p>

                  <p className="pt-1 text-[11.5px] text-slate-500">{item.origin}</p>
                </div>
              </>
            )}
          </article>
        ))}
      </div>
    </section>
  );
};
