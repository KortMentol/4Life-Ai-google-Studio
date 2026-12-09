/**
 * @module components/debug/PerformanceDebug
 * @description Настольная плавающая панель для мониторинга FPS, FT и аппаратных характеристик (DEV).
 * Все иконки строго импортируются из единого пульта @/utils/icons.
 *
 * @author Kort
 * @version 5.1.1
 */

import {
  DeviceSpecs,
  PerformanceTier,
  calculatePerformanceScore,
  detectDeviceSpecs,
} from "@/utils/devicePerformance/devicePerformance";
import { effectsDebugStore, getTierOverride } from "@/utils/effectsDebug/effectsDebugStore";
import { Icons } from "@/utils/icons";
import React, { useEffect, useState } from "react";
import styles from "./PerformanceDebug.module.css";

const TIER_SHORT_LABEL: Record<PerformanceTier, string> = {
  low: "LOW",
  medium: "MID",
  high: "HIGH",
};

const TIER_FULL_LABEL: Record<PerformanceTier, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

const PerformanceDebug: React.FC = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [isCompact, setIsCompact] = useState(true);
  const [showInfo, setShowInfo] = useState(false);
  const [staticScore, setStaticScore] = useState(0);
  const [hardwareTier, setHardwareTier] = useState<PerformanceTier>("medium");
  const [tier, setTier] = useState<PerformanceTier>("medium");
  const [isOverridden, setIsOverridden] = useState(false);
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

  const fpsTextRef = React.useRef<HTMLSpanElement>(null);
  const ftTextRef = React.useRef<HTMLSpanElement>(null);
  const compactFpsTextRef = React.useRef<HTMLSpanElement>(null);
  const compactFtTextRef = React.useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let detectedHwTier: PerformanceTier = "medium";
    try {
      const specs = detectDeviceSpecs();
      setDeviceSpecs(specs);

      const { score, tier: hwTier } = calculatePerformanceScore(specs);
      detectedHwTier = hwTier;
      setStaticScore(score);
      setHardwareTier(hwTier);

      const override = getTierOverride();
      const hasOverride = override !== "current" && override !== hwTier;
      setIsOverridden(hasOverride);
      setTier(override !== "current" ? override : hwTier);
    } catch {
      // Ignore probe failure in restricted environments
    }

    const unsubscribe = effectsDebugStore.subscribe((flags) => {
      const override = flags.tierOverride;
      const nextTier: PerformanceTier = override !== "current" ? override : detectedHwTier;
      setTier(nextTier);
      setIsOverridden(override !== "current" && override !== detectedHwTier);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    let animationId: number | null = null;
    let lastTime = performance.now();
    let lastFrameTime = performance.now();
    const frameTimeHistory: number[] = [];

    const stopLoop = () => {
      if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
      }
    };

    const performanceLoop = () => {
      if (document.hidden) {
        animationId = null;
        return;
      }

      const currentTime = performance.now();
      const deltaTime = currentTime - lastFrameTime;
      frameTimeHistory.push(deltaTime);
      if (frameTimeHistory.length > 10) frameTimeHistory.shift();

      if (currentTime - lastTime >= 500) {
        const avgFrameTime = frameTimeHistory.reduce((a, b) => a + b, 0) / frameTimeHistory.length;
        const calculatedFps = Math.round(1000 / Math.max(1, avgFrameTime));
        const calculatedFt = Math.round(avgFrameTime * 100) / 100;

        if (fpsTextRef.current) fpsTextRef.current.textContent = String(calculatedFps);
        if (compactFpsTextRef.current) compactFpsTextRef.current.textContent = String(calculatedFps);
        if (ftTextRef.current) ftTextRef.current.textContent = `${calculatedFt}ms`;
        if (compactFtTextRef.current) compactFtTextRef.current.textContent = `${calculatedFt}ms`;

        lastTime = currentTime;
      }

      lastFrameTime = currentTime;
      animationId = requestAnimationFrame(performanceLoop);
    };

    const startLoop = () => {
      if (document.hidden || animationId !== null) return;
      lastTime = performance.now();
      lastFrameTime = lastTime;
      frameTimeHistory.length = 0;
      animationId = requestAnimationFrame(performanceLoop);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    startLoop();
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      stopLoop();
    };
  }, [isVisible]);

  const dragRef = React.useRef<HTMLDivElement>(null);
  const startPos = React.useRef({ x: 0, y: 0 });
  const isDragging = React.useRef(false);
  const elementPos = React.useRef({ x: 0, y: 0 });
  const wasDragging = React.useRef(false);
  const hasDragged = React.useRef(false);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    const element = dragRef.current;
    if (!element) return;

    const clientX = "touches" in e ? e.touches[0]?.clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0]?.clientY : e.clientY;

    if (clientX === undefined || clientY === undefined) return;

    const rect = element.getBoundingClientRect();

    startPos.current = { x: clientX, y: clientY };
    elementPos.current = { x: rect.left, y: rect.top };

    isDragging.current = true;
    hasDragged.current = false;

    element.classList.add("dragging");

    element.style.position = "fixed";
    element.style.left = `${rect.left}px`;
    element.style.top = `${rect.top}px`;
    element.style.right = "auto";
    element.style.transform = "none";

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("touchmove", handleMouseMove, { passive: false });
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("touchend", handleMouseUp);

    e.preventDefault();
    e.stopPropagation();
  };

  const handleMouseMove = React.useCallback((e: MouseEvent | TouchEvent) => {
    if (!isDragging.current) return;

    hasDragged.current = true;

    const element = dragRef.current;
    if (!element) return;

    const clientX = "touches" in e ? e.touches[0]?.clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0]?.clientY : e.clientY;

    if (clientX === undefined || clientY === undefined) return;

    const deltaX = clientX - startPos.current.x;
    const deltaY = clientY - startPos.current.y;

    const newX = elementPos.current.x + deltaX;
    const newY = elementPos.current.y + deltaY;

    element.style.position = "fixed";
    element.style.left = `${newX}px`;
    element.style.top = `${newY}px`;
    element.style.right = "auto";
    element.style.transform = "none";

    startPos.current = { x: clientX, y: clientY };
    elementPos.current = { x: newX, y: newY };
  }, []);

  const handleMouseUp = React.useCallback(
    (e: MouseEvent | TouchEvent) => {
      if (!isDragging.current) return;

      const element = dragRef.current;
      if (element) {
        element.classList.remove("dragging");

        const rect = element.getBoundingClientRect();
        elementPos.current = { x: rect.left, y: rect.top };
      }

      if (hasDragged.current) {
        wasDragging.current = true;
        setTimeout(() => {
          wasDragging.current = false;
        }, 0);
      }

      isDragging.current = false;

      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("touchmove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("touchend", handleMouseUp);

      e.preventDefault();
      e.stopPropagation();
    },
    [handleMouseMove],
  );

  React.useEffect(() => {
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("touchmove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("touchend", handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  React.useEffect(() => {
    const element = dragRef.current;
    if (element) {
      element.style.position = "fixed";
      element.style.top = "84px";
      element.style.right = "16px";
    }
  }, []);

  const toggleCompactMode = (e: React.MouseEvent) => {
    if (wasDragging.current) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    setIsCompact((prev) => !prev);
  };

  const getScoreColor = (score: number) => {
    return score >= 78 ? styles.valueGood : score >= 52 ? styles.valueWarning : styles.valueBad;
  };

  const getTierBadgeClass = (t: PerformanceTier) => {
    if (t === "high") return styles.tierHigh;
    if (t === "medium") return styles.tierMedium;
    return styles.tierLow;
  };

  const getTierValueColor = (t: PerformanceTier) => {
    if (t === "high") return styles.valueGood;
    if (t === "medium") return styles.valueWarning;
    return styles.valueBad;
  };

  if (!isVisible) return null;
  return (
    <div
      ref={dragRef}
      data-testid="perf-debug-panel"
      data-hardware-tier={hardwareTier}
      data-active-tier={tier}
      className={`${styles.debugContainer} ${isCompact ? styles.compactMode : ""}`}
      aria-expanded={!isCompact}
    >
      {/* Header */}
      <div
        className={styles.debugHeader}
        onMouseDown={handleMouseDown}
        onTouchStart={handleMouseDown}
        onClick={toggleCompactMode}
      >
        <div className={styles.headerLeft}>
          <Icons.Move size={12} style={{ color: "rgba(255, 255, 255, 0.45)", cursor: "move", flexShrink: 0 }} />
          {!isCompact && (
            <Icons.Gauge size={13} style={{ color: "rgba(255, 255, 255, 0.5)", flexShrink: 0 }} />
          )}
          <span className={styles.headerTitle}>{isCompact ? "Perf" : "Perf Debug"}</span>
          <span
            data-testid="perf-debug-tier-badge"
            className={`${styles.tierBadge} ${getTierBadgeClass(hardwareTier)}`}
            title={
              isOverridden
                ? `Hardware Tier: ${TIER_FULL_LABEL[hardwareTier]} (Score ${staticScore}) · Override active: ${TIER_FULL_LABEL[tier]}`
                : `Detected Hardware Tier: ${TIER_FULL_LABEL[hardwareTier]} (Score ${staticScore})`
            }
          >
            {TIER_SHORT_LABEL[hardwareTier]}
          </span>
          {!isCompact && isOverridden && (
            <span
              data-testid="perf-debug-override-badge"
              className={styles.overrideTag}
              title={`Testing override from Effects Debug: ${TIER_FULL_LABEL[tier]}`}
            >
              → {TIER_SHORT_LABEL[tier]}
            </span>
          )}
        </div>

        {isCompact && (
          <div className={styles.compactMetrics}>
            <span style={{ display: "flex", gap: "0.2rem", alignItems: "baseline" }}>
              <span style={{ color: "rgba(255, 255, 255, 0.6)" }}>FPS:</span>
              <span
                ref={compactFpsTextRef}
                className={styles.valueGood}
                style={{
                  fontVariantNumeric: "tabular-nums",
                  minWidth: "24px",
                  textAlign: "right",
                  display: "inline-block",
                }}
              >
                --
              </span>
            </span>
            <span style={{ display: "flex", gap: "0.2rem", alignItems: "baseline" }}>
              <span style={{ color: "rgba(255, 255, 255, 0.6)" }}>FT:</span>
              <span
                ref={compactFtTextRef}
                style={{
                  fontVariantNumeric: "tabular-nums",
                  minWidth: "36px",
                  textAlign: "right",
                  display: "inline-block",
                }}
              >
                --ms
              </span>
            </span>
          </div>
        )}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.2rem",
            marginLeft: isCompact ? "0" : "auto",
          }}
        >
          {!isCompact && (
            <button
              type="button"
              aria-label="Show performance metrics info"
              className={styles.iconBtn}
              onClick={(e) => {
                e.stopPropagation();
                setShowInfo((p) => !p);
              }}
              title="Show info"
            >
              <Icons.Info size={14} />
            </button>
          )}
          <button
            type="button"
            aria-label={isCompact ? "Expand Performance Debug" : "Collapse Performance Debug"}
            className={styles.iconBtn}
            onClick={(e) => {
              e.stopPropagation();
              setIsCompact((p) => !p);
            }}
            title={isCompact ? "Expand" : "Collapse"}
          >
            {isCompact ? <Icons.ChevronDown size={14} /> : <Icons.ChevronUp size={14} />}
          </button>
          <button
            type="button"
            aria-label="Close Performance Debug"
            className={styles.iconBtn}
            onClick={(e) => {
              e.stopPropagation();
              setIsVisible(false);
            }}
            title="Close debugger"
          >
            <Icons.X size={14} />
          </button>
        </div>
      </div>

      {/* Body */}
      {!isCompact && (
        <div className={styles.debugBody}>
          {/* Info Popover */}
          {showInfo && (
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                position: "absolute",
                top: "40px",
                right: "10px",
                left: "10px",
                background: "#0b0f19",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "8px",
                padding: "12px",
                zIndex: 100,
                boxShadow: "0 10px 25px rgba(0,0,0,0.5)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "8px",
                }}
              >
                <h4
                  style={{
                    fontSize: "0.75rem",
                    color: "#4ade80",
                    margin: 0,
                  }}
                >
                  Metrics Explained
                </h4>
                <button
                  style={{
                    background: "none",
                    border: "none",
                    color: "#ef4444",
                    cursor: "pointer",
                    fontSize: "1rem",
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowInfo(false);
                  }}
                >
                  ✕
                </button>
              </div>
              <p
                style={{
                  fontSize: "0.65rem",
                  color: "rgba(255, 255, 255, 0.7)",
                  margin: "4px 0",
                }}
              >
                <strong>Icons.Gauge:</strong> Frames Per Second. Higher is smoother.
              </p>
              <p
                style={{
                  fontSize: "0.65rem",
                  color: "rgba(255, 255, 255, 0.7)",
                  margin: "4px 0",
                }}
              >
                <strong>Icons.Clock:</strong> Frame Time (ms). Lower is faster.
              </p>
              <p
                style={{
                  fontSize: "0.65rem",
                  color: "rgba(255, 255, 255, 0.7)",
                  margin: "4px 0",
                }}
              >
                <strong>Icons.Star:</strong> Static hardware performance rating.
              </p>
            </div>
          )}

          {/* Metrics Grid */}
          <div className={styles.metricsGrid}>
            <div className={styles.metricItem} title="Frames Per Second">
              <div className={styles.metricIcon}>
                <Icons.Gauge size={16} />
              </div>
              <span className={styles.metricLabel}>FPS</span>
              <span ref={fpsTextRef} className={`${styles.metricValue} ${styles.valueGood}`}>
                --
              </span>
            </div>
            <div className={styles.metricItem} title="Frame Time">
              <div className={styles.metricIcon}>
                <Icons.Clock size={16} />
              </div>
              <span className={styles.metricLabel}>Frame</span>
              <span ref={ftTextRef} className={styles.metricValue}>
                --ms
              </span>
            </div>
            <div className={styles.metricItem} title={`Hardware Score: ${staticScore} (${hardwareTier.toUpperCase()})`}>
              <div className={styles.metricIcon}>
                <Icons.Star size={16} />
              </div>
              <span className={styles.metricLabel}>Score</span>
              <span className={`${styles.metricValue} ${getScoreColor(staticScore)}`}>{staticScore}</span>
            </div>
          </div>

          <div className={styles.sectionDivider} />

          {/* Device Info */}
          <div className={styles.deviceInfoSection}>
            <div className={styles.infoRow} title={`RAM: ${deviceSpecs.ram}`}>
              <strong>
                <Icons.HardDrive size={12} className={styles.infoIcon} />
                RAM
              </strong>
              <span className={styles.infoValue}>{deviceSpecs.ram}</span>
            </div>
            <div className={styles.infoRow} title={`CPU: ${deviceSpecs.cpuCores} cores`}>
              <strong>
                <Icons.Cpu size={12} className={styles.infoIcon} />
                CPU
              </strong>
              <span className={styles.infoValue}>{deviceSpecs.cpuCores} cores</span>
            </div>
            <div className={styles.infoRow} title={`GPU: ${deviceSpecs.gpu}`}>
              <strong>
                <Icons.PieChart size={12} className={styles.infoIcon} />
                GPU
              </strong>
              <span className={styles.infoValue}>{deviceSpecs.gpu}</span>
            </div>
            <div className={styles.infoRow} title={`WebGL: ${deviceSpecs.webglVersion}`}>
              <strong>
                <Icons.Zap size={12} className={styles.infoIcon} />
                WebGL
              </strong>
              <span className={styles.infoValue}>{deviceSpecs.webglVersion}</span>
            </div>
            <div className={styles.infoRow} title={`Touch: ${deviceSpecs.touchSupport ? "Yes" : "No"}`}>
              <strong>
                <Icons.Smartphone size={12} className={styles.infoIcon} />
                Touch
              </strong>
              <span className={styles.infoValue}>{deviceSpecs.touchSupport ? "Yes" : "No"}</span>
            </div>
            <div
              className={styles.infoRow}
              data-testid="perf-debug-tier-tile"
              title={
                isOverridden
                  ? `Real Hardware Tier: ${TIER_FULL_LABEL[hardwareTier]} (Score ${staticScore}) · Test Override: ${TIER_FULL_LABEL[tier]}`
                  : `Real Hardware Tier: ${TIER_FULL_LABEL[hardwareTier]} (Score ${staticScore})`
              }
            >
              <strong>
                <Icons.Layers size={12} className={styles.infoIcon} />
                HW Tier
              </strong>
              <span className={`${styles.infoValue} ${getTierValueColor(hardwareTier)}`}>
                {TIER_FULL_LABEL[hardwareTier]}
              </span>
              {isOverridden && (
                <span className={styles.overrideSubline}>
                  Test: {TIER_FULL_LABEL[tier]}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PerformanceDebug;
