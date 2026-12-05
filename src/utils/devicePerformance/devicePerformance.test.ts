import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  evaluateHardwareProfile,
  normalizeGpuString,
  type RawHardwareSignals,
} from "./devicePerformance";

function makeSignals(overrides: Partial<RawHardwareSignals>): RawHardwareSignals {
  return {
    ua: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/142.0.0.0",
    maxTouchPoints: 0,
    pointerCoarse: false,
    hoverNone: false,
    anyPointerFine: true,
    canHover: true,
    prefersReducedMotion: false,
    prefersReducedTransparency: false,
    saveData: false,
    navMem: 8,
    cpuCores: 8,
    dpr: 1,
    screenWidth: 1920,
    screenHeight: 1080,
    rawGpu: "Unknown",
    webglVersion: "WebGL 2.0",
    hasWebGPU: true,
    isFallbackWebGPU: false,
    ...overrides,
  };
}

describe("Hardware Tiering Engine V2 (Dec 2026 — 16 Device Profiles)", () => {
  it("strips (R), (TM), ®, ™ before scoring", () => {
    assert.equal(
      normalizeGpuString("Intel(R) UHD Graphics 770"),
      "intel uhd graphics 770",
    );
    assert.equal(
      normalizeGpuString("Qualcomm(R) Adreno(TM) X1-85 GPU"),
      "qualcomm adreno x1-85 gpu",
    );
  });

  it("classifies 2025-2026 flagship desktop & mobile GPUs into high", () => {
    assert.equal(
      evaluateHardwareProfile(
        makeSignals({
          cpuCores: 16,
          navMem: 8,
          rawGpu: "ANGLE (AMD, AMD Radeon(TM) 8060S Graphics, Direct3D11)",
        }),
      ).bucket,
      "desktop-high",
    );

    assert.equal(
      evaluateHardwareProfile(
        makeSignals({
          cpuCores: 16,
          navMem: 8,
          rawGpu: "ANGLE (AMD, AMD Radeon PRO W7900, Direct3D11)",
        }),
      ).bucket,
      "desktop-high",
    );

    assert.equal(
      evaluateHardwareProfile(
        makeSignals({
          cpuCores: 12,
          navMem: 8,
          rawGpu: "ANGLE (Qualcomm, Qualcomm(R) Adreno(TM) X1-85 GPU, D3D11)",
        }),
      ).bucket,
      "desktop-high",
    );

    assert.equal(
      evaluateHardwareProfile(
        makeSignals({
          cpuCores: 8,
          navMem: 8,
          rawGpu: "ANGLE (Intel, Intel(R) Arc(TM) 140V GPU, Direct3D11)",
        }),
      ).bucket,
      "desktop-high",
    );

    assert.equal(
      evaluateHardwareProfile(
        makeSignals({
          ua: "Mozilla/5.0 (Linux; Android 16; Dimensity 9500) Chrome/142.0",
          pointerCoarse: true,
          hoverNone: true,
          anyPointerFine: false,
          canHover: false,
          cpuCores: 8,
          navMem: 8,
          rawGpu: "Arm Mali-G1-Ultra MC12",
        }),
      ).bucket,
      "touch-high",
    );

    assert.equal(
      evaluateHardwareProfile(
        makeSignals({
          ua: "Mozilla/5.0 (Linux; Android 16; Galaxy S26) Chrome/142.0",
          pointerCoarse: true,
          hoverNone: true,
          anyPointerFine: false,
          canHover: false,
          cpuCores: 8,
          navMem: 8,
          rawGpu: "Samsung Xclipse 960",
        }),
      ).bucket,
      "touch-high",
    );
  });

  it("classifies GTX 1060 3GB + Ryzen 5 2600 as desktop-medium", () => {
    const res = evaluateHardwareProfile(
      makeSignals({
        cpuCores: 12,
        navMem: 8,
        rawGpu: "ANGLE (NVIDIA, NVIDIA GeForce GTX 1060 3GB Direct3D11 vs_5_0 ps_5_0, D3D11)",
      }),
    );
    assert.equal(res.bucket, "desktop-medium");
  });

  it("classifies iPad Pro M4 as touch-high and separates iPhone 17 Pro vs iPhone 11", () => {
    const ipadM4 = evaluateHardwareProfile(
      makeSignals({
        ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15",
        maxTouchPoints: 5,
        pointerCoarse: true,
        hoverNone: true,
        anyPointerFine: false,
        canHover: false,
        navMem: undefined,
        cpuCores: 8,
        dpr: 2,
        screenWidth: 1032,
        screenHeight: 1376,
        rawGpu: "Apple GPU",
        hasWebGPU: true,
      }),
    );
    assert.equal(ipadM4.bucket, "touch-high");

    const iphone17Pro = evaluateHardwareProfile(
      makeSignals({
        ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) Safari/605.1.15",
        maxTouchPoints: 5,
        pointerCoarse: true,
        hoverNone: true,
        anyPointerFine: false,
        canHover: false,
        navMem: undefined,
        cpuCores: 2,
        dpr: 3,
        screenWidth: 402,
        screenHeight: 874,
        rawGpu: "Apple GPU",
        hasWebGPU: true,
      }),
    );
    assert.equal(iphone17Pro.bucket, "touch-high");

    const iphone11 = evaluateHardwareProfile(
      makeSignals({
        ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) Safari/605.1.15",
        maxTouchPoints: 5,
        pointerCoarse: true,
        hoverNone: true,
        anyPointerFine: false,
        canHover: false,
        navMem: undefined,
        cpuCores: 2,
        dpr: 2,
        screenWidth: 414,
        screenHeight: 896,
        rawGpu: "Apple GPU",
        hasWebGPU: false,
      }),
    );
    assert.equal(iphone11.bucket, "touch-medium");
  });

  it("blocks Intel UHD 770, SwiftShader software rasterizer, and Budget Mali-G57 into low; puts Firefox RFP into desktop-medium", () => {
    assert.equal(
      evaluateHardwareProfile(
        makeSignals({
          cpuCores: 16,
          navMem: 8,
          rawGpu: "ANGLE (Intel, Intel(R) UHD Graphics 770 Direct3D11)",
        }),
      ).bucket,
      "desktop-low",
    );

    assert.equal(
      evaluateHardwareProfile(
        makeSignals({
          cpuCores: 8,
          navMem: 8,
          rawGpu: "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))",
        }),
      ).bucket,
      "desktop-low",
    );

    assert.equal(
      evaluateHardwareProfile(
        makeSignals({
          ua: "Mozilla/5.0 (Linux; Android 14; Redmi) Chrome/142.0",
          pointerCoarse: true,
          hoverNone: true,
          anyPointerFine: false,
          canHover: false,
          cpuCores: 8,
          navMem: 4,
          rawGpu: "Mali-G57 MC2",
          hasWebGPU: false,
        }),
      ).bucket,
      "touch-low",
    );

    assert.equal(
      evaluateHardwareProfile(
        makeSignals({
          ua: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:159.0) Gecko/20100101 Firefox/159.0",
          cpuCores: 2,
          navMem: undefined,
          rawGpu: "Mozilla",
          hasWebGPU: false,
        }),
      ).bucket,
      "desktop-medium",
    );
  });
});
