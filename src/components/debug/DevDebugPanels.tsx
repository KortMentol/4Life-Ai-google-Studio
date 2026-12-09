import { useTransition } from "@/context";
import { Icons } from "@/utils/icons";
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import EffectsDebugMobile from "./EffectsDebugMobile";
import EffectsDebugPanel from "./EffectsDebugPanel";
import PerformanceDebug from "./PerformanceDebug";
import PerformanceDebugMobile from "./PerformanceDebugMobile";

interface DevDebugPanelsProps {
  isMobile: boolean;
}

const TestLabLauncher: React.FC<{ isMobile: boolean }> = ({ isMobile }) => {
  const location = useLocation();
  const { transitionTo } = useTransition();
  const [isLauncherVisible, setIsLauncherVisible] = useState(true);
  const lastNonTestPathRef = useRef<string>("/");

  const isOnTestPage = location.pathname === "/test";

  useEffect(() => {
    if (location.pathname !== "/test") {
      lastNonTestPathRef.current = location.pathname + location.search;
    }
  }, [location.pathname, location.search]);

  if (!isLauncherVisible) return null;

  const handleToggleLab = () => {
    if (isOnTestPage) {
      transitionTo(lastNonTestPathRef.current || "/");
    } else {
      transitionTo("/test");
    }
  };

  return (
    <div
      className={
        isMobile
          ? "fixed top-[74px] right-3 z-[99997] flex items-center"
          : "fixed top-[170px] right-4 z-[99997] flex items-center"
      }
      style={{
        backgroundColor: "#0f172a",
        border: isOnTestPage ? "1px solid rgba(34, 211, 238, 0.55)" : "1px solid rgba(34, 211, 238, 0.28)",
        borderRadius: "9999px",
        boxShadow: "0 8px 24px rgba(0, 0, 0, 0.45)",
      }}
    >
      <button
        type="button"
        onClick={handleToggleLab}
        aria-label={isOnTestPage ? "Вернуться из полигона /test" : "Открыть полигон /test"}
        className="flex items-center gap-1.5 pl-3 pr-2 py-1.5 text-[11px] font-medium text-slate-100 hover:text-cyan-200 transition-colors cursor-pointer select-none"
      >
        <Icons.FlaskConical className="w-[13px] h-[13px] text-[#22d3ee] shrink-0" />
        <span className="typography-mono tracking-tight">{isOnTestPage ? "← Return" : "Lab /test"}</span>
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsLauncherVisible(false);
        }}
        aria-label="Скрыть кнопку Lab /test до перезагрузки"
        title="Скрыть до перезагрузки"
        className="flex items-center justify-center pr-2.5 pl-1 py-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
      >
        <Icons.X className="w-3 h-3" />
      </button>
    </div>
  );
};

const DevDebugPanels: React.FC<DevDebugPanelsProps> = ({ isMobile }) => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(() =>
    typeof document !== "undefined" ? document.body.classList.contains("modal-open") : false,
  );

  useEffect(() => {
    const syncModalState = (e: Event) => {
      const detail = (e as CustomEvent<{ isOpen?: boolean }>).detail;
      if (typeof detail?.isOpen === "boolean") {
        setIsModalOpen(detail.isOpen);
      } else {
        setIsModalOpen(document.body.classList.contains("modal-open"));
      }
    };
    window.addEventListener("modal-state-change", syncModalState);
    return () => window.removeEventListener("modal-state-change", syncModalState);
  }, []);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div style={isModalOpen ? { display: "none" } : undefined}>
      {isMobile ? (
        <>
          <PerformanceDebugMobile />
          <EffectsDebugMobile />
          <TestLabLauncher isMobile={true} />
        </>
      ) : (
        <>
          <PerformanceDebug />
          <EffectsDebugPanel />
          <TestLabLauncher isMobile={false} />
        </>
      )}
    </div>,
    document.body,
  );
};

export default DevDebugPanels;
