import Header from "@/components/layout/Header";
import Layout from "@/components/layout/Layout";
import RouteChangeHandler from "@/components/RouteChangeHandler";
import PopTransitionOverlay from "@/components/transitions/PopTransitionOverlay";
import Button from "@/components/ui/Button";
import ProductListModal from "@/components/ui/ProductListModal";
import { ProductListProvider } from "@/context/ProductListProvider";
import { useEffectsDebug } from "@/hooks/useEffectsDebug";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useTheodoreMenu } from "@/hooks/useTheodoreMenu";
import { lenis, updateScroll } from "@/lib/lenis";
import { SEO } from "@/seo/SEO";
import { IS_DEBUG_TOOLS_ENABLED } from "@/utils/debugMode";
import { acquireScrollLock } from "@/utils/scrollLock";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React, { createContext, Suspense, useContext, useEffect, useRef, useState } from "react";
import { Route, Routes } from "react-router-dom";

// Lazy-loaded mobile/tablet full-screen menu (0 bytes downloaded on desktop viewports >= 1024px)
const TheodoreMenu = React.lazy(() => import("@/components/layout/TheodoreMenu"));

// DEV/QA-only lazy bundles: completely eliminated (0 bytes JS + CSS) in production builds (`npm run build`)
const DevDebugPanels = IS_DEBUG_TOOLS_ENABLED
  ? React.lazy(() => import("@/components/debug/DevDebugPanels"))
  : null;
const TestSandboxPage = IS_DEBUG_TOOLS_ENABLED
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
  const isCompactNav = useMediaQuery("(max-width: 1023px)");
  const efxFlags = useEffectsDebug();

  const { isMenuOpen, toggleMenu, closeMenu, isMenuActionRef, wasMenuOpenRef } = useTheodoreMenu();

  const scrollYBeforeMenuRef = useRef(0);
  const pathBeforeMenuRef = useRef(window.location.pathname);

  // Ref-counted global scroll-lock when TheodoreMenu is open (safe with ProductListModal & Lenis)
  useEffect(() => {
    if (!isMenuOpen) return;

    scrollYBeforeMenuRef.current = window.scrollY;
    pathBeforeMenuRef.current = window.location.pathname;
    document.body.style.touchAction = "none";
    const releaseLock = acquireScrollLock({ audioMode: "none" });

    return () => {
      document.body.style.touchAction = "";
      releaseLock();
      if (window.location.pathname === pathBeforeMenuRef.current) {
        window.scrollTo(0, scrollYBeforeMenuRef.current);
      }
    };
  }, [isMenuOpen]);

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
    // Prioritize Lenis (3rd arg = true) so window.scrollTo() executes BEFORE GSAP transform writes,
    // eliminating Firefox synchronous FlushPendingNotifications(Layout) inside FrameRequestCallback.
    gsap.ticker.add(ticker, false, true);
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
        {/* ИСПРАВЛЕНИЕ: Хедер рендерится физически только если включен тумблер renderHeader */}
        {efxFlags.renderHeader && <Header isMenuOpen={isMenuOpen} setIsMenuOpen={toggleMenu} />}
        {(isCompactNav || isMenuOpen) && (
          <Suspense fallback={null}>
            <TheodoreMenu isOpen={isMenuOpen} onClose={closeMenu} />
          </Suspense>
        )}
        <ProductListModal />
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="products" element={<ProductsPage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="about-me" element={<AboutMePage />} />
              <Route path="contact" element={<ContactPage />} />
              <Route path="partnership" element={<PartnershipPage />} />
              <Route path="how-to-buy" element={<HowToBuyPage />} />
              {IS_DEBUG_TOOLS_ENABLED && TestSandboxPage && (
                <Route path="test" element={<TestSandboxPage />} />
              )}
              <Route
                path="*"
                element={
                  <div className="flex flex-col items-center justify-center min-h-[100svh] bg-[#03050a] px-6 text-slate-200">
                    <SEO title="Страница не найдена" path="/404" noIndex />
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
            </Route>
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
