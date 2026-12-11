import { IS_DEBUG_TOOLS_ENABLED } from "@/utils/debugMode";
import {
  type EffectsDebugFlags,
  PROD_DEFAULT_EFFECTS_FLAGS,
} from "@/utils/effectsDebug/effectsDebugDefaults";
import { effectsDebugStore } from "@/utils/effectsDebug/effectsDebugStore";
import { useEffect, useState } from "react";

const useEffectsDebugLive = (): EffectsDebugFlags => {
  const [flags, setFlags] = useState<EffectsDebugFlags>(() => effectsDebugStore.getFlags());

  useEffect(() => {
    const unsub = effectsDebugStore.subscribe(setFlags);
    return unsub;
  }, []);

  if (!flags.globalPower) {
    const bypassedFlags = { ...flags };
    (Object.keys(bypassedFlags) as (keyof EffectsDebugFlags)[]).forEach((key) => {
      if (
        key !== "globalPower" &&
        key !== "tierOverride" &&
        key !== "inputOverride" &&
        key !== "lenisLerp" &&
        key !== "lenisWheelMultiplier"
      ) {
        (bypassedFlags as Record<string, unknown>)[key] = false;
      }
    });
    return bypassedFlags;
  }

  return flags;
};

const useEffectsDebugProd = (): EffectsDebugFlags => PROD_DEFAULT_EFFECTS_FLAGS;

// Compile-time selection: Rollup tree-shakes `useEffectsDebugLive` + `effectsDebugStore`
// completely out of production builds (`npm run build`), while preserving full live controls
// in `npm run dev` and `npm run preview:qa`.
export const useEffectsDebug: () => EffectsDebugFlags = IS_DEBUG_TOOLS_ENABLED
  ? useEffectsDebugLive
  : useEffectsDebugProd;

export const useEffectsDebugFlag = <K extends keyof EffectsDebugFlags>(
  key: K,
): EffectsDebugFlags[K] => {
  const flags = useEffectsDebug();
  return flags[key];
};

export const useFeatureFlag = (
  flagKey: keyof EffectsDebugFlags,
  prodCondition: boolean,
): boolean => {
  const flags = useEffectsDebug();
  if (IS_DEBUG_TOOLS_ENABLED) {
    return flags[flagKey] as boolean;
  }
  return prodCondition;
};
