/**
 * @module src/hooks/usePerformanceTier.ts
 * @description Reactive 6-Bucket Performance Hooks (`usePerformanceTier`, `useDeviceProfile`, `useDeviceBucket`).
 * Automatically integrates async WebGPU refinement, Runtime Frame-Time Governor, and DEV tier overrides.
 */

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
import { effectsDebugStore, getTierOverride } from "@/utils/effectsDebug/effectsDebugStore";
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
    const activeTier = import.meta.env.DEV ? effectsDebugStore.activeTier : initial.tier;
    syncHtmlPerfAttributes(activeTier, initial.inputClass);

    void refineProfileWithWebGPU();

    startRuntimeGovernor(
      (downgraded) => {
        const isDevOverride = import.meta.env.DEV && getTierOverride() !== "current";
        if (!isDevOverride) {
          syncHtmlPerfAttributes(downgraded.tier, downgraded.inputClass);
        }
      },
      () => import.meta.env.DEV && getTierOverride() !== "current",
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

export const useDeviceProfile = (): DeviceProfile => {
  const [profile, setProfile] = useState<DeviceProfile>(() => ensureRuntimeBoot());
  const [devTier, setDevTier] = useState<PerformanceTier>(() =>
    import.meta.env.DEV && typeof window !== "undefined"
      ? effectsDebugStore.activeTier
      : profile.tier,
  );

  useEffect(() => {
    const unsubProfile = subscribeDeviceProfile((next) => {
      setProfile(next);
    });
    return unsubProfile;
  }, []);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const unsub = effectsDebugStore.subscribe(() => {
      setDevTier(effectsDebugStore.activeTier);
    });
    return unsub;
  }, []);

  const effectiveTier = import.meta.env.DEV ? devTier : profile.tier;
  const effectiveBucket: DeviceBucket = `${profile.inputClass}-${effectiveTier}`;

  useEffect(() => {
    syncHtmlPerfAttributes(effectiveTier, profile.inputClass);
  }, [effectiveTier, profile.inputClass]);

  if (effectiveTier === profile.tier) {
    return profile;
  }

  return {
    ...profile,
    tier: effectiveTier,
    bucket: effectiveBucket,
    maxCanvasDpr:
      effectiveTier === "low"
        ? 0
        : profile.inputClass === "touch"
          ? effectiveTier === "high"
            ? Math.min(profile.pixelRatio, 1.5)
            : 1
          : effectiveTier === "high"
            ? Math.min(profile.pixelRatio, 2)
            : Math.min(profile.pixelRatio, 1.5),
  };
};

export const usePerformanceTier = (): PerformanceTier => {
  return useDeviceProfile().tier;
};

export const useDeviceBucket = (): DeviceBucket => {
  return useDeviceProfile().bucket;
};

export type { DeviceBucket, DeviceProfile, InputClass, PerformanceTier };
