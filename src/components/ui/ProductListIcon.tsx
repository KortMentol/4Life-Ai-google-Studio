/**
 * @module src/components/ui/ProductListIcon.tsx
 * @description Lightweight Header order-list trigger button.
 * Opens the singleton ProductListModal via shared ProductListContext (zero duplicate portals).
 */

import { usePerformanceTier } from "@/hooks";
import { useProductList } from "@/hooks/useProductList";
import { Icons } from "@/utils/icons";
import { AnimatePresence, motion } from "framer-motion";
import React from "react";

interface ProductListIconProps {
  className?: string;
}

const ProductListIcon: React.FC<ProductListIconProps> = ({ className = "" }) => {
  const tier = usePerformanceTier();
  const isLow = tier === "low";
  const { getTotalItems, openModal } = useProductList();
  const totalItems = getTotalItems();

  return (
    <motion.button
      type="button"
      data-product-list-icon
      className={`product-list-icon w-[38px] h-[38px] rounded-full flex items-center justify-center relative bg-white/[0.035] hover:bg-white/[0.08] border border-white/[0.13] hover:border-cyan-400/40 transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 [-webkit-tap-highlight-color:transparent] cursor-pointer ${className}`}
      onClick={openModal}
      whileHover={!isLow ? { scale: 1.05 } : undefined}
      whileTap={{ scale: 0.94 }}
      aria-label={`Список заказа (${totalItems})`}
    >
      <Icons.ShoppingBag className="w-[18px] h-[18px] text-slate-100" />
      <AnimatePresence>
        {totalItems > 0 && (
          <motion.span
            key="list-count"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            data-cart-badge
            className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1 text-[10px] font-bold tabular-nums text-[#03050a] bg-cyan-400 rounded-full border-2 border-[#050811]"
          >
            {totalItems}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
};

export default React.memo(ProductListIcon);
