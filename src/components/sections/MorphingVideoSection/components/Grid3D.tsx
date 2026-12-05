/**
 * @module Grid3D
 * @description Desktop Low Tier static editorial gallery framing (0% WebGL, 0% GSAP).
 * High & Medium Desktop tiers are rendered by the unified OGL WebGL2 `Grid3DCanvas`
 * mounted once at the MorphingVideoSection root for 144-240 FPS and zero Firefox aliasing.
 */

import React from "react";
import { getGrid3DImageUrl } from "../grid3dAssets";
import { getLowTierSlots, type Grid3DType } from "./grid3dMath";

interface Grid3DProps {
  type: Grid3DType;
}

export const Grid3D: React.FC<Grid3DProps> = ({ type }) => {
  const slots = getLowTierSlots(type);

  return (
    <div
      data-testid={`grid3d-low-frames-${type}`}
      className="absolute inset-0 z-10 hidden lg:block overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      {slots.map((slotClass, i) => (
        <div
          key={`low-${type}-${i}`}
          className={`absolute ${slotClass} rounded-xl overflow-hidden border border-white/[0.09] bg-[#060b16] shadow-[0_20px_50px_rgba(0,0,0,0.55)]`}
        >
          <img
            src={getGrid3DImageUrl(i + (type - 1) * 5)}
            alt=""
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover opacity-45"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#03050a]/65 via-transparent to-[#03050a]/25"
          />
        </div>
      ))}
    </div>
  );
};
