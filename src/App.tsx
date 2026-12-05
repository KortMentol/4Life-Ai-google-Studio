import Header from "@/components/layout/Header";
import Layout from "@/components/layout/Layout";
import TheodoreMenu from "@/components/layout/TheodoreMenu";
import RouteChangeHandler from "@/components/RouteChangeHandler";
import PopTransitionOverlay from "@/components/transitions/PopTransitionOverlay";
import Button from "@/components/ui/Button";
import ProductListModal from "@/components/ui/ProductListModal";
import { ProductListProvider } from "@/context/ProductListProvider";
import { useEffectsDebug } from "@/hooks/useEffectsDebug"; // <--- Импорт хука флагов
import { useIsMobile } from "@/hooks/useIsMobile";
import { usePerformanceTier } from "@/hooks/usePerformanceTier";
import { useTheodoreMenu } from "@/hooks/useTheodoreMenu";
import { lenis, updateScroll } from "@/lib/lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React, { createContext, Suspense, useContext, useEffect, useRef, useState } from "react";
import { Route, Routes } from "react-router-dom";

// DEV-only lazy bundles: completely eliminated (0 bytes JS + CSS) in production builds
const DevDebugPanels = import.meta.env.DEV
  ? React.lazy(() => import("@/components/debug/DevDebugPanels"))
  : null;
const TestSandboxPage = import.meta.env.DEV
  ? React.lazy(() => import("@/pages/TestSandboxPage"))
  : null;

// Lazy-loaded pages
import HomePage from "@/pages/HomePage";
const ProductsPage = React.lazy(() => import("@/pages/ProductsPage"));
const AboutPage = React.lazy(() => import("@/pages/AboutPage"));
const AboutMePage = React.lazy(() => import("@/pages/AboutMePage"));
const ContactPage = React.lazy(() => import("@/pages/ContactPage"));
const PartnershipPage = React.lazy(() => import("@/pages/PartnershipPage"));
const HowToBuyPage = React.lazy(() => import("@/pages/HowToBuyPage"));

// Navigation Context
interface NavigationContextType {
  setIsPopping: React.Dispatch<React.SetStateAction<boolean>>;
}

const NavigationContext = createContext<NavigationContextType | null>(null);

export const useNavigation = () => {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error("useNavigation must be used within a NavigationProvider");
  }
  return context;
};

const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isPopping, setIsPopping] = useState(false);

  return (
    <NavigationContext.Provider value={{ setIsPopping }}>
      {children}
      <PopTransitionOverlay isActive={isPopping} />
    </NavigationContext.Provider>
  );
};

function App() {
  const isMobile = useIsMobile();
  const tier = usePerformanceTier();
  const efxFlags = useEffectsDebug(); // <--- Подписка на стор флагов

  const { isMenuOpen, toggleMenu, closeMenu, isMenuActionRef, wasMenuOpenRef } = useTheodoreMenu();

  const scrollYBeforeMenuRef = useRef(0);
  const pathBeforeMenuRef = useRef(window.location.pathname);

  // Sync hardware tier class on <html> so tier-aware CSS rules (e.g. perf-low) stay active
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("perf-low", "perf-medium", "perf-high");
    root.classList.add(`perf-${tier}`);
    return () => {
      root.classList.remove("perf-low", "perf-medium", "perf-high");
    };
  }, [tier]);

  // Скролл-лок при открытом меню с fail-safe cleanup
  useEffect(() => {
    const body = document.body;

    if (isMenuOpen) {
      const scrollY = window.scrollY;
      scrollYBeforeMenuRef.current = scrollY;
      pathBeforeMenuRef.current = window.location.pathname;

      // Блокировка без уничтожения скролл-контейнера
      body.style.overflow = "hidden";
      body.style.touchAction = "none";
      if (!isMobile) lenis?.stop();
    } else {
      body.style.overflow = "";
      body.style.touchAction = "";

      // Восстанавливаем скролл, ТОЛЬКО если мы закрыли меню на ТОЙ ЖЕ странице
      if (window.location.pathname === pathBeforeMenuRef.current) {
        window.scrollTo(0, scrollYBeforeMenuRef.current);
      }
      if (!isMobile) lenis?.start();
    }

    return () => {
      body.style.overflow = "";
      body.style.touchAction = "";
      if (!isMobile) lenis?.start();
    };
  }, [isMenuOpen, isMobile]);

  useEffect(() => {
    window.addEventListener("load", updateScroll);
    window.addEventListener("resize", updateScroll);

    return () => {
      window.removeEventListener("load", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, []);

  // --- ENGINE SYNCHRONIZATION (Lenis + GSAP, только десктоп) ---
  useEffect(() => {
    if (!lenis) return; // На мобильных lenis === null — пропускаем

    const l = lenis;
    l.on("scroll", ScrollTrigger.update);

    const ticker = (time: number) => l.raf(time * 1000);
    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);

    return () => {
      l.off("scroll", ScrollTrigger.update);
      gsap.ticker.remove(ticker);
    };
  }, []);

  return (
    <NavigationProvider>
      <ProductListProvider>
        <RouteChangeHandler isMenuActionRef={isMenuActionRef} wasMenuOpenRef={wasMenuOpenRef} />
        <Suspense fallback={null}>
          {/* ИСПРАВЛЕНИЕ: Хедер рендерится физически только если включен тумблер renderHeader */}
          {efxFlags.renderHeader && <Header isMenuOpen={isMenuOpen} setIsMenuOpen={toggleMenu} />}
          <TheodoreMenu isOpen={isMenuOpen} onClose={closeMenu} />
          <ProductListModal />
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="products" element={<ProductsPage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="about-me" element={<AboutMePage />} />
              <Route path="contact" element={<ContactPage />} />
              <Route path="partnership" element={<PartnershipPage />} />
              <Route path="how-to-buy" element={<HowToBuyPage />} />
              {import.meta.env.DEV && TestSandboxPage && (
                <Route path="test" element={<TestSandboxPage />} />
              )}
            </Route>
            <Route
              path="*"
              element={
                <div className="flex flex-col items-center justify-center min-h-[100svh] bg-[#03050a] px-6 text-slate-200">
                  <div className="max-w-lg w-full border-y border-white/[0.1] py-12 text-center space-y-6">
                    <span className="typography-label text-cyan-400 block">Ошибка навигации</span>
                    <h1 className="typography-display text-white leading-none tabular-nums">404</h1>
                    <p className="typography-lead text-slate-400">
                      Страница не найдена. Возможно, ссылка устарела или в адресе допущена опечатка.
                    </p>
                    <div className="pt-2">
                      <Button to="/" variant="primary" size="md">
                        Вернуться на главную
                      </Button>
                    </div>
                  </div>
                </div>
              }
            />
          </Routes>
        </Suspense>
        {DevDebugPanels && (
          <Suspense fallback={null}>
            <DevDebugPanels isMobile={isMobile} />
          </Suspense>
        )}
      </ProductListProvider>
    </NavigationProvider>
  );
}

export default App;
