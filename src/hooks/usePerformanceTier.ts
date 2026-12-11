/**
 * @module src/hooks/usePerformanceTier.ts
 * @description Reactive 6-Bucket Performance Hooks (`usePerformanceTier`, `useDeviceProfile`, `useDeviceBucket`).
 * Automatically integrates async WebGPU refinement, Runtime Frame-Time Governor, and DEV/QA tier overrides.
 * Production builds (`npm run build`) dead-code-eliminate all `effectsDebugStore` references cleanly.
 */

import { IS_DEBUG_TOOLS_ENABLED } from "@/utils/debugMode";
import {
  type DeviceBucket,
  type DeviceProfile,
  type InputClass,
  type PerformanceTier,
  detectDeviceProfile,
  refineProfileWithWebGPU,
  startRuntimeGovernor,
  subscribeDeviceProfile,
} from "@/utils/devicePerformance/devicePerformance";
import type { InputClassOverride } from "@/utils/effectsDebug/effectsDebugDefaults";
import {
  effectsDebugStore,
  getInputOverride,
  getTierOverride,
} from "@/utils/effectsDebug/effectsDebugStore";
import { useEffect, useState } from "react";

let bootInitStarted = false;

function syncHtmlPerfAttributes(tier: PerformanceTier, inputClass: InputClass): void {
  if (typeof document === "undefined") return;
  const html = document.documentElement;
  const bucket: DeviceBucket = `${inputClass}-${tier}`;
  html.classList.remove("perf-low", "perf-medium", "perf-high");
  html.classList.add(`perf-${tier}`);
  html.dataset.perfTier = tier;
  html.dataset.perfBucket = bucket;
  html.dataset.inputClass = inputClass;
}

function ensureRuntimeBoot(): DeviceProfile {
  const initial = detectDeviceProfile();
  if (typeof window !== "undefined" && !bootInitStarted) {
    bootInitStarted = true;
    const activeTier = IS_DEBUG_TOOLS_ENABLED ? effectsDebugStore.activeTier : initial.tier;
    const devInput: InputClassOverride = IS_DEBUG_TOOLS_ENABLED ? getInputOverride() : "auto";
    const activeInput: InputClass = devInput === "auto" ? initial.inputClass : devInput;
    syncHtmlPerfAttributes(activeTier, activeInput);

    void refineProfileWithWebGPU();

    startRuntimeGovernor(
      (downgraded) => {
        const isDevOverride = IS_DEBUG_TOOLS_ENABLED && getTierOverride() !== "current";
        if (!isDevOverride) {
          syncHtmlPerfAttributes(downgraded.tier, downgraded.inputClass);
        }
      },
      () => IS_DEBUG_TOOLS_ENABLED && getTierOverride() !== "current",
    );
  }
  return initial;
}

if (typeof window !== "undefined") {
  try {
    ensureRuntimeBoot();
  } catch {
    /* silent fallback */
  }
}

const useDeviceProfileLiveDebug = (): DeviceProfile => {
  const [profile, setProfile] = useState<DeviceProfile>(() => ensureRuntimeBoot());
  const [devTier, setDevTier] = useState<PerformanceTier>(() =>
    typeof window !== "undefined" ? effectsDebugStore.activeTier : profile.tier,
  );
  const [devInputOverride, setDevInputOverride] = useState<InputClassOverride>(() =>
    typeof window !== "undefined" ? getInputOverride() : "auto",
  );

  useEffect(() => {
    return subscribeDeviceProfile((next) => {
      setProfile(next);
    });
  }, []);

  useEffect(() => {
    return effectsDebugStore.subscribe((nextFlags) => {
      setDevTier(effectsDebugStore.activeTier);
      const nextInput = nextFlags.inputOverride;
      setDevInputOverride(nextInput === "desktop" || nextInput === "touch" ? nextInput : "auto");
    });
  }, []);

  const effectiveTier = devTier;
  const effectiveInputClass: InputClass =
    devInputOverride !== "auto" ? devInputOverride : profile.inputClass;
  const effectiveBucket: DeviceBucket = `${effectiveInputClass}-${effectiveTier}`;

  useEffect(() => {
    syncHtmlPerfAttributes(effectiveTier, effectiveInputClass);
  }, [effectiveTier, effectiveInputClass]);

  if (effectiveTier === profile.tier && effectiveInputClass === profile.inputClass) {
    return profile;
  }

  return {
    ...profile,
    tier: effectiveTier,
    inputClass: effectiveInputClass,
    canHover: effectiveInputClass === "desktop",
    bucket: effectiveBucket,
    maxCanvasDpr:
      effectiveTier === "low"
        ? 0
        : effectiveInputClass === "touch"
          ? effectiveTier === "high"
            ? Math.min(profile.pixelRatio, 1.5)
            : 1
          : effectiveTier === "high"
            ? Math.min(profile.pixelRatio, 2)
            : Math.min(profile.pixelRatio, 1.5),
  };
};

const useDeviceProfileProd = (): DeviceProfile => {
  const [profile, setProfile] = useState<DeviceProfile>(() => ensureRuntimeBoot());

  useEffect(() => {
    return subscribeDeviceProfile((next) => {
      setProfile(next);
    });
  }, []);

  useEffect(() => {
    syncHtmlPerfAttributes(profile.tier, profile.inputClass);
  }, [profile.tier, profile.inputClass]);

  return profile;
};

export const useDeviceProfile: () => DeviceProfile = IS_DEBUG_TOOLS_ENABLED
  ? useDeviceProfileLiveDebug
  : useDeviceProfileProd;

export const usePerformanceTier = (): PerformanceTier => {
  return useDeviceProfile().tier;
};

export const useDeviceBucket = (): DeviceBucket => {
  return useDeviceProfile().bucket;
};

export type { DeviceBucket, DeviceProfile, InputClass, PerformanceTier };
