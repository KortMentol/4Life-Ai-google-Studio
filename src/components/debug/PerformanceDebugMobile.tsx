/**
 * @module components/debug/PerformanceDebugMobile
 * @description Высокопроизводительный сенсорный оверлей мониторинга FPS, FT и аппаратных характеристик (DEV).
 * Все иконки строго импортируются из единого пульта @/utils/icons.
 *
 * @author Kort
 * @version 5.2.1
 */

import {
  DeviceSpecs,
  PerformanceTier,
  calculatePerformanceScore,
  detectDeviceSpecs,
} from "@/utils/devicePerformance/devicePerformance";
import { effectsDebugStore, getTierOverride } from "@/utils/effectsDebug/effectsDebugStore";
import { Icons } from "@/utils/icons";
import React, { useCallback, useEffect, useRef, useState } from "react";
import styles from "./PerformanceDebugMobile.module.css";

const PerformanceDebugMobile: React.FC = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [isCompact, setIsCompact] = useState(true);
  const [staticScore, setStaticScore] = useState(0);
  const [hardwareTier, setHardwareTier] = useState<PerformanceTier>("medium");
  const [tier, setTier] = useState<PerformanceTier>("medium");
  const [deviceSpecs, setDeviceSpecs] = useState<DeviceSpecs>({
    ram: "Unknown",
    cpuCores: 0,
    cpuFrequency: "Unknown",
    gpu: "Unknown",
    webglVersion: "Unknown",
    screenResolution: "Unknown",
    pixelRatio: 1,
    touchSupport: false,
    connectionType: "Unknown",
  });

  const isPhysicalMobile = React.useMemo(() => {
    if (typeof navigator === "undefined") return false;
    return /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }, []);

  const fpsTextRef = useRef<HTMLSpanElement>(null);
  const ftTextRef = useRef<HTMLSpanElement>(null);
  const compactFpsTextRef = useRef<HTMLSpanElement>(null);
  const compactFtTextRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let animationId = 0;
    let lastTime = performance.now();
    let lastFrameTime = performance.now();
    const frameTimeHistory: number[] = [];
    let detectedHwTier: PerformanceTier = "medium";

    try {
      const specs = detectDeviceSpecs();
      setDeviceSpecs(specs);
      const { score, tier: hwTier } = calculatePerformanceScore(specs);
      detectedHwTier = hwTier;
      setStaticScore(score);
      setHardwareTier(hwTier);

      const override = getTierOverride();
      const finalTier: PerformanceTier = override !== "current" ? override : hwTier;
      setTier(finalTier);
    } catch {
      // Ignore probe failure in restricted environments
    }

    const unsubscribe = effectsDebugStore.subscribe((flags) => {
      const override = flags.tierOverride;
      setTier(override !== "current" ? override : detectedHwTier);
    });

    const performanceLoop = () => {
      if (document.hidden) {
        animationId = 0;
        return;
      }

      const currentTime = performance.now();
      const deltaTime = currentTime - lastFrameTime;
      if (deltaTime > 0 && deltaTime < 500) {
        frameTimeHistory.push(deltaTime);
        if (frameTimeHistory.length > 10) frameTimeHistory.shift();
      }

      if (currentTime - lastTime >= 500 && frameTimeHistory.length > 0) {
        const avgFrameTime = frameTimeHistory.reduce((a, b) => a + b, 0) / frameTimeHistory.length;
        const calculatedFps = Math.round(1000 / Math.max(1, avgFrameTime));
        const calculatedFt = Math.round(avgFrameTime * 100) / 100;

        if (fpsTextRef.current) {
          fpsTextRef.current.textContent = String(calculatedFps);
          fpsTextRef.current.className = `${styles.metricValue} ${calculatedFps >= 50 ? styles.valueGood : calculatedFps >= 30 ? styles.valueWarning : styles.valueBad}`;
        }
        if (compactFpsTextRef.current) {
          compactFpsTextRef.current.textContent = String(calculatedFps);
          compactFpsTextRef.current.className = `${calculatedFps >= 50 ? styles.valueGood : calculatedFps >= 30 ? styles.valueWarning : styles.valueBad}`;
        }
        if (ftTextRef.current) ftTextRef.current.textContent = `${calculatedFt}ms`;
        if (compactFtTextRef.current) compactFtTextRef.current.textContent = `${calculatedFt}ms`;

        lastTime = currentTime;
      }
      lastFrameTime = currentTime;
      animationId = requestAnimationFrame(performanceLoop);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (animationId) {
          cancelAnimationFrame(animationId);
          animationId = 0;
        }
      } else if (animationId === 0) {
        const now = performance.now();
        lastTime = now;
        lastFrameTime = now;
        frameTimeHistory.length = 0;
        animationId = requestAnimationFrame(performanceLoop);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    if (!document.hidden) {
      animationId = requestAnimationFrame(performanceLoop);
    }

    return () => {
      unsubscribe();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, []);

  const toggleCompactMode = useCallback(() => {
    setIsCompact((prev) => !prev);
    window.dispatchEvent(
      new CustomEvent("mobile-debug-layout-change", { detail: { isCompact: !isCompact, panel: "perf" } }),
    );
  }, [isCompact]);

  const getScoreColor = (score: number) => {
    if (score >= 75) return styles.valueGood;
    if (score >= 40) return styles.valueWarning;
    return styles.valueBad;
  };

  if (!isVisible) return null;

  return (
    <div
      className={`${styles.debugContainer} ${isCompact ? styles.containerCompact : ""}`}
      style={{
        zIndex: 99999,
        transform: isCompact ? `translateY(calc(100% - 46px))` : "translateY(0)",
      }}
    >
      <div className={styles.debugHeader} onClick={toggleCompactMode} role="button" tabIndex={0}>
        {isCompact ? (
          <>
            <div className={styles.headerMetrics}>
              <div className={styles.headerTitle}>
                <Icons.Bug size={13} />
                <span>
                  Perf ({isPhysicalMobile ? "Touch" : "PC"} · {hardwareTier.toUpperCase()})
                </span>
              </div>
              <div className={styles.metricItemCompact} style={{ marginLeft: "auto" }}>
                <span className={styles.label}>FPS:</span>
                <span ref={compactFpsTextRef} className={styles.valueGood}>
                  --
                </span>
              </div>
              <div className={styles.metricItemCompact}>
                <span className={styles.label}>Frame:</span>
                <span ref={compactFtTextRef}>--ms</span>
              </div>
            </div>
            <div className={styles.headerActions}>
              <button
                type="button"
                aria-label="Expand Performance Debug"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCompactMode();
                }}
              >
                <Icons.ChevronUp size={16} />
              </button>
              <button
                type="button"
                aria-label="Close Performance Debug"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsVisible(false);
                }}
              >
                <Icons.X size={16} />
              </button>
            </div>
          </>
        ) : (
          <>
            <div className={styles.headerTitle} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Icons.Bug size={14} />
              <span>Performance Debug ({isPhysicalMobile ? "Touch" : "PC"})</span>
            </div>
            <div className={styles.headerActions}>
              <button
                type="button"
                aria-label="Collapse Performance Debug"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCompactMode();
                }}
              >
                <Icons.ChevronDown size={16} />
              </button>
              <button
                type="button"
                aria-label="Close Performance Debug"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsVisible(false);
                }}
              >
                <Icons.X size={16} />
              </button>
            </div>
          </>
        )}
      </div>

      {!isCompact && (
        <div className={styles.debugBody}>
          <div className={styles.metricsGrid}>
            <div className={styles.metricItem}>
              <div className={styles.metricIcon}>
                <Icons.Gauge size={14} />
              </div>
              <span className={styles.metricLabel}>FPS</span>
              <span ref={fpsTextRef} className={`${styles.metricValue} ${styles.valueGood}`}>
                --
              </span>
            </div>
            <div className={styles.metricItem}>
              <div className={styles.metricIcon}>
                <Icons.Clock size={14} />
              </div>
              <span className={styles.metricLabel}>Frame</span>
              <span ref={ftTextRef} className={styles.metricValue}>
                --ms
              </span>
            </div>
            <div className={styles.metricItem} style={{ gridColumn: "span 2" }}>
              <div className={styles.metricIcon}>
                <Icons.Star size={14} />
              </div>
              <span className={styles.metricLabel}>Score</span>
              <span className={`${styles.metricValue} ${getScoreColor(staticScore)}`}>
                {staticScore} · HW {hardwareTier.toUpperCase()}
                {tier !== hardwareTier ? ` → ${tier.toUpperCase()}` : ""}
              </span>
            </div>
          </div>

          <div className={styles.sectionDivider} />

          <div className={styles.deviceInfoSection}>
            <div className={styles.infoRow}>
              <div className={styles.infoIcon}>
                <Icons.HardDrive size={14} />
              </div>
              <strong>RAM:</strong>
              <span className={styles.infoValue}>{deviceSpecs.ram}</span>
            </div>
            <div className={styles.infoRow}>
              <div className={styles.infoIcon}>
                <Icons.Cpu size={14} />
              </div>
              <strong>CPU:</strong>
              <span className={styles.infoValue}>{deviceSpecs.cpuCores} cores</span>
            </div>
            <div className={styles.infoRow}>
              <div className={styles.infoIcon}>
                <Icons.PieChart size={14} />
              </div>
              <strong>GPU:</strong>
              <span className={styles.infoValue}>{deviceSpecs.gpu}</span>
            </div>
            <div className={styles.infoRow}>
              <div className={styles.infoIcon}>
                <Icons.Zap size={14} />
              </div>
              <strong>WebGL:</strong>
              <span className={styles.infoValue}>{deviceSpecs.webglVersion}</span>
            </div>
            <div className={styles.infoRow}>
              <div className={styles.infoIcon}>
                <Icons.Smartphone size={14} />
              </div>
              <strong>Touch:</strong>
              <span className={styles.infoValue}>{deviceSpecs.touchSupport ? "Yes" : "No"}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default React.memo(PerformanceDebugMobile);
