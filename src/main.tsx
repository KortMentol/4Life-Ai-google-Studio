// 1. Base Tailwind 3.4 layers & theme CSS MUST be imported first before any React components
import "./styles/base/base.css";
import "./styles/base/animations.css";
import "./styles/base/fixes.css";
import "./styles/base/modern-design.css";
import "./styles/globals.css";

// 2. Self-hosted local fonts (zero external Google Fonts dependency)
import "@fontsource-variable/manrope";
import "@fontsource-variable/syne";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/cormorant-garamond/600-italic.css";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, createRoutesFromElements, Route, RouterProvider } from "react-router-dom";
import App from "./App";
import { AppErrorBoundary, RouteErrorFallback } from "./components/ui/ErrorBoundary";
import { FluidProvider } from "./context/FluidProvider";
import { TransitionProvider } from "./context/TransitionProvider";
import { runHomeColdBootWarmup, scheduleSecondaryRoutePrefetch } from "./utils/coldBootWarmup";

gsap.registerPlugin(ScrollTrigger);

if (typeof window !== "undefined") {
  window.ScrollTrigger = ScrollTrigger;
}

declare global {
  interface Window {
    __appMounted?: boolean;
    __homeWarmupReady?: boolean;
    __preloaderFinished?: boolean;
    ScrollTrigger?: typeof ScrollTrigger;
  }
}

if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
  try {
    window.history.scrollRestoration = "manual";
  } catch {
    /* silent */
  }
}

const initApp = () => {
  const rootElement = document.getElementById("root");
  if (!rootElement) {
    console.error("Root element not found");
    return;
  }

  const router = createBrowserRouter(
    createRoutesFromElements(
      <Route
        path="*"
        errorElement={<RouteErrorFallback />}
        element={
          <AppErrorBoundary>
            <FluidProvider>
              <TransitionProvider>
                <App />
              </TransitionProvider>
            </FluidProvider>
          </AppErrorBoundary>
        }
      />,
    ),
    {
      future: {
        v7_relativeSplatPath: true,
      },
    },
  );

  ReactDOM.createRoot(rootElement).render(
    <RouterProvider router={router} future={{ v7_startTransition: true }} />,
  );

  window.__appMounted = true;
  window.dispatchEvent(new CustomEvent("app-mounted"));

  // Cooperative multi-tier HomePage warm-up under the fullscreen preloader (chunks + off-main-thread img.decode)
  void runHomeColdBootWarmup();

  // Defer secondary page chunks strictly until AFTER preloader outro begins (skipped on Save-Data)
  scheduleSecondaryRoutePrefetch();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
