# 4LIFE BIOPHYSICS — CURATED CORE CONTEXT PACK FOR PLAYGROUND

> Contains 100% of active configs, strict TS rules, Tailwind theme, routing, ErrorBoundary, layout shell, global CSS/typography, 6-bucket hardware engine, hooks, WAAPI GPU WaveTransition, coldBootWarmup, UI primitives, icon registry, siteConfig, economics, types, full repo tree, asset paths, and the live 2026+ Section 4 event-driven OGL Zoom-Parallax Portal reference.

================================================================================
# SECTION: 01-config-and-routing
================================================================================

## FILE: `config/typescript/tsconfig.base.json`

```json
{
  /**
   * @description Этот файл содержит базовые настройки компилятора TypeScript для всего проекта.
   * Другие файлы tsconfig.json в проекте (например, для Vite или Vitest) наследуют эти опции,
   * чтобы обеспечить консистентность правил компиляции и статического анализа.
   */
  "compilerOptions": {
    /* ================================================================================================== */
    /* =============================== БАЗОВАЯ НАСТРОЙКА (СБОРКА И МОДУЛИ) =============================== */
    /* ================================================================================================== */

    "target": "ES2020",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",

    /* ================================================================================================== */
    /* =================================== ИНТЕГРАЦИЯ СО СРЕДОЙ =================================== */
    /* ================================================================================================== */

    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "noEmit": true,
    "skipLibCheck": true,

    /* ================================================================================================== */
    /* =================================== СТРОГОСТЬ И БЕЗОПАСНОСТЬ =================================== */
    /* ================================================================================================== */

    "strict": true,
    "noImplicitAny": true,
    "noImplicitThis": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictPropertyInitialization": true,
    "noUncheckedIndexedAccess": true,
    "forceConsistentCasingInFileNames": true,

    /* ================================================================================================== */
    /* ========================================= КАЧЕСТВО КОДА ========================================= */
    /* ================================================================================================== */

    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noImplicitReturns": true,
    "moduleDetection": "force"
  }
}
```

## FILE: `index.html`

```html
<!-- index.html -->
<!doctype html>
<html class="dark" lang="ru" style="background-color: #03050a">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#03050a" />
    <title>4Life с Александром Тощевым — Трансфер Фактор в России</title>
    <meta
      name="description"
      content="Независимый дистрибьютор 4Life Research Александр Тощев (ID 12299550). Оригинальные комплексы Трансфер Фактор со склада в Москве (РЦ 67) по партнёрской цене −25% от 1 упаковки с доставкой по России."
    />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="4Life Biophysics — Александр Тощев" />
    <meta property="og:url" content="https://4life-toshchev.ru/" />
    <meta property="og:title" content="4Life с Александром Тощевым — Трансфер Фактор в России" />
    <meta
      property="og:description"
      content="Независимый дистрибьютор 4Life Research Александр Тощев (ID 12299550). Оригинальные комплексы Трансфер Фактор со склада в Москве по партнёрской цене −25% от 1 упаковки с доставкой по РФ."
    />
    <meta property="og:image" content="https://4life-toshchev.ru/og-image.jpg" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="4Life с Александром Тощевым — Трансфер Фактор в России" />
    <meta
      name="twitter:description"
      content="Оригинальные комплексы Трансфер Фактор со склада в Москве по партнёрской цене −25% от 1 упаковки с доставкой по РФ."
    />
    <meta name="twitter:image" content="https://4life-toshchev.ru/og-image.jpg" />

    <style>
      :root {
        --preloader-bg-dark: #03050a;
        --preloader-text-dark: #7a8ba3;
        --preloader-percent-dark: #ffffff;
        --preloader-neon-color: #06b6d4;
        --preloader-track-color-dark: rgba(255, 255, 255, 0.02);
      }

      html {
        scrollbar-gutter: stable;
        background-color: var(--preloader-bg-dark);
      }

      body.preloader-locked {
        overflow: hidden !important;
        touch-action: none;
      }

      #root {
        opacity: 1;
      }

      #preloader {
        position: fixed;
        inset: 0;
        z-index: 2147483647;
        display: flex;
        align-items: center;
        justify-content: center;
        background:
          radial-gradient(circle at 50% 45%, rgba(6, 182, 212, 0.08) 0%, transparent 45%),
          radial-gradient(circle at 50% 50%, #050b14 0%, #03050a 100%);
        opacity: 1;
        will-change: opacity;
        backface-visibility: hidden;
        perspective: 1200px;
        pointer-events: auto;
        cursor: default;
        user-select: none;
        -webkit-user-select: none;
      }

      #preloader::before {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 2;
        background: radial-gradient(circle at 50% 50%, transparent 35%, rgba(3, 5, 10, 0.9) 100%);
        pointer-events: none;
      }

      .preloader-noise {
        position: absolute;
        inset: 0;
        z-index: 1;
        background-image: url("/images/backgrounds/obsidian-grain-256.png");
        background-repeat: repeat;
        background-size: 192px 192px;
        opacity: 0.085;
        mix-blend-mode: overlay;
        pointer-events: none;
      }

      @media (pointer: coarse) {
        .preloader-noise {
          opacity: 0.045;
          mix-blend-mode: normal;
        }
      }

      .preloader-stage {
        position: relative;
        z-index: 3;
        width: 140px;
        height: 200px;
        transform-style: preserve-3d;
        opacity: 0;
        transform: translate3d(0, 15px, 0) scale3d(0.97, 0.97, 1);
        will-change: transform, opacity;
        pointer-events: none;
      }

      @keyframes orbitSpin {
        0% {
          transform: rotate3d(0, 0, 1, 0deg);
        }
        100% {
          transform: rotate3d(0, 0, 1, 360deg);
        }
      }

      .progress-ring-container {
        position: absolute;
        top: 0;
        left: 0;
        width: 140px;
        height: 140px;
        transform-style: preserve-3d;
        will-change: transform, opacity;
        animation: orbitSpin 24s linear infinite;
        pointer-events: none;
      }

      .preloader-logo-wrapper {
        position: absolute;
        top: 0;
        left: 0;
        width: 140px;
        height: 140px;
        display: flex;
        align-items: center;
        justify-content: center;
        will-change: transform;
        pointer-events: none;
      }

      .preloader-text-group {
        position: absolute;
        top: 152px;
        left: 50%;
        opacity: 0;
        transform: translate3d(-50%, 8px, 0);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.55rem;
        width: 320px;
        will-change: transform, opacity;
        pointer-events: none;
      }

      .progress-ring-haze {
        position: absolute;
        inset: -25px;
        background: radial-gradient(circle at 50% 50%, rgba(6, 182, 212, 0.14) 0%, transparent 65%);
        opacity: 0;
        will-change: opacity, transform;
        pointer-events: none;
      }

      @keyframes hazeBreathe {
        0% {
          transform: scale3d(0.97, 0.97, 1);
          opacity: 0.35;
        }
        50% {
          transform: scale3d(1.03, 1.03, 1);
          opacity: 0.55;
        }
        100% {
          transform: scale3d(0.97, 0.97, 1);
          opacity: 0.35;
        }
      }

      .progress-ring-haze.breathing {
        animation: hazeBreathe 8s ease-in-out infinite;
      }

      .progress-ring__svg {
        width: 100%;
        height: 100%;
        overflow: visible;
        will-change: transform;
      }

      .progress-ring__track,
      .progress-ring__progress,
      .progress-ring__glow {
        transform: rotate(-90deg);
        transform-origin: 50% 50%;
      }

      .progress-ring__track {
        stroke: var(--preloader-track-color-dark);
        stroke-width: 1.2px;
        fill: none;
      }

      .progress-ring__glow {
        stroke: var(--preloader-neon-color);
        stroke-width: 4.5px;
        fill: none;
        stroke-linecap: round;
        opacity: 0;
      }

      .progress-ring__progress {
        stroke: var(--preloader-neon-color);
        stroke-width: 1.5px;
        fill: none;
        stroke-linecap: round;
        opacity: 0;
      }

      .preloader-logo {
        width: 86px;
        height: 43px;
        opacity: 0;
        transform: scale3d(0.95, 0.95, 1);
        will-change: transform, opacity;
        image-rendering: smooth;
        -webkit-image-rendering: smooth;
      }

      .preloader-text,
      .preloader-percentage {
        font-family:
          system-ui,
          -apple-system,
          BlinkMacSystemFont,
          "Segoe UI",
          Roboto,
          "Helvetica Neue",
          sans-serif;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        text-rendering: optimizeLegibility;
        white-space: nowrap;
        will-change: transform, opacity;
      }

      .preloader-text {
        font-size: 0.62rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.22em;
        color: var(--preloader-text-dark);
        margin: 0;
        text-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
      }

      .preloader-percentage {
        font-size: 1.65rem;
        font-weight: 200;
        font-variant-numeric: tabular-nums;
        color: var(--preloader-percent-dark);
        margin: 0;
        letter-spacing: -0.05em;
        text-shadow: 0 0 12px rgba(6, 182, 212, 0.2);
      }

      @media (prefers-reduced-motion: reduce) {
        .progress-ring-container,
        .progress-ring-haze.breathing {
          animation: none !important;
        }
      }
    </style>
  </head>
  <body class="preloader-locked">
    <div id="preloader">
      <div class="preloader-noise"></div>
      <div class="preloader-stage">
        <div class="progress-ring-container">
          <div class="progress-ring-haze"></div>
          <svg class="progress-ring__svg" viewBox="0 0 140 140">
            <circle class="progress-ring__track" r="68" cx="70" cy="70" />
            <circle id="progress-ring-glow" class="progress-ring__glow" r="68" cx="70" cy="70" />
            <circle id="progress-ring-circle" class="progress-ring__progress" r="68" cx="70" cy="70" />
          </svg>
        </div>
        <div class="preloader-logo-wrapper">
          <img src="/images/brand/4life-logo-light.svg" alt="4Life Logo" width="86" height="43" class="preloader-logo" />
        </div>
        <div class="preloader-text-group">
          <p class="preloader-text">Инициализация иммунной поддержки</p>
          <p class="preloader-percentage" id="preloader-percentage">0%</p>
        </div>
      </div>
    </div>
    <div id="root"></div>

    <script type="module" src="/src/main.tsx"></script>

    <script>
      (function () {
        try {
          if (navigator.gpu && typeof window.sessionStorage !== "undefined") {
            navigator.gpu
              .requestAdapter()
              .then(function (adapter) {
                if (!adapter) return;
                const info = adapter.info || {};
                const payload = {
                  vendor: typeof info.vendor === "string" ? info.vendor : "",
                  architecture: typeof info.architecture === "string" ? info.architecture : "",
                  device: typeof info.device === "string" ? info.device : "",
                  description: typeof info.description === "string" ? info.description : "",
                  isFallbackAdapter: Boolean(
                    info.isFallbackAdapter !== undefined ? info.isFallbackAdapter : adapter.isFallbackAdapter,
                  ),
                };
                try {
                  window.sessionStorage.setItem("4life_webgpu_info", JSON.stringify(payload));
                  const label =
                    payload.description ||
                    payload.device ||
                    [payload.vendor, payload.architecture].filter(Boolean).join(" ");
                  if (label) {
                    window.sessionStorage.setItem("4life_gpu", label);
                  }
                } catch (_) {}
              })
              .catch(function () {});
          }
        } catch (_) {}
      })();

      (function () {
        const preloader = document.getElementById("preloader");
        const stage = document.querySelector(".preloader-stage");
        const textGroup = document.querySelector(".preloader-text-group");
        const haze = document.querySelector(".progress-ring-haze");
        const logo = document.querySelector(".preloader-logo");
        const percentageEl = document.getElementById("preloader-percentage");
        const ring = document.getElementById("progress-ring-circle");
        const ringGlow = document.getElementById("progress-ring-glow");
        const ringContainer = document.querySelector(".progress-ring-container");

        const radius = 68;
        const circumference = 2 * Math.PI * radius;

        // Exact cubic-bezier equivalents of GSAP power4.out / power3.out / power4.inOut / power3.inOut
        const EASE_POWER4_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
        const EASE_POWER3_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
        const EASE_POWER4_INOUT = "cubic-bezier(0.76, 0, 0.24, 1)";
        const EASE_POWER3_INOUT = "cubic-bezier(0.65, 0, 0.35, 1)";

        const prefersReducedMotion =
          typeof window.matchMedia === "function" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const canWAAPI = typeof Element !== "undefined" && typeof Element.prototype.animate === "function";

        if (ring) {
          ring.style.strokeDasharray = String(circumference);
          ring.style.strokeDashoffset = String(circumference);
        }
        if (ringGlow) {
          ringGlow.style.strokeDasharray = String(circumference);
          ringGlow.style.strokeDashoffset = String(circumference);
        }

        const activeEntranceAnims = [];
        let assetsReady = false;
        let canFinish = false;
        let displayedProgress = 0;
        let targetProgress = 0;
        let isOutroTriggered = false;
        let outroStarted = false;
        let lastRoundedVal = -1;
        let lastTickTs = 0;
        let progressRafId = null;

        function runCompositorAnim(el, keyframes, options) {
          if (!el) return null;
          if (!canWAAPI) {
            const last = keyframes[keyframes.length - 1];
            if (last) {
              if (last.opacity !== undefined) el.style.opacity = String(last.opacity);
              if (last.transform !== undefined) el.style.transform = String(last.transform);
            }
            return null;
          }
          const anim = el.animate(keyframes, Object.assign({ fill: "both" }, options));
          return anim;
        }

        // 100% GPU Compositor-Thread Entrance Choreography (zero Main-Thread GSAP ticks)
        const durScale = prefersReducedMotion ? 0.35 : 1;

        const stageIn = runCompositorAnim(
          stage,
          [
            { opacity: 0, transform: "translate3d(0, 15px, 0) scale3d(0.97, 0.97, 1)" },
            { opacity: 1, transform: "translate3d(0, 0, 0) scale3d(1, 1, 1)" },
          ],
          { duration: 2200 * durScale, delay: 0, easing: EASE_POWER4_OUT },
        );
        if (stageIn) activeEntranceAnims.push(stageIn);

        const ringIn = runCompositorAnim(ring, [{ opacity: 0 }, { opacity: 1 }], {
          duration: 1600 * durScale,
          delay: 400 * durScale,
          easing: EASE_POWER3_OUT,
        });
        if (ringIn) activeEntranceAnims.push(ringIn);

        const ringGlowIn = runCompositorAnim(ringGlow, [{ opacity: 0 }, { opacity: 0.3 }], {
          duration: 1600 * durScale,
          delay: 400 * durScale,
          easing: EASE_POWER3_OUT,
        });
        if (ringGlowIn) activeEntranceAnims.push(ringGlowIn);

        const hazeIn = runCompositorAnim(haze, [{ opacity: 0 }, { opacity: 0.35 }], {
          duration: 1600 * durScale,
          delay: 400 * durScale,
          easing: EASE_POWER3_OUT,
        });
        if (hazeIn) {
          activeEntranceAnims.push(hazeIn);
          hazeIn.onfinish = () => {
            if (!outroStarted && haze && !prefersReducedMotion) {
              haze.style.opacity = "0.35";
              hazeIn.cancel();
              haze.classList.add("breathing");
            }
          };
        } else if (haze && !prefersReducedMotion) {
          haze.classList.add("breathing");
        }

        const logoIn = runCompositorAnim(
          logo,
          [
            { opacity: 0, transform: "scale3d(0.95, 0.95, 1)" },
            { opacity: 1, transform: "scale3d(1, 1, 1)" },
          ],
          { duration: 1800 * durScale, delay: 500 * durScale, easing: EASE_POWER3_OUT },
        );
        if (logoIn) activeEntranceAnims.push(logoIn);

        const textIn = runCompositorAnim(
          textGroup,
          [
            { opacity: 0, transform: "translate3d(-50%, 8px, 0)" },
            { opacity: 1, transform: "translate3d(-50%, 0px, 0)" },
          ],
          { duration: 1600 * durScale, delay: 700 * durScale, easing: EASE_POWER4_OUT },
        );
        if (textIn) activeEntranceAnims.push(textIn);

        window.setTimeout(() => {
          canFinish = true;
          checkFinish();
        }, prefersReducedMotion ? 750 : 2100);

        function updateProgress(val) {
          const clamped = Math.max(0, Math.min(100, val));
          const offset = circumference - (clamped / 100) * circumference;
          if (ring) ring.style.strokeDashoffset = String(offset);
          if (ringGlow) ringGlow.style.strokeDashoffset = String(offset);

          const rounded = Math.round(clamped);
          if (rounded === lastRoundedVal) return;
          lastRoundedVal = rounded;

          if (percentageEl) percentageEl.textContent = rounded + "%";
        }

        // Hz-independent dt progress loop (identical silky ~2.2s tempo across 60Hz, 120Hz, 144Hz, and 240Hz)
        function tickProgress(now) {
          if (isOutroTriggered) {
            progressRafId = null;
            return;
          }

          if (lastTickTs === 0) lastTickTs = now;
          const dt = Math.min(0.05, Math.max(0.001, (now - lastTickTs) / 1000));
          lastTickTs = now;

          if (!assetsReady) {
            if (targetProgress < 18) targetProgress += 14 * dt;
            else if (targetProgress < 56) targetProgress += 20 * dt;
            else if (targetProgress < 86) targetProgress += 7 * dt;
            else if (targetProgress < 97) targetProgress += 1.0 * dt;
          } else {
            targetProgress = 100;
          }

          const diff = targetProgress - displayedProgress;
          if (diff > 0) {
            const step = Math.min(diff * (1 - Math.exp(-2.8 * dt)), (assetsReady ? 46 : 38) * dt);
            displayedProgress += step;
          }

          updateProgress(displayedProgress);

          if (displayedProgress >= 99.6 && assetsReady) {
            displayedProgress = 100;
            updateProgress(100);
            triggerOutro();
          } else {
            progressRafId = requestAnimationFrame(tickProgress);
          }
        }

        progressRafId = requestAnimationFrame(tickProgress);

        function triggerOutro() {
          if (isOutroTriggered) return;
          isOutroTriggered = true;
          if (progressRafId !== null) {
            cancelAnimationFrame(progressRafId);
            progressRafId = null;
          }
          checkFinish();
        }

        function removePreloaderNode() {
          if (preloader && preloader.parentNode) {
            preloader.remove();
          }
        }

        function forceFinishPreloader() {
          if (outroStarted) return;
          outroStarted = true;

          if (progressRafId !== null) {
            cancelAnimationFrame(progressRafId);
            progressRafId = null;
          }

          window.__preloaderFinished = true;
          window.dispatchEvent(new CustomEvent("preloader-outro-start"));
          document.body.classList.remove("preloader-locked");

          if (!preloader) return;
          preloader.style.pointerEvents = "none";

          // Commit final visible state on stage/logo/text so 3D zoom-out starts without jump
          if (stage) {
            stage.style.opacity = "1";
            stage.style.transform = "translate3d(0, 0, 0) scale3d(1, 1, 1)";
          }
          if (logo) {
            logo.style.opacity = "1";
            logo.style.transform = "scale3d(1, 1, 1)";
          }
          if (textGroup) {
            textGroup.style.opacity = "1";
            textGroup.style.transform = "translate3d(-50%, 0px, 0)";
          }
          if (ring) ring.style.opacity = "1";
          if (ringGlow) ringGlow.style.opacity = "0.3";

          for (let i = 0; i < activeEntranceAnims.length; i++) {
            try {
              activeEntranceAnims[i].cancel();
            } catch (_) {}
          }

          if (haze) {
            haze.classList.remove("breathing");
          }

          if (!canWAAPI || prefersReducedMotion) {
            preloader.style.transition = "opacity 0.45s ease";
            preloader.style.opacity = "0";
            window.setTimeout(removePreloaderNode, 480);
            return;
          }

          // Exact 1:1 preserved 3D zoom-out outro on GPU Compositor Thread
          runCompositorAnim(
            stage,
            [
              { opacity: 1, transform: "translate3d(0, 0, 0) scale3d(1, 1, 1)" },
              { opacity: 0, transform: "translate3d(0, 0, -240px) scale3d(0.8, 0.8, 1)" },
            ],
            { duration: 1400, delay: 0, easing: EASE_POWER4_INOUT },
          );

          runCompositorAnim(
            haze,
            [
              { opacity: 0.45, transform: "scale3d(1, 1, 1)" },
              { opacity: 0, transform: "scale3d(1.6, 1.6, 1)" },
            ],
            { duration: 1300, delay: 0, easing: EASE_POWER3_INOUT },
          );

          const curtainOut = runCompositorAnim(preloader, [{ opacity: 1 }, { opacity: 0 }], {
            duration: 1300,
            delay: 200,
            easing: EASE_POWER3_INOUT,
          });

          if (curtainOut) {
            curtainOut.onfinish = removePreloaderNode;
          }
          window.setTimeout(removePreloaderNode, 1650);
        }

        function checkFinish() {
          if (!assetsReady || displayedProgress < 100 || !canFinish) return;
          forceFinishPreloader();
        }

        // Absolute fail-safe ceiling so preloader can never hang on stalled networks
        window.setTimeout(() => {
          if (!outroStarted) {
            assetsReady = true;
            canFinish = true;
            displayedProgress = 100;
            updateProgress(100);
            forceFinishPreloader();
          }
        }, 5200);

        document.addEventListener("visibilitychange", () => {
          if (outroStarted) return;
          const hidden = document.hidden;
          if (ringContainer) ringContainer.style.animationPlayState = hidden ? "paused" : "running";
          if (haze) haze.style.animationPlayState = hidden ? "paused" : "running";
          for (let i = 0; i < activeEntranceAnims.length; i++) {
            try {
              if (hidden) activeEntranceAnims[i].pause();
              else activeEntranceAnims[i].play();
            } catch (_) {}
          }
          if (!hidden) {
            lastTickTs = performance.now();
          }
        });

        const withCeiling = (promise, ms) =>
          Promise.race([
            promise.catch(() => undefined),
            new Promise((resolve) => window.setTimeout(resolve, ms)),
          ]);

        const loadAssets = () => {
          const appMountedPromise = new Promise((resolve) => {
            if (window.__appMounted) {
              resolve();
              return;
            }
            window.addEventListener("app-mounted", resolve, { once: true });
          });

          const fontsReadyPromise =
            document.fonts && document.fonts.ready
              ? withCeiling(document.fonts.ready, 1400)
              : Promise.resolve();

          const homeWarmupPromise = withCeiling(
            new Promise((resolve) => {
              if (window.__homeWarmupReady) {
                resolve();
                return;
              }
              window.addEventListener("home-warmup-ready", resolve, { once: true });
            }),
            2200,
          );

          const fallbackTimer = window.setTimeout(() => {
            if (!isOutroTriggered) {
              assetsReady = true;
              checkFinish();
            }
          }, 3200);

          Promise.allSettled([appMountedPromise, fontsReadyPromise, homeWarmupPromise]).then(() => {
            window.clearTimeout(fallbackTimer);
            assetsReady = true;
            checkFinish();
          });
        };

        loadAssets();
      })();
    </script>
  </body>
</html>
```

## FILE: `package.json`

```json
{
  "name": "alexander-toshchev-4life",
  "private": true,
  "version": "0.2.0",
  "type": "module",
  "scripts": {
    "dev": "vite --port=3000 --host=0.0.0.0",
    "build": "vite build",
    "typecheck": "tsc --noEmit -p tsconfig.app.json",
    "lint": "tsc --noEmit -p tsconfig.app.json",
    "preview": "vite preview"
  },
  "dependencies": {
    "@fontsource-variable/jetbrains-mono": "^5.3.0",
    "@fontsource-variable/manrope": "^5.2.8",
    "@fontsource-variable/syne": "^5.2.7",
    "@fontsource/cormorant-garamond": "^5.3.0",
    "framer-motion": "^11.18.2",
    "gsap": "^3.13.0",
    "lenis": "^1.3.8",
    "lucide-react": "^0.344.0",
    "ogl": "^1.0.11",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.23.0",
    "swiper": "^12.1.4"
  },
  "devDependencies": {
    "@types/node": "^22.14.0",
    "@types/react": "^18.3.5",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.19",
    "postcss": "^8.4.35",
    "tailwindcss": "^3.4.1",
    "typescript": "^5.8.3",
    "vite": "^6.3.5"
  }
}
```

## FILE: `src/main.tsx`

```tsx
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
```

## FILE: `src/App.tsx`

```tsx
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
import { acquireScrollLock } from "@/utils/scrollLock";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React, { createContext, Suspense, useContext, useEffect, useRef, useState } from "react";
import { Route, Routes } from "react-router-dom";

// Lazy-loaded mobile/tablet full-screen menu (0 bytes downloaded on desktop viewports >= 1024px)
const TheodoreMenu = React.lazy(() => import("@/components/layout/TheodoreMenu"));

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
              {import.meta.env.DEV && TestSandboxPage && (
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
```

## FILE: `src/components/layout/Footer.tsx`

```tsx
/**
 * @module src/components/layout/Footer.tsx
 * @description Awwwards SOTY 2027+ Swiss Clinical Monolith Footer (10/10 Final Edition).
 *
 * Architecture & 3-Tier Adaptation:
 * - Zero JPEG backdrop overhead / zero WebGL VRAM: pure optical CSS obsidian slab +
 *   calibrated 1px specular horizon seam + laboratory micro-dot grid (High/Medium).
 * - Zero textual repetition: each row and label carries one distinct piece of information
 *   (no repeated "Склад РЦ 67", no repeated "Евразия", no broken time intervals).
 * - Mathematically aligned 3-column directory (identical top headers & bottom utility bars),
 *   zero-CLS Partner ID copy swap, live Moscow RC 67 clock/status, Yandex Maps navigation,
 *   and live Order List bridge via useProductList().
 * - Full-bleed edge-to-edge vector wordmark ("4LIFE BIOPHYSICS") with natural tight kerning
 *   and scroll-safe pointer coordinate tracking (0px overflow from 320px to 3840px):
 *     * HIGH Desktop: scroll-linked unveil + zero-setState GPU optical cursor beam
 *     * MEDIUM Desktop: scroll-linked unveil (no pointer listener)
 *     * LOW / Touch: crisp static laser-etched titanium typography (0 Framer hooks, 60–120 FPS)
 */

import { Button } from "@/components/ui";
import { useTransition } from "@/context";
import { useDeviceProfile, useIsMobile } from "@/hooks";
import { useProductList } from "@/hooks/useProductList";
import { mainNav, siteConfig } from "@/site-config/site";
import { Icons } from "@/utils/icons";
import { scrollToTop } from "@/utils/navigationUtils";
import { getRc67OfficeStatus } from "@/utils/officeHours";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import "./Footer.css";

gsap.registerPlugin(ScrollTrigger);

const RC67_YANDEX_MAPS_URL = `https://yandex.ru/maps/?text=${encodeURIComponent(
  "Москва, ул. Селезнёвская, 11А, стр. 2",
)}`;

/** Formats Russian phone numbers into a consistent "+7 (XXX) XXX-XX-XX" display rhythm. */
function formatUnifiedRuPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 11 && (digits.startsWith("7") || digits.startsWith("8"))) {
    return `+7 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7, 9)}-${digits.slice(9, 11)}`;
  }
  return phone;
}

interface WordmarkSvgProps {
  enableSpotlight: boolean;
}

/**
 * Precision full-bleed vector wordmark:
 * Uses a calibrated 1016x112 coordinate space so natural tight sans-serif kerning fills 100%
 * of the container width without artificial letter-spacing stretch or plastic stroke outlines.
 * Scroll-safe pointer tracking invalidates cached rect when window.scrollY changes.
 */
const EngravedWordmark: React.FC<WordmarkSvgProps> = ({ enableSpotlight }) => {
  const baseGradId = useId();
  const beamGradId = useId();
  const textMaskId = useId();
  const stageRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<SVGCircleElement>(null);
  const rectRef = useRef<{ rect: DOMRect; scrollY: number } | null>(null);

  const updateSpotCoordinates = useCallback((el: HTMLDivElement, clientX: number, clientY: number) => {
    let cached = rectRef.current;
    if (!cached) {
      cached = { rect: el.getBoundingClientRect(), scrollY: window.scrollY };
      rectRef.current = cached;
    }
    const orb = orbRef.current;
    if (!orb || cached.rect.width <= 0 || cached.rect.height <= 0) return;

    const scrollDelta = window.scrollY - cached.scrollY;
    const svgX = ((clientX - cached.rect.left) / cached.rect.width) * 1016;
    const svgY = ((clientY - (cached.rect.top - scrollDelta)) / cached.rect.height) * 92;
    orb.style.transform = `translate3d(${svgX.toFixed(1)}px, ${svgY.toFixed(1)}px, 0)`;
  }, []);

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const el = stageRef.current;
      if (!el || e.pointerType !== "mouse") return;
      rectRef.current = { rect: el.getBoundingClientRect(), scrollY: window.scrollY };
      updateSpotCoordinates(el, e.clientX, e.clientY);
      el.dataset.lit = "true";
    },
    [updateSpotCoordinates],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const el = stageRef.current;
      if (!el || e.pointerType !== "mouse") return;
      updateSpotCoordinates(el, e.clientX, e.clientY);
    },
    [updateSpotCoordinates],
  );

  const handlePointerLeave = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    el.dataset.lit = "false";
    rectRef.current = null;
  }, []);

  return (
    <div
      ref={stageRef}
      data-footer-wordmark="true"
      data-lit="false"
      onPointerEnter={enableSpotlight ? handlePointerEnter : undefined}
      onPointerMove={enableSpotlight ? handlePointerMove : undefined}
      onPointerLeave={enableSpotlight ? handlePointerLeave : undefined}
      className="footer-wordmark-stage"
    >
      {/* Layer 1: Anodized Titanium-Obsidian Solid Fill (All 3 Tiers & Touch, zero cheap outline stroke) */}
      <svg
        viewBox="0 0 1016 92"
        fill="none"
        aria-hidden="true"
        focusable="false"
        className="footer-wordmark-svg"
      >
        <defs>
          <linearGradient id={baseGradId} x1="0" y1="4" x2="0" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.22" />
            <stop offset="52%" stopColor="#94a3b8" stopOpacity="0.11" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.045" />
          </linearGradient>
        </defs>
        <text
          x="508"
          y="80"
          textAnchor="middle"
          fontSize="96"
          textLength="1008"
          lengthAdjust="spacing"
          fill={`url(#${baseGradId})`}
          className="footer-wordmark-text"
        >
          4LIFE BIOPHYSICS
        </text>
      </svg>

      {/* Layer 2: High-Tier Desktop Optical Cursor Illumination (Static SVG text mask + GPU translate3d orb, zero mask-image repaint) */}
      {enableSpotlight && (
        <div aria-hidden="true" className="footer-wordmark-spotlight">
          <svg viewBox="0 0 1016 92" fill="none" focusable="false" className="footer-wordmark-svg">
            <defs>
              <mask id={textMaskId}>
                <text
                  x="508"
                  y="80"
                  textAnchor="middle"
                  fontSize="96"
                  textLength="1008"
                  lengthAdjust="spacing"
                  fill="#ffffff"
                  className="footer-wordmark-text"
                >
                  4LIFE BIOPHYSICS
                </text>
              </mask>
              <radialGradient id={beamGradId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                <stop offset="44%" stopColor="#67e8f9" stopOpacity="0.72" />
                <stop offset="76%" stopColor="#06b6d4" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g mask={`url(#${textMaskId})`}>
              <circle
                ref={orbRef}
                cx="0"
                cy="0"
                r="220"
                fill={`url(#${beamGradId})`}
                style={{ transform: "translate3d(508px, 46px, 0)" }}
              />
            </g>
          </svg>
        </div>
      )}
    </div>
  );
};

interface KineticWordmarkRevealProps {
  footerRef: React.RefObject<HTMLElement | null>;
  enableSpotlight: boolean;
}

const KineticWordmarkReveal: React.FC<KineticWordmarkRevealProps> = ({ footerRef, enableSpotlight }) => {
  const revealRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const footer = footerRef.current;
    const el = revealRef.current;
    if (!footer || !el) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: 24, opacity: 0.38 },
        {
          y: 0,
          opacity: 1,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: footer,
            start: "top 85%",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    }, footer);

    return () => ctx.revert();
  }, [footerRef]);

  return (
    <div
      ref={revealRef}
      aria-hidden="true"
      className="overflow-hidden pt-2.5 pb-1"
    >
      <EngravedWordmark enableSpotlight={enableSpotlight} />
    </div>
  );
};

const Footer: React.FC = () => {
  const { tier, inputClass } = useDeviceProfile();
  const isMobile = useIsMobile();
  const isLow = tier === "low";
  const isTouchLike = isMobile || inputClass === "touch";
  const useScrollMotion = !isLow && !isTouchLike;
  const enableWordmarkSpotlight = tier === "high" && !isTouchLike;

  const footerRef = useRef<HTMLElement>(null);
  const currentYear = new Date().getFullYear();

  const { transitionTo } = useTransition();
  const { getTotalItems, openModal } = useProductList();
  const location = useLocation();

  const totalOrderItems = getTotalItems();
  const [officeStatus, setOfficeStatus] = useState(() => getRc67OfficeStatus());

  const formattedCuratorPhone = useMemo(() => formatUnifiedRuPhone(siteConfig.contact.phone), []);
  const formattedOfficePhone = useMemo(() => formatUnifiedRuPhone(siteConfig.office.phone), []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setOfficeStatus(getRc67OfficeStatus());
    }, 60_000);
    return () => {
      window.clearInterval(timer);
    };
  }, []);

  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      e.preventDefault();
      if (location.pathname === href) {
        scrollToTop({ immediate: false });
      } else {
        transitionTo(href);
      }
    },
    [location.pathname, transitionTo],
  );

  return (
    <footer
      ref={footerRef}
      data-sticky-curtain-footer="true"
      className="footer-curtain-surface text-slate-300 overflow-x-clip"
    >
      {/* Calibrated 1px specular top horizon seam */}
      <div className="footer-curtain-seam" aria-hidden="true" />

      {/* Optical Studio Overhead Illumination (Zero JPEG decode, Zero WebGL VRAM, All 3 Tiers) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage:
            "radial-gradient(66% 360px at 50% 0%, rgba(186, 230, 253, 0.068) 0%, rgba(6, 182, 212, 0.028) 44%, rgba(4, 7, 14, 0) 78%)",
        }}
      />

      {/* Precision Laboratory Micro-Dot Matrix (High & Medium tiers only) */}
      {!isLow && (
        <div
          aria-hidden="true"
          className="footer-micro-grid pointer-events-none absolute inset-0 z-0 opacity-75"
        />
      )}

      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-6 sm:pt-7 pb-4 sm:pb-5">
        {/* ── ZONE 1: Editorial Closing Statement & Zero-CLS Action Dock ── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 lg:gap-10 pb-5 border-b border-white/[0.09]">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-400">
              <span className="typography-mono text-cyan-300/90">4Life Research</span>
              <span className="hidden sm:inline text-white/20" aria-hidden="true">
                ·
              </span>
              <span>Оригинальные продукты Трансфер Фактор в России</span>
            </div>

            <h2 className="footer-closing-heading text-white">
              Прямой доступ к продукции 4Life и личное сопровождение{" "}
              <span className="text-cyan-300">в любом городе России</span>
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-shrink-0">
            <Button
              variant="primary"
              size="md"
              href={siteConfig.contact.telegram}
              isExternal
              icon={<Icons.Telegram className="w-4 h-4 text-cyan-300" />}
              iconPosition="left"
              className="h-11 px-6 text-sm"
            >
              Написать Александру
            </Button>

            <Button
              variant="secondary"
              size="md"
              to="/products"
              icon={<Icons.ArrowRight className="w-4 h-4 text-cyan-300" />}
              className="h-11 px-6 text-sm"
            >
              Открыть каталог
            </Button>
          </div>
        </div>

        {/* ── ZONE 2: Mathematically Aligned 3-Column Swiss Directory ── */}
        {/* Responsive rhythm: 1 col (<640px) -> Nav full-width + 2 cols side-by-side (640–1023px) -> 3 equal columns (>=1024px) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-y-6 sm:gap-x-8 lg:gap-x-0 py-5 lg:py-6 border-b border-white/[0.09]">
          {/* Column 01: 7-Route Architectural Index + Live Order List Bridge */}
          <div className="sm:col-span-2 lg:col-span-4 lg:pr-6 xl:pr-10 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="typography-mono text-xs text-cyan-400/85">01</span>
                <h3 className="text-xs font-medium tracking-[0.15em] uppercase text-slate-400">Навигация</h3>
              </div>

              <nav aria-label="Навигация в подвале">
                <ul className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 lg:grid-rows-4 lg:grid-flow-col gap-x-4 lg:gap-x-4 xl:gap-x-6 gap-y-0.5 lg:gap-y-1.5">
                  {mainNav.map((item, idx) => {
                    const isActive = location.pathname === item.href;
                    return (
                      <li key={item.href}>
                        <a
                          href={item.href}
                          onClick={(e) => handleNavClick(e, item.href)}
                          data-active={isActive ? "true" : "false"}
                          className={`footer-nav-link text-sm lg:text-[13px] xl:text-sm focus-visible:outline-none focus-visible:text-cyan-300 ${
                            isActive ? "text-cyan-300 font-medium" : "text-slate-300 hover:text-white"
                          }`}
                        >
                          <span className="typography-mono text-[11px] text-slate-500 w-5 flex-shrink-0">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="whitespace-nowrap">{item.title}</span>
                          <Icons.ArrowRight className="footer-nav-arrow w-3.5 h-3.5 text-cyan-400 hidden xl:inline flex-shrink-0" />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>

            <div className="flex items-center justify-between gap-4 pt-3.5 border-t border-white/[0.07] text-xs">
              <button
                type="button"
                onClick={openModal}
                data-footer-open-cart="true"
                className="inline-flex items-center gap-1.5 text-slate-200 hover:text-cyan-300 transition-colors py-1 cursor-pointer whitespace-nowrap"
              >
                <Icons.ShoppingBag className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                <span>
                  Список заказа
                  {totalOrderItems > 0 && (
                    <span className="typography-mono text-cyan-300 ml-1">({totalOrderItems})</span>
                  )}
                </span>
              </button>

              <span className="typography-mono text-[11px] text-slate-400 whitespace-nowrap">
                17 продуктов · Каталог РФ
              </span>
            </div>
          </div>

          {/* Column 02: Personal Consultation (Alexander Toshchev) */}
          <div className="pt-6 sm:pt-5 lg:pt-0 border-t border-white/[0.08] lg:border-t-0 lg:col-span-4 lg:border-l lg:border-white/[0.08] lg:px-7 xl:px-10 flex flex-col justify-between gap-5">
            <div className="space-y-3.5">
              <div className="flex items-center gap-2.5">
                <span className="typography-mono text-xs text-cyan-400/85">02</span>
                <h3 className="text-xs font-medium tracking-[0.15em] uppercase text-slate-400">Консультация</h3>
              </div>

              <div>
                <p className="font-heading text-lg font-semibold text-white tracking-[-0.015em]">
                  {siteConfig.distributor.name}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {siteConfig.distributor.rank} · Персональный подбор программ
                </p>
              </div>

              <div className="pt-0.5">
                <a
                  href={`tel:${siteConfig.contact.phoneRaw}`}
                  className="inline-flex items-center gap-2.5 text-base font-medium text-white hover:text-cyan-300 transition-colors tabular-nums"
                >
                  <Icons.Phone className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                  <span>{formattedCuratorPhone}</span>
                </a>
              </div>

              <div className="space-y-1 text-xs text-slate-400 leading-relaxed">
                <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span>Звонки (МСК):</span>
                  <span className="whitespace-nowrap">Пн–Пт 19:00–21:00</span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">Сб 18:00–20:00</span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">Вс 11:00–13:00</span>
                </p>
                <p className="text-slate-400/85">В мессенджерах — ежедневно</p>
              </div>
            </div>

            <div className="flex items-center gap-5 pt-3.5 border-t border-white/[0.07] text-xs">
              <a
                href={siteConfig.contact.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-slate-200 hover:text-cyan-300 transition-colors py-1 whitespace-nowrap"
              >
                <Icons.Telegram className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                <span>Telegram</span>
              </a>
              <a
                href={siteConfig.contact.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-slate-200 hover:text-cyan-300 transition-colors py-1 whitespace-nowrap"
              >
                <Icons.WhatsApp className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Column 03: RC 67 Official Moscow Pickup & Dispatch Hub */}
          <div className="pt-6 sm:pt-5 lg:pt-0 border-t border-white/[0.08] lg:border-t-0 lg:col-span-4 lg:border-l lg:border-white/[0.08] lg:pl-7 xl:pl-10 flex flex-col justify-between gap-5">
            <div className="space-y-3.5">
              <div className="flex items-center gap-2.5">
                <span className="typography-mono text-xs text-cyan-400/85">03</span>
                <h3 className="text-xs font-medium tracking-[0.15em] uppercase text-slate-400">
                  Офис выдачи · РЦ 67
                </h3>
              </div>

              <div className="space-y-1">
                <a
                  href={RC67_YANDEX_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1.5 text-sm font-medium text-white hover:text-cyan-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md"
                >
                  <span>Москва, м. Новослободская</span>
                  <Icons.ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-cyan-300 transition-colors flex-shrink-0" />
                </a>
                <p className="text-xs text-slate-400 leading-relaxed text-pretty selectable-text">
                  ул. Селезнёвская, 11А, стр. 2, офис 220А (2&#8209;й этаж)
                </p>
              </div>

              <div>
                <a
                  href={`tel:${siteConfig.office.phoneRaw}`}
                  className="inline-flex items-center gap-2.5 text-base font-medium text-white hover:text-cyan-300 transition-colors tabular-nums"
                >
                  <Icons.Phone className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                  <span>{formattedOfficePhone}</span>
                </a>
              </div>

              <div className="space-y-1.5 text-xs text-slate-400">
                <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span className="whitespace-nowrap">Пн–Пт 10:00–20:00</span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">Сб 10:00–17:00</span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">Вс — онлайн-заявки</span>
                </p>
                <p
                  data-footer-office-status={officeStatus.isOpen ? "open" : "closed"}
                  className={`typography-mono text-[11px] ${
                    officeStatus.isOpen ? "text-emerald-400" : "text-amber-300/90"
                  }`}
                >
                  {officeStatus.isOpen ? "●" : "○"} {officeStatus.statusLabel} · {officeStatus.moscowTimeFormatted}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-3.5 border-t border-white/[0.07] text-xs">
              <a
                href="/how-to-buy"
                onClick={(e) => handleNavClick(e, "/how-to-buy")}
                className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-white transition-colors py-1 whitespace-nowrap"
              >
                <span>Самовывоз и СДЭК по РФ</span>
                <Icons.ArrowRight className="w-3.5 h-3.5 flex-shrink-0" />
              </a>
            </div>
          </div>
        </div>

        {/* ── ZONE 3: Monumental Full-Bleed Laser-Etched Architectural Wordmark ── */}
        {useScrollMotion ? (
          <KineticWordmarkReveal footerRef={footerRef} enableSpotlight={enableWordmarkSpotlight} />
        ) : (
          <div aria-hidden="true" className="overflow-hidden pt-2.5 pb-1">
            <EngravedWordmark enableSpotlight={false} />
          </div>
        )}

        {/* ── ZONE 4: WCAG-Readable Legal Baseline (Clear of floating ScrollToTopButton) ── */}
        <div className="selectable-text flex flex-col md:flex-row items-center justify-between gap-2.5 pt-3.5 md:pr-14 border-t border-white/[0.08] text-xs text-slate-400 text-center md:text-left">
          <p>
            © {currentYear} {siteConfig.distributor.name} · Независимый дистрибьютор 4Life Research (ID{" "}
            <span className="typography-mono text-slate-300">{siteConfig.distributor.fourLifeId}</span>)
          </p>

          <p className="text-slate-400/90">
            Биологически активная добавка к пище. Не является лекарственным средством.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default React.memo(Footer);
```

## FILE: `src/components/layout/Header.tsx`

```tsx
/**
 * @module src/components/layout/Header.tsx
 * @description Premium SOTD 2026 Header Capsule.
 * Implements clean, conflict-free coordinate-scrolling and modular modal animation layers.
 * THE FIX: data-tier directly respects the glass toggle to allow accurate debugging
 * and prevents the low-tier CSS override from blocking the glassmorphism blur.
 * @author Geminis AI & Kort
 */

import { type MotionStyle, motion } from "framer-motion";
import { gsap } from "gsap";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import { logoVariants } from "@/animations/headerAnimations";
import TextShineEffect from "@/components/effects/TextShineEffect";
import { HamburgerButton, ProductListIcon, TubelightNavbar } from "@/components/ui";
import SoundWaveToggle from "@/components/ui/SoundWaveToggle";
import { useTransition } from "@/context";
import { useDeviceProfile, useMediaQuery, useNativeScroll } from "@/hooks";
import { siteConfig } from "@/site-config/site";
import "@/styles/header-premium.css";
import { scrollToTop } from "@/utils/navigationUtils";

import logoLight from "@/assets/images/brand/4life-logo-light.svg";

interface HeaderProps {
  isMenuOpen: boolean;
  setIsMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const Header: React.FC<HeaderProps> = ({ isMenuOpen, setIsMenuOpen }) => {
  const location = useLocation();
  const { transitionTo } = useTransition();
  const { inputClass } = useDeviceProfile();
  const isTouchInput = inputClass === "touch";
  const isDesktopNav = useMediaQuery("(min-width: 1024px)");

  const headerRef = useRef<HTMLElement>(null);
  const isMenuAnimatingRef = useRef(false);
  const [modalVisible, setModalVisible] = useState(true);
  const [, setIsModalOpen] = useState(false);
  const isModalOpenRef = useRef(false);

  const { showHeader } = useNativeScroll({
    disabled: isMenuOpen || isMenuAnimatingRef.current || isModalOpenRef.current,
  });

  useEffect(() => {
    if (headerRef.current) {
      headerRef.current.style.transform = "translateY(0px) translateZ(0)";
      headerRef.current.style.opacity = "1";
      headerRef.current.style.visibility = "visible";
    }
  }, []);

  useEffect(() => {
    if (isModalOpenRef.current) return;
    showHeader();
    const handleForceShow = () => showHeader();
    window.addEventListener("force-header-show", handleForceShow);
    return () => window.removeEventListener("force-header-show", handleForceShow);
  }, [showHeader]);

  const menuTlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    if (!menuTlRef.current) {
      menuTlRef.current = gsap
        .timeline({
          paused: true,
          onStart: () => {
            isMenuAnimatingRef.current = true;
          },
          onComplete: () => {
            isMenuAnimatingRef.current = false;
          },
          onReverseComplete: () => {
            isMenuAnimatingRef.current = false;
          },
        })
        .to(header, {
          y: "-120%",
          duration: 0.8,
          ease: "power4.inOut",
        });
    }

    const tl = menuTlRef.current;

    if (isMenuOpen) {
      tl.play();
    } else {
      tl.reverse();
    }
  }, [isMenuOpen]);

  useEffect(() => {
    const handleModalState = (e: Event) => {
      const customEvent = e as CustomEvent;
      const isModalOpen = customEvent.detail.isOpen;
      isModalOpenRef.current = isModalOpen;
      setIsModalOpen(isModalOpen);

      if (menuTlRef.current) {
        if (isModalOpen) {
          setModalVisible(false);
        } else {
          setModalVisible(true);
        }
      }
    };

    window.addEventListener("modal-state-change", handleModalState);
    return () => window.removeEventListener("modal-state-change", handleModalState);
  }, []);

  const handleLogoClick = () => {
    if (isTouchInput) {
      scrollToTop({ immediate: false });
    } else if (location.pathname === "/") {
      scrollToTop({ immediate: false });
    } else {
      transitionTo("/");
    }
  };

  const cssVars = useMemo(
    () => ({
      "--header-dark-glow-rgb": "0, 212, 255",
    }),
    [],
  );

  return (
    <motion.header
      // THE FIX: Передаем "high" (или любой тир выше low), если эффекты включены ползунком,
      // чтобы CSS не блокировал размытие (backdrop-filter) через директиву !important.
      ref={headerRef}
      animate={{ opacity: modalVisible ? 1 : 0, visibility: modalVisible ? "visible" : "hidden" }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      role="banner"
      style={{ ...cssVars, contain: "layout style paint" } as MotionStyle}
      className="header-premium header-premium--dark"
    >
      <div className="header-content">
        <div className="flex items-center justify-between w-full gap-2 xl:gap-4">
          <div className="flex items-center justify-start shrink-0">
            <div className="lg:hidden relative z-[100] no-highlight flex items-center">
              <HamburgerButton isOpen={isMenuOpen} toggle={() => setIsMenuOpen((prev) => !prev)} />
            </div>
            <button
              type="button"
              onClick={handleLogoClick}
              className="hidden lg:flex items-center space-x-2.5 xl:space-x-3 group relative shrink-0"
              aria-label={location.pathname === "/" ? "Прокрутить вверх" : "Главная страница"}
            >
              <motion.div
                className={`relative z-10 transition-transform duration-200 ${isTouchInput ? "" : "group-hover:scale-105"}`}
                variants={logoVariants}
                initial="initial"
                animate="animate"
                whileHover={undefined}
              >
                <img
                  src={logoLight}
                  alt="4Life Logo"
                  width={64}
                  height={32}
                  className="block h-7 xl:h-8 w-auto relative z-10 transform-gpu"
                />
              </motion.div>
              <motion.div
                style={{
                  color: "white",
                  textShadow: "0 1px 2px rgba(0,0,0,0.3)",
                }}
                className="flex flex-col items-center text-center"
              >
                {isDesktopNav ? (
                  <TextShineEffect
                    text={siteConfig.distributor.name}
                    className="font-semibold text-[13px] xl:text-sm leading-tight whitespace-nowrap"
                  />
                ) : (
                  <span className="font-semibold text-[13px] xl:text-sm leading-tight whitespace-nowrap">
                    {siteConfig.distributor.name}
                  </span>
                )}
                <div
                  className="text-[10px] xl:text-[10.5px] uppercase tracking-[0.14em] font-medium mt-0.5 whitespace-nowrap"
                  style={{
                    color: "#C9A659",
                    textShadow: "0 1px 2px rgba(0,0,0,0.5)",
                    fontWeight: 500,
                  }}
                >
                  {siteConfig.distributor.rank}
                </div>
              </motion.div>
            </button>
          </div>

          <div className="absolute left-1/2 -translate-x-1/2 lg:static lg:left-auto lg:translate-x-0 lg:flex-none lg:flex lg:justify-center">
            <div className="lg:hidden">
              <button
                type="button"
                onClick={handleLogoClick}
                className="flex flex-col items-center group"
                aria-label={isTouchInput || location.pathname === "/" ? "Прокрутить вверх" : "Главная страница"}
              >
                <motion.div
                  className="text-center flex flex-col items-center"
                  style={{
                    color: "white",
                    textShadow: "0 1px 2px rgba(0,0,0,0.3)",
                  }}
                >
                  {isDesktopNav ? (
                    <span className="font-semibold text-[13px] sm:text-sm leading-none whitespace-nowrap">
                      {siteConfig.distributor.name}
                    </span>
                  ) : (
                    <TextShineEffect
                      text={siteConfig.distributor.name}
                      className="font-semibold text-[13px] sm:text-sm leading-none whitespace-nowrap"
                    />
                  )}
                  <div
                    className="text-[10px] sm:text-[10.5px] uppercase tracking-[0.14em] font-medium mt-[2px] whitespace-nowrap"
                    style={{
                      color: "#C9A659",
                      textShadow: "0 1px 2px rgba(0,0,0,0.5)",
                      fontWeight: 500,
                    }}
                  >
                    {siteConfig.distributor.rank}
                  </div>
                </motion.div>
              </button>
            </div>

            <TubelightNavbar />
          </div>

          <div className="flex items-center justify-end shrink-0">
            <motion.div
              className="flex items-center gap-1.5 lg:gap-2.5 xl:gap-3"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 25,
                delay: 0.2,
              }}
              style={{ color: "white" }}
            >
              <ProductListIcon />
              <div className="hidden lg:block w-px h-5 bg-white/[0.14]" />
              <SoundWaveToggle />
            </motion.div>
          </div>
        </div>
      </div>
    </motion.header>
  );
};

export default React.memo(Header);
```

## FILE: `src/components/layout/Layout.tsx`

```tsx
/**
 * @module src/components/layout/Layout.tsx
 * @description Root application shell implementing the true Awwwards Sticky Curtain Reveal Footer:
 * A lightweight ResizeObserver keeps <main>'s CSS sticky top at min(0, vh - mainHeight).
 * As soon as the bottom of <main> reaches the bottom of the viewport, the entire page locks in place
 * while <Footer /> (relative z-30) glides smoothly over top of it across all 3 tiers & touch devices.
 */

import { ScrollToTopButton } from "@/components/ui";
import { updateScroll } from "@/lib/lenis";
import React, { useEffect, useLayoutEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import CustomScrollbar from "../ui/CustomScrollbar";
import Footer from "./Footer";

const Layout: React.FC = () => {
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const updateScrollAfterRender = () => {
      requestAnimationFrame(() => {
        updateScroll();
      });
    };
    updateScrollAfterRender();
    window.addEventListener("load", updateScrollAfterRender);
    return () => {
      window.removeEventListener("load", updateScrollAfterRender);
    };
  }, [location.pathname]);

  // Pure compositor Sticky Curtain math: top = min(0, viewportHeight - mainHeight)
  // Runs in useLayoutEffect so --curtain-sticky-top updates synchronously BEFORE paint
  // and BEFORE child useEffect hooks (Grid3DCanvas, SectionFluidEffect, ScrollTrigger).
  useLayoutEffect(() => {
    const mainEl = mainRef.current;
    if (!mainEl) return;

    let lastStickyTop: number | null = null;

    const syncStickyOffset = () => {
      const vh = window.innerHeight;
      const mainH = mainEl.offsetHeight;
      const stickyTop = Math.min(0, vh - mainH);
      if (stickyTop === lastStickyTop) return;
      lastStickyTop = stickyTop;
      mainEl.style.setProperty("--curtain-sticky-top", `${stickyTop}px`);
    };

    syncStickyOffset();

    const ro = new ResizeObserver(syncStickyOffset);
    ro.observe(mainEl);
    window.addEventListener("resize", syncStickyOffset, { passive: true });
    window.addEventListener("sync-curtain-sticky", syncStickyOffset);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", syncStickyOffset);
      window.removeEventListener("sync-curtain-sticky", syncStickyOffset);
    };
  }, [location.pathname]);

  return (
    <div className="site-curtain-shell relative flex flex-col min-h-[100svh] bg-[#03050a]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[2000] focus:rounded-full focus:bg-[#060b15] focus:px-5 focus:py-2.5 focus:text-sm focus:font-medium focus:text-white focus:border focus:border-cyan-400/70 focus:outline-none"
      >
        Перейти к содержанию
      </a>
      <CustomScrollbar />
      <main
        ref={mainRef}
        id="main-content"
        style={{
          position: "sticky",
          top: "var(--curtain-sticky-top, 0px)",
        }}
        className="site-curtain-main sticky z-10 flex-grow min-h-[100svh] bg-[#03050a]"
      >
        <Outlet />
      </main>
      <Footer />
      <ScrollToTopButton />
    </div>
  );
};

export default React.memo(Layout);
```

## FILE: `src/seo/SEO.tsx`

```tsx
import { siteConfig } from "@/site-config/site";
import React, { useEffect } from "react";

const toAbsoluteUrl = (path?: string): string => {
  if (!path) return siteConfig.url;
  if (path.startsWith("http")) return path;
  const baseUrl = siteConfig.url.endsWith("/") ? siteConfig.url.slice(0, -1) : siteConfig.url;
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  return `${baseUrl}/${cleanPath}`;
};

const mergeTitle = (title?: string): string => {
  if (!title) return siteConfig.name;
  return title.includes(siteConfig.name) ? title : `${title} | ${siteConfig.name}`;
};

const buildBreadcrumbsJSONLD = (items?: { name: string; url: string }[]) => {
  if (!items || items.length === 0) return undefined;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
};

const buildWebSiteSearchJSONLD = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  url: siteConfig.url,
  potentialAction: {
    "@type": "SearchAction",
    target: `${siteConfig.url}/products?q={search_term_string}`,
    query: "required name=search_term_string",
  },
});

const buildOrganizationJSONLD = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteConfig.distributor?.name ? `4Life с ${siteConfig.distributor.name}` : siteConfig.name,
  url: siteConfig.url,
  logo: toAbsoluteUrl("/favicon.svg") || toAbsoluteUrl(siteConfig.ogImage),
});

const buildPersonJSONLD = () => ({
  "@context": "https://schema.org",
  "@type": "Person",
  name: siteConfig.distributor?.name || "",
  url: `${siteConfig.url}/about-me`,
  image: toAbsoluteUrl(siteConfig.ogImage || "/favicon.svg"),
  jobTitle: siteConfig.distributor?.title || "",
  worksFor: { "@type": "Organization", name: "4Life" },
});

const upsertMeta = (attr: "name" | "property", key: string, content: string) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

export interface SEOProps {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  type?: "website" | "article" | "product";
  noIndex?: boolean;
  breadcrumbs?: { name: string; url: string }[];
  includeOrganizationAndPerson?: boolean;
  includeWebSiteSearch?: boolean;
}

export const SEO: React.FC<SEOProps> = ({
  title,
  description,
  path,
  image,
  type = "website",
  noIndex = false,
  breadcrumbs,
  includeOrganizationAndPerson = false,
  includeWebSiteSearch = false,
}) => {
  const url = toAbsoluteUrl(path) || siteConfig.url;
  const absoluteImage = toAbsoluteUrl(image || siteConfig.ogImage);
  const finalTitle = mergeTitle(title);
  const finalDesc = description ?? siteConfig.description;

  useEffect(() => {
    document.title = finalTitle;
    upsertMeta("name", "description", finalDesc);
    upsertMeta("name", "robots", noIndex ? "noindex, nofollow" : "index, follow");
    upsertMeta("property", "og:title", finalTitle);
    upsertMeta("property", "og:description", finalDesc);
    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:url", url);
    upsertMeta("property", "og:image", absoluteImage);
    upsertMeta("property", "og:site_name", siteConfig.name);
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", finalTitle);
    upsertMeta("name", "twitter:description", finalDesc);
    upsertMeta("name", "twitter:image", absoluteImage);

    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = url;

    const jsonLd: Record<string, unknown>[] = [];
    const bc = buildBreadcrumbsJSONLD(breadcrumbs);
    if (bc) jsonLd.push(bc);
    if (includeWebSiteSearch) jsonLd.push(buildWebSiteSearchJSONLD());
    if (includeOrganizationAndPerson) {
      jsonLd.push(buildOrganizationJSONLD());
      jsonLd.push(buildPersonJSONLD());
    }

    const scriptId = "seo-json-ld-4life";
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (jsonLd.length > 0) {
      if (!scriptEl) {
        scriptEl = document.createElement("script");
        scriptEl.id = scriptId;
        scriptEl.type = "application/ld+json";
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify(jsonLd);
    } else if (scriptEl) {
      scriptEl.remove();
    }
  }, [
    finalTitle,
    finalDesc,
    noIndex,
    type,
    url,
    absoluteImage,
    breadcrumbs,
    includeWebSiteSearch,
    includeOrganizationAndPerson,
  ]);

  return null;
};
```

## FILE: `tailwind.config.js`

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "var(--primary)",
        secondary: "var(--secondary)",
        accent: "var(--accent)",
        text: "var(--text)",
        "text-muted": "var(--text-muted)",
        bg: "var(--bg)",
        "bg-muted": "var(--bg-muted)",
        border: "var(--border)",
        background: {
          DEFAULT: "#03050a", // Clinical Obsidian
        },
      },
      fontFamily: {
        sans: ['"Manrope Variable"', '"Manrope"', "system-ui", "sans-serif"],
        heading: ['"Manrope Variable"', '"Manrope"', "system-ui", "sans-serif"],
        syne: ['"Syne Variable"', '"Syne"', "sans-serif"],
        serif: ['"Cormorant Garamond"', "Georgia", "serif"],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        "3xl": "0 35px 60px -15px rgba(0, 0, 0, 0.4)",
        "glass-sm": "0 4px 6px rgba(0, 0, 0, 0.1), 0 1px 3px rgba(0, 0, 0, 0.08)",
        "glass-md": "0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)",
        "4life": "0 4px 6px -1px rgba(0, 123, 255, 0.1), 0 2px 4px -2px rgba(0, 123, 255, 0.06)",
        glass: "0 4px 30px rgba(0, 0, 0, 0.1)",
        "glass-lg": "0 8px 40px rgba(0, 0, 0, 0.2)",
        "text-lg": "0 2px 8px rgba(0, 0, 0, 0.4)",
        "text-md": "0 1px 4px rgba(0, 0, 0, 0.3)",
        "text-sm": "0 1px 2px rgba(0, 0, 0, 0.2)",
        glow: "var(--glow)",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in-left": {
          "0%": { opacity: "0", transform: "translateX(-50px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        "slide-in-right": {
          "0%": { opacity: "0", transform: "translateX(50px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        "pulse-slow": {
          "0%, 100%": { opacity: ".7" },
          "50%": { opacity: ".3" },
        },
        "pulse-fast": {
          "0%, 100%": { transform: "scale(1)", opacity: "1" },
          "50%": { transform: "scale(1.05)", opacity: ".9" },
        },
        aurora: {
          "0%": {
            "background-position": "0% 50%",
            transform: "rotate(-5deg) scale(0.9)",
          },
          "25%": {
            "background-position": "50% 100%",
            transform: "rotate(5deg) scale(1.1)",
          },
          "50%": {
            "background-position": "100% 50%",
            transform: "rotate(-3deg) scale(0.95)",
          },
          "75%": {
            "background-position": "50% 0%",
            transform: "rotate(3deg) scale(1.05)",
          },
          "100%": {
            "background-position": "0% 50%",
            transform: "rotate(-5deg) scale(0.9)",
          },
        },
      },
      animation: {
        "fade-in": "fade-in 0.8s ease-out forwards",
        "slide-in-left": "slide-in-left 0.7s ease-out forwards",
        "slide-in-right": "slide-in-right 0.7s ease-out forwards",
        "pulse-slow": "pulse-slow 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "pulse-fast": "pulse-fast 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        aurora: "aurora 8s ease-in-out infinite alternate",
      },
      spacing: {
        128: "32rem",
        144: "36rem",
        160: "40rem",
        180: "45rem",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "3rem",
      },
      zIndex: {
        background: "-20",
        fluid: "-10",
        parallax: "0",
        content: "10",
        header: "100",
        overlay: "200",
      },
      maxWidth: {
        "8xl": "90rem",
      },
      opacity: Object.fromEntries(
        Array.from({ length: 101 }, (_, i) => [i, `${i / 100}`])
      ),
    },
  },
  plugins: [
    /** @param {{ addUtilities: Function }} param0 */
    function ({ addUtilities }) {
      const newUtilities = {
        ".pt-safe": {
          paddingTop: "env(safe-area-inset-top)",
        },
        ".pb-safe": {
          paddingBottom: "env(safe-area-inset-bottom)",
        },
        ".pl-safe": {
          paddingLeft: "env(safe-area-inset-left)",
        },
        ".pr-safe": {
          paddingRight: "env(safe-area-inset-right)",
        },
      };
      addUtilities(newUtilities);
    },
  ],
};
```

## FILE: `tsconfig.app.json`

```json
{
  "extends": "./config/typescript/tsconfig.base.json",
  "compilerOptions": {
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src", "src/**/*.d.ts"],
  "exclude": ["node_modules", "src/**/*.test.ts"]
}
```

## FILE: `vite.config.ts`

```ts
import react from "@vitejs/plugin-react";
import { resolve } from "path";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => {
  return {
    plugins: [react()],
    css: {
      devSourcemap: true,
    },
    // Conditionally configure esbuild to drop logs ONLY during production build
    esbuild: {
      drop: mode === "production" ? ["console", "debugger"] : [],
    },
    build: {
      target: "es2022",
      sourcemap: false,
      rollupOptions: {
        input: {
          main: resolve(__dirname, "index.html"),
        },
        output: {
          assetFileNames: (assetInfo) => {
            if (!assetInfo.name) return "assets/[name]-[hash][extname]";
            let extType = assetInfo.name.split(".").at(-1)?.toLowerCase() ?? "other";
            if (/^(png|jpe?g|svg|gif|tiff|bmp|ico|webp|avif)$/i.test(extType)) {
              extType = "img";
            } else if (/^(woff2?|ttf|otf|eot)$/i.test(extType)) {
              extType = "fonts";
            }
            return `assets/${extType}/[name]-[hash][extname]`;
          },
          chunkFileNames: "assets/js/[name]-[hash].js",
          entryFileNames: "assets/js/[name]-[hash].js",
          manualChunks(id) {
            if (id.includes("node_modules")) {
              if (/[\\/]node_modules[\\/](?:react|react-dom|react-router|react-router-dom|scheduler)[\\/]/.test(id)) {
                return "vendor-react";
              }
              if (id.includes("framer-motion")) return "vendor-framer-motion";
              if (id.includes("gsap")) return "vendor-gsap";
              if (id.includes("swiper")) return "vendor-swiper";
              if (/[\\/]node_modules[\\/]ogl(?:[\\/]|$)/.test(id)) return "vendor-webgl";
            }
            if (id.includes("/src/lib/webgl-fluid/")) return "webgl-fluid";
            return undefined;
          },
        },
      },
    },
    server: {
      port: 3000,
      strictPort: false,
      host: "0.0.0.0",
      open: false,
      hmr: process.env.DISABLE_HMR !== "true",
      watch: process.env.DISABLE_HMR === "true" ? null : {},
    },
    resolve: {
      alias: {
        "@": resolve(__dirname, "src"),
      },
    },
  };
});
```

================================================================================
# SECTION: 02-design-system-and-css
================================================================================

## FILE: `src/styles/base/animations.css`

```css
@keyframes hero-scroll-conveyor {
  0%,
  74% {
    transform: translate3d(0, 0, 0);
    opacity: 1;
    animation-timing-function: cubic-bezier(0.55, 0, 1, 0.45);
  }
  83% {
    transform: translate3d(0, 18px, 0);
    opacity: 0;
    animation-timing-function: step-end;
  }
  84% {
    transform: translate3d(0, -18px, 0);
    opacity: 0;
    animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
  }
  100% {
    transform: translate3d(0, 0, 0);
    opacity: 1;
  }
}

.hero-scroll-conveyor {
  animation: hero-scroll-conveyor 4.2s infinite;
  transform: translate3d(0, 0, 0);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

.hero-scroll-conveyor[data-paused="true"] {
  animation-play-state: paused;
}

@media (prefers-reduced-motion: reduce) {
  .hero-scroll-conveyor {
    animation: none;
  }
}
```

## FILE: `src/styles/base/base.css`

```css
/**
 * @module src/styles/base/base.css
 * @description Базовые слои Tailwind CSS 3.4 + CSS-переменные темы Clinical Obsidian.
 */

@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --color-primary: var(--primary, #06b6d4);
  --color-secondary: var(--secondary, #3b82f6);
  --color-accent: var(--accent, #22d3ee);
  --color-background: #03050a;

  --font-sans: "Manrope Variable", "Manrope", system-ui, sans-serif;
  --font-heading: "Manrope Variable", "Manrope", system-ui, sans-serif;
  --font-syne: "Syne Variable", "Syne", sans-serif;
  --font-serif: "Cormorant Garamond", Georgia, serif;
  --font-mono: "JetBrains Mono Variable", "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}
```

## FILE: `src/styles/base/fixes.css`

```css
@supports (-webkit-touch-callout: none) {
  input,
  textarea,
  select {
    font-size: 16px;
  }
}

html,
body {
  overflow-x: clip;
  max-width: 100%;
}

.fixed {
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
}

html {
  scrollbar-gutter: stable;
  scrollbar-width: none;
}

body::-webkit-scrollbar {
  display: none;
}
```

## FILE: `src/styles/base/modern-design.css`

```css
/**
 * @module src/styles/base/modern-design.css
 * @description Clinical Obsidian 2026/2027 Design Tokens & Button Primitives.
 * Removes legacy broken `.glass-backdrop-blur::before` selector so MorphingVideoSection
 * frosted refraction works deterministically across Firefox, Chrome, and Safari.
 */

:root {
  --space-xs: clamp(0.5rem, 0.428rem + 0.357vw, 0.75rem);
  --space-sm: clamp(0.75rem, 0.607rem + 0.714vw, 1.25rem);
  --space-md: clamp(1.25rem, 1.035rem + 1.071vw, 2rem);
  --space-lg: clamp(2rem, 1.428rem + 2.857vw, 4rem);
  --space-xl: clamp(4rem, 3rem + 4.5vw, 7.5rem);

  --canvas-obsidian: #03050a;
  --surface-elevated: #060a14;
  --surface-subtle: #09101f;
  --surface-card: rgba(6, 10, 20, 0.88);
  --surface-card-hover: rgba(10, 17, 32, 0.94);
  --surface-border: rgba(255, 255, 255, 0.08);
  --surface-border-strong: rgba(255, 255, 255, 0.14);
  --surface-shadow: 0 14px 40px -16px rgba(0, 0, 0, 0.65);
  --surface-shadow-hover: 0 22px 55px -16px rgba(0, 0, 0, 0.78);

  --heading-primary: #ffffff;
  --heading-secondary: #e2e8f0;
  --text-muted: #94a3b8;
  --accent-cyan: #22d3ee;
  --accent-gold: #c9a659;
  --accent-cream: #f0ede8;

  -webkit-text-size-adjust: 100%;
  -moz-osx-font-smoothing: grayscale;
  -webkit-font-smoothing: antialiased;
}

.btn-base {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  border-radius: 9999px;
  outline: 1px solid transparent;
  text-decoration: none;
  flex-shrink: 0;
  border: none;
  white-space: nowrap;
  transition:
    background-color 0.25s cubic-bezier(0.16, 1, 0.3, 1),
    color 0.25s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  -webkit-tap-highlight-color: transparent;
  transform: translate3d(0, 0, 0);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

.btn-base:active {
  transform: scale(0.96) translate3d(0, 0, 0) !important;
  transition: transform 0.1s cubic-bezier(0.16, 1, 0.3, 1);
}

.btn-primary-obsidian {
  background-color: #050914;
  color: #ffffff;
  box-shadow:
    inset 0 0 0 1px rgba(34, 211, 238, 0.38),
    inset 0 1px 1px rgba(255, 255, 255, 0.28),
    inset 0 -2px 6px rgba(0, 0, 0, 0.55),
    0 12px 28px -6px rgba(0, 0, 0, 0.65);
}

@media (hover: hover) and (pointer: fine) {
  .btn-primary-obsidian::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: radial-gradient(circle at 50% 120%, rgba(34, 211, 238, 0.24) 0%, transparent 62%);
    opacity: 0;
    transition: opacity 0.28s cubic-bezier(0.16, 1, 0.3, 1);
    z-index: 1;
    pointer-events: none;
  }
  .btn-primary-obsidian:hover::before {
    opacity: 1;
  }
  .btn-primary-obsidian:hover {
    box-shadow:
      inset 0 0 0 1px rgba(34, 211, 238, 0.58),
      inset 0 1px 1px rgba(255, 255, 255, 0.34),
      0 0 22px rgba(6, 182, 212, 0.18);
  }
}

.btn-primary-obsidian > span,
.btn-primary-obsidian > svg {
  position: relative;
  z-index: 2;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
}

.btn-gold-obsidian {
  background-color: #070a12;
  color: #f0ede8;
  box-shadow:
    inset 0 0 0 1px rgba(201, 166, 89, 0.48),
    inset 0 1px 1px rgba(240, 237, 232, 0.24),
    inset 0 -2px 6px rgba(0, 0, 0, 0.55),
    0 12px 28px -6px rgba(0, 0, 0, 0.65);
}

@media (hover: hover) and (pointer: fine) {
  .btn-gold-obsidian::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: radial-gradient(circle at 50% 120%, rgba(201, 166, 89, 0.24) 0%, transparent 62%);
    opacity: 0;
    transition: opacity 0.28s cubic-bezier(0.16, 1, 0.3, 1);
    z-index: 1;
    pointer-events: none;
  }
  .btn-gold-obsidian:hover::before {
    opacity: 1;
  }
  .btn-gold-obsidian:hover {
    box-shadow:
      inset 0 0 0 1px rgba(201, 166, 89, 0.72),
      inset 0 1px 1px rgba(240, 237, 232, 0.32),
      0 0 22px rgba(185, 151, 74, 0.2);
  }
}

.btn-gold-obsidian > span,
.btn-gold-obsidian > svg {
  position: relative;
  z-index: 2;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
}

.btn-secondary-ghost {
  color: #f1f5f9;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 100%);
  box-shadow:
    inset 0 0 0 1px rgba(255, 255, 255, 0.15),
    inset 0 1px 1px rgba(255, 255, 255, 0.18),
    inset 0 -1px 1.5px rgba(0, 0, 0, 0.3),
    0 4px 15px rgba(0, 0, 0, 0.3);
}

.tier-high.btn-input-desktop.btn-secondary-ghost {
  backdrop-filter: blur(12px) saturate(140%);
  -webkit-backdrop-filter: blur(12px) saturate(140%);
}

.tier-medium.btn-input-desktop.btn-secondary-ghost {
  backdrop-filter: blur(8px) saturate(125%);
  -webkit-backdrop-filter: blur(8px) saturate(125%);
}

.tier-low.btn-secondary-ghost,
.btn-input-touch.btn-secondary-ghost {
  background-color: rgba(255, 255, 255, 0.08);
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}

@media (hover: hover) and (pointer: fine) {
  .btn-secondary-ghost:hover {
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.13) 0%, rgba(255, 255, 255, 0.05) 100%);
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.26),
      inset 0 1px 1px rgba(255, 255, 255, 0.32),
      0 6px 20px rgba(0, 0, 0, 0.4);
  }
}

.btn-icon-action {
  padding: 0;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.gradient-heading {
  background-image: linear-gradient(135deg, #ffffff, #38bdf8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  color: transparent;
}

.pb-safe-area {
  padding-bottom: max(1.5rem, env(safe-area-inset-bottom));
}
```

## FILE: `src/styles/base/typography.css`

```css
/**
 * @module src/styles/base/typography.css
 * @description 2026/2027 Editorial Biotech Typography System (2+1 Rule):
 * - Primary Sans & Architectural Headings: Manrope Variable (razor-sharp native Cyrillic)
 * - Editorial Italic Accent: Cormorant Garamond Italic (human luxury warmth & contrast)
 * - Precision Tabular Data: JetBrains Mono Variable (LP, Partner ID, Moscow hours, indices)
 * - Scoped Legacy Display: .font-syne (preserved for Home Hero & MorphingVideo numerals)
 * Plus native CSS Scroll-Driven Animations (@supports animation-timeline: view())
 * paired 1-to-1 with Framer Motion fallback in ParallaxImage.tsx.
 * Canonical Design System & Kinetic Typography Constitution: src/styles/DESIGN_SYSTEM.md
 */

.typography-display {
  font-family: "Manrope Variable", "Manrope", sans-serif;
  font-weight: 600;
  color: #ffffff;
  font-size: clamp(2.4rem, 5.2vw + 0.85rem, 5.15rem);
  line-height: 1.03;
  letter-spacing: -0.036em;
  text-wrap: balance;
  overflow-wrap: break-word;
}

.typography-h1 {
  font-family: "Manrope Variable", "Manrope", sans-serif;
  font-weight: 600;
  font-size: clamp(2.25rem, 4.4vw + 0.75rem, 4.5rem);
  line-height: 1.04;
  letter-spacing: -0.034em;
  text-wrap: balance;
  overflow-wrap: break-word;
}

.typography-h2 {
  font-family: "Manrope Variable", "Manrope", sans-serif;
  font-weight: 600;
  font-size: clamp(1.75rem, 2.75vw + 0.65rem, 3.15rem);
  line-height: 1.1;
  letter-spacing: -0.028em;
  text-wrap: balance;
  overflow-wrap: break-word;
}

.typography-h3 {
  font-family: "Manrope Variable", "Manrope", sans-serif;
  font-weight: 600;
  font-size: clamp(1.2rem, 1.45vw + 0.35rem, 1.65rem);
  line-height: 1.22;
  letter-spacing: -0.018em;
  text-wrap: balance;
}

.typography-editorial-italic {
  font-family: "Cormorant Garamond", Georgia, serif;
  font-style: italic;
  font-weight: 500;
  letter-spacing: -0.012em;
  font-size: 1.09em;
  line-height: 0.98;
}

.typography-quote {
  font-family: "Cormorant Garamond", Georgia, serif;
  font-style: italic;
  font-weight: 400;
  font-size: clamp(1.55rem, 2.4vw + 0.5rem, 2.55rem);
  line-height: 1.3;
  letter-spacing: -0.008em;
  text-wrap: pretty;
}

/* Upright editorial serif for monumental section-opening manifestos (e.g. "Почему 4Life?", About 1949) */
.typography-manifesto {
  font-family: "Cormorant Garamond", Georgia, serif;
  font-style: normal;
  font-weight: 400;
  font-size: clamp(1.38rem, 2.15vw + 0.25rem, 2.18rem);
  line-height: 1.32;
  letter-spacing: -0.012em;
  text-wrap: pretty;
}

.typography-lead {
  font-family: "Manrope Variable", "Manrope", sans-serif;
  font-weight: 400;
  font-size: clamp(1.05rem, 1.15vw + 0.25rem, 1.3rem);
  line-height: 1.62;
  letter-spacing: 0.004em;
  text-wrap: pretty;
}

.typography-body {
  font-family: "Manrope Variable", "Manrope", sans-serif;
  font-weight: 400;
  font-size: clamp(0.9375rem, 0.5vw + 0.65rem, 1.0625rem);
  line-height: 1.68;
  letter-spacing: 0.006em;
  text-wrap: pretty;
}

.typography-label {
  font-family: "JetBrains Mono Variable", "JetBrains Mono", "Manrope Variable", monospace;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  font-size: clamp(0.65rem, 0.3vw + 0.52rem, 0.74rem);
}

.typography-mono {
  font-family: "JetBrains Mono Variable", "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
  font-variant-numeric: tabular-nums;
}

.font-syne {
  font-family: "Syne Variable", "Syne", sans-serif;
}

@media (max-height: 700px) {
  .typography-display {
    font-size: clamp(2rem, 4.4vw + 0.75rem, 3.7rem) !important;
  }
}

/* ─── Native CSS Scroll-Driven Animations (Chrome 115+, Safari 26+, Firefox 159+) ───
   Paired 1-to-1 mathematically with Framer Motion fallback for older engines. */
@keyframes sda-window-parallax {
  from {
    transform: translate3d(0, -6%, 0) scale(1.06);
  }
  to {
    transform: translate3d(0, 6%, 0) scale(1);
  }
}

@keyframes sda-curtain-unveil {
  from {
    clip-path: inset(12% 0% 12% 0% round 1.75rem);
    opacity: 0.55;
  }
  to {
    clip-path: inset(0% 0% 0% 0% round 1.75rem);
    opacity: 1;
  }
}

@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .sda-parallax-img {
      animation: sda-window-parallax 1ms linear both;
      animation-timeline: view();
      animation-range: entry 0% exit 100%;
    }

    .sda-curtain-frame {
      animation: sda-curtain-unveil 1ms cubic-bezier(0.16, 1, 0.3, 1) both;
      animation-timeline: view();
      animation-range: entry 0% cover 34%;
    }
  }
}
```

## FILE: `src/styles/base/utilities.css`

```css
.line-clamp-2 {
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.line-clamp-3 {
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

.will-change-transform {
  will-change: transform;
}
```

## FILE: `src/styles/components/spatial-sections.css`

```css
/**
 * @module src/styles/components/spatial-sections.css
 * @description Baseline 2026 Native CSS Scroll-Driven Animations (`animation-timeline: view()`)
 * for Scene 04 (Partnership Z-Depth) and Scene 05 (Biophysical Bottle Convergence).
 *
 * - Runs 100% on the browser compositor thread (0ms JS main-thread scroll overhead, native 120Hz touch!).
 * - Guarded strictly by `@supports (animation-timeline: view())` and `@media (prefers-reduced-motion: no-preference)`.
 * - `animation-timeline` and `animation-range` are always declared AFTER `animation` shorthand.
 * - Low hardware tier omits `.sda-*` classes in JSX so budget devices render instantaneously at 0ms cost.
 */

@keyframes sdaDepthEmerge {
  from {
    opacity: 0.18;
    transform: translate3d(0, 34px, 0) scale(0.94);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
}

@keyframes sdaPortalBreath {
  from {
    transform: scale(1.12) translate3d(0, 12px, 0);
  }
  to {
    transform: scale(1) translate3d(0, -10px, 0);
  }
}

@keyframes sdaConvergeLeft {
  from {
    opacity: 0.3;
    transform: translate3d(-16px, 20px, 0) scale(0.94);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
}

@keyframes sdaConvergeRight {
  from {
    opacity: 0.3;
    transform: translate3d(16px, 20px, 0) scale(0.94);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
}

@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .sda-depth-emerge {
      animation: sdaDepthEmerge 1ms linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 32%;
    }

    .sda-portal-breath {
      animation: sdaPortalBreath 1ms linear both;
      animation-timeline: view();
      animation-range: entry 0% exit 100%;
    }

    .sda-converge-left {
      animation: sdaConvergeLeft 1ms linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 24%;
    }

    .sda-converge-right {
      animation: sdaConvergeRight 1ms linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 24%;
    }
  }
}
```

## FILE: `src/styles/globals.css`

```css
/* src/styles/globals.css */
/**
 * @module src/styles/globals.css
 * @description Глобальные стили приложения. 
 *
 * ОПТИМИЗАЦИЯ ZERO-STATE:
 * Полностью удалены бесконечные CSS @keyframes. Вся анимация фона теперь
 * управляется через Framer Motion и привязана к Scroll-таймлайну. 
 *
 * @author Kort
 * @version 8.3.0
 */

/* Import component styles */
@import "./components/product-detail-modal.css";
@import "./base/utilities.css";
@import "./base/typography.css";

:root {
  --foreground-rgb: 148, 163, 184; /* Slate-400 (#94a3b8) */
  --background-start-rgb: 3, 5, 10; /* Clinical Obsidian (#03050a) */
  --background-end-rgb: 3, 5, 10; /* Clinical Obsidian (#03050a) */

  --perspective: 1500px;
  --grid-item-ratio: 1.5;
  --grid-width: 100%;
  --grid-height: auto;
  --grid-gap: 2vw;
  --grid-columns: 4;
  --grid-inner-scale: 1;

  --slate-body: #94a3b8;
  --font-body: "Manrope Variable", "Manrope", system-ui, sans-serif;
}

html {
  position: relative;
  scroll-behavior: auto;
  cursor: default;
  -webkit-user-select: none;
  user-select: none;
}

body {
  color: rgb(var(--foreground-rgb));
  font-family:
    "Manrope Variable",
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    Roboto,
    Oxygen,
    Ubuntu,
    Cantarell,
    "Open Sans",
    "Helvetica Neue",
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  overflow-x: clip;
  cursor: default;
  -webkit-user-select: none;
  user-select: none;
}

body.menu-open,
html.menu-open,
body.modal-open,
html.modal-open,
html.lenis-stopped,
body.lenis-stopped {
  overflow: hidden !important;
  overscroll-behavior: none;
}

*,
*::before,
*::after {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  cursor: inherit;
}

/* Studio-grade cursor discipline: pointer strictly on interactive controls */
a,
button,
[role="button"],
[role="tab"],
input[type="button"],
input[type="submit"],
input[type="reset"],
input[type="range"],
input[type="checkbox"],
input[type="radio"],
summary,
select,
label[for],
.cursor-pointer {
  cursor: pointer;
}

/* Text cursor & selection strictly on true editable fields */
input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="range"]):not([type="checkbox"]):not([type="radio"]),
textarea,
[contenteditable="true"] {
  cursor: text;
  -webkit-user-select: text;
  user-select: text;
}

button:disabled,
input:disabled,
[aria-disabled="true"] {
  cursor: not-allowed;
}

/* Smart user-select: copyable product/contact/FAQ text without noisy I-beam flicker on hover */
.selectable-text,
[data-selectable="true"],
address,
code,
pre {
  -webkit-user-select: text;
  user-select: text;
  cursor: default;
}

/* Branded Clinical Obsidian text selection highlight */
::selection {
  background-color: rgba(6, 182, 212, 0.28);
  color: #ffffff;
}

/* Eliminate accidental ghost image / link dragging on rapid clicks */
img,
svg,
video,
canvas,
a {
  -webkit-user-drag: none;
  user-select: none;
}

/* ИСПРАВЛЕНИЕ: Удалены тяжелый глобальный transition и дорогой селектор [style*="transform:"] */

.swiper-wrapper {
  transition-property: transform;
}

.swiper-pagination {
  pointer-events: none;
}

/* ОПТИМИЗАЦИЯ CHROME: content-visibility изолирует расчет лэйаута вне экрана */
.grid-wrap {
  height: var(--grid-height);
  width: var(--grid-width);
  display: grid;
  grid-template-columns: repeat(var(--grid-columns), 1fr);
  gap: var(--grid-gap);
  transform-style: preserve-3d;
  backface-visibility: hidden;
  transform: translate3d(0, 0, 0);
}

.grid__item {
  width: 100%;
  height: auto;
  position: relative;
  border-radius: 12px;
}

.grid__item-inner {
  height: 100%;
  width: 100%;
  background-size: cover;
  background-position: center;
  border-radius: 12px;
  image-rendering: auto;
}

@media (prefers-reduced-motion: reduce) {
  .pixel-overlay {
    display: none;
  }
}

.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

.safe-area-inset-bottom {
  padding-bottom: env(safe-area-inset-bottom);
}

.editorial-body {
  font-family: var(--font-body) !important;
  font-weight: 300 !important;
  color: var(--slate-body) !important;
  line-height: 1.7 !important;
  text-wrap: pretty !important;
}

.bg-noise-overlay {
  position: absolute;
  inset: 0;
  z-index: 1;
  background-image: radial-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 0);
  background-size: 24px 24px;
  opacity: 0.25;
  pointer-events: none;
  transform: translateZ(0);
}

html.perf-low .bg-noise-overlay {
  display: none;
}
```

## FILE: `src/styles/header-premium.css`

```css
:root {
  --header-dark-bg: #050811;
  --header-dark-surface: #0a0f1d;
  --header-dark-accent: #131b2e;
  --header-dark-highlight: #1d283d;
  --header-dark-glow: #00d4ff;
  --header-dark-glow-rgb: 0, 212, 255;
}

.header-premium {
  position: fixed;
  top: 0.5rem;
  left: 0.5rem;
  right: 0.5rem;
  margin: 0 auto;
  width: calc(100% - 1rem);
  max-width: 1240px;
  z-index: 100;
  padding: 0.5rem 1.25rem;
  border-radius: 9999px;
  will-change: transform;
  contain: layout style paint;
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  isolation: isolate;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  transform: translateY(0px) translateZ(0);
}

@media (min-width: 1024px) {
  .header-premium {
    padding: 0.72rem 1.25rem;
    max-width: 1280px;
    top: 0.5rem;
    left: 0.75rem;
    right: 0.75rem;
    width: calc(100% - 1.5rem);
  }
}

@media (min-width: 1280px) {
  .header-premium {
    padding: 0.85rem 2rem;
  }
}

.header-premium--dark {
  background:
    radial-gradient(ellipse 150% 60% at 50% -10%, rgba(var(--header-dark-glow-rgb), 0.15) 0%, transparent 70%),
    linear-gradient(
      90deg,
      transparent 0%,
      rgba(var(--header-dark-glow-rgb), 0.04) 20%,
      transparent 40%,
      transparent 60%,
      rgba(var(--header-dark-glow-rgb), 0.04) 80%,
      transparent 100%
    ),
    linear-gradient(
      135deg,
      var(--header-dark-bg) 0%,
      var(--header-dark-surface) 15%,
      var(--header-dark-accent) 35%,
      var(--header-dark-highlight) 50%,
      var(--header-dark-accent) 65%,
      var(--header-dark-surface) 85%,
      var(--header-dark-bg) 100%
    );

  box-shadow:
    inset 0 1.5px 2px rgba(255, 255, 255, 0.12),
    inset 0 -3px 6px rgba(0, 0, 0, 0.95),
    inset 1.5px 0 3px rgba(var(--header-dark-glow-rgb), 0.06),
    inset -1.5px 0 3px rgba(var(--header-dark-glow-rgb), 0.06),
    0 20px 50px rgba(0, 0, 0, 0.6);

  border: 1px solid rgba(var(--header-dark-glow-rgb), 0.24);
}

.header-premium::before {
  content: "";
  position: absolute;
  top: 1px;
  left: 1px;
  right: 1px;
  bottom: 1px;
  border-radius: inherit;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, transparent 50%);
  pointer-events: none;
}

.header-content {
  position: relative;
  z-index: 10;
  max-width: 112rem;
  margin: 0 auto;
}

/* 1:1 Metallic Cyan Text Shine — 0 JS rAF, isolated paint containment, auto-paused off-screen */
@keyframes header-metallic-shine {
  0% {
    background-position: 150% center;
  }
  54.545% {
    background-position: -50% center;
  }
  100% {
    background-position: -50% center;
  }
}

.text-metallic-shine {
  display: inline-block;
  background-image: linear-gradient(
    110deg,
    currentColor 0%,
    currentColor 40%,
    #00ccff 50%,
    currentColor 60%,
    currentColor 100%
  );
  background-size: 200% auto;
  background-position: 150% center;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  contain: layout style paint;
  animation: header-metallic-shine var(--shine-cycle-duration, 5.5s) linear infinite;
}

.header-premium[data-header-hidden="true"] .text-metallic-shine {
  animation-play-state: paused;
}

@media (prefers-reduced-motion: reduce) {
  .header-premium {
    transition: none !important;
  }
  .text-metallic-shine {
    animation: none !important;
    background-image: none !important;
    -webkit-text-fill-color: currentColor !important;
  }
}
```

================================================================================
# SECTION: 03-engines-hooks-and-contexts
================================================================================

## FILE: `src/components/transitions/PageEntrance.tsx`

```tsx
/**
 * @module PageEntrance
 * @description Global staged hero entrance orchestrator (Awwwards SOTY 2026+).
 *
 * Calibrated transition sync delays (mathematically matched to ease inflection points):
 * - Preloader (`index.html` outroTl: fade starts at 200ms, 1300ms power3.inOut -> 50% open at 850ms): 700ms
 * - Elastic GPU Wave (`WaveTransition` out: WAAPI C∞ cubic-bezier -> center arch opens ~67vh at ~35% of outTotalSec): dynamic `entranceDelayMs` (fallback 270ms)
 * - Browser POP Veil (`PopTransitionOverlay` exit: 850ms [0.32,0.72,0,1] -> ~50% translucent around 160ms): 160ms
 * - Mobile Menu Wave (`TheodoreMenu` reverse from fullBlack: 300ms power2.in hinge -> 800ms power4.out drop): 300ms
 *
 * Supports:
 * - Masked line-clip H1 reveal (`[data-entrance-line]`) + horizontal Swiss hairline draw (`[data-entrance-line-rule]`)
 * - 100% backward-compatible standard reveal (`[data-entrance="badge|title|lead|buttons"]`) on secondary pages
 * - Zero-FOUC `useLayoutEffect` GSAP choreography + instant static render on `tier === "low"` / reduced motion.
 */

import { usePerformanceTier } from "@/hooks/usePerformanceTier";
import { gsap } from "gsap";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigationType } from "react-router-dom";

const PRELOADER_DELAY = 700;
const PC_ROUTE_DELAY = 270;
const POP_DELAY = 160;
const MOBILE_MENU_SYNC_DELAY = 300;

interface PageEntranceProps {
  children: React.ReactNode;
  className?: string;
}

type WindowWithTransitionFlags = Window & {
  __preloaderFinished?: boolean;
  __lastPopTimestamp?: number;
};

type EntranceTriggerType = "preload" | "route" | "pop" | "mobile-menu" | "immediate";

const getPrefersReducedMotion = (): boolean =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const PageEntrance: React.FC<PageEntranceProps> = ({ children, className }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const tier = usePerformanceTier();
  const navigationType = useNavigationType();
  const prefersReducedMotion = getPrefersReducedMotion();
  const isStatic = tier === "low" || prefersReducedMotion;

  const [isActive, setIsActive] = useState(isStatic);
  const eventTriggeredRef = useRef(isStatic);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (isStatic) {
      eventTriggeredRef.current = true;
      setIsActive(true);
      return;
    }

    const win = window as WindowWithTransitionFlags;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const triggerStart = (type: EntranceTriggerType, customDelayMs?: number) => {
      if (eventTriggeredRef.current) return;
      eventTriggeredRef.current = true;
      if (timerId) clearTimeout(timerId);

      let delay = PC_ROUTE_DELAY;
      if (typeof customDelayMs === "number") {
        delay = customDelayMs;
      } else if (type === "preload") {
        delay = PRELOADER_DELAY;
      } else if (type === "pop") {
        delay = POP_DELAY;
      } else if (type === "mobile-menu") {
        delay = MOBILE_MENU_SYNC_DELAY;
      } else if (type === "immediate") {
        delay = 0;
      }

      if (delay <= 0) {
        setIsActive(true);
        return;
      }

      timerId = setTimeout(() => {
        setIsActive(true);
      }, delay);
    };

    const handlePreloaderStart = () => triggerStart("preload");
    const handlePopTransition = () => triggerStart("pop");
    const handleRouteTransition = (e: Event) => {
      const customEvent = e as CustomEvent<{ fromMobileMenu?: boolean; entranceDelayMs?: number }>;
      if (customEvent.detail?.fromMobileMenu) {
        triggerStart("mobile-menu");
      } else if (typeof customEvent.detail?.entranceDelayMs === "number") {
        triggerStart("route", customEvent.detail.entranceDelayMs);
      } else {
        triggerStart("route");
      }
    };

    window.addEventListener("preloader-outro-start", handlePreloaderStart);
    window.addEventListener("menu-transition-complete", handleRouteTransition);
    window.addEventListener("pop-transition-complete", handlePopTransition);

    // Race-free readiness check: respects in-progress preloader outro opacity & active route transitions
    const checkReady = (isInitialSyncCheck: boolean) => {
      if (eventTriggeredRef.current) return true;
      const isTransitionActive = Boolean(window.__menuTransitionInProgress || window.__popTransitionInProgress);
      if (isTransitionActive) return false;

      const preloaderEl = document.getElementById("preloader");
      if (!preloaderEl) {
        // React Router mounts POP routes BEFORE RouteChangeHandler's window popstate listener runs (~5ms later).
        // Defer one poll tick on POP so RouteChangeHandler sets __popTransitionInProgress first.
        if (isInitialSyncCheck && navigationType === "POP") {
          return false;
        }
        const recentPop =
          typeof win.__lastPopTimestamp === "number" && performance.now() - win.__lastPopTimestamp < 900;
        if (recentPop) {
          triggerStart("pop");
        } else {
          // Preloader already removed and no route transition is running (e.g. lazy chunk mounted late)
          triggerStart("immediate");
        }
        return true;
      }

      if (win.__preloaderFinished) {
        // Preloader outro is already underway when PageEntrance mounted: align to live opacity
        const currentOpacity = parseFloat(window.getComputedStyle(preloaderEl).opacity || "1");
        const remainingDelay = currentOpacity > 0.78 ? 420 : currentOpacity > 0.45 ? 120 : 0;
        triggerStart("preload", remainingDelay);
        return true;
      }

      return false;
    };

    const immediate = checkReady(true);
    const pollingInterval = immediate
      ? null
      : setInterval(() => {
          if (checkReady(false) && pollingInterval) {
            clearInterval(pollingInterval);
          }
        }, 50);

    return () => {
      if (timerId) clearTimeout(timerId);
      if (pollingInterval) clearInterval(pollingInterval);
      window.removeEventListener("preloader-outro-start", handlePreloaderStart);
      window.removeEventListener("menu-transition-complete", handleRouteTransition);
      window.removeEventListener("pop-transition-complete", handlePopTransition);
    };
  }, [isStatic, navigationType]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const badge = container.querySelector<HTMLElement>('[data-entrance="badge"]');
    const title = container.querySelector<HTMLElement>('[data-entrance="title"]');
    const lead = container.querySelector<HTMLElement>('[data-entrance="lead"]');
    const buttonsContainer = container.querySelector<HTMLElement>('[data-entrance="buttons"]');
    const lines = Array.from(container.querySelectorAll<HTMLElement>("[data-entrance-line]"));
    const lineRule = container.querySelector<HTMLElement>("[data-entrance-line-rule]");

    const allNodes = [badge, title, lead, buttonsContainer, ...lines, lineRule].filter(
      (el): el is HTMLElement => el !== null,
    );

    if (isStatic) {
      gsap.set(container, { clearProps: "opacity" });
      if (allNodes.length > 0) {
        gsap.set(allNodes, { clearProps: "transform,opacity,willChange" });
      }
      return;
    }

    if (!isActive || allNodes.length === 0) return;

    const isHigh = tier === "high";

    const ctx = gsap.context(() => {
      // Reveal wrapper synchronously inside useLayoutEffect before paint so children never flash
      gsap.set(container, { opacity: 1 });

      if (lines.length > 0) {
        if (title) {
          gsap.set(title, { opacity: 1, y: 0 });
        }

        const animatedNodes: HTMLElement[] = [...lines];
        const tl = gsap.timeline({
          onComplete: () => {
            gsap.set(container, { clearProps: "opacity" });
            gsap.set(animatedNodes, { clearProps: "transform,opacity,willChange" });
          },
        });

        if (badge) {
          animatedNodes.push(badge);
          tl.fromTo(
            badge,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: isHigh ? 1.05 : 0.85,
              ease: "power3.out",
              force3D: true,
            },
            0,
          );
        }

        tl.fromTo(
          lines,
          { yPercent: 108, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: isHigh ? 1.15 : 0.95,
            stagger: 0.09,
            ease: "power4.out",
            force3D: true,
          },
          0.06,
        );

        const counterweightTargets = [lead, buttonsContainer].filter(
          (el): el is HTMLElement => el !== null,
        );
        if (counterweightTargets.length > 0) {
          animatedNodes.push(...counterweightTargets);
          tl.fromTo(
            counterweightTargets,
            { opacity: 0, y: 22 },
            {
              opacity: 1,
              y: 0,
              duration: isHigh ? 1.05 : 0.85,
              stagger: 0.11,
              ease: "power3.out",
              force3D: true,
            },
            0.22,
          );
        }

        if (lineRule) {
          animatedNodes.push(lineRule);
          tl.fromTo(
            lineRule,
            { scaleX: 0, transformOrigin: "left center" },
            {
              scaleX: 1,
              duration: 1.15,
              ease: "power3.out",
              force3D: true,
            },
            0.18,
          );
        }
      } else {
        const legacyTargets = [badge, title, lead, buttonsContainer].filter(
          (el): el is HTMLElement => el !== null,
        );
        if (legacyTargets.length === 0) return;

        gsap.fromTo(
          legacyTargets,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: isHigh ? 1.35 : 1.05,
            stagger: 0.12,
            ease: "power3.out",
            force3D: true,
            onComplete: () => {
              gsap.set(container, { clearProps: "opacity" });
              gsap.set(legacyTargets, { clearProps: "transform,opacity,willChange" });
            },
          },
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [isActive, isStatic, tier]);

  const initialStyle = !isActive && !isStatic ? { opacity: 0 } : undefined;

  return (
    <div ref={containerRef} className={className} style={initialStyle}>
      {children}
    </div>
  );
};

export default PageEntrance;
```

## FILE: `src/components/transitions/WaveTransition.tsx`

```tsx
/**
 * @module src/components/transitions/WaveTransition.tsx
 * @description 6-Bucket 100% Off-Main-Thread GPU-Compositor Elastic Liquid-Silk Wave Engine
 * (Awwwards SOTY 2026+).
 *
 * Modes:
 * - `elastic-compositor` (ALL 6 buckets — desktop/touch × high/medium/low):
 *   Two hardware-composited layers (`sheetRef` `translate3d` + pre-baked parabolic SVG arch
 *   caps `scale3d(1, sy, 1)`) driven by native Web Animations API (WAAPI) on the browser's
 *   GPU Compositor Thread (~0.15ms/frame, 0 main-thread JS ticks during motion, 0 SVG `d`
 *   re-tessellation, true native 120Hz ProMotion on iOS Safari & silky 144/240Hz on PC).
 * - `reduced-fade` (`prefers-reduced-motion`): Clean minimal obsidian opacity dissolve.
 *
 * VRAM & Compositor Discipline:
 * - Zero idle GPU layers: `visibility: hidden` + `will-change: auto` + cancelled WAAPI handles
 *   whenever idle.
 * - Instant `pointer-events: none` on `out` start so users can interact immediately.
 * - Graceful GSAP `transform` fallback if `Element.prototype.animate` is unavailable.
 */

import { gsap } from "gsap";
import { forwardRef, useImperativeHandle, useRef } from "react";
import {
  buildElasticWaveKeyframes,
  ELASTIC_WAVE_BOTTOM_ARCH_PATH,
  ELASTIC_WAVE_CAP_VIEWBOX,
  ELASTIC_WAVE_MIN_CAP_SCALE,
  ELASTIC_WAVE_OVERSHOOT_VH,
  ELASTIC_WAVE_TOP_DOME_PATH,
  evaluateElasticWaveState,
  type WaveDirection,
  type WaveTransitionProfile,
} from "./waveTransitionConfig";

export interface TransitionHandle {
  play: (direction: WaveDirection, profile: WaveTransitionProfile) => Promise<void>;
  forceHide: () => void;
}

export const WAVE_OVERLAY_ID = "wave-transition-overlay";

const supportsWaapi = (el: Element): boolean => typeof el.animate === "function";

export const WaveTransition = forwardRef<TransitionHandle>((_, ref) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const topCapRef = useRef<SVGSVGElement>(null);
  const bottomCapRef = useRef<SVGSVGElement>(null);
  const fadeLayerRef = useRef<HTMLDivElement>(null);

  const activeAnimationsRef = useRef<Animation[]>([]);
  const fallbackTweenRef = useRef<gsap.core.Tween | null>(null);
  const playTokenRef = useRef(0);

  const cancelRunningMotion = () => {
    for (const anim of activeAnimationsRef.current) {
      try {
        anim.cancel();
      } catch {
        /* ignore already-idle animations */
      }
    }
    activeAnimationsRef.current = [];

    if (fallbackTweenRef.current) {
      fallbackTweenRef.current.kill();
      fallbackTweenRef.current = null;
    }
  };

  const resetAllLayersIdle = () => {
    playTokenRef.current += 1;
    cancelRunningMotion();

    const overlay = overlayRef.current;
    const sheet = sheetRef.current;
    const topCap = topCapRef.current;
    const bottomCap = bottomCapRef.current;
    const fadeLayer = fadeLayerRef.current;

    if (sheet) {
      sheet.style.visibility = "hidden";
      sheet.style.willChange = "auto";
      sheet.style.transform = `translate3d(0, ${100 + ELASTIC_WAVE_OVERSHOOT_VH}%, 0)`;
    }
    if (topCap) {
      topCap.style.visibility = "hidden";
      topCap.style.willChange = "auto";
      topCap.style.transform = `scale3d(1, ${ELASTIC_WAVE_MIN_CAP_SCALE}, 1)`;
    }
    if (bottomCap) {
      bottomCap.style.visibility = "hidden";
      bottomCap.style.willChange = "auto";
      bottomCap.style.transform = `scale3d(1, ${ELASTIC_WAVE_MIN_CAP_SCALE}, 1)`;
    }
    if (fadeLayer) {
      fadeLayer.style.visibility = "hidden";
      fadeLayer.style.opacity = "0";
      fadeLayer.style.willChange = "auto";
    }
    if (overlay) {
      overlay.style.visibility = "hidden";
      overlay.style.pointerEvents = "none";
      overlay.dataset.waveState = "idle";
      overlay.dataset.waveEngine = "idle";
    }
  };

  const play = (direction: WaveDirection, profile: WaveTransitionProfile): Promise<void> => {
    return new Promise((resolve) => {
      const overlay = overlayRef.current;
      const sheet = sheetRef.current;
      const topCap = topCapRef.current;
      const bottomCap = bottomCapRef.current;
      const fadeLayer = fadeLayerRef.current;

      if (!overlay) {
        resolve();
        return;
      }

      const token = ++playTokenRef.current;
      cancelRunningMotion();

      overlay.style.visibility = "visible";
      overlay.dataset.waveMode = profile.mode;
      overlay.dataset.waveState = direction;
      overlay.style.pointerEvents = direction === "in" ? "auto" : "none";

      const durationMs = Math.max(
        16,
        Math.round((direction === "in" ? profile.inTotalSec : profile.outTotalSec) * 1000),
      );

      const finish = () => {
        if (token !== playTokenRef.current) {
          resolve();
          return;
        }
        if (direction === "in") {
          overlay.dataset.waveState = "covered";
          // Lock solid obsidian state cleanly on inline style before releasing WAAPI fill handles
          if (profile.mode === "elastic-compositor" && sheet && topCap && bottomCap) {
            sheet.style.transform = "translate3d(0, 0%, 0)";
            topCap.style.visibility = "hidden";
            topCap.style.willChange = "auto";
            topCap.style.transform = `scale3d(1, ${ELASTIC_WAVE_MIN_CAP_SCALE}, 1)`;
            bottomCap.style.visibility = "hidden";
            bottomCap.style.willChange = "auto";
            bottomCap.style.transform = `scale3d(1, ${ELASTIC_WAVE_MIN_CAP_SCALE}, 1)`;
            cancelRunningMotion();
          } else if (profile.mode === "reduced-fade" && fadeLayer) {
            fadeLayer.style.opacity = "1";
            cancelRunningMotion();
          }
        } else {
          resetAllLayersIdle();
        }
        resolve();
      };

      // Mode 1: Reduced Motion — minimal obsidian opacity dissolve (WAAPI compositor with GSAP fallback)
      if (profile.mode === "reduced-fade" && fadeLayer) {
        if (sheet) {
          sheet.style.visibility = "hidden";
          sheet.style.willChange = "auto";
        }
        if (topCap) topCap.style.visibility = "hidden";
        if (bottomCap) bottomCap.style.visibility = "hidden";

        fadeLayer.style.visibility = "visible";
        fadeLayer.style.willChange = "opacity";
        const fromOpacity = direction === "in" ? 0 : 1;
        const toOpacity = direction === "in" ? 1 : 0;
        fadeLayer.style.opacity = String(fromOpacity);

        if (supportsWaapi(fadeLayer)) {
          overlay.dataset.waveEngine = "waapi-fade";
          const anim = fadeLayer.animate([{ opacity: fromOpacity }, { opacity: toOpacity }], {
            duration: durationMs,
            easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
            fill: "forwards",
          });
          activeAnimationsRef.current = [anim];
          anim.finished.then(finish, () => resolve());
        } else {
          overlay.dataset.waveEngine = "gsap-fade";
          fallbackTweenRef.current = gsap.fromTo(
            fadeLayer,
            { opacity: fromOpacity },
            {
              opacity: toOpacity,
              duration: durationMs / 1000,
              ease: "power2.out",
              onComplete: finish,
            },
          );
        }
        return;
      }

      // Mode 2: 100% Off-Main-Thread GPU Compositor Elastic Liquid-Silk Wave (ALL 6 buckets)
      if (!sheet || !topCap || !bottomCap) {
        if (direction === "out") resetAllLayersIdle();
        resolve();
        return;
      }

      if (fadeLayer) {
        fadeLayer.style.visibility = "hidden";
        fadeLayer.style.opacity = "0";
        fadeLayer.style.willChange = "auto";
      }

      const activeCap = direction === "in" ? topCap : bottomCap;
      const inactiveCap = direction === "in" ? bottomCap : topCap;
      const capHeightCss = `${profile.archHeightVh}%`;

      inactiveCap.style.visibility = "hidden";
      inactiveCap.style.willChange = "auto";
      inactiveCap.style.transform = `scale3d(1, ${ELASTIC_WAVE_MIN_CAP_SCALE}, 1)`;

      activeCap.style.height = capHeightCss;
      activeCap.style.visibility = profile.archHeightVh > 0 ? "visible" : "hidden";
      activeCap.style.willChange = "transform";

      sheet.style.visibility = "visible";
      sheet.style.willChange = "transform";

      const initialState = evaluateElasticWaveState(direction, 0, profile.archHeightVh);
      sheet.style.transform = `translate3d(0, ${initialState.sheetYPercent.toFixed(4)}%, 0)`;
      activeCap.style.transform = `scale3d(1, ${initialState.capScaleY.toFixed(5)}, 1)`;

      if (supportsWaapi(sheet) && supportsWaapi(activeCap)) {
        overlay.dataset.waveEngine = "waapi-compositor";
        const { sheetKeyframes, capKeyframes } = buildElasticWaveKeyframes(
          direction,
          profile.archHeightVh,
          profile.keyframeSteps,
        );

        const timing: KeyframeAnimationOptions = {
          duration: durationMs,
          easing: "linear",
          fill: "forwards",
        };

        const sheetAnim = sheet.animate(sheetKeyframes as Keyframe[], timing);
        const capAnim = activeCap.animate(capKeyframes as Keyframe[], timing);

        // Guarantee identical compositor timeline origin for zero sub-frame drift
        if (sheetAnim.startTime !== null) {
          capAnim.startTime = sheetAnim.startTime;
        }

        activeAnimationsRef.current = [sheetAnim, capAnim];
        Promise.all([sheetAnim.finished, capAnim.finished]).then(finish, () => resolve());
        return;
      }

      // Graceful GSAP pure-transform fallback (still zero SVG `d` mutation)
      overlay.dataset.waveEngine = "gsap-compositor";
      const progress = { t: 0 };
      fallbackTweenRef.current = gsap.to(progress, {
        t: 1,
        duration: durationMs / 1000,
        ease: "none",
        onUpdate: () => {
          const state = evaluateElasticWaveState(direction, progress.t, profile.archHeightVh);
          sheet.style.transform = `translate3d(0, ${state.sheetYPercent.toFixed(4)}%, 0)`;
          activeCap.style.transform = `scale3d(1, ${state.capScaleY.toFixed(5)}, 1)`;
        },
        onComplete: finish,
      });
    });
  };

  useImperativeHandle(ref, () => ({
    play,
    forceHide: resetAllLayersIdle,
  }));

  return (
    <div
      ref={overlayRef}
      id={WAVE_OVERLAY_ID}
      aria-hidden="true"
      data-wave-state="idle"
      data-wave-mode="elastic-compositor"
      data-wave-engine="idle"
      className="fixed -top-px -bottom-px left-0 right-0 pointer-events-none z-[2147483646] overflow-hidden"
      style={{ visibility: "hidden" }}
    >
      {/* Layer 1: Unified GPU-Compositor Elastic Liquid-Silk Sheet (ALL 6 Hardware Buckets) */}
      <div
        ref={sheetRef}
        data-wave-part="sheet"
        className="absolute inset-0 pointer-events-none"
        style={{
          visibility: "hidden",
          transform: `translate3d(0, ${100 + ELASTIC_WAVE_OVERSHOOT_VH}%, 0)`,
        }}
      >
        {/* Leading Convex Parabolic Dome (active on IN, anchored flush to top of solid core) */}
        <svg
          ref={topCapRef}
          data-wave-part="top-cap"
          className="absolute left-0 w-full pointer-events-none"
          viewBox={ELASTIC_WAVE_CAP_VIEWBOX}
          preserveAspectRatio="none"
          shapeRendering="geometricPrecision"
          style={{
            bottom: "calc(100% - 2px)",
            height: "26%",
            transformOrigin: "50% 100%",
            transform: `scale3d(1, ${ELASTIC_WAVE_MIN_CAP_SCALE}, 1)`,
            visibility: "hidden",
          }}
        >
          <path d={ELASTIC_WAVE_TOP_DOME_PATH} fill="#03050a" />
        </svg>

        {/* Solid Full-Viewport Obsidian Core */}
        <div
          data-wave-part="core"
          className="absolute inset-0 pointer-events-none"
          style={{ backgroundColor: "#03050a" }}
        />

        {/* Trailing Concave Liquid Arch (active on OUT, anchored flush to bottom of solid core) */}
        <svg
          ref={bottomCapRef}
          data-wave-part="bottom-cap"
          className="absolute left-0 w-full pointer-events-none"
          viewBox={ELASTIC_WAVE_CAP_VIEWBOX}
          preserveAspectRatio="none"
          shapeRendering="geometricPrecision"
          style={{
            top: "calc(100% - 2px)",
            height: "26%",
            transformOrigin: "50% 0%",
            transform: `scale3d(1, ${ELASTIC_WAVE_MIN_CAP_SCALE}, 1)`,
            visibility: "hidden",
          }}
        >
          <path d={ELASTIC_WAVE_BOTTOM_ARCH_PATH} fill="#03050a" />
        </svg>
      </div>

      {/* Layer 2: Reduced-Motion Minimal Obsidian Dissolve */}
      <div
        ref={fadeLayerRef}
        data-wave-part="fade"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundColor: "#03050a",
          opacity: 0,
          visibility: "hidden",
        }}
      />
    </div>
  );
});

WaveTransition.displayName = "WaveTransition";
```

## FILE: `src/components/transitions/waveTransitionConfig.ts`

```ts
/**
 * @module src/components/transitions/waveTransitionConfig.ts
 * @description Pure 6-bucket Elastic GPU-Compositor Wave Transition math, C∞ analytic
 * cubic-Bézier timing curves, WAAPI keyframe synthesis, and route normalization
 * (Awwwards SOTY 2026+).
 *
 * Architecture — 100% Off-Main-Thread GPU Compositor across ALL 6 hardware buckets:
 * - Zero per-frame SVG `d` attribute mutations and zero Skia/WebRender path re-tessellation.
 * - Single C∞ smooth cubic-Bézier progress curve per direction (eliminates the C1 velocity
 *   kink that old two-phase `svg-morph` suffered when lifting off the bottom edge).
 * - Two hardware-composited transforms inside one unified sheet wrapper:
 *     1. Sheet body: `translate3d(0, y%, 0)`
 *     2. Pre-baked parabolic arch cap (top dome on `in`, trailing concave arch on `out`):
 *        `scale3d(1, sy, 1)` where `sy ∈ [0.001, 1.0]` (strictly downscaling -> razor-sharp AA).
 * - Driven by native Web Animations API (`Element.prototype.animate`) on the GPU Compositor
 *   Thread -> true native 120 FPS on iOS ProMotion, locked 144/240 FPS on desktop even while
 *   heavy `HomePage` DOM/Hero settles, and locked 60 FPS (~0.15ms/frame) on Low devices.
 * - `prefers-reduced-motion: reduce`: respectful minimal obsidian dissolve (`reduced-fade`).
 */

import type { PerformanceTier } from "@/utils/devicePerformance/devicePerformance";

export type WaveTransitionMode = "elastic-compositor" | "reduced-fade";
export type WaveDirection = "in" | "out";

export interface CubicBezierCurve {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}

export interface WaveTransitionProfile {
  readonly mode: WaveTransitionMode;
  readonly inTotalSec: number;
  readonly outTotalSec: number;
  /** Peak vertical bulge of the elastic liquid-silk arch in % of viewport height */
  readonly archHeightVh: number;
  /** Number of WAAPI keyframe samples baking the analytic C∞ curve */
  readonly keyframeSteps: number;
  /** Calibrated PageEntrance H1 reveal delay matched to center arch opening (~68vh) */
  readonly entranceDelayMs: number;
  /** Delay before waking heavy Desktop WebGL canvases during Wave `out` */
  readonly webglResumeDelayMs: number;
}

export interface WaveProfileInput {
  readonly tier: PerformanceTier;
  readonly isTouch: boolean;
  readonly prefersReducedMotion: boolean;
  readonly premiumTransitions: boolean;
}

export interface ElasticWaveGeometryState {
  /** Vertical translation of the full-viewport solid obsidian sheet in % of viewport height */
  readonly sheetYPercent: number;
  /** ScaleY of the active parabolic SVG arch cap, strictly clamped in [0.001, 1] */
  readonly capScaleY: number;
  /** Viewport Y (vh) of the sheet's flat top edge */
  readonly topEdgeVh: number;
  /** Viewport Y (vh) of the sheet's leading dome peak (for `in`: <= topEdgeVh) */
  readonly topPeakVh: number;
  /** Viewport Y (vh) of the sheet's center bottom edge (for `out`: leads corners upward) */
  readonly bottomCenterVh: number;
  /** Viewport Y (vh) of the sheet's left/right bottom drape corners (for `out`: >= bottomCenterVh) */
  readonly bottomCornerVh: number;
}

export interface ElasticWaveKeyframePair {
  readonly sheetKeyframes: readonly Keyframe[];
  readonly capKeyframes: readonly Keyframe[];
}

/**
 * Seam-proof SVG viewBox & parabolic arch geometry constants.
 * Both caps include a 2-unit solid obsidian collar tucked 2px inside the solid core
 * (`top: calc(100% - 2px)` / `bottom: calc(100% - 2px)`) so fractional DPR (1.25x, 1.5x, 3x)
 * never shows a hairline gap or flat step at the parabolic apex.
 */
export const ELASTIC_WAVE_CAP_VIEWBOX = "0 0 100 102" as const;
export const ELASTIC_WAVE_TOP_DOME_PATH = "M 0 102 L 0 100 Q 50 -100 100 100 L 100 102 Z" as const;
export const ELASTIC_WAVE_BOTTOM_ARCH_PATH =
  "M 0 0 L 100 0 L 100 102 Q 50 -98 0 102 Z" as const;

/** Safe sub-viewport overshoot margin (0.4vh) guaranteeing 0px visual bleed at endpoints & 0 dead delay */
export const ELASTIC_WAVE_OVERSHOOT_VH = 0.4;
export const ELASTIC_WAVE_MIN_CAP_SCALE = 0.001;

/**
 * Single analytic C∞ cubic-Bézier curves for liquid-silk choreography (zero piecewise C1 kinks):
 * - `in`: Weighted viscous gathering at the bottom edge -> sweeping mid-screen dome -> velvety top seal.
 * - `out`: Instant fluid center lift-off -> luscious concave silk arch -> long gossamer top deceleration.
 */
export const ELASTIC_WAVE_CURVES: Record<WaveDirection, CubicBezierCurve> = {
  in: { x1: 0.74, y1: 0, x2: 0.22, y2: 1 },
  out: { x1: 0.56, y1: 0, x2: 0.14, y2: 1 },
} as const;

const sampleBezierAxis = (p1: number, p2: number, u: number): number => {
  const inv = 1 - u;
  return 3 * inv * inv * u * p1 + 3 * inv * u * u * p2 + u * u * u;
};

const sampleBezierSlope = (p1: number, p2: number, u: number): number => {
  const inv = 1 - u;
  return 3 * inv * inv * p1 + 6 * inv * u * (p2 - p1) + 3 * u * u * (1 - p2);
};

/**
 * Exact Newton-Raphson + bisection evaluator for CSS `cubic-bezier(x1, y1, x2, y2)` at time `t ∈ [0, 1]`.
 * Pure, deterministic, zero DOM dependency — safe for unit tests and WAAPI keyframe synthesis.
 */
export const evalCubicBezier = (curve: CubicBezierCurve, rawT: number): number => {
  const t = Math.max(0, Math.min(1, rawT));
  if (t === 0 || t === 1) return t;

  let u = t;
  // 6 Newton-Raphson iterations converge to < 1e-7 for smooth monotonic curves
  for (let i = 0; i < 6; i++) {
    const xErr = sampleBezierAxis(curve.x1, curve.x2, u) - t;
    if (Math.abs(xErr) < 1e-7) break;
    const slope = sampleBezierSlope(curve.x1, curve.x2, u);
    if (Math.abs(slope) < 1e-6) break;
    u -= xErr / slope;
    if (u < 0 || u > 1) break;
  }

  // Fallback bisection guarantee if Newton stepped near zero-slope boundary
  if (u < 0 || u > 1 || Math.abs(sampleBezierAxis(curve.x1, curve.x2, u) - t) >= 1e-5) {
    let lo = 0;
    let hi = 1;
    u = t;
    for (let i = 0; i < 20; i++) {
      const x = sampleBezierAxis(curve.x1, curve.x2, u);
      if (Math.abs(x - t) < 1e-7) break;
      if (x < t) lo = u;
      else hi = u;
      u = (lo + hi) * 0.5;
    }
  }

  return sampleBezierAxis(curve.y1, curve.y2, u);
};

/**
 * Evaluates exact sheet translation, elastic arch scale, and screen-space viewport Y bounds (in vh)
 * at normalized time `t ∈ [0, 1]`.
 *
 * Monotonicity theorem:
 * For `maxArchVh <= 28`, `maxArchVh * π <= 87.96 < 100.4`:
 * - During `in`: BOTH `topEdgeVh` and `topPeakVh` decrease strictly monotonically from 100.4vh -> 0vh.
 * - During `out`: BOTH `bottomCenterVh` and `bottomCornerVh` decrease strictly monotonically
 *   from 100vh -> -0.4vh (center lifts ~4.8× faster than corners on frame 1 -> zero corner dip!).
 */
export const evaluateElasticWaveState = (
  direction: WaveDirection,
  rawT: number,
  archHeightVh: number,
): ElasticWaveGeometryState => {
  const t = Math.max(0, Math.min(1, rawT));
  const clampedArch = Math.max(0, Math.min(28, archHeightVh));
  const u = evalCubicBezier(ELASTIC_WAVE_CURVES[direction], t);
  const bell = Math.sin(Math.PI * u);
  const capScaleY =
    clampedArch <= 0
      ? ELASTIC_WAVE_MIN_CAP_SCALE
      : Math.max(ELASTIC_WAVE_MIN_CAP_SCALE, Math.min(1, bell));
  const activeArchVh = clampedArch * bell;
  const travelVh = 100 + ELASTIC_WAVE_OVERSHOOT_VH;

  if (direction === "in") {
    const sheetYPercent = travelVh * (1 - u);
    const topEdgeVh = sheetYPercent;
    const topPeakVh = topEdgeVh - activeArchVh;
    const bottomCenterVh = sheetYPercent + 100;
    return {
      sheetYPercent,
      capScaleY,
      topEdgeVh,
      topPeakVh,
      bottomCenterVh,
      bottomCornerVh: bottomCenterVh,
    };
  }

  // direction === "out"
  const sheetYPercent = -travelVh * u;
  const topEdgeVh = sheetYPercent;
  const bottomCenterVh = 100 + sheetYPercent;
  const bottomCornerVh = bottomCenterVh + activeArchVh;
  return {
    sheetYPercent,
    capScaleY,
    topEdgeVh,
    topPeakVh: topEdgeVh,
    bottomCenterVh,
    bottomCornerVh,
  };
};

/**
 * Synthesizes synchronized WAAPI GPU-compositor keyframe arrays for `sheetRef` (`translate3d`)
 * and the active arch cap (`scale3d`), baking the exact C∞ curve so both animate natively on
 * the browser's Compositor Thread with `easing: "linear"` and zero JS per-frame ticks.
 */
export const buildElasticWaveKeyframes = (
  direction: WaveDirection,
  archHeightVh: number,
  steps = 40,
): ElasticWaveKeyframePair => {
  const count = Math.max(12, Math.min(72, Math.round(steps)));
  const sheetKeyframes: Keyframe[] = [];
  const capKeyframes: Keyframe[] = [];

  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const state = evaluateElasticWaveState(direction, t, archHeightVh);
    const yStr = state.sheetYPercent.toFixed(4);
    const syStr = state.capScaleY.toFixed(5);
    sheetKeyframes.push({
      offset: t,
      transform: `translate3d(0, ${yStr}%, 0)`,
    });
    capKeyframes.push({
      offset: t,
      transform: `scale3d(1, ${syStr}, 1)`,
    });
  }

  return { sheetKeyframes, capKeyframes };
};

/**
 * Computes the exact millisecond into `out` when the lifting silk arch center opens to
 * `targetOpenVh` (default ~67vh — lower third clear, ideal Hero `PageEntrance` H1 launch).
 */
export const computeEntranceDelayMs = (outTotalSec: number, targetOpenVh = 67): number => {
  const travelVh = 100 + ELASTIC_WAVE_OVERSHOOT_VH;
  const targetU = Math.max(0, Math.min(1, (100 - targetOpenVh) / travelVh));
  // Binary search t in [0, 1] such that evalCubicBezier(out, t) === targetU
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) * 0.5;
    if (evalCubicBezier(ELASTIC_WAVE_CURVES.out, mid) < targetU) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const tOpen = (lo + hi) * 0.5;
  return Math.round(tOpen * outTotalSec * 1000);
};

export interface NormalizedRouteTarget {
  readonly pathname: string;
  readonly search: string;
  readonly fullPath: string;
}

/**
 * Splits a relative internal route string (e.g. `/products?productId=tf-plus`) into
 * normalized `{ pathname, search, fullPath }` without throwing on malformed inputs.
 */
export const normalizeRouteTarget = (rawTarget: string): NormalizedRouteTarget => {
  const trimmed = rawTarget.trim() || "/";
  const hashIdx = trimmed.indexOf("#");
  const withoutHash = hashIdx >= 0 ? trimmed.slice(0, hashIdx) : trimmed;
  const queryIdx = withoutHash.indexOf("?");
  const rawPathname = queryIdx >= 0 ? withoutHash.slice(0, queryIdx) : withoutHash;
  const search = queryIdx >= 0 ? withoutHash.slice(queryIdx) : "";
  const pathname = rawPathname.startsWith("/") ? rawPathname : `/${rawPathname}`;
  return {
    pathname,
    search,
    fullPath: `${pathname}${search}`,
  };
};

/**
 * Accurate route identity comparison including query parameters so links like
 * `/products?productId=tf-plus` from `/products` are never misclassified.
 */
export const isSameRouteTarget = (
  currentPathname: string,
  currentSearch: string,
  rawTarget: string,
): boolean => {
  const target = normalizeRouteTarget(rawTarget);
  const normalizedCurrentPath = currentPathname || "/";
  const normalizedCurrentSearch = currentSearch || "";
  return target.pathname === normalizedCurrentPath && target.search === normalizedCurrentSearch;
};

/**
 * Selects the calibrated 100% GPU-Compositor Elastic Wave profile for each of the 6 hardware buckets.
 *
 * Every bucket (`desktop/touch × high/medium/low`) receives the dynamic bending liquid-silk wave
 * at ~0.15ms/frame off-main-thread GPU cost, with sculpted arch proportions (26vh widescreen vs
 * 20vh portrait) and brisker touch cadence. Only `prefers-reduced-motion` switches to `reduced-fade`.
 */
export const getWaveTransitionProfile = (input: WaveProfileInput): WaveTransitionProfile => {
  if (input.prefersReducedMotion) {
    return {
      mode: "reduced-fade",
      inTotalSec: 0.16,
      outTotalSec: 0.22,
      archHeightVh: 0,
      keyframeSteps: 12,
      entranceDelayMs: 60,
      webglResumeDelayMs: 120,
    };
  }

  // Low tier (Desktop Low & Touch Low) OR DEV toggle `premiumTransitions: false`:
  // Still runs the full dynamic bending GPU-compositor elastic silk wave (~0.15ms/frame @ 60 FPS),
  // using a sleek, compact keyframe count and brisk cadence.
  if (input.tier === "low" || !input.premiumTransitions) {
    if (input.isTouch) {
      const outTotalSec = 0.58;
      return {
        mode: "elastic-compositor",
        inTotalSec: 0.52,
        outTotalSec,
        archHeightVh: 18,
        keyframeSteps: 28,
        entranceDelayMs: computeEntranceDelayMs(outTotalSec),
        webglResumeDelayMs: 0,
      };
    }

    const outTotalSec = 0.68;
    return {
      mode: "elastic-compositor",
      inTotalSec: 0.6,
      outTotalSec,
      archHeightVh: 22,
      keyframeSteps: 32,
      entranceDelayMs: computeEntranceDelayMs(outTotalSec),
      webglResumeDelayMs: 0,
    };
  }

  // Touch High & Touch Medium: True native 120Hz ProMotion via WAAPI GPU Compositor
  if (input.isTouch) {
    if (input.tier === "high") {
      const outTotalSec = 0.66;
      return {
        mode: "elastic-compositor",
        inTotalSec: 0.58,
        outTotalSec,
        archHeightVh: 21,
        keyframeSteps: 40,
        entranceDelayMs: computeEntranceDelayMs(outTotalSec),
        webglResumeDelayMs: 0,
      };
    }

    const outTotalSec = 0.62;
    return {
      mode: "elastic-compositor",
      inTotalSec: 0.54,
      outTotalSec,
      archHeightVh: 20,
      keyframeSteps: 36,
      entranceDelayMs: computeEntranceDelayMs(outTotalSec),
      webglResumeDelayMs: 0,
    };
  }

  // Desktop High (144–240Hz): Full sweeping liquid-silk GPU wave + full-wave WebGL hold
  if (input.tier === "high") {
    const outTotalSec = 0.78;
    return {
      mode: "elastic-compositor",
      inTotalSec: 0.68,
      outTotalSec,
      archHeightVh: 26,
      keyframeSteps: 48,
      entranceDelayMs: computeEntranceDelayMs(outTotalSec),
      webglResumeDelayMs: Math.round(outTotalSec * 1000),
    };
  }

  // Desktop Medium (60–144Hz laptops/PCs): Full sweeping liquid-silk GPU wave + full-wave WebGL hold
  const outTotalSec = 0.74;
  return {
    mode: "elastic-compositor",
    inTotalSec: 0.64,
    outTotalSec,
    archHeightVh: 25,
    keyframeSteps: 42,
    entranceDelayMs: computeEntranceDelayMs(outTotalSec),
    webglResumeDelayMs: Math.round(outTotalSec * 1000),
  };
};
```

## FILE: `src/context/TransitionProvider.tsx`

```tsx
import {
  WaveTransition,
  type TransitionHandle as WaveTransitionHandle,
} from "@/components/transitions/WaveTransition";
import {
  getWaveTransitionProfile,
  isSameRouteTarget,
  normalizeRouteTarget,
  type NormalizedRouteTarget,
} from "@/components/transitions/waveTransitionConfig";
import { useEffectsDebug } from "@/hooks/useEffectsDebug";
import { useDeviceProfile } from "@/hooks/usePerformanceTier";
import { lenis } from "@/lib/lenis";
import {
  beginHomeWarmupCycle,
  clearHomeWarmupBarrier,
  getRequiredHomeWarmupKeys,
  waitForHomeWarmupBarrier,
} from "@/utils/homeWarmupBarrier";
import { preloadRouteChunk } from "@/utils/routeChunkPreloader";
import React, { createContext, ReactNode, useCallback, useContext, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

declare global {
  interface Window {
    __isRoutingLock?: boolean;
    __menuTransitionInProgress?: boolean;
    __waveWebglHold?: boolean;
  }
}

interface LenisInternal {
  velocity?: number;
  isScrolling?: boolean;
}

interface NetworkInformationLike {
  readonly saveData?: boolean;
}

interface TransitionContextType {
  transitionTo: (path: string) => void;
}

const TransitionContext = createContext<TransitionContextType | null>(null);

export const useTransition = () => {
  const context = useContext(TransitionContext);
  if (!context) {
    throw new Error("useTransition must be used within a TransitionProvider");
  }
  return context;
};

const isSaveDataEnabled = (): boolean =>
  typeof navigator !== "undefined" &&
  Boolean((navigator as Navigator & { connection?: NetworkInformationLike }).connection?.saveData);

const waitTwoFrames = (): Promise<void> =>
  new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });

export const TransitionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const deviceProfile = useDeviceProfile();
  const efxFlags = useEffectsDebug();

  const waveOverlayRef = useRef<WaveTransitionHandle>(null);
  const isTransitioningRef = useRef(false);
  const pendingTargetRef = useRef<NormalizedRouteTarget | null>(null);
  const commitResolverRef = useRef<(() => void) | null>(null);
  const failSafeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const locationRef = useRef({ pathname: location.pathname, search: location.search });
  locationRef.current = { pathname: location.pathname, search: location.search };

  const deviceRef = useRef(deviceProfile);
  deviceRef.current = deviceProfile;

  const efxFlagsRef = useRef(efxFlags);
  efxFlagsRef.current = efxFlags;

  // Resolve pending route-commit promise the instant React commits the target route
  useEffect(() => {
    const pending = pendingTargetRef.current;
    if (!pending) return;
    if (location.pathname === pending.pathname && location.search === pending.search) {
      pendingTargetRef.current = null;
      const resolver = commitResolverRef.current;
      commitResolverRef.current = null;
      resolver?.();
    }
  }, [location.pathname, location.search]);

  const releaseWebglHold = useCallback(() => {
    if (window.__waveWebglHold) {
      window.__waveWebglHold = false;
      window.dispatchEvent(new CustomEvent("wave-transition-finished"));
    }
  }, []);

  const clearFailSafe = useCallback(() => {
    if (failSafeTimerRef.current) {
      clearTimeout(failSafeTimerRef.current);
      failSafeTimerRef.current = null;
    }
  }, []);

  const forceAbortTransition = useCallback(() => {
    clearFailSafe();
    clearHomeWarmupBarrier();
    pendingTargetRef.current = null;
    const resolver = commitResolverRef.current;
    commitResolverRef.current = null;
    resolver?.();

    waveOverlayRef.current?.forceHide();
    isTransitioningRef.current = false;
    window.__isRoutingLock = false;
    window.__menuTransitionInProgress = false;
    lenis?.start();
    releaseWebglHold();
    window.dispatchEvent(new CustomEvent("menu-transition-complete"));
  }, [clearFailSafe, releaseWebglHold]);

  const abortForPopState = useCallback(() => {
    if (!isTransitioningRef.current) return;
    clearFailSafe();
    clearHomeWarmupBarrier();
    pendingTargetRef.current = null;
    const resolver = commitResolverRef.current;
    commitResolverRef.current = null;
    resolver?.();

    waveOverlayRef.current?.forceHide();
    isTransitioningRef.current = false;
    window.__menuTransitionInProgress = false;
    releaseWebglHold();

    // Only unlock routing/Lenis if RouteChangeHandler has not taken over with a POP veil
    if (!window.__popTransitionInProgress) {
      window.__isRoutingLock = false;
      lenis?.start();
    }
  }, [clearFailSafe, releaseWebglHold]);

  useEffect(() => {
    window.addEventListener("popstate", abortForPopState);
    return () => {
      window.removeEventListener("popstate", abortForPopState);
      clearFailSafe();
      clearHomeWarmupBarrier();
      releaseWebglHold();
    };
  }, [abortForPopState, clearFailSafe, releaseWebglHold]);

  const transitionTo = useCallback(
    (rawPath: string) => {
      const current = locationRef.current;
      if (isTransitioningRef.current || isSameRouteTarget(current.pathname, current.search, rawPath)) {
        return;
      }

      const target = normalizeRouteTarget(rawPath);
      const overlay = waveOverlayRef.current;
      if (!overlay) {
        navigate(target.fullPath);
        return;
      }

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const tier = deviceRef.current.tier;
      const isTouch = deviceRef.current.inputClass === "touch";

      const profile = getWaveTransitionProfile({
        tier,
        isTouch,
        prefersReducedMotion,
        premiumTransitions: efxFlagsRef.current.premiumTransitions,
      });

      // 1. Freeze scroll inertia immediately so wheel momentum cannot corrupt saved scrollY
      if (lenis) {
        lenis.stop();
        const internal = lenis as unknown as LenisInternal;
        internal.velocity = 0;
        internal.isScrolling = false;
      }

      isTransitioningRef.current = true;
      window.__isRoutingLock = true;
      window.__menuTransitionInProgress = true;
      window.__waveWebglHold = true;
      window.dispatchEvent(new CustomEvent("menu-transition-start"));

      // Hard safety net: screen can never remain black even on unexpected errors
      clearFailSafe();
      failSafeTimerRef.current = setTimeout(() => {
        if (isTransitioningRef.current) {
          forceAbortTransition();
        }
      }, 4200);

      const run = async () => {
        try {
          // 2. Wave IN: 100% pure motion — zero JS chunk parsing or React renders while wave moves
          await overlay.play("in", profile);
          if (!isTransitioningRef.current) return;

          // 3. Full opaque obsidian cover: execute ALL heavy route/WebGL/layout work deterministically
          window.dispatchEvent(new CustomEvent("menu-transition-covered"));

          // 3a. Ensure target lazy route + hardware-gated sub-chunks are loaded & parsed in darkness
          await preloadRouteChunk(target.pathname, 1400, { tier, isTouch });
          if (!isTransitioningRef.current) return;

          // 3b. Arm deterministic HomePage WebGL/video warmup barrier BEFORE React mounts `/`
          if (target.pathname === "/") {
            const flags = efxFlagsRef.current;
            const requiredWarmupKeys = getRequiredHomeWarmupKeys({
              tier,
              isTouch,
              prefersReducedMotion,
              saveData: isSaveDataEnabled(),
              webglFluidEnabled: import.meta.env.DEV ? flags.webglFluid : tier !== "low",
              grid3dEnabled: import.meta.env.DEV ? flags.grid3d : tier !== "low",
              isDesktopGridViewport: typeof window !== "undefined" && window.innerWidth >= 1024,
            });
            beginHomeWarmupCycle(requiredWarmupKeys);
          }

          // 3c. Navigate and await actual React route commit (bounded by 600ms safety ceiling)
          const routeCommitPromise = new Promise<void>((resolve) => {
            let done = false;
            const finish = () => {
              if (done) return;
              done = true;
              window.clearTimeout(fallbackTimer);
              if (commitResolverRef.current === finish) {
                commitResolverRef.current = null;
              }
              pendingTargetRef.current = null;
              resolve();
            };
            const fallbackTimer = window.setTimeout(finish, 600);
            pendingTargetRef.current = target;
            commitResolverRef.current = finish;
          });

          navigate(target.fullPath);
          await routeCommitPromise;
          if (!isTransitioningRef.current) return;

          // 3d. On HomePage Desktop Mid/High, finish WebGL shader/FBO warmup + Hero video first frame
          // strictly behind the opaque black curtain (0ms on Touch/Low/secondary routes)
          if (target.pathname === "/") {
            await waitForHomeWarmupBarrier(280);
            if (!isTransitioningRef.current) return;
          }

          // 3e. Reset scroll to 0, sync Sticky Curtain height & refresh ScrollTrigger in darkness
          // (Note: SectionFluidEffect already clears residual dye on `menu-transition-covered`
          // without destroying & double-compiling its WebGL context.)
          if (lenis) {
            lenis.resize();
            lenis.scrollTo(0, { immediate: true, force: true });
          }
          window.scrollTo(0, 0);

          window.dispatchEvent(new CustomEvent("sync-curtain-sticky"));
          if (window.ScrollTrigger) {
            window.ScrollTrigger.refresh(true);
          }
          window.dispatchEvent(new CustomEvent("sync-curtain-sticky"));
          window.dispatchEvent(new CustomEvent("scroll-restoration-complete"));

          // 3f. Let DOM + sticky offsets + warmed GPU buffers settle behind the opaque curtain
          await waitTwoFrames();
          if (!isTransitioningRef.current) return;

          // 4. Wave OUT: 100% pure motion — WebGL engines stay warm & paused until wave clears
          // (or wake instantaneously in <0.4ms if user aggressively scrolls past y=150 mid-wave)
          lenis?.start();
          window.__isRoutingLock = false;
          window.__menuTransitionInProgress = false;
          window.dispatchEvent(
            new CustomEvent("menu-transition-complete", {
              detail: { entranceDelayMs: profile.entranceDelayMs },
            }),
          );

          await overlay.play("out", profile);
          clearFailSafe();
          isTransitioningRef.current = false;
          releaseWebglHold();
        } catch {
          forceAbortTransition();
        }
      };

      void run();
    },
    [navigate, clearFailSafe, forceAbortTransition, releaseWebglHold],
  );

  return (
    <TransitionContext.Provider value={{ transitionTo }}>
      {children}
      <WaveTransition ref={waveOverlayRef} />
    </TransitionContext.Provider>
  );
};
```

## FILE: `src/hooks/index.ts`

```ts
export { useEffectsDebug, useEffectsDebugFlag, useFeatureFlag } from "./useEffectsDebug";
export { useFluid } from "./useFluid";
export { useIsMobile } from "./useIsMobile";
export { useMediaQuery } from "./useMediaQuery";
export { useNativeScroll } from "./useNativeScroll";
export { useParallaxLenis } from "./useParallaxLenis";
export { useDeviceBucket, useDeviceProfile, usePerformanceTier } from "./usePerformanceTier";
export { useProductList } from "./useProductList";
export { useTheodoreMenu } from "./useTheodoreMenu";
```

## FILE: `src/hooks/useEffectsDebug.ts`

```ts
import { EffectsDebugFlags, effectsDebugStore } from "@/utils/effectsDebug/effectsDebugStore";
import { useEffect, useState } from "react";

export const useEffectsDebug = (): EffectsDebugFlags => {
  const [flags, setFlags] = useState<EffectsDebugFlags>(() => effectsDebugStore.getFlags());

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const unsub = effectsDebugStore.subscribe(setFlags);
    return unsub;
  }, []);

  if (import.meta.env.DEV && !flags.globalPower) {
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

export const useEffectsDebugFlag = <K extends keyof EffectsDebugFlags>(key: K): EffectsDebugFlags[K] => {
  const flags = useEffectsDebug();
  return flags[key];
};

export const useFeatureFlag = (flagKey: keyof EffectsDebugFlags, prodCondition: boolean): boolean => {
  const flags = useEffectsDebug();
  if (import.meta.env.DEV) {
    return flags[flagKey] as boolean;
  }
  return prodCondition;
};
```

## FILE: `src/hooks/useIsMobile.ts`

```ts
export { useIsMobile } from "./useMediaQuery";
```

## FILE: `src/hooks/useMediaQuery.ts`

```ts
import { useEffect, useState } from "react";

interface QueryEntry {
  mql: MediaQueryList;
  callbacks: Set<(matches: boolean) => void>;
  handler: (e: MediaQueryListEvent) => void;
}

const queryMap = new Map<string, QueryEntry>();

function getOrCreateEntry(query: string): QueryEntry {
  let entry = queryMap.get(query);
  if (!entry) {
    const mql = window.matchMedia(query);
    const callbacks = new Set<(matches: boolean) => void>();
    const handler = (e: MediaQueryListEvent) => {
      callbacks.forEach((cb) => cb(e.matches));
    };
    mql.addEventListener("change", handler);
    entry = { mql, callbacks, handler };
    queryMap.set(query, entry);
  }
  return entry;
}

function subscribe(query: string, cb: (matches: boolean) => void): () => void {
  const entry = getOrCreateEntry(query);
  entry.callbacks.add(cb);
  return () => {
    entry.callbacks.delete(cb);
    if (entry.callbacks.size === 0) {
      entry.mql.removeEventListener("change", entry.handler);
      queryMap.delete(query);
    }
  };
}

export const useMediaQuery = (query: string): boolean => {
  const [matches, setMatches] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    setMatches(window.matchMedia(query).matches);

    const unsubscribe = subscribe(query, setMatches);
    return unsubscribe;
  }, [query]);

  return matches;
};

export const useIsMobile = (): boolean => useMediaQuery("(max-width: 767px)");
export const useIsTablet = (): boolean =>
  useMediaQuery("(min-width: 768px) and (max-width: 1023px)");
export const useIsDesktop = (): boolean => useMediaQuery("(min-width: 1024px)");
export const useIsLargeDesktop = (): boolean =>
  useMediaQuery("(min-width: 1280px)");
export const useIsXLargeDesktop = (): boolean =>
  useMediaQuery("(min-width: 1536px)");

export const useOrientation = (): "portrait" | "landscape" => {
  const isPortrait = useMediaQuery("(orientation: portrait)");
  return isPortrait ? "portrait" : "landscape";
};

export const useHoverSupport = (): boolean => {
  return useMediaQuery("(hover: hover)");
};

export const useReducedMotion = (): boolean => {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
};

export const useHighContrast = (): boolean => {
  return useMediaQuery("(prefers-contrast: more)");
};

export const useReducedTransparency = (): boolean => {
  return useMediaQuery("(prefers-reduced-transparency: reduce)");
};
```

## FILE: `src/hooks/useNativeScroll.ts`

```ts
import { useDeviceProfile } from "@/hooks/usePerformanceTier";
import { rafLoop } from "@/lib/rafLoop";
import { useCallback, useEffect, useRef } from "react";

const HEADER_HEIGHT = 110;
const DAMP_LAMBDA_DESKTOP = 7.5;
const TOP_PIN_ZONE_PX = 90;
const HIDE_ACCUM_PX = 14;
const SHOW_ACCUM_PX = 18;
const TELEPORT_JUMP_GUARD_PX = 900;

const snapToDevicePixel = (value: number): number => {
  const dpr = typeof window !== "undefined" ? Math.max(1, window.devicePixelRatio || 1) : 1;
  return Math.round(value * dpr) / dpr;
};

export function useNativeScroll({ disabled = false }: { disabled?: boolean }) {
  const { inputClass } = useDeviceProfile();
  const isTouchEnv = inputClass === "touch";
  const headerRef = useRef<HTMLElement | null>(null);

  const targetYRef = useRef(0);
  const displayYRef = useRef(0);
  const lastSnappedYRef = useRef<number | null>(null);
  const isHeaderHiddenRef = useRef<boolean | null>(null);
  const prevScrollRef = useRef(0);

  const isPreloaderActiveRef = useRef(true);

  const getCachedHeader = (): HTMLElement | null => {
    if (!headerRef.current) {
      headerRef.current = document.querySelector(".header-premium");
    }
    return headerRef.current;
  };

  const applyHeaderY = useCallback((rawY: number, force = false) => {
    const snapped = snapToDevicePixel(rawY);
    if (!force && lastSnappedYRef.current === snapped) return;
    lastSnappedYRef.current = snapped;

    const h = getCachedHeader();
    if (h) {
      h.style.transition = "none";
      h.style.transform = `translate3d(0, ${snapped}px, 0)`;

      // Toggle data-header-hidden strictly on threshold crossing (0 per-frame attribute churn)
      // so TextShineEffect pauses cleanly via pure CSS when the header slides off-screen.
      const nextHidden = snapped <= -(HEADER_HEIGHT - 2);
      if (isHeaderHiddenRef.current !== nextHidden) {
        isHeaderHiddenRef.current = nextHidden;
        h.dataset.headerHidden = nextHidden ? "true" : "false";
      }
    }
  }, []);

  const showHeader = useCallback(() => {
    targetYRef.current = 0;
    displayYRef.current = 0;
    prevScrollRef.current = window.scrollY;
    applyHeaderY(0, true);
    rafLoop.wake();
  }, [applyHeaderY]);

  const hideHeader = useCallback(() => {
    targetYRef.current = -HEADER_HEIGHT;
    displayYRef.current = -HEADER_HEIGHT;
    prevScrollRef.current = window.scrollY;
    applyHeaderY(-HEADER_HEIGHT, true);
    rafLoop.wake();
  }, [applyHeaderY]);

  useEffect(() => {
    headerRef.current = null;
    lastSnappedYRef.current = null;
    isHeaderHiddenRef.current = null;

    let attempts = 0;
    const maxAttempts = 10;

    const tryShowHeader = () => {
      const h = getCachedHeader();
      if (h) {
        applyHeaderY(0, true);
      } else if (attempts < maxAttempts) {
        attempts++;
        setTimeout(tryShowHeader, 50);
      }
    };

    tryShowHeader();
  }, [applyHeaderY]);

  useEffect(() => {
    window.addEventListener("force-header-show", showHeader);
    return () => window.removeEventListener("force-header-show", showHeader);
  }, [showHeader]);

  useEffect(() => {
    if (isTouchEnv) return;

    const handlePopComplete = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY < 200) {
        showHeader();
      } else {
        hideHeader();
      }
    };

    window.addEventListener("pop-transition-complete", handlePopComplete);
    return () => window.removeEventListener("pop-transition-complete", handlePopComplete);
  }, [isTouchEnv, showHeader, hideHeader]);

  useEffect(() => {
    isPreloaderActiveRef.current = document.getElementById("preloader") !== null;

    const handlePreloaderOutro = () => {
      isPreloaderActiveRef.current = false;
    };

    window.addEventListener("preloader-outro-start", handlePreloaderOutro);
    return () => {
      window.removeEventListener("preloader-outro-start", handlePreloaderOutro);
    };
  }, []);

  useEffect(() => {
    if (disabled) return;

    const header = getCachedHeader();
    if (!header) return;

    applyHeaderY(displayYRef.current, true);

    prevScrollRef.current = window.scrollY;

    if (isTouchEnv) {
      applyHeaderY(0, true);
      return () => {};
    }

    let isFirstTick = true;
    let lastTs = performance.now();
    let dirAccum = 0;

    const unsub = rafLoop.subscribe((scroll) => {
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (isFirstTick) {
        prevScrollRef.current = scroll;
        isFirstTick = false;
        return;
      }

      if (
        window.__isRoutingLock ||
        window.__popTransitionInProgress ||
        window.__isScrollRestorationActive ||
        isPreloaderActiveRef.current
      ) {
        prevScrollRef.current = scroll;
        dirAccum = 0;
        return;
      }

      const delta = scroll - prevScrollRef.current;
      prevScrollRef.current = scroll;

      if (scroll <= TOP_PIN_ZONE_PX) {
        // Always keep header anchored gracefully in the top Hero band
        targetYRef.current = 0;
        dirAccum = 0;
      } else if (Math.abs(delta) > TELEPORT_JUMP_GUARD_PX) {
        // Ignore non-scroll instant teleports only (fast mouse-wheel flicks still trigger reliably)
        dirAccum = 0;
      } else if (Math.abs(delta) > 0.25) {
        // Reset directional accumulator on sign flip so tiny wheel bounce never twitches the header
        if ((delta > 0 && dirAccum < 0) || (delta < 0 && dirAccum > 0)) {
          dirAccum = 0;
        }
        dirAccum += delta;
        if (dirAccum >= HIDE_ACCUM_PX) {
          targetYRef.current = -HEADER_HEIGHT;
        } else if (dirAccum <= -SHOW_ACCUM_PX) {
          targetYRef.current = 0;
        }
      }

      const diff = targetYRef.current - displayYRef.current;
      if (Math.abs(diff) > 0.12) {
        const factor = 1 - Math.exp(-DAMP_LAMBDA_DESKTOP * dt);
        displayYRef.current += diff * factor;
        applyHeaderY(displayYRef.current);
      } else if (displayYRef.current !== targetYRef.current) {
        displayYRef.current = targetYRef.current;
        applyHeaderY(displayYRef.current, true);
      }
    }, { idleSleep: true });

    return unsub;
  }, [disabled, isTouchEnv, applyHeaderY]);

  return { showHeader };
}
```

## FILE: `src/hooks/useParallaxLenis.ts`

```ts
/**
 * Параллакс через глобальный RAF синглтон — один loop на всё приложение.
 * Никакого собственного requestAnimationFrame — подписываемся на rafLoop.
 */
import { rafLoop } from "@/lib/rafLoop";
import { computeTouchParallaxOffset } from "@/utils/parallaxMath";
import { useEffect } from "react";

interface Options {
  strength?: number;
  disabled?: boolean;
  /** -1 = обратное направление (контент движется против фона) */
  direction?: 1 | -1;
}

export function useParallaxLenis(
  ref: React.RefObject<HTMLElement | null>,
  containerRef: React.RefObject<HTMLElement | null>,
  options: Options = {},
) {
  const { strength = 60, disabled = false, direction = 1 } = options;

  useEffect(() => {
    const el = ref.current;
    const container = containerRef.current;
    if (!el || !container || disabled || strength === 0) return;

    let winH = window.innerHeight;
    let containerTop = 0;
    let containerH = 0;
    let lastScroll = -1;

    const applyTransform = (scroll: number) => {
      const relTop = containerTop - scroll;
      if (relTop > winH + 240 || relTop + containerH < -240) return;

      const offset = computeTouchParallaxOffset(
        scroll,
        containerTop,
        containerH,
        winH,
        strength,
        direction,
      );
      el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    };

    const cacheGeometry = () => {
      winH = window.innerHeight;
      containerH = container.offsetHeight;
      containerTop = container.getBoundingClientRect().top + window.scrollY;
      lastScroll = -1;
      applyTransform(window.scrollY);
    };

    cacheGeometry();
    const initTimer = setTimeout(cacheGeometry, 150);

    let resizeTimer: ReturnType<typeof setTimeout>;
    const scheduleRecache = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(cacheGeometry, 150);
    };
    window.addEventListener("resize", scheduleRecache, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(scheduleRecache);
      resizeObserver.observe(container);
      if (document.body) resizeObserver.observe(document.body);
    }

    const onTick = (scroll: number) => {
      if (scroll === lastScroll) return;
      lastScroll = scroll;
      applyTransform(scroll);
    };

    const unsub = rafLoop.subscribe(onTick, { idleSleep: true });

    return () => {
      unsub();
      clearTimeout(initTimer);
      clearTimeout(resizeTimer);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", scheduleRecache);
      if (el) el.style.transform = "";
    };
  }, [ref, containerRef, strength, disabled, direction]);
}
```

## FILE: `src/hooks/usePerformanceTier.ts`

```ts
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
import {
  effectsDebugStore,
  getInputOverride,
  getTierOverride,
  type InputClassOverride,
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
    const activeTier = import.meta.env.DEV ? effectsDebugStore.activeTier : initial.tier;
    const devInput = import.meta.env.DEV ? getInputOverride() : "auto";
    const activeInput: InputClass = devInput === "auto" ? initial.inputClass : devInput;
    syncHtmlPerfAttributes(activeTier, activeInput);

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
  const [devInputOverride, setDevInputOverride] = useState<InputClassOverride>(() =>
    import.meta.env.DEV && typeof window !== "undefined" ? getInputOverride() : "auto",
  );

  useEffect(() => {
    const unsubProfile = subscribeDeviceProfile((next) => {
      setProfile(next);
    });
    return unsubProfile;
  }, []);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const unsub = effectsDebugStore.subscribe((nextFlags) => {
      setDevTier(effectsDebugStore.activeTier);
      const nextInput = nextFlags.inputOverride;
      setDevInputOverride(nextInput === "desktop" || nextInput === "touch" ? nextInput : "auto");
    });
    return unsub;
  }, []);

  const effectiveTier = import.meta.env.DEV ? devTier : profile.tier;
  const effectiveInputClass: InputClass =
    import.meta.env.DEV && devInputOverride !== "auto" ? devInputOverride : profile.inputClass;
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

export const usePerformanceTier = (): PerformanceTier => {
  return useDeviceProfile().tier;
};

export const useDeviceBucket = (): DeviceBucket => {
  return useDeviceProfile().bucket;
};

export type { DeviceBucket, DeviceProfile, InputClass, PerformanceTier };
```

## FILE: `src/hooks/useProductList.ts`

```ts
import { useContext } from "react";
import { ProductListContext } from "@/context/ProductListContext.helpers";

export const useProductList = () => {
  const context = useContext(ProductListContext);
  if (!context) {
    throw new Error("useProductList must be used within a ProductListProvider");
  }
  return context;
};
```

## FILE: `src/hooks/useTheodoreMenu.ts`

```ts
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export const useTheodoreMenu = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isMenuActionRef = useRef(false);
  const wasMenuOpenRef = useRef(false);

  useEffect(() => {
    isMenuActionRef.current = false;
  }, [isMenuOpen]);

  useEffect(() => {
    wasMenuOpenRef.current = isMenuOpen;
  }, [isMenuOpen]);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      setIsMenuOpen(event.state?.menuOpen === true);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const toggleMenu = useCallback(() => {
    const currentPath = location.pathname + location.search;
    isMenuActionRef.current = true;

    if (isMenuOpen) {
      navigate(-1);
    } else {
      const currentState = window.history.state || {};
      window.history.pushState(
        { ...currentState, menuOpen: true },
        "",
        currentPath,
      );
      setIsMenuOpen(true);
    }
  }, [isMenuOpen, navigate, location.pathname, location.search]);

  const closeMenu = useCallback(
    (isNavigatingAway = false) => {
      if (isMenuOpen) {
        isMenuActionRef.current = true;
        if (isNavigatingAway) {
          setIsMenuOpen(false);
        } else {
          navigate(-1);
        }
      }
    },
    [isMenuOpen, navigate],
  );

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen, closeMenu]);

  return {
    isMenuOpen,
    toggleMenu,
    closeMenu,
    isMenuActionRef,
    wasMenuOpenRef,
  };
};
```

## FILE: `src/lib/lenis.ts`

```ts
import { isCoarseTouchDevice } from "@/utils/devicePerformance/devicePerformance";
import Lenis from "lenis";
import { LenisOptions, LenisScrollToOptions, Lenis as LenisType } from "./lenis.types";

export const DEFAULT_LENIS_LERP = 0.045;
export const DEFAULT_LENIS_WHEEL_MULTIPLIER = 1.05;

const isTouchOnly = () => typeof window !== "undefined" && isCoarseTouchDevice();

let lenisInstance: LenisType | null = null;

if (!isTouchOnly() && typeof window !== "undefined") {
  // Pure physical `lerp` inertia (Locomotive / Immersive Garden feel) WITHOUT conflicting `duration`/`easing`:
  // in lenis@1.3.x setting `duration` silently disables `lerp` and stretches the final 10px into a 1.5s 1px-stepping tail.
  lenisInstance = new Lenis({
    syncTouch: false,
    lerp: DEFAULT_LENIS_LERP,
    wheelMultiplier: DEFAULT_LENIS_WHEEL_MULTIPLIER,
    smoothWheel: true,
  } as LenisOptions) as unknown as LenisType;

  if (document.getElementById("preloader")) {
    lenisInstance.stop();
  }
}

export const lenis = lenisInstance;

export interface LenisTuningOptions {
  lerp?: number;
  wheelMultiplier?: number;
}

/**
 * Live-updates desktop Lenis scroll physics (inertia weight & wheel step) without page reload.
 * Mutates both `lenis.options` and internal `virtualScroll.options` so wheel deltas update immediately.
 */
export const updateLenisTuning = ({ lerp, wheelMultiplier }: LenisTuningOptions): void => {
  if (!lenisInstance) return;

  if (typeof lerp === "number" && Number.isFinite(lerp)) {
    const clampedLerp = Math.min(0.25, Math.max(0.03, Number(lerp.toFixed(3))));
    if (lenisInstance.options) {
      lenisInstance.options.lerp = clampedLerp;
      lenisInstance.options.duration = undefined;
      lenisInstance.options.easing = undefined;
    }
  }

  if (typeof wheelMultiplier === "number" && Number.isFinite(wheelMultiplier)) {
    const clampedWheel = Math.min(2.0, Math.max(0.5, Number(wheelMultiplier.toFixed(2))));
    if (lenisInstance.options) {
      lenisInstance.options.wheelMultiplier = clampedWheel;
    }
    if (lenisInstance.virtualScroll?.options) {
      lenisInstance.virtualScroll.options.wheelMultiplier = clampedWheel;
    }
  }
};

const easeInOutQuint = (t: number): number =>
  t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;

let rafScrollId: number | null = null;

const rafScrollTo = (targetY: number, duration: number): void => {
  if (typeof window === "undefined") return;

  if (rafScrollId !== null) {
    cancelAnimationFrame(rafScrollId);
    rafScrollId = null;
  }

  const startY = window.scrollY;
  const distance = targetY - startY;

  if (Math.abs(distance) < 1) return;

  const startTime = performance.now();
  const durationMs = duration * 1000;

  const cancelOnTouch = () => {
    if (rafScrollId !== null) {
      cancelAnimationFrame(rafScrollId);
      rafScrollId = null;
    }
    window.removeEventListener("touchstart", cancelOnTouch, { capture: true });
  };
  window.addEventListener("touchstart", cancelOnTouch, {
    capture: true,
    passive: true,
  });

  const tick = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / durationMs, 1);
    const easedProgress = easeInOutQuint(progress);

    window.scrollTo(0, startY + distance * easedProgress);

    if (progress < 1) {
      rafScrollId = requestAnimationFrame(tick);
    } else {
      rafScrollId = null;
      window.removeEventListener("touchstart", cancelOnTouch, {
        capture: true,
      });
    }
  };

  rafScrollId = requestAnimationFrame(tick);
};

export const scrollTo = (target: string | HTMLElement | number, options: LenisScrollToOptions = {}) => {
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.5, ...options });
  } else if (typeof window !== "undefined") {
    if (options.immediate) {
      let targetY = 0;
      if (typeof target === "number") {
        targetY = target + (options.offset || 0);
      } else {
        const el = typeof target === "string" ? (document.querySelector(target) as HTMLElement | null) : target;
        if (el) targetY = el.getBoundingClientRect().top + window.scrollY + (options.offset || 0);
      }
      window.scrollTo(0, targetY);
      return;
    }

    let targetY: number | undefined;
    if (typeof target === "number") {
      targetY = target + (options.offset || 0);
    } else {
      const el = typeof target === "string" ? (document.querySelector(target) as HTMLElement | null) : target;
      if (el) targetY = el.getBoundingClientRect().top + window.scrollY + (options.offset || 0);
    }

    if (targetY !== undefined) {
      rafScrollTo(targetY, options.duration ?? 1.2);
    }
  }
};

export const stopScroll = () => lenis?.stop();
export const startScroll = () => lenis?.start();
export const updateScroll = () => lenis?.resize();

export const getScrollState = () => ({
  isScrolling: lenis ? Boolean((lenis as unknown as { isScrolling?: boolean }).isScrolling) : false,
  scroll: lenis ? Number((lenis as unknown as { scroll?: number }).scroll ?? 0) : typeof window !== "undefined" ? window.scrollY : 0,
  velocity: lenis ? Number((lenis as unknown as { velocity?: number }).velocity ?? 0) : 0,
});
```

## FILE: `src/lib/lenis.types.ts`

```ts
export interface LenisOptions {
  duration?: number;
  easing?: (t: number) => number;
  orientation?: "vertical" | "horizontal";
  gestureOrientation?: "vertical" | "horizontal";
  smoothWheel?: boolean;
  wheelMultiplier?: number;
  touchMultiplier?: number;
  infinite?: boolean;
  smoothTouch?: boolean;
  syncTouch?: boolean;
  syncTouchLerp?: number;
  lerp?: number;
  wrapper?: Window | HTMLElement;
  [key: string]: unknown;
}

export interface LenisScrollToOptions {
  offset?: number;
  immediate?: boolean;
  duration?: number;
  easing?: (t: number) => number;
  [key: string]: unknown;
}

export type LenisScrollCallback = (scrollInfo: {
  scroll: number;
  animatedScroll?: number;
  limit: number;
  velocity: number;
  direction: number;
  progress: number;
}) => void;

export interface Lenis {
  scroll: number;
  animatedScroll: number;
  velocity: number;
  options?: LenisOptions;
  virtualScroll?: {
    options?: {
      wheelMultiplier?: number;
      touchMultiplier?: number;
    };
  };
  stop: () => void;
  start: () => void;
  raf: (time: number) => void;
  scrollTo: (
    target: string | HTMLElement | number,
    options?: LenisScrollToOptions,
  ) => void;
  resize: () => void;
  on: (event: string, callback: LenisScrollCallback) => void;
  off: (event: string, callback: LenisScrollCallback) => void;
  [key: string]: unknown;
}
```

## FILE: `src/lib/rafLoop.ts`

```ts
import { lenis } from "@/lib/lenis";

type Subscriber = (scrollY: number) => void;

export interface RAFSubscribeOptions {
  /**
   * When true, this subscriber only needs frames while scroll / wheel / resize / modal activity
   * is happening (plus a short 950ms settle tail). When every active subscriber has `idleSleep: true`,
   * the RAF loop completely halts at rest (0.0% idle CPU across all 6 buckets).
   */
  idleSleep?: boolean;
}

const IDLE_SLEEP_TAIL_MS = 950;

class RAFLoop {
  private subscribers = new Map<Subscriber, boolean>();
  private rafId = 0;
  private running = false;
  private listenersAttached = false;
  private lastWakeTs = 0;
  private lastObservedScrollY = -1;

  private hasAlwaysActiveSubscriber(): boolean {
    for (const idleSleep of this.subscribers.values()) {
      if (!idleSleep) return true;
    }
    return false;
  }

  private ensureRunning() {
    if (this.running || this.subscribers.size === 0) return;
    if (typeof document !== "undefined" && document.hidden) return;
    this.running = true;
    this.rafId = requestAnimationFrame(this.tick);
  }

  private stopRaf() {
    if (this.rafId !== 0) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.running = false;
  }

  public wake = () => {
    if (this.subscribers.size === 0) return;
    this.lastWakeTs = typeof performance !== "undefined" ? performance.now() : Date.now();
    this.ensureRunning();
  };

  private handleVisibilityChange = () => {
    if (typeof document === "undefined") return;
    if (document.hidden) {
      this.stopRaf();
    } else if (this.subscribers.size > 0) {
      this.wake();
    }
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    if (
      e.key === "ArrowDown" ||
      e.key === "ArrowUp" ||
      e.key === "PageDown" ||
      e.key === "PageUp" ||
      e.key === "Home" ||
      e.key === "End" ||
      e.key === " "
    ) {
      this.wake();
    }
  };

  private attachGlobalListeners() {
    if (this.listenersAttached || typeof window === "undefined") return;
    this.listenersAttached = true;

    window.addEventListener("scroll", this.wake, { passive: true });
    window.addEventListener("wheel", this.wake, { passive: true, capture: true });
    window.addEventListener("touchmove", this.wake, { passive: true });
    window.addEventListener("resize", this.wake, { passive: true });
    window.addEventListener("keydown", this.handleKeyDown, { passive: true });
    window.addEventListener("force-header-show", this.wake);
    window.addEventListener("pop-transition-complete", this.wake);
    window.addEventListener("modal-state-change", this.wake);
    document.addEventListener("visibilitychange", this.handleVisibilityChange);
    lenis?.on("scroll", this.wake);
  }

  private detachGlobalListeners() {
    if (!this.listenersAttached || typeof window === "undefined") return;
    this.listenersAttached = false;

    window.removeEventListener("scroll", this.wake);
    window.removeEventListener("wheel", this.wake, { capture: true });
    window.removeEventListener("touchmove", this.wake);
    window.removeEventListener("resize", this.wake);
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("force-header-show", this.wake);
    window.removeEventListener("pop-transition-complete", this.wake);
    window.removeEventListener("modal-state-change", this.wake);
    document.removeEventListener("visibilitychange", this.handleVisibilityChange);
    lenis?.off("scroll", this.wake);
  }

  private tick = () => {
    if (this.subscribers.size === 0 || (typeof document !== "undefined" && document.hidden)) {
      this.running = false;
      this.rafId = 0;
      return;
    }

    const scrollY = window.scrollY;
    const now = performance.now();
    if (scrollY !== this.lastObservedScrollY) {
      this.lastObservedScrollY = scrollY;
      this.lastWakeTs = now;
    }

    this.subscribers.forEach((_idleSleep, fn) => fn(scrollY));

    // Sleep cleanly once scroll + header/modal damping settle and no always-active subscriber is present
    if (!this.hasAlwaysActiveSubscriber() && now - this.lastWakeTs >= IDLE_SLEEP_TAIL_MS) {
      this.running = false;
      this.rafId = 0;
      return;
    }

    this.rafId = requestAnimationFrame(this.tick);
  };

  subscribe(fn: Subscriber, options?: RAFSubscribeOptions): () => void {
    const idleSleep = options?.idleSleep ?? false;
    this.subscribers.set(fn, idleSleep);
    this.attachGlobalListeners();
    this.wake();

    return () => {
      this.subscribers.delete(fn);
      if (this.subscribers.size === 0) {
        this.stopRaf();
        this.detachGlobalListeners();
      }
    };
  }
}

export const rafLoop = new RAFLoop();
```

## FILE: `src/utils/coldBootWarmup.ts`

```ts
/**
 * @module src/utils/coldBootWarmup.ts
 * @description Multi-tier browser cold-boot warm-up orchestrator executed under the fullscreen preloader.
 *
 * Strategy (ready for 4-5MB Hero video + 3x 3-4MB Section 2 trailers):
 * - Desktop High/Med (!saveData):
 *     * Prefetches HomePage lazy chunks (`ImmersiveProductShowcase`, `SectionFluidEffect`, `Grid3DCanvas`).
 *     * Waits up to 1200ms for Hero ambient video first-frame (`readyState >= 2`, `"hero-video-ready"`)
 *       so the crystal sculpture is already in motion at t=0ms when the preloader curtain opens.
 *     * Decodes all 11 critical HomePage images off-main-thread (`img.decode()`) in cooperatively yielded
 *       slices (Hero poster, 3 chapter posters, Section 3 backdrop + flagship triad, Section 4 3 dioramas).
 * - Touch & Low Tier (!saveData):
 *     * Strictly skips desktop WebGL chunks & Hero video wait.
 *     * Prefetches `ImmersiveProductShowcase` + decodes all 11 critical HomePage visuals off-main-thread.
 * - Calibrates GSAP `ScrollTrigger.refresh()` once right before signaling `"home-warmup-ready"` so
 *   all scroll trigger rects are locked before the user's first swipe/scroll.
 * - Strictly AFTER `"preloader-outro-start"` (via `requestIdleCallback`, skipped on `saveData`):
 *     * Silently decodes remaining Section 5 goal-tab bottles (`tf-classic`, `energy-go-stix`, `cardio`,
 *       `glucoach`, `protf-chocolate`, `transform-men`) and prefetches the 6 secondary route chunks.
 */

import heroBgMobile from "@/assets/images/backgrounds/HomePage/bg-hero-Mobile.webp";
import heroBgPC from "@/assets/images/backgrounds/HomePage/bg-hero-PC.webp";
import showcaseOpticsMobileImg from "@/assets/images/backgrounds/HomePage/s3-earth-horizon-mobile.webp";
import showcaseOpticsImg from "@/assets/images/backgrounds/HomePage/s3-earth-horizon-pc.webp";
import s4GoldSilkBackdropImg from "@/assets/images/partnership-s4/s4-gold-silk-backdrop.webp";
import s4PortalCenterImg from "@/assets/images/partnership-s4/s4-portal-center.webp";
import s4Tile01Img from "@/assets/images/partnership-s4/s4-tile-01.webp";
import s4Tile02Img from "@/assets/images/partnership-s4/s4-tile-02.webp";
import s4Tile03Img from "@/assets/images/partnership-s4/s4-tile-03.webp";
import cardioImg from "@/assets/images/products/cardio.webp";
import energyGoStixImg from "@/assets/images/products/energy-go-stix.webp";
import glucoachImg from "@/assets/images/products/glucoach.webp";
import protfChocolateImg from "@/assets/images/products/protf-chocolate.webp";
import renuvoImg from "@/assets/images/products/renuvo.webp";
import tfClassicImg from "@/assets/images/products/tf-classic.webp";
import tfPlusImg from "@/assets/images/products/tf-plus.webp";
import tfTrifactorImg from "@/assets/images/products/tf-trifactor.webp";
import transformMenImg from "@/assets/images/products/transform-men.webp";
import chapterQualityImg from "@/assets/images/video_chapter_quality_1795221773477.jpg";
import chapterScienceImg from "@/assets/images/video_chapter_science_1795221772449.jpg";
import chapterVitalityImg from "@/assets/images/video_chapter_vitality_1795221772807.jpg";
import {
  runYieldedWarmupQueue,
  selectColdBootPlan,
  yieldToMain,
  type IdleWarmupAssetId,
  type WarmupAssetId,
  type WarmupChunkId,
} from "@/utils/coldBootWarmupCore";
import {
  calculatePerformanceScore,
  detectDeviceSpecs,
  isCoarseTouchDevice,
} from "@/utils/devicePerformance/devicePerformance";

interface NavigatorWithConnection extends Navigator {
  readonly connection?: {
    readonly saveData?: boolean;
  };
}

interface WarmupWindow extends Window {
  __homeWarmupReady?: boolean;
  __heroVideoReady?: boolean;
  __preloaderFinished?: boolean;
}

const CHUNK_LOADERS: Readonly<Record<WarmupChunkId, () => Promise<unknown>>> = {
  "immersive-showcase": () => import("@/components/ui/ImmersiveProductShowcase"),
  "section-fluid": () => import("@/components/effects/SectionFluidEffect"),
  "grid3d-canvas": () => import("@/components/sections/MorphingVideoSection/components/Grid3DCanvas"),
  "zoom-portal-webgl": () => import("@/components/sections/PartnershipSection/ZoomPortalWebGLStage"),
};

const ASSET_URLS: Readonly<Record<WarmupAssetId, string>> = {
  "hero-pc": heroBgPC,
  "hero-mobile": heroBgMobile,
  "chapter-science": chapterScienceImg,
  "chapter-quality": chapterQualityImg,
  "chapter-vitality": chapterVitalityImg,
  "showcase-bg": showcaseOpticsImg,
  "tf-trifactor": tfTrifactorImg,
  "tf-plus": tfPlusImg,
  renuvo: renuvoImg,
  "partnership-factory": s4GoldSilkBackdropImg,
  "partnership-mentor": s4PortalCenterImg,
  "partnership-network": s4Tile01Img,
  "partnership-tile-02": s4Tile02Img,
  "partnership-tile-03": s4Tile03Img,
};

const IDLE_ASSET_URLS: Readonly<Record<IdleWarmupAssetId, string>> = {
  "tf-classic": tfClassicImg,
  "energy-go-stix": energyGoStixImg,
  cardio: cardioImg,
  glucoach: glucoachImg,
  "protf-chocolate": protfChocolateImg,
  "transform-men": transformMenImg,
};

const SECONDARY_ROUTE_LOADERS: readonly (() => Promise<unknown>)[] = [
  () => import("@/pages/ProductsPage"),
  () => import("@/pages/PartnershipPage"),
  () => import("@/pages/HowToBuyPage"),
  () => import("@/pages/AboutPage"),
  () => import("@/pages/AboutMePage"),
  () => import("@/pages/ContactPage"),
];

let pendingIdleAssets: readonly IdleWarmupAssetId[] = [];

/**
 * Module-level strong reference cache for decoded HomePage warmup images.
 * Prevents Chrome/Blink GC from evicting decoded image bitmaps before the user scrolls down.
 */
const MAX_RETAINED_WARMUP_IMAGES = 24;
const retainedWarmupImages = new Map<string, HTMLImageElement>();

/**
 * Returns an already-decoded `HTMLImageElement` from the cold-boot cache if present.
 * Allows WebGL2 stages (e.g. Section 4 OGL photo pass) to upload textures in <1ms with zero extra fetch.
 */
export const getRetainedWarmupImage = (src: string): HTMLImageElement | undefined => {
  const cached = retainedWarmupImages.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return cached;
  }
  return undefined;
};

/**
 * Decodes an image off the main thread via `HTMLImageElement.decode()` with a strict timeout
 * and retains its reference in `retainedWarmupImages` so Chrome's image decode cache stays warm.
 * Never throws so broken/slow images can never abort the warmup queue.
 */
export const decodeImageWithTimeout = (src: string, timeoutMs = 1100): Promise<void> => {
  if (typeof window === "undefined" || !src) {
    return Promise.resolve();
  }

  const existing = retainedWarmupImages.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (retainImg?: HTMLImageElement) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timerId);
      if (retainImg && retainImg.naturalWidth > 0) {
        if (retainedWarmupImages.size >= MAX_RETAINED_WARMUP_IMAGES) {
          const oldestKey = retainedWarmupImages.keys().next().value;
          if (oldestKey !== undefined) retainedWarmupImages.delete(oldestKey);
        }
        retainedWarmupImages.set(src, retainImg);
      }
      resolve();
    };

    const timerId = window.setTimeout(() => finish(), timeoutMs);

    try {
      const img = new Image();
      img.decoding = "async";
      img.src = src;

      if (typeof img.decode === "function") {
        img.decode().then(
          () => finish(img),
          () => finish(),
        );
      } else if (img.complete) {
        finish(img);
      } else {
        img.onload = () => finish(img);
        img.onerror = () => finish();
      }
    } catch {
      finish();
    }
  });
};

/**
 * Waits for the Hero ambient video to buffer its first frame (`readyState >= 2`),
 * bounded by a strict ceiling so slower connections fall back cleanly to the decoded Hero poster.
 */
const waitForHeroVideoFirstFrame = (timeoutMs = 1200): Promise<void> => {
  if (typeof window === "undefined") return Promise.resolve();
  const win = window as WarmupWindow;
  if (win.__heroVideoReady) return Promise.resolve();

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timerId);
      window.removeEventListener("hero-video-ready", finish);
      resolve();
    };

    const timerId = window.setTimeout(finish, timeoutMs);
    window.addEventListener("hero-video-ready", finish, { once: true });
  });
};

const readSaveDataFlag = (): boolean => {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as NavigatorWithConnection;
  return Boolean(nav.connection?.saveData);
};

const readIsTouchDevice = (): boolean => isCoarseTouchDevice();

const markHomeWarmupReady = (): void => {
  if (typeof window === "undefined") return;
  const win = window as WarmupWindow;
  if (win.__homeWarmupReady) return;
  win.__homeWarmupReady = true;
  window.dispatchEvent(new CustomEvent("home-warmup-ready"));
};

/**
 * Runs the hardware-adapted HomePage cold-boot warm-up under the preloader.
 * Always emits `"home-warmup-ready"` within the strict budget (default 2100ms).
 */
export const runHomeColdBootWarmup = async (budgetMs = 2100): Promise<void> => {
  if (typeof window === "undefined") return;

  try {
    const specs = detectDeviceSpecs();
    const { tier } = calculatePerformanceScore(specs);
    const plan = selectColdBootPlan({
      pathname: window.location.pathname,
      tier,
      isTouchDevice: readIsTouchDevice(),
      saveData: readSaveDataFlag(),
    });

    pendingIdleAssets = plan.idleAssets;

    if (!plan.shouldRunHomeWarmup) {
      markHomeWarmupReady();
      return;
    }

    const tasks: (() => Promise<unknown>)[] = [];

    // 1. Prefetch critical lazy chunks in parallelized micro-steps
    for (const chunkId of plan.chunks) {
      const loader = CHUNK_LOADERS[chunkId];
      tasks.push(() => loader().catch(() => undefined));
    }

    // 2. Decode deduplicated critical HomePage imagery off-main-thread in parallel batches of 3
    const preferMobileShowcase = readIsTouchDevice() || window.innerWidth < 768;
    const uniqueAssetUrls = Array.from(
      new Set(
        plan.assets
          .map((assetId) =>
            assetId === "showcase-bg" && preferMobileShowcase
              ? showcaseOpticsMobileImg
              : ASSET_URLS[assetId],
          )
          .filter(Boolean),
      ),
    );
    if (uniqueAssetUrls.length > 0) {
      for (let i = 0; i < uniqueAssetUrls.length; i += 3) {
        const batch = uniqueAssetUrls.slice(i, i + 3);
        tasks.push(() => Promise.all(batch.map((src) => decodeImageWithTimeout(src, 1000))));
      }
    }

    // 3. Run Hero first-frame wait in parallel with chunk+image warmup on Mid/High Desktop so a 4-5MB Hero video starts moving at t=0ms
    const heroVideoPromise = plan.shouldWaitForHeroVideo
      ? waitForHeroVideoFirstFrame(1200)
      : Promise.resolve();

    await Promise.all([
      runYieldedWarmupQueue(tasks, budgetMs, yieldToMain),
      heroVideoPromise,
    ]);

    // 4. Calibrate GSAP ScrollTrigger positions once right before opening the preloader curtain
    await yieldToMain();
    try {
      (window as WarmupWindow).ScrollTrigger?.refresh(true);
    } catch {
      // Ignore if ScrollTrigger is not attached yet
    }
  } catch {
    // Never block preloader completion on unexpected hardware/probe errors
  } finally {
    markHomeWarmupReady();
  }
};

/**
 * Defers secondary route chunk prefetching & Section 5 idle goal-tab bottle decoding until AFTER
 * the preloader curtain begins opening so initial boot remains 100% dedicated to the active view.
 */
export const scheduleSecondaryRoutePrefetch = (): void => {
  if (typeof window === "undefined" || readSaveDataFlag()) return;

  let started = false;

  const startIdleQueue = () => {
    if (started || readSaveDataFlag()) return;
    started = true;

    const runQueue = async () => {
      // Phase A: Quietly decode deduplicated secondary Section 5 workbench bottles so tab switching is 0ms instant
      const uniqueIdleUrls = Array.from(
        new Set(pendingIdleAssets.map((assetId) => IDLE_ASSET_URLS[assetId]).filter(Boolean)),
      );
      for (let i = 0; i < uniqueIdleUrls.length; i += 2) {
        const batch = uniqueIdleUrls.slice(i, i + 2);
        await Promise.all(batch.map((src) => decodeImageWithTimeout(src, 1000)));
        await yieldToMain();
      }

      // Phase B: Prefetch secondary route JS chunks cleanly in idle slices
      for (let i = 0; i < SECONDARY_ROUTE_LOADERS.length; i++) {
        const load = SECONDARY_ROUTE_LOADERS[i];
        if (!load) continue;
        try {
          await load();
        } catch {
          // Ignore transient offline prefetch failures
        }
        await yieldToMain();
      }
    };

    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(
        () => {
          void runQueue();
        },
        { timeout: 3000 },
      );
    } else {
      window.setTimeout(() => {
        void runQueue();
      }, 900);
    }
  };

  const win = window as WarmupWindow;
  if (win.__preloaderFinished) {
    startIdleQueue();
    return;
  }

  window.addEventListener("preloader-outro-start", startIdleQueue, { once: true });
};
```

## FILE: `src/utils/coldBootWarmupCore.ts`

```ts
/**
 * @module src/utils/coldBootWarmupCore.ts
 * @description Pure, environment-agnostic planner & cooperative yielding engine for
 * cold-boot warm-up under the fullscreen preloader across all 3 hardware tiers + Touch.
 *
 * Kept 100% free of Vite asset imports so it can be unit-tested directly under Node/tsx.
 */

import type { PerformanceTier } from "@/utils/devicePerformance/devicePerformance";

export type WarmupChunkId =
  | "immersive-showcase"
  | "section-fluid"
  | "grid3d-canvas"
  | "zoom-portal-webgl";

export type WarmupAssetId =
  | "hero-pc"
  | "hero-mobile"
  | "chapter-science"
  | "chapter-quality"
  | "chapter-vitality"
  | "showcase-bg"
  | "tf-trifactor"
  | "tf-plus"
  | "renuvo"
  | "partnership-factory"
  | "partnership-mentor"
  | "partnership-network"
  | "partnership-tile-02"
  | "partnership-tile-03";

export type IdleWarmupAssetId =
  | "tf-classic"
  | "energy-go-stix"
  | "cardio"
  | "glucoach"
  | "protf-chocolate"
  | "transform-men";

export interface ColdBootPlanInput {
  readonly pathname: string;
  readonly tier: PerformanceTier;
  readonly isTouchDevice: boolean;
  readonly saveData: boolean;
}

export interface ColdBootPlan {
  readonly shouldRunHomeWarmup: boolean;
  readonly shouldWaitForHeroVideo: boolean;
  readonly chunks: readonly WarmupChunkId[];
  readonly assets: readonly WarmupAssetId[];
  readonly idleAssets: readonly IdleWarmupAssetId[];
  readonly allowSecondaryRoutePrefetch: boolean;
}

interface SchedulerWithYield {
  yield?: () => Promise<void>;
}

const CRITICAL_SHARED_ASSETS: readonly WarmupAssetId[] = [
  "chapter-science",
  "chapter-quality",
  "chapter-vitality",
  "showcase-bg",
  "tf-trifactor",
  "tf-plus",
  "renuvo",
  "partnership-factory",
  "partnership-mentor",
  "partnership-network",
  "partnership-tile-02",
  "partnership-tile-03",
];

const POST_BOOT_IDLE_BOTTLES: readonly IdleWarmupAssetId[] = [
  "tf-classic",
  "energy-go-stix",
  "cardio",
  "glucoach",
  "protf-chocolate",
  "transform-men",
];

/**
 * Yields control back to the browser event loop & compositor between warmup tasks.
 * Uses 2026 baseline `scheduler.yield()` when supported, falling back to a zero-clamp
 * `MessageChannel` macrotask (or `setTimeout(0)` in non-browser/test environments).
 */
export const yieldToMain = (): Promise<void> => {
  const globalWithScheduler = globalThis as typeof globalThis & {
    scheduler?: SchedulerWithYield;
  };

  if (typeof globalWithScheduler.scheduler?.yield === "function") {
    return globalWithScheduler.scheduler.yield().catch(() => undefined);
  }

  if (typeof MessageChannel !== "undefined") {
    return new Promise((resolve) => {
      const channel = new MessageChannel();
      channel.port1.onmessage = () => resolve();
      channel.port2.postMessage(null);
    });
  }

  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
};

/**
 * Deterministically computes which JS chunks, critical images, Hero video first-frame wait,
 * and post-boot idle bottles should be warmed up for a given initial route, hardware tier,
 * pointer type, and Save-Data preference.
 *
 * Core invariants:
 * - Touch devices (phones & tablets) and Low-tier PCs NEVER prefetch desktop WebGL chunks or wait on Hero video.
 * - Desktop Mid/High (non-saveData) waits for Hero video first-frame readiness (ready for future 4-5MB 20s video)
 *   AND decodes all 11 critical HomePage visuals (Hero poster, 3 chapter posters, Section 3 showcase + bottles,
 *   Section 4 3 dioramas) off-main-thread under the preloader.
 * - Section 2's 3 future 3-4MB trailers are NOT downloaded upfront under the preloader — they pre-buffer
 *   individually ~1.2 viewports ahead via VideoBlock / MobileChapterStage IntersectionObserver.
 * - `saveData: true` disables background image/video pre-decoding and secondary route prefetches.
 * - Non-home initial routes (`/products`, `/about`, `/test`, etc.) skip HomePage-only warmup cleanly.
 */
export const selectColdBootPlan = ({
  pathname,
  tier,
  isTouchDevice,
  saveData,
}: ColdBootPlanInput): ColdBootPlan => {
  const normalizedPath = pathname === "" ? "/" : pathname.replace(/\/+$/, "") || "/";
  const isHomeRoute = normalizedPath === "/";
  const allowSecondaryRoutePrefetch = !saveData;

  if (!isHomeRoute) {
    return {
      shouldRunHomeWarmup: false,
      shouldWaitForHeroVideo: false,
      chunks: [],
      assets: [],
      idleAssets: [],
      allowSecondaryRoutePrefetch,
    };
  }

  const isMidOrHighDesktop = !isTouchDevice && tier !== "low";

  const chunks: WarmupChunkId[] = isMidOrHighDesktop
    ? ["immersive-showcase", "section-fluid", "grid3d-canvas", "zoom-portal-webgl"]
    : ["immersive-showcase"];

  if (saveData) {
    return {
      shouldRunHomeWarmup: true,
      shouldWaitForHeroVideo: false,
      chunks,
      assets: [],
      idleAssets: [],
      allowSecondaryRoutePrefetch: false,
    };
  }

  const heroPoster: WarmupAssetId = isTouchDevice ? "hero-mobile" : "hero-pc";
  const assets: WarmupAssetId[] = [heroPoster, ...CRITICAL_SHARED_ASSETS];

  return {
    shouldRunHomeWarmup: true,
    shouldWaitForHeroVideo: isMidOrHighDesktop,
    chunks,
    assets,
    idleAssets: POST_BOOT_IDLE_BOTTLES,
    allowSecondaryRoutePrefetch: true,
  };
};

export interface WarmupQueueResult {
  readonly completed: number;
  readonly failed: number;
  readonly timedOut: boolean;
}

/**
 * Executes async warmup tasks sequentially with cooperative yielding between every step
 * and an absolute timeout ceiling so a stalled network request can never block preloader exit.
 */
export const runYieldedWarmupQueue = async (
  tasks: readonly (() => Promise<unknown>)[],
  timeoutMs: number,
  yieldFn: () => Promise<void> = yieldToMain,
): Promise<WarmupQueueResult> => {
  if (tasks.length === 0) {
    return { completed: 0, failed: 0, timedOut: false };
  }

  let completed = 0;
  let failed = 0;
  let timedOut = false;
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  const deadlinePromise = new Promise<void>((resolve) => {
    timeoutId = setTimeout(() => {
      timedOut = true;
      resolve();
    }, Math.max(1, timeoutMs));
  });

  const runnerPromise = (async () => {
    for (let i = 0; i < tasks.length; i++) {
      if (timedOut) break;
      const task = tasks[i];
      if (!task) continue;
      try {
        await task();
        if (!timedOut) {
          completed += 1;
        }
      } catch {
        if (!timedOut) {
          failed += 1;
        }
      }
      if (!timedOut && i < tasks.length - 1) {
        await yieldFn();
      }
    }
  })();

  await Promise.race([runnerPromise, deadlinePromise]);

  if (timeoutId !== null) {
    clearTimeout(timeoutId);
  }

  return { completed, failed, timedOut };
};
```

## FILE: `src/utils/devicePerformance/devicePerformance.ts`

```ts
/**
 * @module src/utils/devicePerformance/devicePerformance.ts
 * @description Hardware Tiering Engine V2 (Dec 2026) — 6-Bucket Adaptive Parity
 * (`desktop-low/medium/high`, `touch-low/medium/high`) + Async WebGPU Refinement + Runtime Frame-Time Governor.
 *
 * Fixes all 9 2025–2026 classification defects:
 * 1. Scores full un-truncated `rawGpu` (truncation strictly for `displayGpu` UI/logs).
 * 2. Strips `(R)`, `(TM)`, `®`, `™` before regex/substring matching.
 * 3. Recognizes AMD Strix Halo `8060S/8050S`, `Radeon PRO W6/7/8/9xxx`, modern Ryzen APUs, `Intel Arc 140V/130V`,
 *    `Snapdragon X Elite`, `Apple M5/M6`, `Arm Mali-G1-Ultra`, `Samsung Xclipse 940/950/960`.
 * 4. Detects software CPU rasterizers (`SwiftShader`, `llvmpipe`, `Microsoft Basic Render Driver`, WebGPU fallback adapter).
 * 5. Handles Safari anti-fingerprinting (`Apple GPU`) and Firefox `privacy.resistFingerprinting` cleanly.
 * 6. Distinguishes iPadOS (`Macintosh` UA + `maxTouchPoints > 1`) and Windows touchscreen laptops with mice.
 * 7. Releases temporary WebGL probe slot via `WEBGL_lose_context`.
 * 8. Reads `4life_webgpu_info` persisted by `index.html` without skipping WebGL version verification.
 * 9. Provides bounded Runtime Frame-Time Governor for mobile thermal throttling & iOS Low Power Mode.
 */

export type PerformanceTier = "low" | "medium" | "high";
export type InputClass = "desktop" | "touch";
export type DeviceBucket = `${InputClass}-${PerformanceTier}`;

export interface DeviceSpecs {
  ram: string;
  cpuCores: number;
  cpuFrequency: string;
  gpu: string;
  webglVersion: string;
  screenResolution: string;
  pixelRatio: number;
  touchSupport: boolean;
  connectionType: string;
}

export interface DeviceProfile {
  ramGb: number;
  cpuCores: number;
  rawGpu: string;
  displayGpu: string;
  webglVersion: "WebGL 2.0" | "WebGL 1.0" | "None";
  hasWebGPU: boolean;
  isFallbackWebGPU: boolean;
  isSoftwareRenderer: boolean;
  inputClass: InputClass;
  canHover: boolean;
  pixelRatio: number;
  maxCanvasDpr: number;
  prefersReducedMotion: boolean;
  prefersReducedTransparency: boolean;
  saveData: boolean;
  score: number;
  tier: PerformanceTier;
  bucket: DeviceBucket;
}

export interface RawHardwareSignals {
  ua: string;
  maxTouchPoints: number;
  pointerCoarse: boolean;
  hoverNone: boolean;
  anyPointerFine: boolean;
  canHover: boolean;
  prefersReducedMotion: boolean;
  prefersReducedTransparency: boolean;
  saveData: boolean;
  navMem?: number;
  cpuCores: number;
  dpr: number;
  screenWidth: number;
  screenHeight: number;
  rawGpu: string;
  webglVersion: "WebGL 2.0" | "WebGL 1.0" | "None";
  hasWebGPU: boolean;
  isFallbackWebGPU: boolean;
}

interface WebGPUAdapterInfoLike {
  vendor?: string;
  architecture?: string;
  device?: string;
  description?: string;
  isFallbackAdapter?: boolean;
}

interface WebGPUAdapterLike {
  info?: WebGPUAdapterInfoLike;
  isFallbackAdapter?: boolean;
}

interface NavigatorWithExtras extends Navigator {
  deviceMemory?: number;
  connection?: {
    saveData?: boolean;
    effectiveType?: string;
  };
  gpu?: {
    requestAdapter?: () => Promise<WebGPUAdapterLike | null>;
  };
}

const SOFTWARE_GPU_RE =
  /swiftshader|llvmpipe|softpipe|lavapipe|microsoft basic render|apple software renderer|mesa offscreen|gdi generic/i;

export function normalizeGpuString(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\(r\)|\(tm\)|®|™/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isCoarseTouchDevice(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  const mm = (q: string): boolean =>
    typeof window.matchMedia === "function" ? window.matchMedia(q).matches : false;
  const ua = navigator.userAgent;
  const maxTouchPoints = navigator.maxTouchPoints || 0;
  const isIPadOS = maxTouchPoints > 1 && /macintosh/i.test(ua);
  const isMobileUA =
    /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(ua.toLowerCase()) ||
    isIPadOS;
  const pointerCoarse = mm("(pointer: coarse)");
  const hoverNone = mm("(hover: none)");
  const anyPointerFine = mm("(any-pointer: fine)");
  return (pointerCoarse && hoverNone) || (isMobileUA && !anyPointerFine) || isIPadOS;
}

/**
 * Pure deterministic evaluator (100% DOM-free for Node unit tests across 16+ hardware profiles).
 */
export function evaluateHardwareProfile(signals: RawHardwareSignals): DeviceProfile {
  const uaLower = signals.ua.toLowerCase();
  const isIPadOS = signals.maxTouchPoints > 1 && /macintosh/i.test(signals.ua);
  const isMobileUA =
    /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(uaLower) || isIPadOS;
  const isTouchPrimary =
    (signals.pointerCoarse && signals.hoverNone) ||
    (isMobileUA && !signals.anyPointerFine) ||
    isIPadOS;
  const inputClass: InputClass = isTouchPrimary ? "touch" : "desktop";

  const gpuNorm = normalizeGpuString(signals.rawGpu);
  const cpuCores = Math.max(1, signals.cpuCores || 4);
  const dpr = Math.max(1, signals.dpr || 1);
  const physMaxPx = Math.max(signals.screenWidth, signals.screenHeight) * dpr;

  const isSoftwareRenderer =
    SOFTWARE_GPU_RE.test(gpuNorm) ||
    signals.isFallbackWebGPU ||
    signals.webglVersion === "None";

  const isSafariMasked = gpuNorm === "apple gpu";
  const isFirefoxRFP =
    gpuNorm === "mozilla" ||
    (uaLower.includes("firefox") && cpuCores === 2 && gpuNorm === "unknown");

  // 1. RAM (max 25 pts) — compensates Chromium 8GB privacy cap and missing Safari API
  let ramGb = 4;
  if (typeof signals.navMem === "number" && signals.navMem > 0) {
    ramGb = signals.navMem;
    if (!isTouchPrimary && ramGb === 8 && cpuCores >= 16) ramGb = 16;
    else if (!isTouchPrimary && ramGb === 8 && cpuCores >= 12) ramGb = 12;
  } else if (isSafariMasked && isTouchPrimary) {
    ramGb = isIPadOS
      ? signals.hasWebGPU
        ? 8
        : 4
      : signals.hasWebGPU && physMaxPx >= 2500
        ? 6
        : physMaxPx >= 2400
          ? 4
          : 3;
  } else if (isSafariMasked && !isTouchPrimary) {
    ramGb = signals.hasWebGPU ? 16 : 8;
  } else if (isTouchPrimary) {
    ramGb = cpuCores >= 8 ? 6 : cpuCores >= 6 ? 4 : 3;
  } else {
    ramGb = cpuCores >= 12 ? 16 : cpuCores >= 8 ? 8 : 4;
  }

  const ramScore =
    ramGb >= 16
      ? 25
      : ramGb >= 12
        ? 22
        : ramGb >= 8
          ? 20
          : ramGb >= 6
            ? 15
            : ramGb >= 4
              ? 10
              : ramGb >= 3
                ? 6
                : 3;

  // 2. CPU (max 25 pts) — compensates Safari clamping (2 on iOS, 8 on macOS)
  let effectiveCores = cpuCores;
  if (isSafariMasked) {
    if (isTouchPrimary) {
      if (isIPadOS) {
        effectiveCores = signals.hasWebGPU ? Math.max(cpuCores, 8) : Math.max(cpuCores, 4);
      } else if (cpuCores <= 2) {
        effectiveCores = signals.hasWebGPU ? 6 : 4;
      }
    } else if (cpuCores >= 8) {
      effectiveCores = signals.hasWebGPU ? 10 : 8;
    }
  }

  const cpuScore =
    effectiveCores >= 16
      ? 25
      : effectiveCores >= 12
        ? 22
        : effectiveCores >= 8
          ? 20
          : effectiveCores >= 6
            ? 15
            : effectiveCores >= 4
              ? 10
              : 5;

  // 3. GPU (max 50 pts) — verified 2026 hardware table
  let gpuScore = 0;
  if (signals.hasWebGPU && !signals.isFallbackWebGPU) gpuScore += 12;
  else if (signals.webglVersion === "WebGL 2.0") gpuScore += 10;
  else if (signals.webglVersion === "WebGL 1.0") gpuScore += 5;

  let isWeakIntegrated = false;

  if (isSoftwareRenderer) {
    gpuScore = 0;
  } else if (gpuNorm.includes("rtx")) {
    if (/rtx\s*[56]\d{3}/.test(gpuNorm)) gpuScore += 45;
    else if (/rtx\s*4\d{3}/.test(gpuNorm)) gpuScore += 40;
    else if (/rtx\s*3\d{3}/.test(gpuNorm)) gpuScore += 38;
    else if (/rtx\s*2\d{3}/.test(gpuNorm)) gpuScore += 35;
    else gpuScore += 34;
  } else if (gpuNorm.includes("gtx")) {
    if (/1660|1655|1650 ti/.test(gpuNorm)) gpuScore += 24;
    else if (gpuNorm.includes("16")) gpuScore += 20;
    else if (/1080|1070/.test(gpuNorm)) gpuScore += 22;
    else if (/1060|1050 ti/.test(gpuNorm)) gpuScore += 18;
    else if (gpuNorm.includes("10")) gpuScore += 15;
    else gpuScore += 10;
  } else if (gpuNorm.includes("geforce")) {
    gpuScore += 12;
  } else if (gpuNorm.includes("radeon")) {
    if (/rx\s*[89]\d{3}/.test(gpuNorm)) gpuScore += 42;
    else if (/rx\s*7\d{3}/.test(gpuNorm)) gpuScore += 38;
    else if (/rx\s*6\d{3}/.test(gpuNorm)) gpuScore += 35;
    else if (/rx\s*5\d{3}/.test(gpuNorm)) gpuScore += 25;
    else if (/pro\s*w[6789]\d{3}/.test(gpuNorm)) gpuScore += 40;
    else if (/80[56]\d\s*s/.test(gpuNorm)) gpuScore += 38; // AMD Strix Halo 8060S/8050S
    else if (/\d{3}m/.test(gpuNorm)) {
      const apuMatch = gpuNorm.match(/(\d{3})m/);
      const apu = apuMatch && apuMatch[1] ? parseInt(apuMatch[1], 10) : 0;
      gpuScore += apu >= 800 ? 32 : apu >= 700 ? 28 : apu >= 600 ? 22 : 14;
    } else if (/vega|r[579]\s*\d{3}|hd\s*\d{4}/.test(gpuNorm)) {
      gpuScore += 8;
      isWeakIntegrated = true;
    } else if (cpuCores >= 12 || signals.hasWebGPU) {
      gpuScore += 20; // Modern Ryzen APU with generic Radeon Graphics string
    } else {
      gpuScore += 10;
      isWeakIntegrated = true;
    }
  } else if (gpuNorm.includes("apple")) {
    if (/\bm[56]\b/.test(gpuNorm) || gpuNorm.includes("ultra")) gpuScore += 45;
    else if (gpuNorm.includes("m4") || gpuNorm.includes("max")) gpuScore += 43;
    else if (gpuNorm.includes("m3") || gpuNorm.includes("pro")) gpuScore += 40;
    else if (gpuNorm.includes("m2")) gpuScore += 38;
    else if (gpuNorm.includes("m1")) gpuScore += 35;
    else if (isSafariMasked) {
      if (isTouchPrimary) {
        gpuScore += isIPadOS
          ? signals.hasWebGPU
            ? 38
            : 26
          : signals.hasWebGPU && physMaxPx >= 2500
            ? 35
            : 22;
      } else {
        gpuScore += signals.hasWebGPU ? 38 : 32;
      }
    } else {
      gpuScore += 32;
    }
  } else if (gpuNorm.includes("xclipse")) {
    const match = gpuNorm.match(/xclipse\s*(\d+)/);
    const num = match && match[1] ? parseInt(match[1], 10) : 0;
    gpuScore += num >= 940 ? 36 : num >= 920 ? 26 : 18;
  } else if (gpuNorm.includes("immortalis") || /mali[-\s]*g1/.test(gpuNorm)) {
    gpuScore += /ultra|g925/.test(gpuNorm) ? 42 : 38; // Arm Mali-G1-Ultra / Immortalis-G925
  } else if (gpuNorm.includes("adreno")) {
    if (/adreno\s*x\d/.test(gpuNorm)) {
      gpuScore += 34; // Snapdragon X Elite / Plus
    } else {
      const match = gpuNorm.match(/adreno\s*(\d+)/);
      const num = match && match[1] ? parseInt(match[1], 10) : 0;
      gpuScore +=
        num >= 800
          ? 42
          : num >= 740
            ? 36
            : num >= 730
              ? 33
              : num >= 650
                ? 28
                : num >= 630
                  ? 22
                  : num >= 610
                    ? 16
                    : 8;
    }
  } else if (gpuNorm.includes("mali")) {
    const match = gpuNorm.match(/mali[-\s]*g?(\d+)/);
    const num = match && match[1] ? parseInt(match[1], 10) : 0;
    gpuScore +=
      num >= 700 ? 35 : num >= 78 ? 28 : num >= 72 ? 22 : num >= 68 ? 18 : num >= 57 ? 12 : 6;
  } else if (gpuNorm.includes("intel")) {
    if (gpuNorm.includes("arc")) {
      gpuScore += /arc\s*[ab]\d{3}|140[vt]|130[vt]/.test(gpuNorm) ? 32 : 26;
    } else if (gpuNorm.includes("iris") && gpuNorm.includes("xe")) {
      gpuScore += 18;
    } else if (gpuNorm.includes("uhd") || /\bintel\s+hd\b/.test(gpuNorm)) {
      gpuScore += 4;
      isWeakIntegrated = true;
    } else if (gpuNorm.includes("intel graphics") && signals.hasWebGPU && cpuCores >= 8) {
      gpuScore += 18;
    } else {
      gpuScore += 6;
      isWeakIntegrated = true;
    }
  } else if (isFirefoxRFP) {
    gpuScore += 22;
  } else {
    gpuScore += 8;
  }

  gpuScore = Math.min(50, gpuScore);
  let score = ramScore + cpuScore + gpuScore;
  if (signals.webglVersion === "WebGL 1.0") score *= 0.85;

  if (isTouchPrimary && !isSafariMasked) {
    const isFlagshipMobile = gpuScore >= 35;
    const isBudgetMobile = gpuScore <= 22;
    if (!isFlagshipMobile) score *= isBudgetMobile ? 0.55 : 0.78;
  }

  let tier: PerformanceTier;
  if (isSoftwareRenderer) {
    score = 10;
    tier = "low";
  } else if (isFirefoxRFP) {
    score = Math.max(Math.round(score), 50);
    tier = "medium";
  } else if (isWeakIntegrated) {
    score = Math.min(Math.round(score * 0.4), 28);
    tier = "low";
  } else {
    score = Math.round(score);
    if (isTouchPrimary) {
      tier = score >= 65 && gpuScore >= 35 ? "high" : score >= 40 ? "medium" : "low";
    } else {
      tier = score >= 78 && gpuScore >= 34 ? "high" : score >= 45 ? "medium" : "low";
    }
  }

  if (signals.saveData && tier === "high") tier = "medium";

  const maxCanvasDpr =
    tier === "low"
      ? 0
      : isTouchPrimary
        ? tier === "high"
          ? Math.min(dpr, 1.5)
          : 1
        : tier === "high"
          ? Math.min(dpr, 2)
          : Math.min(dpr, 1.5);

  const displayGpu =
    signals.rawGpu.length > 50 ? `${signals.rawGpu.slice(0, 47)}...` : signals.rawGpu;

  return {
    ramGb,
    cpuCores,
    rawGpu: signals.rawGpu,
    displayGpu,
    webglVersion: signals.webglVersion,
    hasWebGPU: signals.hasWebGPU,
    isFallbackWebGPU: signals.isFallbackWebGPU,
    isSoftwareRenderer,
    inputClass,
    canHover: signals.canHover,
    pixelRatio: dpr,
    maxCanvasDpr,
    prefersReducedMotion: signals.prefersReducedMotion,
    prefersReducedTransparency: signals.prefersReducedTransparency,
    saveData: signals.saveData,
    score,
    tier,
    bucket: `${inputClass}-${tier}`,
  };
}

function probeWebGL(): { rawGpu: string; webglVersion: "WebGL 2.0" | "WebGL 1.0" | "None" } {
  if (typeof document === "undefined") return { rawGpu: "Unknown", webglVersion: "None" };
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return { rawGpu: "Unknown", webglVersion: "None" };

    const webglVersion =
      typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext
        ? "WebGL 2.0"
        : "WebGL 1.0";

    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    const rawGpu = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || "Unknown")
      : "Unknown";

    // Release temporary WebGL slot immediately (browsers cap active contexts at 8–16)
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return { rawGpu, webglVersion };
  } catch {
    return { rawGpu: "Unknown", webglVersion: "None" };
  }
}

function readBootWebGPUHint(): { label?: string; isFallback?: boolean } | null {
  if (typeof window === "undefined") return null;
  try {
    const rawJson = window.sessionStorage.getItem("4life_webgpu_info");
    if (rawJson) {
      const parsed = JSON.parse(rawJson) as WebGPUAdapterInfoLike;
      const label =
        parsed.description ||
        parsed.device ||
        [parsed.vendor, parsed.architecture].filter(Boolean).join(" ") ||
        undefined;
      return {
        label,
        isFallback: Boolean(parsed.isFallbackAdapter),
      };
    }
    const legacyGpu = window.sessionStorage.getItem("4life_gpu");
    if (legacyGpu) return { label: legacyGpu };
  } catch {
    /* ignore storage errors */
  }
  return null;
}

type ProfileListener = (profile: DeviceProfile) => void;
const profileListeners = new Set<ProfileListener>();

let cachedProfile: DeviceProfile | null = null;

function notifyProfileListeners(profile: DeviceProfile): void {
  profileListeners.forEach((fn) => fn(profile));
}

export function subscribeDeviceProfile(listener: ProfileListener): () => void {
  profileListeners.add(listener);
  return () => {
    profileListeners.delete(listener);
  };
}

export function detectDeviceProfile(webgpuHint?: {
  available: boolean;
  isFallback: boolean;
  gpuLabel?: string;
}): DeviceProfile {
  if (cachedProfile && !webgpuHint) return cachedProfile;

  const isBrowser = typeof window !== "undefined" && typeof navigator !== "undefined";
  if (!isBrowser) {
    return {
      ramGb: 8,
      cpuCores: 8,
      rawGpu: "SSR",
      displayGpu: "SSR",
      webglVersion: "WebGL 2.0",
      hasWebGPU: false,
      isFallbackWebGPU: false,
      isSoftwareRenderer: false,
      inputClass: "desktop",
      canHover: true,
      pixelRatio: 1,
      maxCanvasDpr: 1,
      prefersReducedMotion: false,
      prefersReducedTransparency: false,
      saveData: false,
      score: 50,
      tier: "medium",
      bucket: "desktop-medium",
    };
  }

  const nav = navigator as NavigatorWithExtras;
  const mm = (q: string): boolean =>
    typeof window.matchMedia === "function" ? window.matchMedia(q).matches : false;

  let rawGpu = "Unknown";
  let webglVersion: "WebGL 2.0" | "WebGL 1.0" | "None" = "None";

  try {
    const cachedRaw = window.sessionStorage.getItem("perf_gpu_raw_v2");
    const cachedGl = window.sessionStorage.getItem("perf_gl_ver_v2");
    if (
      cachedRaw &&
      (cachedGl === "WebGL 2.0" || cachedGl === "WebGL 1.0" || cachedGl === "None")
    ) {
      rawGpu = cachedRaw;
      webglVersion = cachedGl;
    } else {
      const probed = probeWebGL();
      rawGpu = probed.rawGpu;
      webglVersion = probed.webglVersion;
      window.sessionStorage.setItem("perf_gpu_raw_v2", rawGpu);
      window.sessionStorage.setItem("perf_gl_ver_v2", webglVersion);
    }
  } catch {
    const probed = probeWebGL();
    rawGpu = probed.rawGpu;
    webglVersion = probed.webglVersion;
  }

  const bootHint = readBootWebGPUHint();
  if (webgpuHint?.gpuLabel && (rawGpu === "Unknown" || rawGpu.length < webgpuHint.gpuLabel.length)) {
    rawGpu = webgpuHint.gpuLabel;
  } else if (bootHint?.label && rawGpu === "Unknown") {
    rawGpu = bootHint.label;
  }

  const hasWebGPU = webgpuHint ? webgpuHint.available : "gpu" in navigator;
  const isFallbackWebGPU = webgpuHint
    ? webgpuHint.isFallback
    : Boolean(bootHint?.isFallback);

  const profile = evaluateHardwareProfile({
    ua: navigator.userAgent,
    maxTouchPoints: navigator.maxTouchPoints || 0,
    pointerCoarse: mm("(pointer: coarse)"),
    hoverNone: mm("(hover: none)"),
    anyPointerFine: mm("(any-pointer: fine)"),
    canHover: mm("(hover: hover) and (pointer: fine)"),
    prefersReducedMotion: mm("(prefers-reduced-motion: reduce)"),
    prefersReducedTransparency: mm("(prefers-reduced-transparency: reduce)"),
    saveData: Boolean(nav.connection?.saveData),
    navMem: nav.deviceMemory,
    cpuCores: navigator.hardwareConcurrency || 4,
    dpr: window.devicePixelRatio || 1,
    screenWidth: window.screen?.width ?? window.innerWidth,
    screenHeight: window.screen?.height ?? window.innerHeight,
    rawGpu,
    webglVersion,
    hasWebGPU,
    isFallbackWebGPU,
  });

  const changed =
    !cachedProfile ||
    cachedProfile.tier !== profile.tier ||
    cachedProfile.bucket !== profile.bucket ||
    cachedProfile.score !== profile.score;

  cachedProfile = profile;
  if (changed) notifyProfileListeners(profile);
  return profile;
}

let webgpuRefined = false;

/**
 * Async refinement via WebGPU `adapter.info.isFallbackAdapter` (Chrome 136+, Safari 26+).
 * Runs once safely without blocking initial render.
 */
export async function refineProfileWithWebGPU(): Promise<DeviceProfile> {
  if (webgpuRefined) return detectDeviceProfile();
  webgpuRefined = true;

  if (typeof navigator === "undefined") {
    return detectDeviceProfile({ available: false, isFallback: false });
  }
  const nav = navigator as NavigatorWithExtras;
  if (!nav.gpu?.requestAdapter) {
    return detectDeviceProfile({ available: false, isFallback: false });
  }
  try {
    const adapter = await nav.gpu.requestAdapter();
    if (!adapter) return detectDeviceProfile({ available: false, isFallback: false });
    const info = adapter.info;
    const isFallback = Boolean(info?.isFallbackAdapter ?? adapter.isFallbackAdapter);
    const gpuLabel =
      info?.description ||
      info?.device ||
      [info?.vendor, info?.architecture].filter(Boolean).join(" ") ||
      undefined;
    return detectDeviceProfile({ available: true, isFallback, gpuLabel });
  } catch {
    return detectDeviceProfile({ available: false, isFallback: false });
  }
}

/**
 * Bounded Runtime Frame-Time Governor:
 * Catches mobile TBDR thermal throttling (~45s sustained load) and iOS Low Power Mode (30 FPS).
 * Automatically halts when `tier === "low"`, when tab is hidden, or when `shouldSkip()` returns true
 * (e.g. manual DEV tier override active).
 */
export function startRuntimeGovernor(
  onDowngrade: (newProfile: DeviceProfile) => void,
  shouldSkip?: () => boolean,
): () => void {
  if (typeof window === "undefined" || typeof requestAnimationFrame === "undefined") {
    return () => undefined;
  }

  // Already at lowest hardware tier -> zero need to spin a runtime downgrade governor RAF loop
  if (cachedProfile && cachedProfile.tier === "low") {
    return () => undefined;
  }

  let slowFrames = 0;
  let last = performance.now();
  let rafId = 0;
  let active = true;

  const stop = () => {
    if (rafId !== 0) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const tick = (now: number) => {
    if (!active || document.hidden) {
      rafId = 0;
      return;
    }

    if (cachedProfile && cachedProfile.tier === "low") {
      active = false;
      rafId = 0;
      document.removeEventListener("visibilitychange", onVisibilityChange);
      return;
    }

    const dt = now - last;
    last = now;

    if (shouldSkip?.()) {
      slowFrames = 0;
      rafId = requestAnimationFrame(tick);
      return;
    }

    // > 28ms (~35 FPS) in a visible foreground tab indicates sustained drop or iOS Low Power Mode
    if (dt > 28 && dt < 500) {
      slowFrames += 1;
      if (slowFrames >= 14 && cachedProfile && cachedProfile.tier !== "low") {
        const nextTier: PerformanceTier = cachedProfile.tier === "high" ? "medium" : "low";
        const nextProfile: DeviceProfile = {
          ...cachedProfile,
          tier: nextTier,
          bucket: `${cachedProfile.inputClass}-${nextTier}`,
          maxCanvasDpr: nextTier === "low" ? 0 : 1,
        };
        cachedProfile = nextProfile;
        notifyProfileListeners(nextProfile);
        onDowngrade(nextProfile);
        slowFrames = 0;
        if (nextTier === "low") {
          active = false;
          rafId = 0;
          return;
        }
      }
    } else if (dt <= 20) {
      slowFrames = Math.max(0, slowFrames - 1);
    }

    rafId = requestAnimationFrame(tick);
  };

  const onVisibilityChange = () => {
    if (!active) return;
    if (document.hidden) {
      stop();
    } else if (rafId === 0) {
      last = performance.now();
      slowFrames = 0;
      rafId = requestAnimationFrame(tick);
    }
  };

  document.addEventListener("visibilitychange", onVisibilityChange);
  if (!document.hidden) {
    rafId = requestAnimationFrame(tick);
  }

  return () => {
    active = false;
    stop();
    document.removeEventListener("visibilitychange", onVisibilityChange);
  };
}

// ─── Backwards-Compatible Wrappers (PerformanceDebug.tsx / EffectsDebug) ───

export const detectDeviceSpecs = (): DeviceSpecs => {
  const p = detectDeviceProfile();
  const nav =
    typeof navigator !== "undefined" ? (navigator as NavigatorWithExtras) : undefined;
  const connType = nav?.connection?.effectiveType
    ? nav.connection.effectiveType.toUpperCase()
    : p.inputClass === "touch"
      ? "Mobile"
      : "Desktop";

  return {
    ram: `${p.ramGb} GB`,
    cpuCores: p.cpuCores,
    cpuFrequency: p.inputClass === "touch" ? "Mobile SoC" : "Desktop CPU",
    gpu: p.displayGpu,
    webglVersion: p.hasWebGPU && !p.isFallbackWebGPU ? `${p.webglVersion} + WebGPU` : p.webglVersion,
    screenResolution:
      typeof window !== "undefined"
        ? `${window.screen.width}×${window.screen.height}`
        : "0×0",
    pixelRatio: p.pixelRatio,
    touchSupport: p.inputClass === "touch",
    connectionType: p.saveData ? `${connType} (Save-Data)` : connType,
  };
};

export const calculatePerformanceScore = (
  _specs?: DeviceSpecs,
): { score: number; tier: PerformanceTier } => {
  const p = detectDeviceProfile();
  return { score: p.score, tier: p.tier };
};
```

## FILE: `src/utils/documentGeometry.ts`

```ts
/**
 * @module src/utils/documentGeometry.ts
 * @description Sticky-proof document coordinate math for elements mounted inside
 * Layout.tsx's `position: sticky` `<main id="main-content">` (Sticky Curtain Footer).
 *
 * Why this exists:
 * Because `<main id="main-content">` uses `position: sticky; top: var(--curtain-sticky-top)`
 * to lock over `<Footer />`, naive `el.getBoundingClientRect().top + window.scrollY` drifts
 * whenever `window.scrollY` exceeds `|--curtain-sticky-top|` (e.g. near the footer or during
 * route transitions before `--curtain-sticky-top` settles). Measuring relative to `<main>`'s
 * own bounding rect cancels sticky displacement with 0.000px error at every scroll position.
 */

/**
 * Pure formula: returns an element's true un-stuck document Y coordinate.
 * - If `mainRectTop` is provided, sticky displacement on `<main>` cancels out identically:
 *   - Unstuck: `(elDocTop - scrollY) - (mainFlowTop - scrollY) + mainFlowTop === elDocTop`
 *   - Stuck at `S`: `(elDocTop - mainFlowTop + S) - S + mainFlowTop === elDocTop`
 */
export function computeStickyProofDocTop(
  elRectTop: number,
  mainRectTop: number | null,
  scrollY: number,
  mainFlowTop = 0,
): number {
  if (mainRectTop !== null && Number.isFinite(mainRectTop)) {
    return elRectTop - mainRectTop + mainFlowTop;
  }
  return elRectTop + scrollY;
}

/**
 * Clamps a 3D gallery block's lower feather bound strictly above the bottom edge
 * of Section 2 (`sectionBottom - safetyMarginPx`) so the shader's bottom 15% mist
 * always finishes cleanly before Section 3 (`#products`, `z-10`) begins.
 */
export function clampMaskBottomToSection(
  rawBottom: number,
  sectionBottom: number,
  safetyMarginPx = 64,
): number {
  if (!Number.isFinite(sectionBottom) || sectionBottom <= 0) {
    return rawBottom;
  }
  const maxAllowed = sectionBottom - Math.max(0, safetyMarginPx);
  return Math.min(rawBottom, maxAllowed);
}

/**
 * Computes the exact flow top of `<main id="main-content">` inside `.site-curtain-shell`
 * (normally 0, since Header & CustomScrollbar are fixed).
 */
export function getStickyProofDocTop(el: HTMLElement): number {
  if (typeof window === "undefined") return 0;
  const elRectTop = el.getBoundingClientRect().top;
  const mainEl = el.closest<HTMLElement>("#main-content") ?? document.getElementById("main-content");
  if (!mainEl) {
    return computeStickyProofDocTop(elRectTop, null, window.scrollY, 0);
  }
  const mainRectTop = mainEl.getBoundingClientRect().top;
  return computeStickyProofDocTop(elRectTop, mainRectTop, window.scrollY, 0);
}
```

## FILE: `src/utils/navigationUtils.ts`

```ts
import { scrollTo as lenisScrollTo } from "@/lib/lenis";
import { NavigateFunction } from "react-router-dom";

export const scrollToTop = (options: { duration?: number; immediate?: boolean; y?: number } = {}): void => {
  const { duration = 1.5, immediate = false, y = 0 } = options;

  lenisScrollTo(y, {
    immediate,
    duration,
    easing: (t: number) => (t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2),
  });

  window.dispatchEvent(new CustomEvent("force-header-show"));
};

export const handleLinkClick = (
  e: React.MouseEvent,
  navigate: NavigateFunction,
  path: string,
  currentPath: string,
  options: { immediate?: boolean } = {},
): void => {
  e.preventDefault();

  if (currentPath === path) {
    scrollToTop({ immediate: options.immediate });
  } else {
    navigate(path);
  }
};
```

## FILE: `src/utils/routeChunkPreloader.ts`

```ts
/**
 * @module src/utils/routeChunkPreloader.ts
 * @description On-demand lazy route chunk loader executed strictly under the opaque black
 * transition curtain (never during Wave `in` motion). Resolves in <1ms when the chunk was
 * already prefetched during idle warm-up, and prevents `<Suspense fallback={null}>` flashes
 * on slow 4G / saveData / immediate first clicks.
 */

import type { PerformanceTier } from "@/utils/devicePerformance/devicePerformance";

type ChunkLoader = () => Promise<unknown>;

const ROUTE_CHUNK_LOADERS: Readonly<Record<string, ChunkLoader>> = {
  "/products": () => import("@/pages/ProductsPage"),
  "/about": () => import("@/pages/AboutPage"),
  "/about-me": () => import("@/pages/AboutMePage"),
  "/contact": () => import("@/pages/ContactPage"),
  "/partnership": () => import("@/pages/PartnershipPage"),
  "/how-to-buy": () => import("@/pages/HowToBuyPage"),
};

const loadedKeys = new Set<string>();

export interface RoutePreloadOptions {
  readonly tier?: PerformanceTier;
  readonly isTouch?: boolean;
}

const getLoadersForRoute = (
  cleanPath: string,
  options?: RoutePreloadOptions,
): ReadonlyArray<{ readonly key: string; readonly load: ChunkLoader }> => {
  if (cleanPath === "/") {
    const loaders: Array<{ readonly key: string; readonly load: ChunkLoader }> = [
      { key: "home:showcase", load: () => import("@/components/ui/ImmersiveProductShowcase") },
    ];
    // Load heavy WebGL sub-chunks strictly for Desktop Medium/High (0 bytes on Touch & Low PC)
    if (options && !options.isTouch && options.tier && options.tier !== "low") {
      loaders.push(
        { key: "home:fluid", load: () => import("@/components/effects/SectionFluidEffect") },
        { key: "home:grid3d", load: () => import("@/components/sections/MorphingVideoSection/components/Grid3DCanvas") },
      );
    }
    return loaders;
  }

  const routeLoader = ROUTE_CHUNK_LOADERS[cleanPath];
  return routeLoader ? [{ key: `route:${cleanPath}`, load: routeLoader }] : [];
};

/**
 * Ensures the target route's lazy JS chunks are loaded & parsed before revealing the route.
 * Never throws and always settles within `timeoutMs` so transitions can never hang.
 */
export const preloadRouteChunk = (
  pathname: string,
  timeoutMs = 1400,
  options?: RoutePreloadOptions,
): Promise<void> => {
  const cleanPath = pathname.split("?")[0]?.split("#")[0] || "/";
  const pending = getLoadersForRoute(cleanPath, options).filter((item) => !loadedKeys.has(item.key));

  if (pending.length === 0) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timerId);
      resolve();
    };

    const timerId = window.setTimeout(finish, timeoutMs);

    Promise.allSettled(
      pending.map((item) =>
        item.load().then(() => {
          loadedKeys.add(item.key);
        }),
      ),
    ).finally(finish);
  });
};
```

## FILE: `src/utils/scrollLock.ts`

```ts
/**
 * @module src/utils/scrollLock.ts
 * @description Ref-counted, zero-jitter global scroll lock shared across all modals
 * (ProductDetailModal, ProductListModal, etc.).
 *
 * Guarantees:
 * - Switching from one modal to another (count 1 -> 2 -> 1) NEVER unlocks background scroll prematurely.
 * - Stops global Lenis on desktop AND locks both <html> and <body> overflow with scrollbar-gutter
 *   paddingRight compensation (zero horizontal layout shift).
 * - Sets `#root` inert and dispatches `modal-state-change` cleanly on 0 -> 1 and 1 -> 0 transitions.
 * - Each `acquireScrollLock()` returns a strictly idempotent one-shot `release()` cleanup closure.
 */

import { lenis } from "@/lib/lenis";
import type { ModalAudioMode } from "./audioDucking";
import {
  createScrollLockController,
  type ModalStateChangeDetail,
  type ScrollLockController,
  type ScrollLockHooks,
  type ScrollLockOptions,
} from "./scrollLockCore";

export {
  createScrollLockController,
  type ModalStateChangeDetail,
  type ScrollLockController,
  type ScrollLockHooks,
  type ScrollLockOptions,
};

interface SavedDomScrollState {
  htmlOverflow: string;
  bodyOverflow: string;
  bodyPaddingRight: string;
}

let savedState: SavedDomScrollState | null = null;

function dispatchModalState(isOpen: boolean, audioMode: ModalAudioMode): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<ModalStateChangeDetail>("modal-state-change", {
      detail: { isOpen, audioMode },
    }),
  );
}

function lockDomScroll(audioMode: ModalAudioMode): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const html = document.documentElement;
  const body = document.body;
  const root = document.getElementById("root");

  savedState = {
    htmlOverflow: html.style.overflow,
    bodyOverflow: body.style.overflow,
    bodyPaddingRight: body.style.paddingRight,
  };

  const scrollbarWidth = Math.max(0, window.innerWidth - html.clientWidth);

  lenis?.stop();

  html.classList.add("modal-open");
  body.classList.add("modal-open");
  html.style.overflow = "hidden";
  body.style.overflow = "hidden";

  if (scrollbarWidth > 0) {
    const computedPad = Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;
    body.style.paddingRight = `${computedPad + scrollbarWidth}px`;
  }

  if (root) {
    root.inert = true;
  }

  dispatchModalState(true, audioMode);
}

function unlockDomScroll(): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const html = document.documentElement;
  const body = document.body;
  const root = document.getElementById("root");

  html.classList.remove("modal-open");
  body.classList.remove("modal-open");

  if (savedState) {
    html.style.overflow = savedState.htmlOverflow;
    body.style.overflow = savedState.bodyOverflow;
    body.style.paddingRight = savedState.bodyPaddingRight;
    savedState = null;
  } else {
    html.style.overflow = "";
    body.style.overflow = "";
    body.style.paddingRight = "";
  }

  if (root) {
    root.inert = false;
  }

  lenis?.start();
  lenis?.resize();

  dispatchModalState(false, "none");
}

const globalController = createScrollLockController({
  onLock: lockDomScroll,
  onUnlock: unlockDomScroll,
  onAudioModeChange: (audioMode, isOpen) => dispatchModalState(isOpen, audioMode),
});

/**
 * Acquires a reference-counted background scroll lock.
 * Always invoke the returned one-shot `release()` function inside effect cleanup.
 * Default audioMode is "soft" (-50% gentle ambient ducking); video modals pass { audioMode: "mute" }.
 */
export function acquireScrollLock(options?: ScrollLockOptions): () => void {
  return globalController.acquire(options);
}

export function getActiveScrollLockCount(): number {
  return globalController.getCount();
}

export function getActiveModalAudioMode(): ModalAudioMode {
  return globalController.getAudioMode();
}
```

## FILE: `src/utils/scrollLockCore.ts`

```ts
/**
 * @module src/utils/scrollLockCore.ts
 * @description Pure, zero-DOM ref-counted scroll & modal audio lock controller.
 * Decoupled from Lenis/DOM for deterministic node:test verification.
 */

import type { ModalAudioMode } from "./audioDucking";

export interface ScrollLockOptions {
  /** Audio ducking policy for ambient sound while this modal is open. Defaults to "soft". */
  audioMode?: ModalAudioMode;
}

export interface ModalStateChangeDetail {
  isOpen: boolean;
  audioMode: ModalAudioMode;
}

export interface ScrollLockHooks {
  onLock: (audioMode: ModalAudioMode) => void;
  onUnlock: () => void;
  onAudioModeChange?: (audioMode: ModalAudioMode, isOpen: boolean) => void;
}

export interface ScrollLockController {
  acquire: (options?: ScrollLockOptions) => () => void;
  getCount: () => number;
  getAudioMode: () => ModalAudioMode;
  reset: () => void;
}

function resolveModalAudioMode(muteCount: number, softCount: number): ModalAudioMode {
  if (muteCount > 0) return "mute";
  if (softCount > 0) return "soft";
  return "none";
}

export function createScrollLockController(hooks: ScrollLockHooks): ScrollLockController {
  let activeCount = 0;
  let muteCount = 0;
  let softCount = 0;
  let lastAudioMode: ModalAudioMode = "none";

  return {
    acquire(options?: ScrollLockOptions) {
      let released = false;
      const requestedMode: ModalAudioMode = options?.audioMode ?? "soft";

      activeCount += 1;
      if (requestedMode === "mute") muteCount += 1;
      else if (requestedMode === "soft") softCount += 1;

      const nextAudioMode = resolveModalAudioMode(muteCount, softCount);

      if (activeCount === 1) {
        lastAudioMode = nextAudioMode;
        hooks.onLock(nextAudioMode);
      } else if (nextAudioMode !== lastAudioMode) {
        lastAudioMode = nextAudioMode;
        hooks.onAudioModeChange?.(nextAudioMode, true);
      }

      return () => {
        if (released) return;
        released = true;
        if (activeCount <= 0) return;

        activeCount -= 1;
        if (requestedMode === "mute" && muteCount > 0) muteCount -= 1;
        else if (requestedMode === "soft" && softCount > 0) softCount -= 1;

        const remainingAudioMode = resolveModalAudioMode(muteCount, softCount);

        if (activeCount === 0) {
          lastAudioMode = "none";
          hooks.onUnlock();
        } else if (remainingAudioMode !== lastAudioMode) {
          lastAudioMode = remainingAudioMode;
          hooks.onAudioModeChange?.(remainingAudioMode, true);
        }
      };
    },
    getCount() {
      return activeCount;
    },
    getAudioMode() {
      return resolveModalAudioMode(muteCount, softCount);
    },
    reset() {
      if (activeCount > 0 || muteCount > 0 || softCount > 0) {
        activeCount = 0;
        muteCount = 0;
        softCount = 0;
        lastAudioMode = "none";
        hooks.onUnlock();
      }
    },
  };
}
```

================================================================================
# SECTION: 04-ui-primitives-and-icons
================================================================================

## FILE: `src/components/effects/BiotechBackground.tsx`

```tsx
/**
 * @module components/effects/BiotechBackground
 * @description Премиальный адаптивный фон "Жидкий Металл" (Liquid Metal).
 * Чистый фоновый слой без дублирующих масок.
 * @author Geminis AI & Kort
 * @version 10.1.0
 */

import { useEffectsDebug } from "@/hooks/useEffectsDebug";
import { useDeviceProfile } from "@/hooks/usePerformanceTier";
import React, { useMemo } from "react";

export const OBSIDIAN_GRAIN_TILE_URL = "/images/backgrounds/obsidian-grain-256.png";

export interface BiotechBackgroundProps {
  /** 'classic' preserves production look; 'matte-grain' activates Variant B seamless cinema micro-grain across all 3 tiers */
  variant?: "classic" | "matte-grain";
  /** Toggle 96x96px architectural coordinate grid (default true) */
  showGrid?: boolean;
  /** Render grain inside this container (set false when mounting static non-parallaxed grain outside a parallax wrapper) */
  includeGrain?: boolean;
}

const BiotechBackground: React.FC<BiotechBackgroundProps> = ({
  variant = "classic",
  showGrid = true,
  includeGrain = true,
}) => {
  const { tier, inputClass } = useDeviceProfile();
  const efxFlags = useEffectsDebug();

  const showBackground = import.meta.env.DEV ? efxFlags.morphingBackground : true;
  const showGlow = import.meta.env.DEV ? efxFlags.bgGlowLights : true;

  const isTouchDevice = inputClass === "touch";
  const isHigh = tier === "high";
  const isLow = tier === "low";
  const isMatteGrain = variant === "matte-grain";

  const renderedContent = useMemo(() => {
    if (!showBackground) return null;

    return (
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0"
        style={{ backgroundColor: "#03050a" }}
      >
        {/* Базовый градиент жидкого металла */}
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(120deg, #04070d 0%, #062430 30%, #041b2b 50%, #052033 68%, #04070d 100%)",
          }}
        />

        {/* Архитектурная координатная сетка (0.0ms GPU, все 3 тира включая Low) */}
        {showGrid && (
          <div
            data-biotech-grid="true"
            className={`absolute inset-0 ${isMatteGrain ? "opacity-[0.024]" : "opacity-[0.032]"}`}
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(186,230,253,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(186,230,253,0.5) 1px, transparent 1px)",
              backgroundSize: "96px 96px",
            }}
          />
        )}

        {/* Два мягких диагональных каустических луча студийного света (все 3 тира) */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(125deg, transparent 32%, rgba(34,211,238,0.055) 48%, rgba(186,230,253,0.03) 52%, transparent 68%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(235deg, transparent 36%, rgba(34,211,238,0.045) 50%, rgba(186,230,253,0.025) 54%, transparent 70%)",
          }}
        />

        {/* Локальные статические ноды свечения */}
        {showGlow && (
          <div className="absolute inset-0">
            <div
              className="absolute left-[30%] top-[8%] w-[60vw] h-[60vw] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(14,165,233,0.16) 0%, transparent 70%)" }}
            />
            <div
              className="absolute left-[20%] top-[27%] w-[65vw] h-[65vw] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(6,182,212,0.20) 0%, transparent 70%)" }}
            />
            <div
              className="absolute right-[-10%] top-[50%] w-[65vw] h-[65vw] -translate-y-1/2 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 70%)" }}
            />
            <div
              className="absolute left-[50%] top-[73%] w-[70vw] h-[70vw] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(6,182,212,0.18) 0%, transparent 70%)" }}
            />
            <div
              className={`absolute left-[50%] ${isMatteGrain ? "top-[85%]" : "top-[92%]"} w-[50vw] h-[50vw] -translate-x-1/2 -translate-y-1/2 rounded-full`}
              style={{
                background: isMatteGrain
                  ? "radial-gradient(circle, rgba(14,165,233,0.13) 0%, transparent 68%)"
                  : "radial-gradient(circle, rgba(14,165,233,0.18) 0%, transparent 70%)",
              }}
            />
          </div>
        )}

        {/* HIGH TIER ONLY: Акцентные блики */}
        {isHigh && showGlow && (
          <div className="absolute inset-0">
            <div
              className="absolute left-[20%] top-[27%] h-[90vw] w-[90vw] -translate-x-1/2 -translate-y-1/2 opacity-60"
              style={{
                background:
                  "radial-gradient(50% 50% at 50% 50%, rgba(34,211,238,0.15) 0%, rgba(34,211,238,0.02) 60%, transparent 100%)",
              }}
            />
            <div
              className="absolute left-[50%] top-[73%] h-[90vw] w-[90vw] -translate-x-1/2 -translate-y-1/2 opacity-60"
              style={{
                background:
                  "radial-gradient(50% 50% at 50% 50%, rgba(59,130,246,0.15) 0%, rgba(59,130,246,0.02) 60%, transparent 100%)",
              }}
            />
          </div>
        )}

        {/* Variant B: Бесшовное матовое кинозерно (когда включено внутри слоя) */}
        {includeGrain &&
          (isMatteGrain ? (
            <div
              data-biotech-grain="matte"
              className="absolute inset-0"
              style={{
                backgroundImage: `url("${OBSIDIAN_GRAIN_TILE_URL}")`,
                backgroundRepeat: "repeat",
                backgroundSize: "192px 192px",
                opacity: isLow || isTouchDevice ? 0.045 : 0.095,
                mixBlendMode: isLow || isTouchDevice ? "normal" : "overlay",
              }}
            />
          ) : (
            isHigh && !isTouchDevice && <div className="absolute inset-0 bg-noise-overlay" />
          ))}

        {/* Виньетка глубины */}
        <div
          className="absolute inset-0"
          style={{
            background: "radial-gradient(130% 100% at 50% 20%, transparent 45%, rgba(0, 0, 0, 0.6) 100%)",
          }}
        />
      </div>
    );
  }, [showBackground, showGlow, isTouchDevice, isHigh, isLow, isMatteGrain, showGrid, includeGrain]);

  return renderedContent;
};

export default React.memo(BiotechBackground);
```

## FILE: `src/components/effects/TextShineEffect.tsx`

```tsx
/**
 * @module components/effects/TextShineEffect
 * @description 1:1 Clinical Obsidian Metallic Cyan Diagonal Shine (110deg).
 * Runs purely via isolated CSS `@keyframes header-metallic-shine` (`contain: layout style paint`)
 * with ZERO JavaScript rAF loops and automatic CSS `animation-play-state: paused` whenever
 * the Header slides off-screen (`data-header-hidden="true"`), eliminating main-thread
 * style dirtying during Lenis scroll across desktop-medium & desktop-high.
 */

import { useDeviceProfile, useFeatureFlag } from "@/hooks";
import React from "react";

interface ShineTextProps {
  text: string;
  className?: string;
  speed?: number;
  delay?: number;
}

const TextShineEffect: React.FC<ShineTextProps> = ({ text, className = "", speed = 3, delay = 2.5 }) => {
  const { tier, inputClass } = useDeviceProfile();
  const isTouchEnv = inputClass === "touch";
  const isShineEnabled = useFeatureFlag("textShineAnimation", tier !== "low");

  // Touch devices & low tier: crisp static label with zero animation cost
  if (isTouchEnv || !isShineEnabled) {
    return <span className={className}>{text}</span>;
  }

  const cycleDurationSec = Math.max(0.5, speed + delay);

  return (
    <span
      className={`text-metallic-shine ${className}`}
      style={{ "--shine-cycle-duration": `${cycleDurationSec}s` } as React.CSSProperties}
    >
      {text}
    </span>
  );
};

export default React.memo(TextShineEffect);
```

## FILE: `src/components/ui/AtmosphericBackdrop.tsx`

```tsx
/**
 * @module src/components/ui/AtmosphericBackdrop.tsx
 * @description Tier-safe luminous deep-space / biotech obsidian backdrop for internal pages (Pages 2–7).
 * Replaces flat dead #03050a voids with calibrated multi-stop radial caustics and hairline Swiss coordinates.
 * Zero CSS filter: blur(), zero WebGL/Canvas — guaranteed 60–240 FPS across Low / Medium / High tiers.
 */

import React from "react";

interface AtmosphericBackdropProps {
  variant?: "cyan" | "gold";
}

export const AtmosphericBackdrop: React.FC<AtmosphericBackdropProps> = ({ variant = "cyan" }) => {
  const isGold = variant === "gold";

  return (
    <div
      aria-hidden="true"
      data-atmospheric-backdrop={variant}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      style={{
        backgroundColor: "#03050a",
        backgroundImage: isGold
          ? [
              "radial-gradient(ellipse 72% 48% at 18% 12%, rgba(201, 166, 89, 0.11) 0%, rgba(201, 166, 89, 0.03) 44%, transparent 72%)",
              "radial-gradient(ellipse 68% 52% at 84% 38%, rgba(22, 68, 248, 0.085) 0%, rgba(12, 32, 88, 0.03) 48%, transparent 74%)",
              "radial-gradient(ellipse 75% 50% at 32% 86%, rgba(185, 151, 74, 0.085) 0%, transparent 70%)",
              "linear-gradient(180deg, #04070e 0%, #050a14 52%, #03050a 100%)",
            ].join(", ")
          : [
              "radial-gradient(ellipse 78% 52% at 16% 10%, rgba(6, 182, 212, 0.12) 0%, rgba(6, 78, 108, 0.045) 45%, transparent 72%)",
              "radial-gradient(ellipse 64% 48% at 86% 36%, rgba(14, 116, 144, 0.11) 0%, rgba(4, 27, 43, 0.05) 48%, transparent 74%)",
              "radial-gradient(ellipse 72% 48% at 45% 88%, rgba(6, 182, 212, 0.075) 0%, transparent 68%)",
              "linear-gradient(180deg, #04070d 0%, #05111b 48%, #03050a 100%)",
            ].join(", "),
      }}
    >
      {/* Subtle Swiss Architectural Coordinate Hairlines */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "120px 120px",
          maskImage: "radial-gradient(ellipse 85% 75% at 50% 35%, #000 0%, transparent 80%)",
          WebkitMaskImage: "radial-gradient(ellipse 85% 75% at 50% 35%, #000 0%, transparent 80%)",
        }}
      />
    </div>
  );
};

export default React.memo(AtmosphericBackdrop);
```

## FILE: `src/components/ui/Button.tsx`

```tsx
/**
 * @module Button
 * @description Awwwards 2026 — Clinical Obsidian Button Component.
 * ИСПРАВЛЕНИЕ: Добавлена поддержка передачи кастомного style для инкапсулированной замены
 * CSS-переменных заливки кнопок (--btn-fill-1, --btn-fill-2).
 * @version 4.3.0
 */

import { isSameRouteTarget } from "@/components/transitions/waveTransitionConfig";
import { useTransition } from "@/context";
import { useDeviceProfile } from "@/hooks";
import { scrollToTop } from "@/utils/navigationUtils";
import React, { useState } from "react";
import { useLocation } from "react-router-dom";

interface ButtonProps {
  children?: React.ReactNode;
  to?: string;
  href?: string;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  variant?: "primary" | "secondary" | "icon" | "gold";
  size?: "sm" | "md" | "lg";
  className?: string;
  style?: React.CSSProperties; // ПОДДЕРЖКА CUSTOM STYLE ДЛЯ ГРАДИЕНТОВ
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  isExternal?: boolean;
  disabled?: boolean;
  "aria-label"?: string;
  animateEntrance?: boolean;
  delayMs?: number;
}

const Button: React.FC<ButtonProps> = ({
  children,
  to,
  href,
  onClick,
  variant = "primary",
  size = "md",
  className = "",
  style = {}, // Инициализируем пустой объект
  icon,
  iconPosition = "right",
  isExternal = false,
  disabled = false,
  "aria-label": ariaLabel,
  animateEntrance = false,
  delayMs = 0,
}) => {
  const { transitionTo } = useTransition();
  const location = useLocation();
  const { tier, inputClass } = useDeviceProfile();

  const [animationCompleted, setAnimationCompleted] = useState(false);

  const handleInternalLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (disabled) return;

    if (to && isSameRouteTarget(location.pathname, location.search, to)) {
      scrollToTop({ immediate: false });
    } else if (to) {
      transitionTo(to);
    }

    if (onClick) onClick(e);
  };

  const handleButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (onClick) onClick(e);
  };

  const variantClasses = {
    primary: "btn-primary-obsidian",
    secondary: "btn-secondary-ghost",
    icon: "btn-secondary-ghost btn-icon-action",
    gold: "btn-gold-obsidian",
  };

  const sizeClasses = {
    sm: variant === "icon" ? "w-9 h-9" : "px-5 py-2.5 text-sm",
    md: variant === "icon" ? "w-10 h-10" : "px-7 py-3.5 text-sm sm:text-[15px]",
    lg: variant === "icon" ? "w-12 h-12" : "px-9 py-4 text-base",
  };

  const disabledClasses = disabled ? "opacity-40 cursor-not-allowed pointer-events-none" : "";

  const animationClass = animateEntrance && !animationCompleted ? "animate-hero-fade-in-up" : "";
  const initialOpacityClass = animateEntrance && !animationCompleted ? "opacity-0" : "";

  const allClasses = `btn-base tier-${tier} btn-input-${inputClass} ${variantClasses[variant]} ${sizeClasses[size]} ${disabledClasses} ${animationClass} ${initialOpacityClass} ${className}`;

  const content = (
    <>
      {icon && iconPosition === "left" && <span className="flex-shrink-0 z-10">{icon}</span>}
      {children && <span className="z-10">{children}</span>}
      {icon && iconPosition === "right" && <span className="flex-shrink-0 z-10">{icon}</span>}
    </>
  );

  const goldVars =
    variant === "gold"
      ? ({
          "--btn-fill-1": "#C9A659",
          "--btn-fill-2": "#9F7B32",
        } as React.CSSProperties)
      : {};

  // МЕРЖИМ КАСТОМНЫЕ СТИЛИ С АНИМАЦИЕЙ
  const renderProps = {
    className: allClasses,
    style: {
      ...goldVars,
      ...style,
      ...(animateEntrance && !animationCompleted ? { animationDelay: `${delayMs}ms` } : {}),
    },
    onAnimationEnd: () => {
      setAnimationCompleted(true);
    },
    "aria-label": ariaLabel,
  };

  if (to) {
    return (
      <a href={to} onClick={handleInternalLinkClick} {...renderProps}>
        {content}
      </a>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
        {...renderProps}
      >
        {content}
      </a>
    );
  }

  return (
    <button onClick={handleButtonClick} disabled={disabled} {...renderProps}>
      {content}
    </button>
  );
};

export default Button;
```

## FILE: `src/components/ui/ErrorBoundary.tsx`

```tsx
import React from "react";
import { isRouteErrorResponse, useRouteError } from "react-router-dom";

interface FallbackViewProps {
  isChunkError?: boolean;
  onRetry?: () => void;
}

const isDynamicImportError = (error: unknown): boolean => {
  if (!error) return false;
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : typeof error === "object" && "message" in error && typeof (error as { message?: unknown }).message === "string"
          ? (error as { message: string }).message
          : "";
  return /Failed to fetch dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk/i.test(
    message,
  );
};

const ErrorRecoveryView: React.FC<FallbackViewProps> = ({ isChunkError = false, onRetry }) => {
  const handleReload = () => {
    if (onRetry) {
      onRetry();
    }
    window.location.reload();
  };

  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center min-h-[100svh] bg-[#03050a] px-6 py-16 text-slate-200"
    >
      <div className="max-w-lg w-full border-y border-white/[0.1] py-12 text-center space-y-6">
        <span className="typography-label text-cyan-400 block">
          {isChunkError ? "Обновление версии" : "Временный сбой экрана"}
        </span>
        <h1 className="typography-h2 text-white leading-tight text-balance">
          {isChunkError ? "Сайт обновился в фоне" : "Не удалось отобразить раздел"}
        </h1>
        <p className="typography-lead text-slate-400 text-pretty">
          {isChunkError
            ? "Пока вкладка была открыта, вышла свежая сборка. Обновите страницу — всё откроется корректно."
            : "Произошёл локальный сбой при отрисовке страницы. Перезагрузите экран или вернитесь на главную."}
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleReload}
            className="inline-flex items-center justify-center rounded-full bg-white text-[#03050a] px-7 py-3 text-sm font-semibold tracking-wide transition-transform duration-200 active:scale-[0.97] hover:bg-slate-100 cursor-pointer"
          >
            Обновить страницу
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-white/[0.16] bg-white/[0.03] text-slate-100 px-7 py-3 text-sm font-medium tracking-wide transition-colors duration-200 hover:border-white/30 hover:bg-white/[0.06]"
          >
            На главную
          </a>
        </div>
      </div>
    </div>
  );
};

export const RouteErrorFallback: React.FC = () => {
  const error = useRouteError();
  const chunkError = isDynamicImportError(error);

  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[100svh] bg-[#03050a] px-6 text-slate-200">
        <div className="max-w-lg w-full border-y border-white/[0.1] py-12 text-center space-y-6">
          <span className="typography-label text-cyan-400 block">Ошибка навигации</span>
          <h1 className="typography-display text-white leading-none tabular-nums">404</h1>
          <p className="typography-lead text-slate-400">
            Страница не найдена. Возможно, ссылка устарела или в адресе допущена опечатка.
          </p>
          <div className="pt-2">
            <a
              href="/"
              className="inline-flex items-center justify-center rounded-full bg-white text-[#03050a] px-7 py-3 text-sm font-semibold tracking-wide transition-transform duration-200 active:scale-[0.97] hover:bg-slate-100"
            >
              Вернуться на главную
            </a>
          </div>
        </div>
      </div>
    );
  }

  return <ErrorRecoveryView isChunkError={chunkError} />;
};

interface AppErrorBoundaryState {
  hasError: boolean;
  isChunkError: boolean;
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = {
    hasError: false,
    isChunkError: false,
  };

  static getDerivedStateFromError(error: unknown): AppErrorBoundaryState {
    return {
      hasError: true,
      isChunkError: isDynamicImportError(error),
    };
  }

  componentDidCatch(_error: unknown) {
    // Error UI is handled declaratively by ErrorRecoveryView; dev errors still surface in devtools.
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorRecoveryView
          isChunkError={this.state.isChunkError}
          onRetry={() => this.setState({ hasError: false, isChunkError: false })}
        />
      );
    }
    return this.props.children;
  }
}
```

## FILE: `src/components/ui/FAQItem/FAQItem.tsx`

```tsx
/**
 * @module src/components/ui/FAQItem/FAQItem.tsx
 * @description Awwwards 2026+ Swiss Editorial Hairline Accordion Item.
 *
 * Craft & Performance Architecture:
 * - Zero dated sci-fi corner brackets, double divider lines, or glowing cyan boxes.
 * - Pure CSS Grid height transition (`grid-template-rows: 0fr -> 1fr`) + GPU `transform: rotate(45deg)`
 *   on the `+` trigger (smoother and lighter than Framer Motion `height: "auto"` layout reflow).
 * - Unified visual grammar with ProductDetailModal Swiss disclosures across /products and /how-to-buy.
 */

import { Icons } from "@/utils/icons";
import React, { useId } from "react";
import { Link } from "react-router-dom";

export interface FAQActionLink {
  label: string;
  to: string;
}

interface FAQItemProps {
  question: string;
  answer: string;
  index: number;
  isOpen?: boolean;
  onToggle?: (index: number) => void;
  actionLink?: FAQActionLink;
}

const FAQItem: React.FC<FAQItemProps> = ({
  question,
  answer,
  index,
  isOpen = false,
  onToggle,
  actionLink,
}) => {
  const panelId = useId();
  const formattedIndex = String(index + 1).padStart(2, "0");

  return (
    <div
      data-faq-item={formattedIndex}
      data-faq-open={isOpen ? "true" : "false"}
      className={`group border-b border-white/[0.09] first:border-t transition-colors duration-200 ${
        isOpen ? "bg-white/[0.02]" : "hover:bg-white/[0.012]"
      }`}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => onToggle?.(index)}
        className="w-full py-5 sm:py-6 px-3 sm:px-4 flex items-center justify-between gap-4 sm:gap-6 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-400/65"
      >
        <div className="flex items-baseline gap-4 sm:gap-5 min-w-0">
          <span
            aria-hidden="true"
            className={`typography-mono text-xs tabular-nums flex-shrink-0 transition-colors duration-200 ${
              isOpen ? "text-cyan-400" : "text-slate-500 group-hover:text-slate-300"
            }`}
          >
            {formattedIndex}
          </span>
          <h3
            className={`font-heading text-base sm:text-lg md:text-[19px] font-medium leading-snug transition-colors duration-200 text-balance ${
              isOpen ? "text-white" : "text-slate-200 group-hover:text-white"
            }`}
          >
            {question}
          </h3>
        </div>

        {/* Unmistakable Swiss + / × GPU-rotated affordance */}
        <span
          aria-hidden="true"
          className={`w-8 h-8 rounded-full border flex items-center justify-center flex-shrink-0 transition-colors duration-200 ${
            isOpen
              ? "border-cyan-400/50 bg-white/[0.07] text-cyan-300"
              : "border-white/[0.12] bg-white/[0.02] text-slate-400 group-hover:border-white/30 group-hover:text-white"
          }`}
        >
          <Icons.Plus
            className={`w-3.5 h-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
              isOpen ? "rotate-45" : "rotate-0"
            }`}
          />
        </span>
      </button>

      {/* Pure CSS Grid smooth expand — zero Framer Motion height:auto layout jitter */}
      <div
        id={panelId}
        role="region"
        aria-hidden={!isOpen}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="pl-11 sm:pl-[52px] pr-4 sm:pr-12 pb-6 pt-0.5 space-y-3">
            <p className="selectable-text text-sm sm:text-[15px] text-slate-300 leading-relaxed text-pretty">
              {answer}
            </p>
            {actionLink && (
              <Link
                to={actionLink.to}
                tabIndex={isOpen ? 0 : -1}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-cyan-300 hover:text-cyan-200 transition-colors"
              >
                <span>{actionLink.label}</span>
                <Icons.ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQItem;
```

## FILE: `src/components/ui/index.ts`

```ts
export { AtmosphericBackdrop } from "./AtmosphericBackdrop";
export { default as Button } from "./Button";
export { CustomCursor } from "./CustomCursor";
export { default as DynamicLogo } from "./DynamicLogo";
export { default as FAQItem } from "./FAQItem";
export { default as HamburgerButton } from "./HamburgerButton";
export { default as KineticHeading } from "./KineticHeading";
export { default as OpticalSurface } from "./OpticalSurface";
export { default as ParallaxImage } from "./ParallaxImage";
export { default as ParallaxSection } from "./ParallaxSection";
export { default as ProductDetailModal } from "./ProductDetailModal";
export { default as ProductListIcon } from "./ProductListIcon";
export { default as SciFiCloseButton } from "./SciFiCloseButton";
export { default as ScrollNumber } from "./ScrollNumber";
export { default as ScrollToTopButton } from "./ScrollToTopButton";
export { default as SoundWaveToggle } from "./SoundWaveToggle";
export { TubelightNavbar } from "./tubelight-navbar";
```

## FILE: `src/components/ui/KineticHeading.tsx`

```tsx
/**
 * @module src/components/ui/KineticHeading.tsx
 * @description Canonical, zero-WebGL kinetic heading reveal for all 7 pages (see src/styles/DESIGN_SYSTEM.md).
 *
 * Modes:
 * - "statement": Monumental staggered word-by-word architectural masked rise (max 1-2 per page).
 *   * Desktop High: staggered word masked rise (y: 112% -> 0%, stagger 55ms, 0.88s) + optical focus
 *     (blur(8px) -> blur(0px)) that clears `filter` to "none" on settle.
 *   * Desktop Mid: pure compositor staggered word masked rise (0 blur).
 * - "section": Crisp staggered word masked rise (y: 105% -> 0%, stagger 45ms, 0.78s) for standard section H2s.
 * - Low / Touch: lightweight whole-block fade-up (y: 20px -> 0, zero per-word DOM spans).
 *
 * Guarantees:
 * - Triggers inside the eye's reading zone (`margin: "0px 0px -14% 0px"`) so the user clearly sees
 *   the reveal play during Lenis scroll instead of finishing off-screen at the bottom edge.
 * - Strictly `once: true` — headings never disappear or re-jump on upward scroll.
 * - Generous inline mask bleed (`padding: 0.14em 0.08em; margin: -0.14em -0.08em`) prevents clipping
 *   Cormorant Garamond Italic overhangs or Cyrillic descenders (`у`, `д`, `р`, `ф`).
 * - Zero animation on `prefers-reduced-motion: reduce`.
 */

import { useIsMobile } from "@/hooks/useIsMobile";
import { useDeviceProfile } from "@/hooks/usePerformanceTier";
import { motion, useInView, useReducedMotion } from "framer-motion";
import React, { useMemo, useRef, useState } from "react";

export type KineticHeadingTag = "h1" | "h2" | "h3" | "p" | "blockquote";
export type KineticHeadingVariant = "statement" | "section";

export interface KineticHeadingProps {
  as?: KineticHeadingTag;
  variant?: KineticHeadingVariant;
  className?: string;
  style?: Omit<React.CSSProperties, "pathLength" | "pathOffset" | "pathSpacing">;
  delay?: number;
  children: React.ReactNode;
}

const SWISS_EASE: readonly [number, number, number, number] = [0.16, 1, 0.3, 1];

interface TokenizeContext {
  wordIndex: number;
  isInView: boolean;
  hasSettled: boolean;
  baseDelay: number;
  staggerSec: number;
  durationSec: number;
  initialY: string;
  useOpticalBlur: boolean;
  totalWords: number;
  onLastWordComplete: () => void;
}

function countWordsInNode(node: React.ReactNode): number {
  if (typeof node === "string") {
    const matches = node.trim().split(/\s+/).filter(Boolean);
    return matches.length;
  }
  if (typeof node === "number") {
    return 1;
  }
  if (Array.isArray(node)) {
    return node.reduce((sum, child) => sum + countWordsInNode(child), 0);
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return countWordsInNode(node.props.children);
  }
  return 0;
}

function tokenizeChildren(node: React.ReactNode, ctx: TokenizeContext, keyPrefix = "kw"): React.ReactNode {
  if (typeof node === "string" || typeof node === "number") {
    const text = String(node);
    const parts = text.split(/(\s+)/);
    return parts.map((part, i) => {
      if (!part) return null;
      if (/^\s+$/.test(part)) {
        return <React.Fragment key={`${keyPrefix}-sp-${i}`}>{part}</React.Fragment>;
      }

      const idx = ctx.wordIndex;
      ctx.wordIndex += 1;
      const isLastWord = idx === ctx.totalWords - 1;
      const wordDelay = ctx.baseDelay + idx * ctx.staggerSec;

      const initialState = { y: ctx.initialY, opacity: 0 };

      const animateState = ctx.isInView ? { y: "0%", opacity: 1 } : initialState;

      return (
        <span
          key={`${keyPrefix}-w-${idx}`}
          style={{
            display: "inline-block",
            overflow: ctx.hasSettled ? "visible" : "clip",
            verticalAlign: "bottom",
            padding: "0.14em 0.08em",
            margin: "-0.14em -0.08em",
          }}
        >
          <motion.span
            style={{
              display: "inline-block",
              willChange: ctx.hasSettled ? "auto" : "transform, opacity",
            }}
            initial={initialState}
            animate={animateState}
            transition={{
              duration: ctx.durationSec,
              delay: wordDelay,
              ease: SWISS_EASE,
            }}
            onAnimationComplete={() => {
              if (ctx.isInView && isLastWord && !ctx.hasSettled) {
                ctx.onLastWordComplete();
              }
            }}
          >
            {part}
          </motion.span>
        </span>
      );
    });
  }

  if (Array.isArray(node)) {
    return node.map((child, i) => (
      <React.Fragment key={`${keyPrefix}-arr-${i}`}>
        {tokenizeChildren(child, ctx, `${keyPrefix}-${i}`)}
      </React.Fragment>
    ));
  }

  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    if (node.props.children === undefined || node.props.children === null) {
      return node;
    }
    return React.cloneElement(
      node,
      undefined,
      tokenizeChildren(node.props.children, ctx, `${keyPrefix}-el`),
    );
  }

  return node;
}

const KineticHeading: React.FC<KineticHeadingProps> = ({
  as = "h2",
  variant = "section",
  className = "",
  style,
  delay = 0,
  children,
}) => {
  const { tier, inputClass } = useDeviceProfile();
  const isMobile = useIsMobile();
  const prefersReducedMotion = useReducedMotion();
  const headingRef = useRef<HTMLElement>(null);
  const [hasSettled, setHasSettled] = useState(false);

  // Reading-zone trigger: waits until heading is ~14% inside the viewport so the user clearly
  // watches the reveal assemble right in front of them during Lenis scroll (strictly once: true).
  const isInView = useInView(headingRef, {
    once: true,
    amount: 0.25,
    margin: "0px 0px -14% 0px",
  });

  const totalWords = useMemo(() => countWordsInNode(children), [children]);

  const isTouchLike = isMobile || inputClass === "touch";
  const useStaggeredWords = !isTouchLike && tier !== "low" && totalWords > 0 && totalWords <= 24;
  const staggerSec = variant === "statement" ? 0.055 : 0.045;
  const durationSec = variant === "statement" ? 0.88 : 0.78;

  // Deterministic settle guarantee: even if the user toggles tier live in Effects Debug
  // mid-transition, release clip/filter/will-change cleanly right after the final word lands.
  React.useEffect(() => {
    if (!isInView || hasSettled || prefersReducedMotion) return;
    const totalMs = useStaggeredWords
      ? Math.ceil((delay + Math.max(0, totalWords - 1) * staggerSec + durationSec + 0.12) * 1000)
      : Math.ceil((delay + (isMobile ? 0.6 : 0.72) + 0.12) * 1000);
    const timer = window.setTimeout(() => setHasSettled(true), totalMs);
    return () => window.clearTimeout(timer);
  }, [isInView, hasSettled, prefersReducedMotion, useStaggeredWords, delay, totalWords, staggerSec, durationSec, isMobile]);

  const Tag = as as React.ElementType;

  if (prefersReducedMotion) {
    return (
      <Tag className={className} style={style} data-kinetic-heading={variant} data-kinetic-settled="true">
        {children}
      </Tag>
    );
  }

  // Low Tier / Mobile Touch: calm whole-block fade-up (0 extra word spans)
  if (!useStaggeredWords) {
    return (
      <Tag
        ref={headingRef}
        className={className}
        style={style}
        data-kinetic-heading={variant}
        data-kinetic-settled={hasSettled ? "true" : "false"}
      >
        <motion.span
          style={{ display: "block" }}
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: isMobile ? 0.6 : 0.72, delay, ease: SWISS_EASE }}
          onAnimationComplete={() => {
            if (isInView && !hasSettled) setHasSettled(true);
          }}
        >
          {children}
        </motion.span>
      </Tag>
    );
  }

  const useOpticalBlur = false;
  const ctx: TokenizeContext = {
    wordIndex: 0,
    isInView,
    hasSettled,
    baseDelay: delay,
    staggerSec,
    durationSec,
    initialY: variant === "statement" ? "112%" : "105%",
    useOpticalBlur,
    totalWords,
    onLastWordComplete: () => setHasSettled(true),
  };

  return (
    <Tag
      ref={headingRef}
      className={className}
      style={style}
      data-kinetic-heading={variant}
      data-kinetic-settled={hasSettled ? "true" : "false"}
    >
      {tokenizeChildren(children, ctx)}
    </Tag>
  );
};

export default React.memo(KineticHeading);
```

## FILE: `src/components/ui/LpInfoPopover.tsx`

```tsx
/**
 * @module src/components/ui/LpInfoPopover.tsx
 * @description Restrained Clinical Obsidian micro-popover explaining 4Life LP (Life Points)
 * at the exact point of user curiosity (Product Detail Passport & Cart Totals) without visual clutter.
 * Renders via React Portal (`document.body`) with viewport clamping & vertical auto-flip so it can
 * never be clipped by modal scroll containers (`SmoothModalScroll`) or narrow viewports.
 */

import { Icons } from "@/utils/icons";
import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";

interface LpInfoPopoverProps {
  /** Preferred horizontal alignment of the popover relative to the `?` trigger. */
  align?: "left" | "right";
  /** Preferred vertical placement relative to the `?` trigger (auto-flips if near viewport edge). */
  placement?: "top" | "bottom";
  /** Optional callback run before navigating (e.g. close parent modal cleanly). */
  onNavigateBefore?: () => void;
  /** Optional test hook attribute value. */
  context?: "modal" | "cart";
}

interface PopoverCoords {
  top: number;
  left: number;
  width: number;
}

const VIEWPORT_MARGIN = 12;
const TRIGGER_GAP = 10;
const ESTIMATED_HEIGHT = 235;

export const LpInfoPopover: React.FC<LpInfoPopoverProps> = ({
  align = "right",
  placement = "bottom",
  onNavigateBefore,
  context = "cart",
}) => {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<PopoverCoords | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const popoverId = useId();
  const navigate = useNavigate();

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(312, vw - VIEWPORT_MARGIN * 2);
    const measuredHeight = popoverRef.current?.offsetHeight || ESTIMATED_HEIGHT;

    const spaceAbove = rect.top - VIEWPORT_MARGIN;
    const spaceBelow = vh - rect.bottom - VIEWPORT_MARGIN;

    let resolvedPlacement = placement;
    if (placement === "top" && spaceAbove < measuredHeight + TRIGGER_GAP && spaceBelow > spaceAbove) {
      resolvedPlacement = "bottom";
    } else if (placement === "bottom" && spaceBelow < measuredHeight + TRIGGER_GAP && spaceAbove > spaceBelow) {
      resolvedPlacement = "top";
    }

    let top =
      resolvedPlacement === "top"
        ? rect.top - measuredHeight - TRIGGER_GAP
        : rect.bottom + TRIGGER_GAP;

    top = Math.max(VIEWPORT_MARGIN, Math.min(top, vh - measuredHeight - VIEWPORT_MARGIN));

    let left = align === "left" ? rect.left : rect.right - width;
    left = Math.max(VIEWPORT_MARGIN, Math.min(left, vw - width - VIEWPORT_MARGIN));

    setCoords({ top, left, width });
  }, [align, placement]);

  useLayoutEffect(() => {
    if (!open) {
      setCoords(null);
      return;
    }
    updatePosition();
    // Re-measure one frame later once the portal node has painted its exact height
    const rafId = window.requestAnimationFrame(updatePosition);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target)) return;
      if (popoverRef.current?.contains(target)) return;
      setOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };

    let rafShiftId: number | null = null;
    const handleViewportShift = () => {
      if (rafShiftId !== null) return;
      rafShiftId = window.requestAnimationFrame(() => {
        rafShiftId = null;
        updatePosition();
      });
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown, { passive: true });
    document.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("resize", handleViewportShift, { passive: true });
    // Capture scroll on any ancestor (including SmoothModalScroll) passively + rAF-coalesced
    window.addEventListener("scroll", handleViewportShift, { capture: true, passive: true });

    return () => {
      if (rafShiftId !== null) {
        window.cancelAnimationFrame(rafShiftId);
      }
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("resize", handleViewportShift);
      window.removeEventListener("scroll", handleViewportShift, true);
    };
  }, [open, updatePosition]);

  const handleLearnMore = () => {
    setOpen(false);
    onNavigateBefore?.();
    navigate("/how-to-buy");
  };

  return (
    <span className="relative inline-flex items-center align-middle">
      <button
        ref={triggerRef}
        type="button"
        aria-label="Что такое LP (Life Points)?"
        aria-expanded={open}
        aria-controls={popoverId}
        data-lp-popover-trigger={context}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        className={`w-[18px] h-[18px] rounded-full inline-flex items-center justify-center text-[11px] font-mono leading-none border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/75 ${
          open
            ? "bg-white/[0.12] border-cyan-400/60 text-white"
            : "bg-white/[0.04] border-white/[0.16] text-slate-400 hover:text-white hover:border-white/35"
        }`}
      >
        ?
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            id={popoverId}
            role="dialog"
            aria-label="Что такое баллы LP"
            data-lp-popover-content={context}
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "fixed",
              top: coords ? `${coords.top}px` : "-9999px",
              left: coords ? `${coords.left}px` : "-9999px",
              width: coords ? `${coords.width}px` : "300px",
              zIndex: 10050,
              visibility: coords ? "visible" : "hidden",
            }}
            className="p-4 rounded-2xl bg-[#070e1c] border border-white/[0.15] shadow-[0_24px_60px_rgba(0,0,0,0.88)] text-left font-sans normal-case tracking-normal"
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-white leading-snug">
                LP (Life Points) — баллы 4Life
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Закрыть подсказку"
                className="text-slate-400 hover:text-white transition-colors cursor-pointer -mt-0.5 p-0.5"
              >
                <Icons.X className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed text-pretty">
              Международный балльный вес формулы. При разовом заказе по нашему ID считать LP не нужно — оплата идёт в
              рублях со скидкой −25%.
            </p>

            <p className="text-xs text-slate-400 leading-relaxed text-pretty mt-2">
              В статусе Приоритетного клиента (ПК) заказы от{" "}
              <span className="text-slate-200 tabular-nums">50 LP/мес</span> возвращают 10–15% бонусными баллами (
              <span className="text-slate-200 tabular-nums">1 БЛ = 1 LP</span> на бесплатные формулы в РЦ 67), а от{" "}
              <span className="text-slate-200 tabular-nums">125 LP/мес</span> добавляют «Продукт месяца» в подарок.
            </p>

            <button
              type="button"
              onClick={handleLearnMore}
              data-lp-popover-link={context}
              className="mt-3 pt-2.5 border-t border-white/[0.08] w-full inline-flex items-center justify-between text-xs font-medium text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer"
            >
              <span>Подробнее о статусе ПК и бонусах</span>
              <Icons.ArrowRight className="w-3.5 h-3.5 flex-shrink-0" />
            </button>
          </div>,
          document.body
        )}
    </span>
  );
};

export default LpInfoPopover;
```

## FILE: `src/components/ui/OpticalSurface.tsx`

```tsx
/**
 * @module src/components/ui/OpticalSurface.tsx
 * @description 2026+ Zero-Paint GPU-only specular anodized obsidian glass surface.
 * Uses a 1px outer shell (`p-px`) + pre-baked static radial orb translated strictly via GPU
 * `translate3d(x, y, 0)` under an opaque `#050811` monolith — zero Skia texture repaints,
 * zero `maskComposite`, zero `getBoundingClientRect()` inside `pointermove`.
 * Adapts cleanly across High / Medium / Low tiers and fine-pointer vs touch devices.
 */

import { usePerformanceTier } from "@/hooks";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type OpticalAccent = "cyan" | "gold" | "blue";

interface OpticalSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  accent?: OpticalAccent;
  /** Enables subtle ±2deg magnetic optical plane tilt on High-tier desktop only */
  tilt?: boolean;
  /** Optional layout, radius, and padding classes */
  className?: string;
  children: React.ReactNode;
}

interface CachedSurfaceRect {
  left: number;
  top: number;
  width: number;
  height: number;
  enterScrollY: number;
}

const ACCENT_MAP: Record<OpticalAccent, { border: string; sheen: string; topEdge: string }> = {
  cyan: {
    border: "rgba(34, 211, 238, 0.55)",
    sheen: "rgba(6, 182, 212, 0.13)",
    topEdge: "rgba(34, 211, 238, 0.28)",
  },
  gold: {
    border: "rgba(185, 151, 74, 0.62)",
    sheen: "rgba(185, 151, 74, 0.14)",
    topEdge: "rgba(185, 151, 74, 0.32)",
  },
  blue: {
    border: "rgba(59, 130, 246, 0.58)",
    sheen: "rgba(22, 68, 248, 0.16)",
    topEdge: "rgba(96, 165, 250, 0.28)",
  },
};

const OUTER_CLASS_PATTERN =
  /^(?:(?:sm|md|lg|xl|2xl):)?(?:rounded(?:-[\w[\]./%-]+)?|flex-1|grow(?:-\d+)?|shrink(?:-\d+)?|min-h-[\w[\]./%-]+|max-h-[\w[\]./%-]+|h-[\w[\]./%-]+|min-w-[\w[\]./%-]+|max-w-[\w[\]./%-]+|w-[\w[\]./%-]+|m[trblxy]?-[\w[\]./%-]+|col-span-[\w[\]./%-]+|row-span-[\w[\]./%-]+|self-[\w-]+|order-[\w-]+|group(?:\/[\w-]+)?|cursor-[\w-]+|transition-colors|duration-\d+)$/;

function splitSurfaceClasses(className: string): {
  outerClasses: string;
  innerClasses: string;
  outerBorderBg: string;
} {
  const outer: string[] = [];
  const inner: string[] = [];
  let outerBorderBg = "bg-white/[0.08]";

  for (const token of className.split(/\s+/)) {
    if (!token) continue;
    if (token.startsWith("border-cyan-")) {
      outerBorderBg = token.replace(/^border-/, "bg-");
      continue;
    }
    if (token.startsWith("border-amber-") || token.startsWith("border-[#B9974A]") || token.startsWith("border-[#C9A659]")) {
      outerBorderBg = token.replace(/^border-/, "bg-");
      continue;
    }
    if (OUTER_CLASS_PATTERN.test(token)) {
      outer.push(token);
    } else {
      inner.push(token);
    }
  }

  return {
    outerClasses: outer.join(" "),
    innerClasses: inner.join(" "),
    outerBorderBg,
  };
}

export const OpticalSurface: React.FC<OpticalSurfaceProps> = ({
  accent = "cyan",
  tilt = false,
  className = "",
  children,
  style,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  ...rest
}) => {
  const tier = usePerformanceTier();
  const surfaceRef = useRef<HTMLDivElement>(null);
  const borderOrbRef = useRef<HTMLDivElement>(null);
  const sheenOrbRef = useRef<HTMLDivElement>(null);

  const cachedRectRef = useRef<CachedSurfaceRect | null>(null);
  const pendingPointerRef = useRef<{ clientX: number; clientY: number } | null>(null);
  const rafIdRef = useRef<number | null>(null);

  const canTrackPointerRef = useRef(false);
  const prefersReducedRef = useRef(false);

  const [isFinePointer, setIsFinePointer] = useState<boolean>(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return (
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canTrack = finePointer && !reduced && tier !== "low";
    canTrackPointerRef.current = canTrack;
    prefersReducedRef.current = reduced;
    setIsFinePointer(finePointer && !reduced);
  }, [tier]);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerEnter?.(e);
      if (!canTrackPointerRef.current) return;
      const el = surfaceRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      cachedRectRef.current = {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        enterScrollY: window.scrollY,
      };

      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;
      const orbTransform = `translate3d(${localX.toFixed(1)}px, ${localY.toFixed(1)}px, 0)`;

      if (borderOrbRef.current) {
        borderOrbRef.current.style.transform = orbTransform;
        borderOrbRef.current.style.opacity = "1";
      }
      if (sheenOrbRef.current) {
        sheenOrbRef.current.style.transform = orbTransform;
        sheenOrbRef.current.style.opacity = "1";
      }
    },
    [onPointerEnter],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(e);
      if (!canTrackPointerRef.current || !cachedRectRef.current) return;

      pendingPointerRef.current = { clientX: e.clientX, clientY: e.clientY };
      if (rafIdRef.current !== null) return;

      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        const pos = pendingPointerRef.current;
        const cached = cachedRectRef.current;
        const el = surfaceRef.current;
        if (!pos || !cached || !el) return;

        const localX = pos.clientX - cached.left;
        const localY = pos.clientY - (cached.top - (window.scrollY - cached.enterScrollY));
        const orbTransform = `translate3d(${localX.toFixed(1)}px, ${localY.toFixed(1)}px, 0)`;

        if (borderOrbRef.current) {
          borderOrbRef.current.style.transform = orbTransform;
        }
        if (sheenOrbRef.current) {
          sheenOrbRef.current.style.transform = orbTransform;
        }

        if (tilt && tier === "high" && !prefersReducedRef.current && cached.width > 0 && cached.height > 0) {
          const nx = (localX / cached.width - 0.5) * 2;
          const ny = (localY / cached.height - 0.5) * 2;
          const rotY = nx * 2.2;
          const rotX = -ny * 2.2;
          el.style.transform = `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translate3d(0, -2px, 0)`;
        }
      });
    },
    [onPointerMove, tilt, tier],
  );

  const handlePointerLeave = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(e);
      cachedRectRef.current = null;
      pendingPointerRef.current = null;

      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }

      if (borderOrbRef.current) {
        borderOrbRef.current.style.opacity = "0";
      }
      if (sheenOrbRef.current) {
        sheenOrbRef.current.style.opacity = "0";
      }

      const el = surfaceRef.current;
      if (el && tilt) {
        el.style.transform = "perspective(1100px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)";
      }
    },
    [onPointerLeave, tilt],
  );

  const palette = ACCENT_MAP[accent];
  const isLow = tier === "low";
  const showBorderOrb = !isLow && isFinePointer;
  const showSheenOrb = tier === "high" && isFinePointer;

  const { outerClasses, innerClasses, outerBorderBg } = useMemo(() => splitSurfaceClasses(className), [className]);

  return (
    <div
      ref={surfaceRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative overflow-hidden p-px flex flex-col ${outerBorderBg} transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.985] ${outerClasses}`}
      {...rest}
    >
      {/* Zero-Paint 1px Perimeter Specular Orb (Medium & High fine-pointer desktop only; null on Low & Touch) */}
      {showBorderOrb ? (
        <div
          ref={borderOrbRef}
          aria-hidden="true"
          className="pointer-events-none absolute -top-[160px] -left-[160px] z-0 w-[320px] h-[320px] rounded-full opacity-0 transition-opacity duration-300"
          style={{
            backgroundImage: `radial-gradient(circle, ${palette.border} 0%, transparent 65%)`,
            transform: "translate3d(0px, 0px, 0)",
          }}
        />
      ) : null}

      {/* Opaque Inner Mineral-Slate Monolith masking the 1px outer border shell */}
      <div
        className="relative z-10 flex-1 flex flex-col overflow-hidden bg-[#050811] rounded-[inherit]"
        style={style}
      >
        {/* Static top optical hairline edge (present on ALL tiers including Low Tier for Swiss luxury depth) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px z-20"
          style={{
            backgroundImage: `linear-gradient(90deg, transparent 8%, ${palette.topEdge} 50%, transparent 92%)`,
          }}
        />

        {/* High-Tier Desktop Soft Interior Specular Sheen Orb (strictly GPU translate3d; null on Medium/Low/Touch) */}
        {showSheenOrb ? (
          <div
            ref={sheenOrbRef}
            aria-hidden="true"
            className="pointer-events-none absolute -top-[180px] -left-[180px] z-0 w-[360px] h-[360px] rounded-full opacity-0 transition-opacity duration-300"
            style={{
              backgroundImage: `radial-gradient(circle, ${palette.sheen} 0%, transparent 68%)`,
              transform: "translate3d(0px, 0px, 0)",
            }}
          />
        ) : null}

        <div className={`relative z-10 flex-1 h-full ${innerClasses}`}>{children}</div>
      </div>
    </div>
  );
};

export default React.memo(OpticalSurface);
```

## FILE: `src/components/ui/ParallaxImage.tsx`

```tsx
/**
 * @module src/components/ui/ParallaxImage.tsx
 * @description 1-to-1 Cross-Browser Scroll-Driven Editorial Image Plate:
 * - On modern engines supporting `animation-timeline: view()` (Chrome 115+, Safari 26+, Firefox 159+):
 *   runs off-main-thread native CSS Scroll-Driven curtain reveal & window parallax (0 JS scroll overhead).
 * - On older engines (e.g. older Firefox Mobile / Safari):
 *   mounts `<FramerParallaxImageInner />` with mathematically identical `useScroll` + `useTransform` parity.
 * - On Low Tier or `prefers-reduced-motion`: crisp static editorial framing with 0 scroll hooks.
 */

import { usePerformanceTier } from "@/hooks";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React, { useEffect, useMemo, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

export interface ParallaxImageProps {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
  imgClassName?: string;
  aspectClassName?: string;
  priority?: boolean;
}

const supportsNativeSDA = (): boolean => {
  if (typeof window === "undefined" || typeof CSS === "undefined" || typeof CSS.supports !== "function") {
    return false;
  }
  return CSS.supports("animation-timeline", "view()");
};

interface ScrollTriggerParallaxInnerProps {
  src: string;
  alt: string;
  imgClassName: string;
  priority: boolean;
  targetRef: React.RefObject<HTMLElement | null>;
}

/**
 * Isolated Lenis-synced GSAP ScrollTrigger parallax fallback for Firefox / Safari without native SDA.
 * Zero Framer useScroll phase lag -> 0 jitter on 144Hz Firefox!
 */
const FramerParallaxImageInner: React.FC<ScrollTriggerParallaxInnerProps> = ({
  src,
  alt,
  imgClassName,
  priority,
  targetRef,
}) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const trigger = targetRef.current;
    const frame = frameRef.current;
    const img = imgRef.current;
    if (!trigger || !frame || !img) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        img,
        { yPercent: -6, scale: 1.06 },
        {
          yPercent: 6,
          scale: 1,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );

      if (!priority) {
        gsap.fromTo(
          frame,
          { clipPath: "inset(10% 0% 10% 0% round 1.75rem)", opacity: 0.65 },
          {
            clipPath: "inset(0% 0% 0% 0% round 1.75rem)",
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger,
              start: "top bottom",
              end: "top 45%",
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
      }
    }, trigger);

    return () => ctx.revert();
  }, [targetRef, priority]);

  return (
    <div ref={frameRef} className="relative w-full h-full overflow-hidden">
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        referrerPolicy="no-referrer"
        className={`w-full h-[116%] -top-[8%] relative object-cover ${imgClassName}`}
      />
    </div>
  );
};

export const ParallaxImage: React.FC<ParallaxImageProps> = ({
  src,
  alt,
  caption,
  className = "",
  imgClassName = "",
  aspectClassName = "aspect-[16/10]",
  priority = false,
}) => {
  const tier = usePerformanceTier();
  const isLowTier = tier === "low";
  const useNativeSda = useMemo(() => supportsNativeSDA(), []);
  const containerRef = useRef<HTMLElement>(null);

  return (
    <figure
      ref={containerRef}
      className={`relative overflow-hidden rounded-[1.75rem] bg-[#050811] border border-white/[0.08] ${aspectClassName} ${className}`}
    >
      {isLowTier ? (
        <div className="relative w-full h-full">
          <img
            src={src}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover ${imgClassName}`}
          />
        </div>
      ) : useNativeSda ? (
        <div className={`relative w-full h-full overflow-hidden ${priority ? "" : "sda-curtain-frame"}`}>
          <img
            src={src}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            referrerPolicy="no-referrer"
            className={`w-full h-[116%] -top-[8%] relative object-cover sda-parallax-img ${imgClassName}`}
          />
        </div>
      ) : (
        <FramerParallaxImageInner
          src={src}
          alt={alt}
          imgClassName={imgClassName}
          priority={priority}
          targetRef={containerRef}
        />
      )}

      {/* Measured contrast scrim for editorial caption legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(180deg, rgba(3,5,10,0.22) 0%, rgba(3,5,10,0.08) 45%, rgba(3,5,10,0.82) 100%)",
        }}
      />

      {caption && (
        <figcaption className="absolute bottom-4 left-5 right-5 z-10 pointer-events-none">
          <span className="typography-mono text-[11px] tracking-[0.14em] text-white/70">{caption}</span>
        </figcaption>
      )}
    </figure>
  );
};

export default React.memo(ParallaxImage);
```

## FILE: `src/components/ui/ParallaxSection.tsx`

```tsx
/**
 * @module components/ui/ParallaxSection
 * @description Параллакс секция — паттерн Olivier Larose.
 * ИСПРАВЛЕНИЯ AWWWARDS PRO:
 * Внедрен идеальный "Fade to Void" (кубическая маска градиента) для мягкого растворения
 * фотографий в цвете Clinical Obsidian (#03050a) без ступенек и жестких срезов.
 * @author Geminis AI & Kort
 * @version 10.1.0
 */

import { useDeviceProfile, useFeatureFlag } from "@/hooks";
import { useParallaxLenis } from "@/hooks/useParallaxLenis";
import {
  clampTouchParallaxStrength,
  computeDesktopParallaxGeometry,
} from "@/utils/parallaxMath";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React, { ReactNode, useEffect, useRef, useState } from "react";

gsap.registerPlugin(ScrollTrigger);

export interface ParallaxSectionProps {
  backgroundImage?: string;
  backgroundImageMobile?: string;
  backgroundImagePC?: string;
  backgroundVideo?: string;
  altText: string;
  children?: ReactNode;
  height?: string;
  contentClasses?: string;
  imageBrightness?: string;
  imagePosition?: string;
  blendMode?: string;
  clipPath?: string;
  skipPreload?: boolean;
  lazyLoad?: boolean;
  /** Desktop parallax travel amplitude in % of background height (default 8; higher = deeper parallax) */
  parallaxPercent?: number;
  /** Touch parallax total travel amplitude in px across section scroll (default 300) */
  touchStrength?: number;
  edgeFade?: {
    top?: number;
    bottom?: number;
    colorDark?: string; // Оставляем в интерфейсе для обратной совместимости пропсов, но маска теперь хардкодится под Obsidian
  };
}

const ParallaxSection: React.FC<ParallaxSectionProps> = ({
  backgroundImage,
  backgroundImageMobile,
  backgroundImagePC,
  backgroundVideo,
  altText,
  children,
  height = "h-screen",
  contentClasses = "flex items-center justify-center",
  imageBrightness = "",
  imagePosition = "object-center",
  blendMode = "",
  clipPath,
  skipPreload = false,
  lazyLoad = true,
  parallaxPercent = 8,
  touchStrength: touchStrengthProp = 300,
  edgeFade,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const parallaxBgRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const needsLazyGate = lazyLoad && !skipPreload;
  const [inView, setInView] = useState(!needsLazyGate);
  const { tier, inputClass } = useDeviceProfile();
  const isTouchEnv = inputClass === "touch";

  // Observe intersection strictly when lazy-loading is requested (0 wasted re-render on eager Section 3!)
  useEffect(() => {
    if (!needsLazyGate || inView) return;
    const container = containerRef.current;
    if (!container) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "240px 0px" },
    );
    io.observe(container);
    return () => io.disconnect();
  }, [needsLazyGate, inView]);

  const isParallaxEnabled = useFeatureFlag("parallaxBackground", tier !== "low");

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    let t: number;
    const onResize = () => {
      clearTimeout(t);
      t = window.setTimeout(checkMobile, 250);
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      clearTimeout(t);
    };
  }, []);

  const touchStrength = isParallaxEnabled ? clampTouchParallaxStrength(touchStrengthProp) : 0;

  useParallaxLenis(parallaxBgRef, containerRef, {
    strength: isTouchEnv ? touchStrength : 0,
    disabled: !isTouchEnv || !isParallaxEnabled,
  });

  const {
    clampedPercent: clampedParallaxPercent,
    insetPercent: bgInsetPercent,
    heightPercent: bgHeightPercent,
  } = computeDesktopParallaxGeometry(parallaxPercent);

  // Desktop parallax strictly synchronized 1:1 with Lenis via GSAP ScrollTrigger
  // (zero Framer useScroll phase lag & zero position: fixed inside sticky <main>!).
  useEffect(() => {
    if (isTouchEnv) return;
    const container = containerRef.current;
    const bgEl = parallaxBgRef.current;
    if (!container || !bgEl) return;

    if (!isParallaxEnabled || clampedParallaxPercent === 0) {
      gsap.set(bgEl, { clearProps: "transform" });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bgEl,
        { yPercent: -clampedParallaxPercent },
        {
          yPercent: clampedParallaxPercent,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: container,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    }, container);

    return () => ctx.revert();
  }, [isTouchEnv, isParallaxEnabled, clampedParallaxPercent]);

  const finalBackgroundImage = isMobile
    ? backgroundImageMobile || backgroundImage
    : backgroundImagePC || backgroundImage;

  useEffect(() => {
    if (finalBackgroundImage && !skipPreload) {
      const img = new Image();
      img.src = finalBackgroundImage;
    }
  }, [finalBackgroundImage, skipPreload]);

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveDataEnabled =
    typeof navigator !== "undefined" &&
    Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  const canPlayVideo = Boolean(backgroundVideo) && !prefersReducedMotion && !saveDataEnabled;

  useEffect(() => {
    const video = videoRef.current;
    const container = containerRef.current;
    if (!video || !container || !canPlayVideo) return;

    if (video.readyState >= 2) {
      setIsVideoReady(true);
    }

    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) video.play().catch(() => {});
          else video.pause();
        }),
      { threshold: 0, rootMargin: "300px 0px 300px 0px" },
    );
    observer.observe(container);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [canPlayVideo, inView]);

  const sectionStyle: React.CSSProperties = clipPath
    ? {
        clipPath,
        WebkitClipPath: clipPath,
      }
    : {};

  // Smooth cubic "Fade to Void" with a solid 4% #03050a shoulder + -2px seam bleed overlap
  // to eliminate Chromium subpixel 1px bright seam flashes during high-velocity scroll.
  const easingGradientStr = `
    rgba(3, 5, 10, 1) 0%,
    rgba(3, 5, 10, 1) 4%,
    rgba(3, 5, 10, 0.98) 14%,
    rgba(3, 5, 10, 0.9) 28%,
    rgba(3, 5, 10, 0.7) 48%,
    rgba(3, 5, 10, 0.4) 68%,
    rgba(3, 5, 10, 0.1) 86%,
    rgba(3, 5, 10, 0) 100%
  `;

  const renderEdgeFades = () => {
    if (!edgeFade) return null;
    return (
      <>
        {edgeFade.top && edgeFade.top > 0 && (
          <div
            aria-hidden="true"
            className="absolute left-0 w-full pointer-events-none z-20"
            style={{
              top: "-2px",
              height: `${edgeFade.top + 2}px`,
              backgroundImage: `linear-gradient(to bottom, ${easingGradientStr})`,
            }}
          />
        )}
        {edgeFade.bottom && edgeFade.bottom > 0 && (
          <div
            aria-hidden="true"
            className="absolute left-0 w-full pointer-events-none z-20"
            style={{
              bottom: "-2px",
              height: `${edgeFade.bottom + 2}px`,
              backgroundImage: `linear-gradient(to top, ${easingGradientStr})`,
            }}
          />
        )}
      </>
    );
  };

  const renderBackgroundMedia = () => {
    const showVideo = canPlayVideo;
    const shouldLoadMedia = !lazyLoad || skipPreload || inView;
    const videoSources = backgroundVideo?.endsWith(".webm")
      ? [{ src: backgroundVideo, type: "video/webm" }]
      : backgroundVideo?.endsWith(".mp4")
        ? [{ src: backgroundVideo, type: "video/mp4" }]
        : [];

    return (
      <>
        {finalBackgroundImage && (
          <img
            src={shouldLoadMedia ? finalBackgroundImage : undefined}
            alt={altText}
            className={`absolute inset-0 h-full w-full object-cover ${imagePosition} pointer-events-none transition-opacity duration-700 ${
              showVideo && isVideoReady ? "opacity-0" : imageBrightness || "opacity-100"
            }`}
            loading={!lazyLoad || skipPreload ? "eager" : "lazy"}
            decoding="async"
          />
        )}
        {showVideo && backgroundVideo && (
          <video
            ref={videoRef}
            key={shouldLoadMedia ? "loaded" : "unloaded"}
            className={`absolute inset-0 h-full w-full object-cover pointer-events-none transition-opacity duration-700 ${
              isVideoReady ? "opacity-100" : "opacity-0"
            }`}
            autoPlay
            loop
            muted
            playsInline
            preload={skipPreload ? "auto" : "metadata"}
            disablePictureInPicture
            onLoadedData={() => setIsVideoReady(true)}
            onCanPlay={() => setIsVideoReady(true)}
          >
            {shouldLoadMedia &&
              videoSources.map((s) => <source key={s.src} src={s.src} type={s.type} />)}
          </video>
        )}
      </>
    );
  };

  if (isTouchEnv) {
    return (
      <section
        ref={containerRef}
        className={`relative overflow-hidden bg-[#03050a] ${height} ${blendMode}`}
        style={sectionStyle}
      >
        {renderEdgeFades()}
        <div className={`relative z-10 h-full ${contentClasses}`}>{children}</div>
        <div
          className="absolute left-0 w-full z-0 pointer-events-none"
          style={{
            top: `-${touchStrength / 2}px`,
            height: `calc(100% + ${touchStrength}px)`,
            overflow: "hidden",
          }}
        >
          <div
            ref={parallaxBgRef}
            className="relative w-full h-full"
            style={{ backfaceVisibility: "hidden" }}
          >
            {renderBackgroundMedia()}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={containerRef}
      className={`relative overflow-hidden bg-[#03050a] ${height} ${blendMode}`}
      style={sectionStyle}
    >
      {renderEdgeFades()}
      <div className={`relative z-10 h-full ${contentClasses}`}>{children}</div>

      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div
          ref={parallaxBgRef}
          className="relative w-full pointer-events-none"
          style={{
            top: `-${bgInsetPercent}%`,
            height: `${bgHeightPercent}%`,
            willChange: isParallaxEnabled ? "transform" : "auto",
            transform: "translateZ(0)",
          }}
        >
          {renderBackgroundMedia()}
        </div>
      </div>
    </section>
  );
};

export default React.memo(ParallaxSection);
```

## FILE: `src/components/ui/ScrollToTopButton.tsx`

```tsx
import { useIsMobile } from "@/hooks/useIsMobile";
import { useDeviceProfile } from "@/hooks/usePerformanceTier";
import { rafLoop } from "@/lib/rafLoop";
import { Icons } from "@/utils/icons";
import { scrollToTop } from "@/utils/navigationUtils";
import React, { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTopButton: React.FC = () => {
  const isMobile = useIsMobile();
  const { tier, inputClass } = useDeviceProfile();
  const isTouchEnv = inputClass === "touch";
  const location = useLocation();

  const wrapperRef = useRef<HTMLDivElement>(null);
  const isRoutingLockRef = useRef(false);
  const stateRef = useRef({
    isVisible: false,
    lastScrollY: 0,
    isScrollingUp: false,
    lastDirection: "down",
    turnPoint: 0,
  });

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const transitionShow =
      "opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1), transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), visibility 0s linear 0s";
    const transitionHide =
      "opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1), transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), visibility 0s linear 0.4s";

    let cachedMaxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const updateCachedMetrics = () => {
      cachedMaxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };

    const ro = new ResizeObserver(updateCachedMetrics);
    ro.observe(document.documentElement);
    window.addEventListener("resize", updateCachedMetrics, { passive: true });

    const checkScroll = (scrollY: number) => {
      if (isRoutingLockRef.current) return;

      const lastY = stateRef.current.lastScrollY;
      const diff = scrollY - lastY;
      if (diff === 0) return;

      if (document.documentElement.style.position === "fixed") return;

      const progress = cachedMaxScroll > 0 ? scrollY / cachedMaxScroll : 0;
      const isNearTop = scrollY < 80;

      const currentDirection = diff < 0 ? "up" : "down";

      if (currentDirection !== stateRef.current.lastDirection) {
        stateRef.current.lastDirection = currentDirection;
        stateRef.current.turnPoint = lastY;
      }

      if (currentDirection === "up") {
        const scrolledUpDistance = stateRef.current.turnPoint - scrollY;
        if (scrolledUpDistance > 50) {
          stateRef.current.isScrollingUp = true;
        }
      } else {
        stateRef.current.isScrollingUp = false;
        stateRef.current.turnPoint = scrollY;
      }

      if (isNearTop) {
        stateRef.current.isScrollingUp = false;
        stateRef.current.turnPoint = scrollY;
      }

      const shouldShow = !isNearTop && progress > 0.15 && stateRef.current.isScrollingUp;

      if (shouldShow !== stateRef.current.isVisible) {
        stateRef.current.isVisible = shouldShow;

        if (shouldShow) {
          wrapper.style.setProperty("--btn-opacity", "0.75");
          wrapper.style.visibility = "visible";
          wrapper.style.pointerEvents = "auto";
          wrapper.style.transform = "translate3d(0, 0, 0)";
          wrapper.style.transition = transitionShow;
        } else {
          wrapper.style.setProperty("--btn-opacity", "0");
          wrapper.style.pointerEvents = "none";
          wrapper.style.transform = "translate3d(0, 16px, 0)";
          wrapper.style.transition = transitionHide;
        }
      }

      stateRef.current.lastScrollY = scrollY;
    };

    const unsub = rafLoop.subscribe(checkScroll, { idleSleep: true });
    return () => {
      unsub();
      ro.disconnect();
      window.removeEventListener("resize", updateCachedMetrics);
    };
  }, [isMobile]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    isRoutingLockRef.current = true;
    stateRef.current.isVisible = false;

    wrapper.style.setProperty("--btn-opacity", "0");
    wrapper.style.pointerEvents = "none";
    wrapper.style.transform = "translate3d(0, 16px, 0)";
    wrapper.style.transition = "none";
    wrapper.style.visibility = "hidden";

    const timer = setTimeout(() => {
      isRoutingLockRef.current = false;
    }, 800);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  const handleClick = () => {
    const wrapper = wrapperRef.current;
    if (wrapper) {
      stateRef.current.isVisible = false;
      stateRef.current.isScrollingUp = false;

      wrapper.style.setProperty("--btn-opacity", "0");
      wrapper.style.pointerEvents = "none";
      wrapper.style.transform = "translate3d(0, 16px, 0)";
      wrapper.style.transition = "opacity 0.2s ease, transform 0.2s ease, visibility 0s linear 0.2s";
      wrapper.style.visibility = "hidden";
    }
    scrollToTop();
  };

  const isLowTier = tier === "low";

  const buttonStyle: React.CSSProperties = {
    background: "transparent",
    border: "none",
    boxShadow: isLowTier
      ? "0 8px 24px rgba(0, 0, 0, 0.6)"
      : "inset 0 1.5px 2px rgba(255, 255, 255, 0.12), inset 0 -3px 6px rgba(0, 0, 0, 0.95), inset 1.5px 0 3px rgba(0, 212, 255, 0.06), inset -1.5px 0 3px rgba(0, 212, 255, 0.06), 0 0 5px rgba(0, 0, 0, 0.6), 0 20px 40px rgba(0, 0, 0, 0.6)",
    backfaceVisibility: "hidden",
    WebkitBackfaceVisibility: "hidden",
    outline: "none",
  };

  const gradientStyle: React.CSSProperties = {
    background: `
      radial-gradient(ellipse 150% 60% at 50% -10%, rgba(0, 212, 255, 0.15) 0%, transparent 70%),
      linear-gradient(135deg, #050811 0%, #0a0f1d 15%, #131b2e 35%, #1d283d 50%, #131b2e 65%, #0a0f1d 85%, #050811 100%)
    `,
    boxShadow:
      "inset 0 1.5px 2px rgba(255, 255, 255, 0.12), inset 0 -3px 6px rgba(0, 0, 0, 0.95), inset 1.5px 0 3px rgba(0, 212, 255, 0.06), inset -1.5px 0 3px rgba(0, 212, 255, 0.06)",
  };

  return (
    <div
      ref={wrapperRef}
      className={`fixed z-50 ${!isTouchEnv ? "hover:!opacity-100" : ""} ${isMobile ? "bottom-4 right-4" : "bottom-6 right-6"}`}
      style={{
        opacity: "var(--btn-opacity, 0)",
        visibility: "hidden",
        pointerEvents: "none",
        transform: "translate3d(0, 16px, 0)",
      }}
    >
      <button
        onClick={handleClick}
        className={`relative flex items-center justify-center rounded-[50%] group outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 transition-transform duration-200 ease-out active:scale-95 transform-gpu ${
          isMobile ? "w-12 h-12 active:scale-95" : "w-14 h-14"
        }`}
        style={buttonStyle}
        aria-label="Вернуться наверх"
      >
        <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible z-0" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="49.5" fill="#050811" />
          <circle
            cx="50"
            cy="50"
            r="49.5"
            stroke="#06b6d4"
            className={`opacity-25 transition-opacity duration-300 ${!isTouchEnv ? "group-hover:opacity-65" : ""}`}
            strokeWidth="1"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {!isLowTier && (
          <div className="absolute inset-[0.5px] rounded-[50%] pointer-events-none z-10" style={gradientStyle} />
        )}

        {!isLowTier && (
          <div
            className="absolute inset-[1.5px] rounded-[50%] pointer-events-none z-10"
            style={{ background: "linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, transparent 50%)" }}
          />
        )}

        {!isTouchEnv && (
          <div
            className="absolute inset-[0.5px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-[50%] z-10"
            style={{ background: "radial-gradient(circle at 50% 50%, rgba(0, 212, 255, 0.12) 0%, transparent 70%)" }}
          />
        )}

        <Icons.ArrowUp
          size={isMobile ? 20 : 22}
          strokeWidth={2}
          className={`text-cyan-400 relative z-10 transition-transform duration-300 ease-out ${
            !isTouchEnv ? "group-hover:-translate-y-1" : ""
          }`}
          style={
            isLowTier || isTouchEnv
              ? undefined
              : {
                  filter: "drop-shadow(0 2px 8px rgba(0, 212, 255, 0.5))",
                }
          }
        />
      </button>
    </div>
  );
};

export default ScrollToTopButton;
```

## FILE: `src/components/ui/SmoothModalScroll.tsx`

```tsx
/**
 * @module src/components/ui/SmoothModalScroll.tsx
 * @description Awwwards / Immersive Garden smooth inertial modal scroller with GPU overlay scrollbar.
 *
 * Architecture:
 * - Desktop (High / Medium, non-touch): mounts a dedicated scoped `new Lenis({ wrapper, content })`
 *   driven by the app's singleton `rafLoop` (zero rogue requestAnimationFrame loops) with automatic
 *   `ResizeObserver` height syncing whenever accordions, QR bridges, or cart rows expand/collapse.
 * - Low Tier / Coarse Touch: pure native browser scrolling (`overscroll-behavior: contain`) with
 *   zero Lenis overhead.
 * - Custom GPU Overlay Scrollbar (Desktop only): hides native WebKit/Firefox scrollbars completely
 *   and renders a razor-thin 3px overlay thumb driven by `translate3d` (zero `setState` during scroll)
 *   with smooth 280ms expo-out opacity/color transitions and full pointer-drag scrubbing.
 */

import { useDeviceProfile } from "@/hooks";
import { rafLoop } from "@/lib/rafLoop";
import { useIsPresent } from "framer-motion";
import Lenis from "lenis";
import React, { useCallback, useEffect, useRef, useState } from "react";

interface SmoothModalScrollProps {
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  /** Changing this key resets scroll immediately to top (e.g. switching products via Prev/Next). */
  resetKey?: string | number;
  /** Optional subtle top fade-out mask that appears ONLY when scrolled down (`scrollTop > 8`). */
  showTopFade?: boolean;
  /** Optional subtle bottom fade-out mask that dissolves automatically when reaching scroll bottom. */
  showBottomFade?: boolean;
  /** Base surface hex color for the top/bottom fade gradients. */
  fadeColor?: string;
  /** Optional data attribute name attached to the scrollable viewport for automated verification. */
  dataScrollAttr?: string;
}

const MIN_THUMB_HEIGHT_PX = 36;
const TRACK_INSET_PX = 12;

export const SmoothModalScroll: React.FC<SmoothModalScrollProps> = ({
  children,
  className = "",
  contentClassName = "",
  resetKey,
  showTopFade = false,
  showBottomFade = false,
  fadeColor = "#060b14",
  dataScrollAttr,
}) => {
  const { tier, inputClass } = useDeviceProfile();
  const isTouch = inputClass === "touch";
  const isPresent = useIsPresent();
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const localLenisRef = useRef<Lenis | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startY: number;
    startScrollTop: number;
    maxScroll: number;
    maxThumbTravel: number;
  }>({
    active: false,
    startY: 0,
    startScrollTop: 0,
    maxScroll: 0,
    maxThumbTravel: 0,
  });
  const suppressTrackClickUntilRef = useRef<number>(0);

  const [canScrollUp, setCanScrollUp] = useState<boolean>(false);
  const canScrollUpRef = useRef<boolean>(false);
  const [canScrollDown, setCanScrollDown] = useState<boolean>(false);
  const canScrollDownRef = useRef<boolean>(false);

  const syncThumbAndFade = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!viewport) return;

    const scrollHeight = viewport.scrollHeight;
    const clientHeight = viewport.clientHeight;
    const scrollTop = viewport.scrollTop;
    const maxScroll = Math.max(0, scrollHeight - clientHeight);
    const hasOverflow = maxScroll > 2;

    if (showTopFade) {
      const nextCanScrollUp = scrollTop > 8;
      if (nextCanScrollUp !== canScrollUpRef.current) {
        canScrollUpRef.current = nextCanScrollUp;
        setCanScrollUp(nextCanScrollUp);
      }
    }

    if (showBottomFade) {
      const remaining = maxScroll - scrollTop;
      const nextCanScroll = remaining > 14;
      if (nextCanScroll !== canScrollDownRef.current) {
        canScrollDownRef.current = nextCanScroll;
        setCanScrollDown(nextCanScroll);
      }
    }

    if (isTouch || !track || !thumb) return;

    if (!hasOverflow) {
      track.dataset.overflow = "false";
      thumb.style.height = "0px";
      thumb.style.transform = "translate3d(0, 0, 0)";
      return;
    }

    track.dataset.overflow = "true";
    const trackHeight = Math.max(0, clientHeight - TRACK_INSET_PX * 2);
    const ratio = clientHeight / scrollHeight;
    const thumbHeight = Math.max(MIN_THUMB_HEIGHT_PX, Math.min(trackHeight, Math.round(trackHeight * ratio)));
    const maxThumbTravel = Math.max(0, trackHeight - thumbHeight);
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
    const thumbOffset = maxThumbTravel * progress;

    thumb.style.height = `${thumbHeight}px`;
    thumb.style.transform = `translate3d(0, ${thumbOffset.toFixed(2)}px, 0)`;
  }, [isTouch, showTopFade, showBottomFade]);

  const markScrollActive = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    track.dataset.active = "true";
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = window.setTimeout(() => {
      if (!dragStateRef.current.active && trackRef.current) {
        trackRef.current.dataset.active = "false";
      }
    }, 620);
  }, []);

  // Mount local scoped Lenis (desktop High/Medium) or native scroll observer (Low/Touch)
  useEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const enableLocalLenis = !isTouch && tier !== "low" && !prefersReduced;

    let unsubRaf: (() => void) | null = null;
    let localLenis: Lenis | null = null;

    if (enableLocalLenis) {
      localLenis = new Lenis({
        wrapper: viewport,
        content,
        lerp: 0.11,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 1,
      });
      localLenisRef.current = localLenis;

      localLenis.on("scroll", () => {
        rafLoop.wake();
        markScrollActive();
        syncThumbAndFade();
      });

      unsubRaf = rafLoop.subscribe(
        () => {
          localLenis?.raf(performance.now());
        },
        { idleSleep: true },
      );
    }

    const onNativeScroll = () => {
      markScrollActive();
      syncThumbAndFade();
    };

    if (!enableLocalLenis) {
      viewport.addEventListener("scroll", onNativeScroll, { passive: true });
    }

    const ro = new ResizeObserver(() => {
      localLenis?.resize();
      syncThumbAndFade();
    });
    ro.observe(viewport);
    ro.observe(content);

    // Initial measurement + post-entrance settle (after modal scale/fade finishes)
    const initTimer = window.setTimeout(() => {
      localLenis?.resize();
      syncThumbAndFade();
    }, 45);
    const settleTimer = window.setTimeout(() => {
      localLenis?.resize();
      syncThumbAndFade();
    }, 320);

    return () => {
      window.clearTimeout(initTimer);
      window.clearTimeout(settleTimer);
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      viewport.removeEventListener("scroll", onNativeScroll);
      ro.disconnect();
      unsubRaf?.();
      localLenis?.destroy();
      localLenisRef.current = null;
    };
  }, [isTouch, tier, markScrollActive, syncThumbAndFade]);

  // Reset scroll cleanly when switching items (e.g. Prev/Next in ProductDetailModal)
  useEffect(() => {
    if (resetKey === undefined) return;
    const viewport = viewportRef.current;
    if (!viewport) return;

    if (localLenisRef.current) {
      localLenisRef.current.scrollTo(0, { immediate: true });
      localLenisRef.current.resize();
    } else {
      viewport.scrollTop = 0;
    }

    const rafId = window.requestAnimationFrame(() => {
      localLenisRef.current?.resize();
      syncThumbAndFade();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [resetKey, syncThumbAndFade]);

  // Pointer-drag scrubbing on the custom overlay scrollbar thumb
  const handleThumbPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const viewport = viewportRef.current;
    const thumb = thumbRef.current;
    const track = trackRef.current;
    if (!viewport || !thumb || !track) return;

    e.preventDefault();
    e.stopPropagation();

    const maxScroll = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
    const trackHeight = Math.max(0, viewport.clientHeight - TRACK_INSET_PX * 2);
    const thumbHeight = thumb.getBoundingClientRect().height;
    const maxThumbTravel = Math.max(1, trackHeight - thumbHeight);

    dragStateRef.current = {
      active: true,
      startY: e.clientY,
      startScrollTop: viewport.scrollTop,
      maxScroll,
      maxThumbTravel,
    };

    track.dataset.active = "true";
    track.dataset.dragging = "true";
    e.currentTarget.setPointerCapture(e.pointerId);
  }, []);

  const handleThumbPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragStateRef.current.active) return;
      const viewport = viewportRef.current;
      if (!viewport) return;

      const deltaY = e.clientY - dragStateRef.current.startY;
      const scrollRatio = deltaY / dragStateRef.current.maxThumbTravel;
      const targetScroll = Math.min(
        dragStateRef.current.maxScroll,
        Math.max(0, dragStateRef.current.startScrollTop + scrollRatio * dragStateRef.current.maxScroll),
      );

      if (localLenisRef.current) {
        localLenisRef.current.scrollTo(targetScroll, { immediate: true });
      } else {
        viewport.scrollTop = targetScroll;
      }
      syncThumbAndFade();
    },
    [syncThumbAndFade],
  );

  const handleThumbPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    suppressTrackClickUntilRef.current = performance.now() + 140;
    if (trackRef.current) {
      trackRef.current.dataset.dragging = "false";
      trackRef.current.dataset.active = "false";
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }, []);

  // Track click-to-jump
  const handleTrackClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (performance.now() < suppressTrackClickUntilRef.current) return;
      const viewport = viewportRef.current;
      const track = trackRef.current;
      const thumb = thumbRef.current;
      if (!viewport || !track || !thumb) return;
      if (e.target === thumb) return;

      const trackRect = track.getBoundingClientRect();
      const clickRatio = Math.min(1, Math.max(0, (e.clientY - trackRect.top) / Math.max(1, trackRect.height)));
      const maxScroll = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
      const targetScroll = clickRatio * maxScroll;

      if (localLenisRef.current) {
        localLenisRef.current.scrollTo(targetScroll, { duration: 0.45 });
      } else {
        viewport.scrollTo({ top: targetScroll, behavior: "smooth" });
      }
    },
    [],
  );

  const dynamicScrollAttr = dataScrollAttr ? { [dataScrollAttr]: "true" } : {};

  return (
    <div
      className={`relative flex flex-col min-h-0 overflow-hidden ${className}`}
      data-lenis-prevent={isPresent ? "" : undefined}
      onWheel={isPresent ? (e) => e.stopPropagation() : undefined}
    >
      <div
        ref={viewportRef}
        {...dynamicScrollAttr}
        className="smooth-modal-viewport flex-1 min-h-0 w-full overflow-y-auto"
        style={{ overscrollBehavior: "contain", WebkitOverflowScrolling: "touch" }}
      >
        <div ref={contentRef} className={contentClassName}>
          {children}
        </div>
      </div>

      {/* Dynamic Top Fade-Out Mask (strictly hidden at scrollTop === 0) */}
      {showTopFade && (
        <div
          aria-hidden="true"
          data-modal-scroll-top-fade={canScrollUp ? "visible" : "hidden"}
          className={`pointer-events-none absolute inset-x-0 top-0 h-6 transition-opacity duration-250 ${
            canScrollUp ? "opacity-100" : "opacity-0"
          }`}
          style={{
            backgroundImage: `linear-gradient(to bottom, ${fadeColor} 0%, ${fadeColor}88 45%, transparent 100%)`,
          }}
        />
      )}

      {/* Dynamic Bottom Fade-Out Mask */}
      {showBottomFade && (
        <div
          aria-hidden="true"
          data-modal-scroll-fade={canScrollDown ? "visible" : "hidden"}
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-8 transition-opacity duration-300 ${
            canScrollDown ? "opacity-100" : "opacity-0"
          }`}
          style={{
            backgroundImage: `linear-gradient(to top, ${fadeColor} 0%, ${fadeColor}90 38%, transparent 100%)`,
          }}
        />
      )}

      {/* Custom GPU-Composited Overlay Scrollbar (Desktop only) */}
      {!isTouch && (
        <div
          ref={trackRef}
          aria-hidden="true"
          data-smooth-scrollbar-track="true"
          data-overflow="false"
          data-active="false"
          data-dragging="false"
          onClick={handleTrackClick}
          className="smooth-modal-track"
        >
          <div className="smooth-modal-rail" />
          <div
            ref={thumbRef}
            data-smooth-scrollbar-thumb="true"
            onPointerDown={handleThumbPointerDown}
            onPointerMove={handleThumbPointerMove}
            onPointerUp={handleThumbPointerUp}
            onPointerCancel={handleThumbPointerUp}
            className="smooth-modal-thumb"
          />
        </div>
      )}
    </div>
  );
};

export default SmoothModalScroll;
```

## FILE: `src/utils/icons.tsx`

```tsx
// src/utils/icons.tsx

import {
  ArrowRight,
  ArrowUp,
  Award,
  BadgePercent,
  Beaker,
  Bug,
  Building2,
  Check,
  CheckCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Compass,
  Copy,
  Cpu,
  DollarSign,
  ExternalLink,
  Eye,
  FileText,
  Filter,
  FlaskConical,
  Gauge,
  Gift,
  Globe,
  HardDrive,
  Headphones,
  Heart,
  HeartPulse,
  Info,
  Layers,
  LifeBuoy,
  Lightbulb,
  Loader2,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Moon,
  Move,
  Package,
  Pause,
  Phone,
  PieChart,
  Play,
  Plus,
  QrCode,
  Quote,
  RefreshCw,
  Scale,
  Search,
  Send,
  Shield,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sliders,
  Smartphone,
  Sparkles,
  Star,
  Sun,
  Tag,
  Trash2,
  TrendingUp,
  Truck,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import React from "react";

// Custom stroke SVG brand icons (24x24 grid, strokeWidth="2")
const Telegram = ({ className = "", ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <path d="M21.5 2L2 11.5l6.5 3L21.5 2z" />
    <path d="M21.5 2L8.5 14.5v5l3.5-3.5 4.5 4L21.5 2z" />
  </svg>
);

const WhatsApp = ({ className = "", ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    <path d="M17 14c-.3-.1-1.7-.9-2-1-.3-.1-.5-.1-.7.2-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1s-1.2-.5-2.3-1.5c-.9-.8-1.5-1.7-1.6-2-.2-.3 0-.5.1-.6s.3-.3.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4-.1-.5s-.7-1.7-.9-2.2c-.3-.6-.5-.5-.7-.5h-.5c-.2 0-.5.1-.7.4s-1 1-1 2.4c0 1.5 1.1 2.9 1.2 3.1.2.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.3-.6-.4z" />
  </svg>
);

// MAX messenger icon: stylized speech bubble with geometric "M" monogram
const Max = ({ className = "", ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.4 0-2.75-.34-3.94-.94L3 20.5l1.48-4.44A8.46 8.46 0 0 1 3.5 12 8.5 8.5 0 1 1 21 11.5z" />
    <path d="M8.25 14.75V9.25L12 13l3.75-3.75v5.5" />
  </svg>
);

export const Icons = {
  ArrowRight,
  ArrowUp,
  Award,
  BadgePercent,
  Beaker,
  Bug,
  Building2,
  Check,
  CheckCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Compass,
  Copy,
  Cpu,
  DollarSign,
  ExternalLink,
  Eye,
  FileText,
  Filter,
  FlaskConical,
  Gauge,
  Gift,
  Globe,
  HardDrive,
  Headphones,
  Heart,
  HeartPulse,
  Info,
  Layers,
  LifeBuoy,
  Lightbulb,
  Loader: Loader2,
  Mail,
  MapPin,
  Max,
  Menu,
  MessageCircle,
  Minus,
  Moon,
  Move,
  Package,
  Pause,
  Phone,
  PieChart,
  Play,
  Plus,
  QrCode,
  Quote,
  RefreshCw,
  Scale,
  Search,
  Send,
  Shield,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sliders,
  Smartphone,
  Sparkles,
  Star,
  Sun,
  Tag,
  Telegram,
  Trash2,
  TrendingUp,
  Truck,
  Users,
  Volume2,
  VolumeX,
  WhatsApp,
  X,
  Zap,
};

export type IconName = keyof typeof Icons;
```

================================================================================
# SECTION: 05-domain-data-and-assets
================================================================================

## FILE: `src/assets/mediaAssets.ts`

```ts
/**
 * @module src/assets/mediaAssets.ts
 * @description Centralized Vite-bundled media exports (videos & ambient audio).
 * Keeping videos and audio inside `src/assets/` ensures automatic content hashing
 * and immutable long-term HTTP caching on production builds.
 */

import backgroundAmbientAudio from "@/assets/audio/backgroundSound.mp3";
import productsHeroVideo from "@/assets/videos/bg-video-products-page.mp4";
import why4LifePoster from "@/assets/videos/why-4life-poster.webp";
import why4LifeVideo from "@/assets/videos/why-4life-transfer-factor.webm";

export { backgroundAmbientAudio, productsHeroVideo, why4LifePoster, why4LifeVideo };
```

## FILE: `src/pages/HomePage.tsx`

```tsx
/**
 * @module src/pages/HomePage.tsx
 * @description 2027+ Awwwards SOTY Clinical Obsidian HomePage — 5 cohesive architectural scenes:
 *  1. HomeHeroSection: Living Biophysical Optical Stage + BioFieldCanvas + RF trust horizon.
 *  2. MorphingVideoSection: Live WebGL Fluid + 3D Gallery Choreography + Anodized Frosted Glass chapters.
 *  3. Flagship Showcase (#products): Architectural Breath opening + Clinical Apothecary Optical Monoliths.
 *  4. PartnershipSection: Editorial Gold Zoom-Parallax Portal (event-driven OGL WebGL2 on desktop High/Med, 0-WebGL DOM/CSS on Low/Touch) + Swiss 3-Pillar Ledger + Engraved Exit Monolith.
 *  5. FinalCTASection: Biophysical Horizon Portal + Live 4-Goal Formula Workbench wired to Order List.
 */

import showcaseOpticsMobileImg from "@/assets/images/backgrounds/HomePage/s3-earth-horizon-mobile.webp";
import showcaseOpticsImg from "@/assets/images/backgrounds/HomePage/s3-earth-horizon-pc.webp";
import { FinalCTASection, MorphingVideoSection, PartnershipSection } from "@/components/sections";
import HomeHeroSection from "@/components/sections/HomeHero/HomeHeroSection";
import { Button, KineticHeading, ParallaxSection } from "@/components/ui";
import { SEO } from "@/seo/SEO";
import { Icons } from "@/utils/icons";
import React, { lazy, Suspense } from "react";

const ImmersiveProductShowcase = lazy(() => import("@/components/ui/ImmersiveProductShowcase"));

const HomePage: React.FC = () => {
  return (
    <div className="relative">
      <SEO
        title="4Life с Александром Тощевым — Иммунные формулы Transfer Factor в России"
        description="Оригинальные пептидные формулы 4Life Transfer Factor с официального склада в Москве: партнёрская цена −25% от 1 упаковки, доставка СДЭК по всей России и персональный подбор."
        path="/"
        type="website"
        includeOrganizationAndPerson
        includeWebSiteSearch
      />

      {/* Scene 01 — Living Biophysical Optical Stage */}
      <HomeHeroSection />

      {/* Scene 02 — Interactive WebGL Fluid & 3D Morphing Video Choreography (100% preserved) */}
      <div className="relative">
        <MorphingVideoSection />
      </div>

      {/* Scene 03 — Architectural Breath + Frosted Glass SotaCard Flagship Triad */}
      <section id="products" aria-label="Флагманские продукты 4Life" className="relative z-10 bg-[#03050a]">
        <ParallaxSection
          backgroundImage={showcaseOpticsImg}
          backgroundImagePC={showcaseOpticsImg}
          backgroundImageMobile={showcaseOpticsMobileImg}
          lazyLoad={false}
          altText="Горизонт Земли на рассвете — фон флагманской линейки 4Life"
          height="auto"
          imageBrightness="opacity-75"
          imagePosition="object-[50%_36%] md:object-center"
          parallaxPercent={22}
          touchStrength={520}
          contentClasses="flex flex-col items-center justify-center w-full"
          edgeFade={{ top: 220, bottom: 240, colorDark: "#03050a" }}
        >
          <div className="relative py-24 sm:py-32 md:py-36 w-full">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[580px] md:h-[420px] z-0"
              style={{
                backgroundImage:
                  "linear-gradient(180deg, rgba(3, 5, 10, 0.95) 0%, rgba(3, 5, 10, 0.72) 48%, rgba(3, 5, 10, 0.24) 80%, transparent 100%)",
              }}
            />

            {/* Calm Editorial Header (Inhale/Exhale balance, >=45% negative space) */}
            <div className="relative z-10 mx-auto max-w-7xl w-full px-5 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end pb-12 mb-14 md:mb-16 border-b border-white/[0.09]">
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-px bg-cyan-400/75" aria-hidden="true" />
                    <span className="typography-label text-cyan-300/90">Флагманская линейка · РФ</span>
                  </div>

                  <KineticHeading as="h2" variant="section" className="typography-h1 text-white leading-[1.04]">
                    Три базовых комплекса
                    <span className="block typography-editorial-italic text-cyan-300 font-normal mt-1">
                      для иммунитета и ресурса
                    </span>
                  </KineticHeading>
                </div>

                <div className="lg:col-span-5">
                  <p className="typography-lead text-slate-300/90 text-pretty">
                    Фундамент коллекции 4Life, с которого начинается знакомство с технологией Трансфер Фактора. Прямая
                    поставка с официального склада в Москве по партнёрской цене −25% от одной упаковки.
                  </p>
                </div>
              </div>
            </div>

            <div className="relative z-10 mx-auto max-w-7xl w-full px-5 sm:px-8">
              <Suspense fallback={<div className="h-[500px] w-full" />}>
                <ImmersiveProductShowcase />
              </Suspense>

              <div className="mt-16 md:mt-20 text-center">
                <Button
                  to="/products"
                  variant="secondary"
                  size="lg"
                  className="group rounded-full px-9"
                  icon={
                    <Icons.ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
                  }
                >
                  Открыть весь каталог
                </Button>
              </div>
            </div>
          </div>
        </ParallaxSection>
      </section>

      {/* Scene 04 & Scene 05 — Editorial Gold Zoom-Parallax Portal -> Biophysical Horizon Formula Composer */}
      <div className="relative z-10 bg-[#03050a]">
        <PartnershipSection />
        <FinalCTASection />
      </div>
    </div>
  );
};

export default React.memo(HomePage);
```

## FILE: `src/pages/TestSandboxPage.tsx`

```tsx
/**
 * @module src/pages/TestSandboxPage.tsx
 * @description Lookdev Sandbox (/test) for Section 4 («Editorial Gold Zoom-Parallax Portal»)
 * with realistic HomePage S3 (Cyan) entry seam & S5 (Obsidian) exit seam simulation buffers.
 */

import { PartnershipSection } from "@/components/sections";
import { useDeviceProfile, useMediaQuery } from "@/hooks";
import React from "react";

const TestSandboxPage: React.FC = () => {
  const profile = useDeviceProfile();
  const isCompact = useMediaQuery("(max-width: 1023px)");
  const displayBucket =
    isCompact && profile.inputClass === "desktop"
      ? `touch-${profile.tier}`
      : profile.bucket;

  return (
    <div className="relative min-h-[100svh] overflow-x-clip bg-[#03050a] text-[#F0EDE8]">
      {/* Top Simulation Buffer: HomePage Section 3 (Products Cyan) End Seam (~55svh) */}
      <aside
        aria-label="Симуляция шва выхода из Секции 3"
        data-testid="s4-seam-buffer-s3"
        className="relative flex min-h-[55svh] flex-col justify-between bg-[#03050a] px-5 sm:px-8 lg:px-12 pt-24 pb-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 64% 48% at 50% 24%, rgba(6, 182, 212, 0.13) 0%, rgba(14, 116, 144, 0.04) 52%, transparent 76%), linear-gradient(180deg, #040914 0%, #03050a 88%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-[1440px]">
          <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 sm:pr-36 border-y border-white/[0.08] text-[10px] sm:text-[10.5px] typography-mono uppercase tracking-[0.18em] text-slate-400">
            <span className="text-cyan-300/90">
              Lookdev Sandbox · S3 (Cyan) → S4 (Editorial Gold) → S5 Seam Test
            </span>
            <span data-testid="s4-active-bucket-readout" className="tabular-nums text-slate-300">
              Active Bucket: <strong className="text-[#E8D39E] font-medium">{displayBucket}</strong>
            </span>
          </div>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1440px] text-center space-y-2 py-8">
          <span className="typography-mono text-[10.5px] uppercase tracking-[0.22em] text-cyan-300/75">
            Конец Секции 03 · Флагманские продукты (Cyan)
          </span>
          <p className="text-sm text-slate-400">
            Листайте вниз — проверка бесшовного перетекания Cyan → #03050a → Editorial Gold
          </p>
        </div>
      </aside>

      {/* Active Section 4 Target (promoted to production PartnershipSection) */}
      <PartnershipSection />

      {/* Bottom Simulation Buffer: HomePage Section 5 Entry Seam (~60svh) before Sticky Footer */}
      <aside
        aria-label="Симуляция шва входа в Секцию 5"
        data-testid="s4-seam-buffer-s5"
        className="relative flex min-h-[60svh] flex-col items-center justify-center bg-[#03050a] px-5 sm:px-8 lg:px-12 py-16 text-center"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 56% 42% at 50% 65%, rgba(6, 182, 212, 0.08) 0%, transparent 72%)",
          }}
        />
        <div className="relative z-10 space-y-2.5 max-w-lg">
          <span className="typography-mono text-[10.5px] uppercase tracking-[0.22em] text-cyan-300/75">
            Вход в Секцию 05 · Финальный выдох перед Футером
          </span>
          <p className="text-sm text-slate-400 text-pretty">
            Буфер проверяет чистое разжатие sticky-трека Секции 4 и бесшовный переход в Sticky Curtain Footer ниже.
          </p>
        </div>
      </aside>
    </div>
  );
};

export default TestSandboxPage;
```

## FILE: `src/site-config/site.ts`

```ts
/**
 * @module src/site-config/site.ts
 * @description Single source of truth for Alexander Toshchev (Partner ID 12299550)
 * and Regional Center RC 67 Moscow warehouse details.
 */

export const siteConfig = {
  name: "4Life Biophysics — Александр Тощев",
  description:
    "Независимый дистрибьютор 4Life Research в России (ID 12299550). Оригинальные формулы Трансфер Фактор со скидкой 25%, прямые поставки через РЦ 67 Москва и наставничество.",
  url: "https://4life-toshchev.ru",
  ogImage: "/og-image.jpg",
  links: {
    telegram: "https://t.me/+79152561177",
    whatsapp: "https://wa.me/79152561177",
  },
  distributor: {
    name: "Александр Тощев",
    shortName: "Тощев Александр",
    rank: "Builder Elite",
    title: "Независимый дистрибьютор 4Life & Наставник",
    fourLifeId: "12299550",
    signupUrl: "https://russia.4life.com/12299550/signup/PC",
  },
  contact: {
    fourLifeId: "12299550",
    phone: "+7 (915) 256-11-77",
    phoneRaw: "+79152561177",
    whatsapp: "https://wa.me/79152561177",
    telegram: "https://t.me/+79152561177",
    email: "contact@4life-toshchev.ru",
    address: "Москва, Россия",
    callSchedule:
      "Звонки: Будни 19:00–21:00 МСК | Сб 18:00–20:00 | Вс 11:00–13:00. В мессенджерах — ежедневно.",
  },
  office: {
    name: "Региональный Центр 4Life РЦ 67",
    address: "г. Москва, м. Новослободская, ул. Селезнёвская, 11А, стр. 2, офис 220А (2-й этаж)",
    phone: "8 (929) 681-10-22",
    phoneRaw: "+79296811022",
    whatsapp: "https://wa.me/79296811022",
    telegram: "https://t.me/+79296811022",
    max: "https://max.ru",
  },
};

export const mainNav = [
  {
    title: "Главная",
    href: "/",
  },
  {
    title: "Продукты",
    href: "/products",
  },
  {
    title: "Как приобрести",
    href: "/how-to-buy",
  },
  {
    title: "О 4Life",
    href: "/about",
  },
  {
    title: "Обо мне",
    href: "/about-me",
  },
  {
    title: "Партнёрство",
    href: "/partnership",
  },
  {
    title: "Контакты",
    href: "/contact",
  },
];

export const footerNav = [...mainNav];
```

## FILE: `src/types/Product.ts`

```ts
export interface Product {
  id: string;
  name: string;
  image: string;
  shortDescription: string;
  longDescription?: string;
  keyIngredients: string[];
  benefits?: string[];
  categories: string[];
  scientificNotes?: string;
  link?: string;
  lpValue?: number;
}
```

## FILE: `src/utils/homeExperienceData.ts`

```ts
/**
 * @module src/utils/homeExperienceData.ts
 * @description Pure, deterministic domain logic & data for HomePage interactive instruments:
 *  1. Hz-independent exponential damping (`damp`) for 60Hz–240Hz motion parity.
 *  2. Section 5 Live 4-Goal Formula Composer (verified productsData IDs, real −25% partner totals & savings).
 * Zero React/DOM/asset dependencies — directly unit-testable via `node:test`.
 */

/**
 * Frame-rate independent exponential smoothing (60Hz / 120Hz / 144Hz / 240Hz parity).
 */
export function damp(current: number, target: number, lambda: number, dtSeconds: number): number {
  const safeDt = Math.max(0, Math.min(dtSeconds, 0.1));
  return current + (target - current) * (1 - Math.exp(-lambda * safeDt));
}

// ============================================================================
// SECTION 5: LIVE 4-GOAL FORMULA COMPOSER
// ============================================================================

export type HomeGoalId = "immunity" | "energy" | "cardio" | "recovery";

export interface GoalBottleDetail {
  readonly roleLabel: string;
  readonly coreSpec: string;
}

export interface HomeGoalSpec {
  readonly id: HomeGoalId;
  readonly index: string;
  readonly tabLabel: string;
  readonly headline: string;
  readonly rationale: string;
  readonly dailyRhythm: string;
  readonly productIds: readonly [string, string];
  readonly bottleDetails: readonly [GoalBottleDetail, GoalBottleDetail];
}

export const HOME_GOAL_SPECS: readonly HomeGoalSpec[] = [
  {
    id: "immunity",
    index: "01",
    tabLabel: "Иммунитет и сезон",
    headline: "Базовое обучение и резерв иммунитета",
    rationale:
      "Трай-Фактор обучает иммунные клетки вовремя распознавать угрозы, а Трансфер Фактор Плюс с цинком и экстрактами адаптогенных грибов многократно усиливает защитный резерв в сезон простуд.",
    dailyRhythm: "Курс на 30 дней · утро и день во время еды",
    productIds: ["tf-trifactor", "tf-plus"],
    bottleDetails: [
      { roleLabel: "01 · База", coreSpec: "300 мг пептидов молозива и желтка" },
      { roleLabel: "02 · Усиление", coreSpec: "Трай-Фактор + цинк и грибные экстракты" },
    ],
  },
  {
    id: "energy",
    index: "02",
    tabLabel: "Энергия и стресс",
    headline: "Устойчивость к стрессу и ясность в течение дня",
    rationale:
      "Ренуво с экстрактами зелёного чая, куркумы, брокколи, цинком и Трай-Фактором ускоряет клеточное восстановление при высоком темпе жизни, а порционные стики Энерджи Гоу Стикс поддерживают ровную энергию и ментальный фокус.",
    dailyRhythm: "Курс на 30 дней · адаптация утром и тонус днём",
    productIds: ["renuvo", "energy-go-stix"],
    bottleDetails: [
      { roleLabel: "01 · Адаптация", coreSpec: "Трай-Фактор + зелёный чай, куркума и цинк" },
      { roleLabel: "02 · Тонус", coreSpec: "Йерба мате, гуарана, таурин и L-аргинин" },
    ],
  },
  {
    id: "cardio",
    index: "03",
    tabLabel: "Сердце и тонус",
    headline: "Поддержка сердца, сосудов и клеточного тонуса",
    rationale:
      "Кардио объединяет целевые пептиды ОвоФактор, коэнзим Q10, магний и ресвератрол для питания сердечной мышцы и тонуса сосудов, а гель РиоВида Бёрст из ягод асаи и граната защищает клетки от окислительного стресса.",
    dailyRhythm: "Курс на 15–30 дней · защита сосудов и антиоксиданты",
    productIds: ["cardio", "riovida-burst"],
    bottleDetails: [
      { roleLabel: "01 · Сердце", coreSpec: "ОвоФактор + коэнзим Q10, магний и ресвератрол" },
      { roleLabel: "02 · Ягоды", coreSpec: "Трай-Фактор + экстракты асаи, граната и бузины" },
    ],
  },
  {
    id: "recovery",
    index: "04",
    tabLabel: "Спорт и ресурс",
    headline: "Быстрый синтез мышц и глубокое восстановление",
    rationale:
      "Гидролизованный сывороточный и яичный пептидный протеин ПРО-ТФ питает мышцы аминокислотами BCAA и поддерживает иммунитет на пике нагрузок, а адаптогены Ренуво ускоряют регенерацию тканей и возвращают силовой тонус.",
    dailyRhythm: "Курс на 30 дней · после тренировок и для восстановления",
    productIds: ["protf-vanilla", "renuvo"],
    bottleDetails: [
      { roleLabel: "01 · Протеин", coreSpec: "Гидролизованный протеин + 600 мг Трай-Фактор" },
      { roleLabel: "02 · Ресурс", coreSpec: "Трай-Фактор + куркума, брокколи и цинк" },
    ],
  },
] as const;

export interface GoalCatalogItemLike {
  readonly id: string;
  readonly name: string;
  readonly priceRub: number;
  readonly lp: number;
}

export interface GoalBundleSummary<T extends GoalCatalogItemLike> {
  readonly spec: HomeGoalSpec;
  readonly products: readonly T[];
  readonly partnerTotalRub: number;
  readonly estimatedRetailRub: number;
  readonly savingsRub: number;
  readonly totalLp: number;
  readonly loyaltyBenefitNote: string;
}

function estimateRetailRound50(partnerPriceRub: number): number {
  if (!Number.isFinite(partnerPriceRub) || partnerPriceRub <= 0) return 0;
  return Math.round(partnerPriceRub / 0.75 / 50) * 50;
}

/**
 * Resolves a verified 2-product bundle from the catalog with exact partner −25% totals
 * and plain-Russian savings explanation (zero opaque acronyms).
 */
export function resolveGoalBundleSummary<T extends GoalCatalogItemLike>(
  goalId: HomeGoalId,
  catalog: readonly T[],
): GoalBundleSummary<T> {
  const spec = HOME_GOAL_SPECS.find((g) => g.id === goalId) ?? HOME_GOAL_SPECS[0]!;
  const matched = spec.productIds
    .map((id) => catalog.find((item) => item.id === id))
    .filter((item): item is T => item !== undefined);

  const partnerTotalRub = matched.reduce((sum, item) => sum + item.priceRub, 0);
  const estimatedRetailRub = matched.reduce((sum, item) => sum + estimateRetailRound50(item.priceRub), 0);
  const savingsRub = Math.max(0, estimatedRetailRub - partnerTotalRub);
  const totalLp = matched.reduce((sum, item) => sum + item.lp, 0);

  let loyaltyBenefitNote = "Прямой заказ со склада в Москве по партнёрскому ID 12299550";
  if (totalLp >= 125) {
    loyaltyBenefitNote =
      "Объём связки открывает возврат 10–15% бонусными баллами и бесплатный Продукт месяца";
  } else if (totalLp >= 50) {
    loyaltyBenefitNote =
      "Объём связки открывает возврат 10–15% бонусными баллами на следующие заказы";
  }

  return {
    spec,
    products: matched,
    partnerTotalRub,
    estimatedRetailRub,
    savingsRub,
    totalLp,
    loyaltyBenefitNote,
  };
}
```

## FILE: `src/utils/officeHours.ts`

```ts
/**
 * @module src/utils/officeHours.ts
 * @description Deterministic Moscow (UTC+3) office-hours evaluator for Regional Center RC 67.
 * Verified RF schedule (November 2026):
 *  - Mon–Fri: 10:00–20:00 MSK (walk-in pickup & warehouse dispatch)
 *  - Sat:     10:00–17:00 MSK (walk-in pickup & warehouse dispatch)
 *  - Sun:     Online messenger order intake only (physical office closed; opens Mon 10:00 MSK)
 */

export interface OfficeStatus {
  isOpen: boolean;
  isSundayOnlineOnly: boolean;
  statusLabel: string;
  detailLabel: string;
  moscowTimeFormatted: string;
}

export function getRc67OfficeStatus(now: Date = new Date()): OfficeStatus {
  // Moscow is fixed UTC+3 year-round (no DST)
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000;
  const mskDate = new Date(utcMs + 3 * 3_600_000);

  const day = mskDate.getDay(); // 0 = Sun, 1..5 = Mon..Fri, 6 = Sat
  const hours = mskDate.getHours();
  const minutes = mskDate.getMinutes();
  const minuteOfDay = hours * 60 + minutes;

  const hh = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  const moscowTimeFormatted = `${hh}:${mm} МСК`;

  // Sunday: physical warehouse desk closed; messenger applications accepted 24/7
  if (day === 0) {
    return {
      isOpen: false,
      isSundayOnlineOnly: true,
      statusLabel: "Воскресенье — приём онлайн-заявок",
      detailLabel: "Выдача на складе откроется в понедельник в 10:00 МСК — заявку в мессенджер можно отправить сейчас",
      moscowTimeFormatted,
    };
  }

  const isSaturday = day === 6;
  const openMinute = 10 * 60; // 10:00
  const closeMinute = isSaturday ? 17 * 60 : 20 * 60; // 17:00 Sat, 20:00 Mon–Fri
  const closeLabel = isSaturday ? "17:00" : "20:00";

  const isOpen = minuteOfDay >= openMinute && minuteOfDay < closeMinute;

  if (isOpen) {
    return {
      isOpen: true,
      isSundayOnlineOnly: false,
      statusLabel: "Открыт сейчас",
      detailLabel: `Выдача заказов сегодня до ${closeLabel} МСК`,
      moscowTimeFormatted,
    };
  }

  const nextOpenLabel =
    minuteOfDay < openMinute
      ? "Открытие сегодня в 10:00 МСК — список можно отправить уже сейчас"
      : isSaturday
        ? "Выдача откроется в понедельник в 10:00 МСК — онлайн-заявку можно отправить уже сейчас"
        : "Откроется завтра в 10:00 МСК — список можно отправить заранее";

  return {
    isOpen: false,
    isSundayOnlineOnly: false,
    statusLabel: "Сейчас закрыт · приём онлайн",
    detailLabel: nextOpenLabel,
    moscowTimeFormatted,
  };
}
```

## FILE: `src/utils/partnershipEconomics.ts`

```ts
/**
 * @module src/utils/partnershipEconomics.ts
 * @description Pure deterministic calculation engine for the official 4Life Life Rewards Plan
 * in Russia & Eurasia (eurasia.4life.com, verified November 2026):
 *  - Rapid Rewards: 25% of first-order LP of personally enrolled customers/partners
 *  - Personal excess cashback (> 100 LP): 20%
 *  - Unilevel repeat orders: L1 = 2%, L2 = 12%, L3 = 5%
 *  - Generations (Infinity L4+): Gen 4 = 6% (Diamond) / 12% (Presidential+), Gen 5–6 = 3%, Gen 7–10 = 2%
 *  - Builder Bonus ($50 / $200 / $800):
 *      - Mandatory base rule: personalLp >= 100 AND Team Volume (TV = personal + L1) >= 600 LP AND L1 >= 3
 *      - Tier 1 ($50): Base rule
 *      - Tier 2 ($200): Base + L2 >= 9 AND L2 volume >= 900 LP
 *      - Tier 3 ($800): Base + Tier 2 + L3 >= 27 AND L3 volume >= 2,700 LP
 *  - Loyalty Program RF 2026: 10% (mo 1–3) -> 12% (mo 4–12) -> 15% (mo 13+), cap 150 BL/mo + Bonus Product >= 125 LP
 * Zero React/DOM dependencies — directly unit-testable via `node:test`.
 */

export type PartnershipRank =
  | "Associate"
  | "Builder"
  | "Builder Elite"
  | "Diamond"
  | "Presidential Diamond"
  | "Bronze / Silver International"
  | "Gold / Platinum International";

export interface PartnershipScenarioInput {
  /** Monthly personal LP volume (e.g., 100..500 LP) */
  personalLp: number;
  /** Monthly new customer/partner first-order LP volume (Rapid Rewards 25%) */
  newOrdersLp: number;
  /** Active qualifying partners on Level 1 (2%) */
  level1Partners: number;
  /** Active qualifying partners on Level 2 (12%) */
  level2Partners: number;
  /** Active qualifying partners on Level 3 (5%) */
  level3Partners: number;
  /** Active qualifying partners on Level 4+ deep generations */
  level4PlusPartners?: number;
  /** Average monthly LP per active partner (defaults to 100 LP) */
  avgPartnerLp?: number;
  /** Illustrative USD -> RUB conversion rate (defaults to 95 ₽/$1) */
  usdToRubRate?: number;
}

export interface PartnershipEconomicsResult {
  rapidRewardsUsd: number;
  personalCashbackUsd: number;
  level1IncomeUsd: number;
  level2IncomeUsd: number;
  level3IncomeUsd: number;
  level4PlusIncomeUsd: number;
  premierPoolUsd: number;
  builderBonusUsd: number;
  builderBonusTier: 0 | 1 | 2 | 3;
  loyaltyPointsEarned: number;
  teamVolumeLp: number;
  l3VolumeLp: number;
  totalPartners: number;
  totalOrgLp: number;
  totalEstimatedUsd: number;
  totalEstimatedRub: number;
  achievedRank: PartnershipRank;
}

export const DEFAULT_USD_TO_RUB_RATE = 95;
export const LOYALTY_MONTHLY_CAP_BL = 150;

function clampNonNegative(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function calculateLifeRewards(input: PartnershipScenarioInput): PartnershipEconomicsResult {
  const personalLp = clampNonNegative(input.personalLp);
  const newOrdersLp = clampNonNegative(input.newOrdersLp);
  const l1 = Math.floor(clampNonNegative(input.level1Partners));
  const l2 = Math.floor(clampNonNegative(input.level2Partners));
  const l3 = Math.floor(clampNonNegative(input.level3Partners));
  const l4Plus = Math.floor(clampNonNegative(input.level4PlusPartners ?? 0));
  const avgPartnerLp = Math.max(50, clampNonNegative(input.avgPartnerLp ?? 100));
  const usdToRubRate = clampNonNegative(input.usdToRubRate ?? DEFAULT_USD_TO_RUB_RATE) || DEFAULT_USD_TO_RUB_RATE;

  const l1VolumeLp = Math.round(l1 * avgPartnerLp);
  const l2VolumeLp = Math.round(l2 * avgPartnerLp);
  const l3OnlyVolumeLp = Math.round(l3 * avgPartnerLp);

  // Team Volume (TV) = personal LP + L1 volume (official RF Builder Bonus qualification metric)
  const teamVolumeLp = Math.round(personalLp + l1VolumeLp);
  // 3-Level Volume (L3V) = personal + L1 + L2 + L3
  const l3VolumeLp = Math.round(personalLp + l1VolumeLp + l2VolumeLp + l3OnlyVolumeLp);

  const totalPartners = l1 + l2 + l3 + l4Plus;
  const totalOrgLp = Math.round(personalLp + totalPartners * avgPartnerLp);

  // RF / Eurasia percentages (strictly preserved)
  const rapidRewardsUsd = Math.round(newOrdersLp * 0.25);
  const personalCashbackUsd = personalLp > 100 ? Math.round((personalLp - 100) * 0.2) : 0;

  const level1IncomeUsd = Math.round(l1VolumeLp * 0.02);
  const level2IncomeUsd = Math.round(l2VolumeLp * 0.12);
  const level3IncomeUsd = Math.round(l3OnlyVolumeLp * 0.05);

  // Official 4Life Eurasia rank qualifications:
  // - Associate: 100 LP
  // - Builder: 100 LP + 3 personally enrolled
  // - Builder Elite: 100 LP + 3 personally enrolled + 1,000 LP TV (or 1,000 LP L3V with TV >= 600)
  // - Diamond: 100 LP + 6 personally enrolled + 3,000 LP L3V
  // - Presidential Diamond: 100 LP + 8 personally enrolled + 10,000 LP L3V
  // - Bronze / Silver International: 100 LP + 10 personally enrolled + 20,000 LP L3V + 50,000 LP OV
  // - Gold / Platinum International: 100 LP + 10 personally enrolled + 20,000 LP L3V + 250,000 LP OV
  let achievedRank: PartnershipRank = "Associate";
  if (personalLp >= 100 && l1 >= 10 && l3VolumeLp >= 20_000 && totalOrgLp >= 250_000) {
    achievedRank = "Gold / Platinum International";
  } else if (personalLp >= 100 && l1 >= 10 && l3VolumeLp >= 20_000 && totalOrgLp >= 50_000) {
    achievedRank = "Bronze / Silver International";
  } else if (personalLp >= 100 && l1 >= 8 && l3VolumeLp >= 10_000) {
    achievedRank = "Presidential Diamond";
  } else if (personalLp >= 100 && l1 >= 6 && l3VolumeLp >= 3_000) {
    achievedRank = "Diamond";
  } else if (personalLp >= 100 && l1 >= 3 && (teamVolumeLp >= 1_000 || (teamVolumeLp >= 600 && l3VolumeLp >= 1_000))) {
    achievedRank = "Builder Elite";
  } else if (personalLp >= 100 && l1 >= 3) {
    achievedRank = "Builder";
  }

  // Generations / Infinity on L4+ volume (Gen 4 = 6% Diamond / 12% Presidential+, Gen 5-6 = 3%, Gen 7-10 = 2%)
  let infinityRate = 0;
  if (achievedRank === "Gold / Platinum International") {
    infinityRate = 0.14;
  } else if (achievedRank === "Bronze / Silver International") {
    infinityRate = 0.13;
  } else if (achievedRank === "Presidential Diamond") {
    infinityRate = 0.12;
  } else if (achievedRank === "Diamond") {
    infinityRate = 0.06;
  }
  const level4PlusIncomeUsd = l4Plus > 0 && infinityRate > 0 ? Math.round(l4Plus * avgPartnerLp * infinityRate) : 0;

  // Global Premier Pool share (Gold / Platinum International)
  const premierPoolUsd =
    achievedRank === "Gold / Platinum International"
      ? Math.round(totalOrgLp * 0.02)
      : achievedRank === "Bronze / Silver International"
        ? Math.round(totalOrgLp * 0.01)
        : 0;

  // Builder Bonus RF rule: mandatory Personal >= 100 LP AND Team Volume (TV) >= 600 LP AND >= 3 active L1.
  // Per EAEU 2026 Life Rewards rules, Tier 3 ($800) applies strictly to Builder Elite / Diamond / Diamond Elite.
  let builderBonusTier: 0 | 1 | 2 | 3 = 0;
  let builderBonusUsd = 0;
  const eligibleForTier3 = achievedRank === "Builder Elite" || achievedRank === "Diamond";

  if (personalLp >= 100 && l1 >= 3 && teamVolumeLp >= 600) {
    if (eligibleForTier3 && l2 >= 9 && l2VolumeLp >= 900 && l3 >= 27 && l3OnlyVolumeLp >= 2_700) {
      builderBonusTier = 3;
      builderBonusUsd = 800;
    } else if (l2 >= 9 && l2VolumeLp >= 900) {
      builderBonusTier = 2;
      builderBonusUsd = 200;
    } else {
      builderBonusTier = 1;
      builderBonusUsd = 50;
    }
  }

  // Loyalty Program RF (June 2026): up to 15% from month 13, monthly cap 150 BL
  const loyaltyPointsEarned =
    personalLp >= 50 ? Math.min(LOYALTY_MONTHLY_CAP_BL, Math.round(personalLp * 0.15)) : 0;

  const totalEstimatedUsd =
    rapidRewardsUsd +
    personalCashbackUsd +
    level1IncomeUsd +
    level2IncomeUsd +
    level3IncomeUsd +
    level4PlusIncomeUsd +
    premierPoolUsd +
    builderBonusUsd;

  const totalEstimatedRub = Math.round(totalEstimatedUsd * usdToRubRate);

  return {
    rapidRewardsUsd,
    personalCashbackUsd,
    level1IncomeUsd,
    level2IncomeUsd,
    level3IncomeUsd,
    level4PlusIncomeUsd,
    premierPoolUsd,
    builderBonusUsd,
    builderBonusTier,
    loyaltyPointsEarned,
    teamVolumeLp,
    l3VolumeLp,
    totalPartners,
    totalOrgLp,
    totalEstimatedUsd,
    totalEstimatedRub,
    achievedRank,
  };
}

export type LoyaltyTenureId = "m1_3" | "m4_12" | "m13_plus";

export interface BuyerSavingsInput {
  /** Number of standard 4Life bottles/formulas per month (1..6) */
  bottlesPerMonth: number;
  /** Loyalty program tenure stage in RF (10% -> 12% -> 15%) */
  loyaltyTenure: LoyaltyTenureId;
}

export interface BuyerSavingsResult {
  bottles: number;
  estimatedLp: number;
  retailPriceRub: number;
  wholesalePriceRub: number;
  wholesaleDiscountRub: number;
  loyaltyRatePercent: 0 | 10 | 12 | 15;
  loyaltyPointsBl: number;
  loyaltyValueRub: number;
  hasBonusProduct: boolean;
  bonusProductValueRub: number;
  totalMonthlyBenefitRub: number;
  tierLabel: string;
}

const AVG_BOTTLE_LP = 44; // e.g., Tri-Factor (40 LP) / Plus (55 LP) / Renuvo (42 LP) average
const AVG_BOTTLE_WHOLESALE_RUB = 5000;
const AVG_BOTTLE_RETAIL_RUB = 6670; // ~25% wholesale discount vs retail
const RUB_PER_LOYALTY_POINT = 115;
const BONUS_PRODUCT_VALUE_RUB = 4200; // Average wholesale value of monthly Bonus Product (3 800–4 500 ₽)

/**
 * Pure deterministic savings calculator for /how-to-buy (RF 2026 Loyalty rules):
 *  - 1 bottle (<50 LP): -25% wholesale via Partner ID 12299550 without registration
 *  - 2 bottles (>=50 LP): -25% + Loyalty Points cashback (10% mo 1-3 -> 12% mo 4-12 -> 15% mo 13+, cap 150 BL)
 *  - 3+ bottles (>=125 LP): -25% + Loyalty Points + Free Bonus Product of the Month (~4 200 ₽)
 */
export function calculateBuyerLoyaltySavings(input: BuyerSavingsInput): BuyerSavingsResult {
  const bottles = Math.min(6, Math.max(1, Math.round(clampNonNegative(input.bottlesPerMonth) || 1)));
  const estimatedLp = bottles * AVG_BOTTLE_LP;
  const wholesalePriceRub = bottles * AVG_BOTTLE_WHOLESALE_RUB;
  const retailPriceRub = bottles * AVG_BOTTLE_RETAIL_RUB;
  const wholesaleDiscountRub = retailPriceRub - wholesalePriceRub;

  const qualifiesLoyalty = estimatedLp >= 50;
  const loyaltyRatePercent: 0 | 10 | 12 | 15 = !qualifiesLoyalty
    ? 0
    : input.loyaltyTenure === "m13_plus"
      ? 15
      : input.loyaltyTenure === "m4_12"
        ? 12
        : 10;

  const loyaltyPointsBl = qualifiesLoyalty
    ? Math.min(LOYALTY_MONTHLY_CAP_BL, Math.round((estimatedLp * loyaltyRatePercent) / 100))
    : 0;
  const loyaltyValueRub = loyaltyPointsBl * RUB_PER_LOYALTY_POINT;

  const hasBonusProduct = estimatedLp >= 125;
  const bonusProductValueRub = hasBonusProduct ? BONUS_PRODUCT_VALUE_RUB : 0;

  const totalMonthlyBenefitRub = wholesaleDiscountRub + loyaltyValueRub + bonusProductValueRub;

  const tierLabel = hasBonusProduct
    ? "Максимум: −25% + Баллы Лояльности + Продукт Месяца в подарок"
    : qualifiesLoyalty
      ? "Выгодный курс: −25% + накопительные Баллы Лояльности"
      : "Старт без регистрации: партнёрская цена −25% по ID 12299550";

  return {
    bottles,
    estimatedLp,
    retailPriceRub,
    wholesalePriceRub,
    wholesaleDiscountRub,
    loyaltyRatePercent,
    loyaltyPointsBl,
    loyaltyValueRub,
    hasBonusProduct,
    bonusProductValueRub,
    totalMonthlyBenefitRub,
    tierLabel,
  };
}
```

## FILE: `PROJECT_TREE_AND_CATALOG_INDEX.md`

```md
# PROJECT TREE & CATALOG INDEX (AUTO-SYNCED)

Synced: 2026-12-09T04:03:02.056Z

## Docs (6)
- docs/4LIFE_EDITORIAL_COPYWRITING_2026.md
- docs/4LIFE_RF_EAEU_2026_MASTER_KNOWLEDGE_BASE.md
- docs/AWWWARDS_2026_ENGINEERING_ARSENAL.md
- docs/AWWWARDS_CREATIVE_DIRECTION_BUSHIDO.md
- docs/MEDIA_SPEC_2026.md
- docs/README.md

## Public (5)
- public/favicon.svg
- public/images/backgrounds/obsidian-grain-256.png
- public/images/brand/4life-logo-light.svg
- public/robots.txt
- public/sitemap.xml

## Source Files (214)
- src/App.tsx
- src/animations/headerAnimations.ts
- src/components/RouteChangeHandler.tsx
- src/components/debug/DevDebugPanels.tsx
- src/components/debug/EffectsDebugMobile.module.css
- src/components/debug/EffectsDebugMobile.tsx
- src/components/debug/EffectsDebugPanel.module.css
- src/components/debug/EffectsDebugPanel.tsx
- src/components/debug/PerformanceDebug.module.css
- src/components/debug/PerformanceDebug.tsx
- src/components/debug/PerformanceDebugMobile.module.css
- src/components/debug/PerformanceDebugMobile.tsx
- src/components/debug/README.md
- src/components/debug/index.ts
- src/components/effects/BiotechBackground.tsx
- src/components/effects/SectionFluidEffect.tsx
- src/components/effects/TextShineEffect.tsx
- src/components/effects/index.ts
- src/components/index.ts
- src/components/layout/Footer.css
- src/components/layout/Footer.tsx
- src/components/layout/Header.tsx
- src/components/layout/Layout.tsx
- src/components/layout/TheodoreMenu/README.md
- src/components/layout/TheodoreMenu/index.tsx
- src/components/layout/TheodoreMenu/style.css
- src/components/layout/index.ts
- src/components/sections/About/DocumentaryFilmReel.tsx
- src/components/sections/About/ImmuneBioFieldCanvas.tsx
- src/components/sections/FinalCTASection/BiophysicalHorizonCanvas.tsx
- src/components/sections/FinalCTASection/FinalCTASection.tsx
- src/components/sections/FinalCTASection/index.ts
- src/components/sections/HomeHero/BioFieldCanvas.tsx
- src/components/sections/HomeHero/HomeHeroSection.tsx
- src/components/sections/HowToBuy/InteractiveRouteStage.tsx
- src/components/sections/MorphingVideoSection/components/Grid3D.tsx
- src/components/sections/MorphingVideoSection/components/Grid3DCanvas.tsx
- src/components/sections/MorphingVideoSection/components/VideoBlock.tsx
- src/components/sections/MorphingVideoSection/components/VideoModal.tsx
- src/components/sections/MorphingVideoSection/components/grid3dMath.test.ts
- src/components/sections/MorphingVideoSection/components/grid3dMath.ts
- src/components/sections/MorphingVideoSection/config.ts
- src/components/sections/MorphingVideoSection/grid3dAssets.ts
- src/components/sections/MorphingVideoSection/index.tsx
- src/components/sections/Partnership/GrowthModelSimulator.tsx
- src/components/sections/PartnershipSection/EngravedExitMonolith.tsx
- src/components/sections/PartnershipSection/PartnershipSection.tsx
- src/components/sections/PartnershipSection/SwissPillarLedger.tsx
- src/components/sections/PartnershipSection/ZoomManifestoHeader.tsx
- src/components/sections/PartnershipSection/ZoomParallaxPortal.tsx
- src/components/sections/PartnershipSection/ZoomPortalWebGLStage.tsx
- src/components/sections/PartnershipSection/constants.ts
- src/components/sections/PartnershipSection/index.ts
- src/components/sections/PartnershipSection/ui/ChapterNav.tsx
- src/components/sections/PartnershipSection/zoom-portal.css
- src/components/sections/PartnershipSection/zoomPortalData.ts
- src/components/sections/PartnershipSection/zoomPortalUtils.test.ts
- src/components/sections/PartnershipSection/zoomPortalUtils.ts
- src/components/sections/ProductsCatalog/ProductsFAQ.tsx
- src/components/sections/ProductsCatalog/ProductsGrid.tsx
- src/components/sections/ProductsCatalog/ProductsHero.tsx
- src/components/sections/ProductsCatalog/SynergyAtelier.tsx
- src/components/sections/ProductsCatalog/index.ts
- src/components/sections/index.ts
- src/components/transitions/PageEntrance.tsx
- src/components/transitions/PopTransitionOverlay.tsx
- src/components/transitions/WaveTransition.tsx
- src/components/transitions/waveTransitionConfig.test.ts
- src/components/transitions/waveTransitionConfig.ts
- src/components/ui/AtmosphericBackdrop.tsx
- src/components/ui/Button.tsx
- src/components/ui/CustomCursor.tsx
- src/components/ui/CustomScrollbar.tsx
- src/components/ui/DynamicLogo.tsx
- src/components/ui/ErrorBoundary.tsx
- src/components/ui/FAQItem/FAQItem.tsx
- src/components/ui/FAQItem/index.ts
- src/components/ui/HamburgerButton.tsx
- src/components/ui/ImmersiveProductShowcase.tsx
- src/components/ui/KineticHeading.tsx
- src/components/ui/LpInfoPopover.tsx
- src/components/ui/OpticalSurface.tsx
- src/components/ui/OrganicDissolveText.tsx
- src/components/ui/ParallaxImage.tsx
- src/components/ui/ParallaxSection.tsx
- src/components/ui/ProductDetailModal/components/ContentPanel.tsx
- src/components/ui/ProductDetailModal/components/DragHandle.tsx
- src/components/ui/ProductDetailModal/components/IngredientsMatrix.tsx
- src/components/ui/ProductDetailModal/components/MediaGallery.tsx
- src/components/ui/ProductDetailModal/components/MediaSlide.tsx
- src/components/ui/ProductDetailModal/hooks.ts
- src/components/ui/ProductDetailModal/index.tsx
- src/components/ui/ProductDetailModal/types.ts
- src/components/ui/ProductDetailModal/utils.ts
- src/components/ui/ProductListIcon.tsx
- src/components/ui/ProductListModal.tsx
- src/components/ui/SciFiCloseButton.tsx
- src/components/ui/ScrollNumber/ScrollNumber.tsx
- src/components/ui/ScrollNumber/index.ts
- src/components/ui/ScrollTextReveal/ScrollTextReveal.tsx
- src/components/ui/ScrollTextReveal/ScrollTextReveal.types.ts
- src/components/ui/ScrollTextReveal/ScrollTextReveal.utils.ts
- src/components/ui/ScrollTextReveal/index.ts
- src/components/ui/ScrollToTopButton.tsx
- src/components/ui/SmoothModalScroll.tsx
- src/components/ui/SoundWaveToggle.tsx
- src/components/ui/SyncedScrollTextReveal.tsx
- src/components/ui/index.ts
- src/components/ui/tubelight-navbar.tsx
- src/context/FluidContext.helpers.tsx
- src/context/FluidContext.types.ts
- src/context/FluidProvider.tsx
- src/context/ProductListContext.helpers.tsx
- src/context/ProductListProvider.tsx
- src/context/ProductListUtils.tsx
- src/context/TransitionProvider.tsx
- src/context/index.ts
- src/data/ingredientsData.ts
- src/data/productsData.test.ts
- src/data/productsData.ts
- src/hooks/index.ts
- src/hooks/useEffectsDebug.ts
- src/hooks/useFluid.ts
- src/hooks/useIsMobile.ts
- src/hooks/useMediaQuery.ts
- src/hooks/useNativeScroll.ts
- src/hooks/useParallaxLenis.ts
- src/hooks/usePerformanceTier.ts
- src/hooks/useProductList.ts
- src/hooks/useTheodoreMenu.ts
- src/lib/lenis.ts
- src/lib/lenis.types.ts
- src/lib/rafLoop.ts
- src/lib/webgl-fluid/color.ts
- src/lib/webgl-fluid/config.ts
- src/lib/webgl-fluid/index.ts
- src/lib/webgl-fluid/material.ts
- src/lib/webgl-fluid/pointer.test.ts
- src/lib/webgl-fluid/pointer.ts
- src/lib/webgl-fluid/program.ts
- src/lib/webgl-fluid/programs.ts
- src/lib/webgl-fluid/screenshot.ts
- src/lib/webgl-fluid/shader.ts
- src/lib/webgl-fluid/shaders.ts
- src/lib/webgl-fluid/simulation.ts
- src/lib/webgl-fluid/texture.ts
- src/lib/webgl-fluid/types.ts
- src/main.tsx
- src/pages/AboutMePage.tsx
- src/pages/AboutPage.tsx
- src/pages/ContactPage.tsx
- src/pages/HomePage.tsx
- src/pages/HowToBuyPage.tsx
- src/pages/PartnershipPage.tsx
- src/pages/ProductsPage.tsx
- src/pages/TestSandboxPage.tsx
- src/seo/SEO.tsx
- src/site-config/site.ts
- src/styles/DESIGN_SYSTEM.md
- src/styles/base/animations.css
- src/styles/base/base.css
- src/styles/base/fixes.css
- src/styles/base/modern-design.css
- src/styles/base/typography.css
- src/styles/base/utilities.css
- src/styles/components/morphing-video.css
- src/styles/components/product-detail-modal.css
- src/styles/components/spatial-sections.css
- src/styles/globals.css
- src/styles/header-premium.css
- src/styles/image-rendering.css
- src/styles/pages/products-page.css
- src/types/Product.ts
- src/types/external-modules.d.ts
- src/utils/audioDucking.test.ts
- src/utils/audioDucking.ts
- src/utils/catalogHelpers.test.ts
- src/utils/catalogHelpers.ts
- src/utils/coldBootWarmup.test.ts
- src/utils/coldBootWarmup.ts
- src/utils/coldBootWarmupCore.ts
- src/utils/devicePerformance/README.md
- src/utils/devicePerformance/devicePerformance.test.ts
- src/utils/devicePerformance/devicePerformance.ts
- src/utils/documentGeometry.test.ts
- src/utils/documentGeometry.ts
- src/utils/effectsDebug/README.md
- src/utils/effectsDebug/effectsDebugStore.ts
- src/utils/effectsDebug/index.ts
- src/utils/homeExperienceData.test.ts
- src/utils/homeExperienceData.ts
- src/utils/homeWarmupBarrier.test.ts
- src/utils/homeWarmupBarrier.ts
- src/utils/icons.tsx
- src/utils/navigationUtils.ts
- src/utils/officeHours.ts
- src/utils/organicDissolveMath.test.ts
- src/utils/organicDissolveMath.ts
- src/utils/parallaxMath.test.ts
- src/utils/parallaxMath.ts
- src/utils/partnershipEconomics.test.ts
- src/utils/partnershipEconomics.ts
- src/utils/qrCodeSvg.ts
- src/utils/routeChunkPreloader.ts
- src/utils/scrollLock.test.ts
- src/utils/scrollLock.ts
- src/utils/scrollLockCore.ts
- src/utils/soundWavePhysics.test.ts
- src/utils/soundWavePhysics.ts
- src/utils/spatialPortalMath.test.ts
- src/utils/spatialPortalMath.ts
- src/utils/telegramVaporize.test.ts
- src/utils/telegramVaporize.ts
- src/vite-env.d.ts

## Assets (78)
- src/assets/audio/backgroundSound.mp3
- src/assets/images/MobileMenu/1.jpg
- src/assets/images/MobileMenu/2.jpg
- src/assets/images/MobileMenu/3.jpg
- src/assets/images/MobileMenu/4.jpg
- src/assets/images/MobileMenu/5.jpg
- src/assets/images/MobileMenu/6.jpg
- src/assets/images/MobileMenu/7.jpg
- src/assets/images/MobileMenu/8.jpg
- src/assets/images/MobileMenu/9.jpg
- src/assets/images/about_founders_archive_1795234148081.jpg
- src/assets/images/backgrounds/HomePage/5.jpg
- src/assets/images/backgrounds/HomePage/bg-hero-Mobile.webp
- src/assets/images/backgrounds/HomePage/bg-hero-PC.webp
- src/assets/images/backgrounds/HomePage/s3-earth-horizon-mobile.webp
- src/assets/images/backgrounds/HomePage/s3-earth-horizon-pc.webp
- src/assets/images/biotech_immune_caustics_1795234146065.jpg
- src/assets/images/brand/4life-logo-light.svg
- src/assets/images/cellular_macro_obsidian_1795192950822.jpg
- src/assets/images/grid3d/1.jpg
- src/assets/images/grid3d/18.jpg
- src/assets/images/grid3d/19.jpg
- src/assets/images/grid3d/2.jpg
- src/assets/images/grid3d/20.jpg
- src/assets/images/grid3d/3.jpg
- src/assets/images/grid3d/4.jpg
- src/assets/images/grid3d/5.jpg
- src/assets/images/grid3d/6.jpg
- src/assets/images/grid3d/7.jpg
- src/assets/images/grid3d/8.jpg
- src/assets/images/grid3d/9.jpg
- src/assets/images/htb-hero-moscow-rc67.webp
- src/assets/images/htb-supply-chain-vault.webp
- src/assets/images/ingredient_hpmc_capsule_1795916229535.jpg
- src/assets/images/ingredient_ultrafactor_colostrum_1795916225507.jpg
- src/assets/images/mentor_editorial_atmosphere_1795192951045.jpg
- src/assets/images/moscow_rc67_concierge_1795234146619.jpg
- src/assets/images/part-hero-gold-horizon.webp
- src/assets/images/part-ranks-monolith.webp
- src/assets/images/part-streams-atrium.webp
- src/assets/images/partnership-s4/s4-gold-silk-backdrop.webp
- src/assets/images/partnership-s4/s4-portal-center.webp
- src/assets/images/partnership-s4/s4-tile-01.webp
- src/assets/images/partnership-s4/s4-tile-02.webp
- src/assets/images/partnership-s4/s4-tile-03.webp
- src/assets/images/products/bellevie.webp
- src/assets/images/products/burn.webp
- src/assets/images/products/cardio.webp
- src/assets/images/products/collagen.webp
- src/assets/images/products/energy-go-stix.webp
- src/assets/images/products/glucoach.webp
- src/assets/images/products/pre-o-biotics.webp
- src/assets/images/products/protf-chocolate.webp
- src/assets/images/products/protf-vanilla.webp
- src/assets/images/products/recall.webp
- src/assets/images/products/renuvo.webp
- src/assets/images/products/riovida-burst.webp
- src/assets/images/products/super-detox.webp
- src/assets/images/products/tf-classic.webp
- src/assets/images/products/tf-plus.webp
- src/assets/images/products/tf-trifactor.webp
- src/assets/images/products/transform-men.webp
- src/assets/images/products_hero_obsidian_lab_1795409513409.jpg
- src/assets/images/showcase_immune_optics_1795221771793.jpg
- src/assets/images/synergy_molecular_atelier_1795409513088.jpg
- src/assets/images/tf_classic_macro_colostrum_1795916224720.jpg
- src/assets/images/tf_classic_ritual_capsules_1795916224382.jpg
- src/assets/images/timeline_1949_discovery_1795226255218.jpg
- src/assets/images/timeline_1998_synthesis_1795226256402.jpg
- src/assets/images/timeline_modern_craft_1795226256403.jpg
- src/assets/images/utah_cgmp_laboratory_1795192951687.jpg
- src/assets/images/video_chapter_quality_1795221773477.jpg
- src/assets/images/video_chapter_science_1795221772449.jpg
- src/assets/images/video_chapter_vitality_1795221772807.jpg
- src/assets/mediaAssets.ts
- src/assets/videos/bg-video-products-page.mp4
- src/assets/videos/why-4life-poster.webp
- src/assets/videos/why-4life-transfer-factor.webm
```

================================================================================
# SECTION: 06-gold-standard-reference
================================================================================

## FILE: `src/components/sections/PartnershipSection/PartnershipSection.tsx`

```tsx
/**
 * @module src/components/sections/PartnershipSection/PartnershipSection.tsx
 * @description Master 6-Bucket Orchestrator for Section 4 («Editorial Gold Zoom-Parallax Portal»).
 * Architecture:
 * - Act I (`ZoomManifestoHeader`): Open Swiss manifesto over static pre-rendered `.webp` gold silk (0 WebGL).
 * - Act II (`ZoomParallaxPortal`): 2D Frontal Anti-Blur Zoom-Parallax Portal (`gsap` / `css-native` 120Hz / `static-editorial`).
 * - Act III (`SwissPillarLedger` + `EngravedExitMonolith`): Unboxed 3-column Swiss ledger + zero-cyan gold exit
 *   monolith over a shared static `.webp` gold silk atmosphere (zero flat-black Paint void, 0 WebGL).
 */

import { useDeviceProfile, useMediaQuery } from "@/hooks";
import { type DeviceProfile } from "@/hooks/usePerformanceTier";
import React, { memo, useMemo } from "react";
import EngravedExitMonolith from "./EngravedExitMonolith";
import SwissPillarLedger from "./SwissPillarLedger";
import ZoomManifestoHeader from "./ZoomManifestoHeader";
import ZoomParallaxPortal from "./ZoomParallaxPortal";
import { ACT_SILK_BACKDROP_SRC } from "./zoomPortalData";
import "./zoom-portal.css";

export const PartnershipSection: React.FC = () => {
  const rawProfile = useDeviceProfile();
  const isCompactViewport = useMediaQuery("(max-width: 1023px)");

  const effectiveProfile = useMemo<DeviceProfile>(() => {
    if (rawProfile.inputClass === "touch" || !isCompactViewport) return rawProfile;
    return {
      ...rawProfile,
      inputClass: "touch",
      bucket: `touch-${rawProfile.tier}` as DeviceProfile["bucket"],
      canHover: false,
      maxCanvasDpr:
        rawProfile.tier === "low"
          ? 0
          : rawProfile.tier === "high"
            ? Math.min(rawProfile.pixelRatio, 1.5)
            : 1,
    };
  }, [rawProfile, isCompactViewport]);

  return (
    <section
      id="partnership"
      data-s4-bucket={effectiveProfile.bucket}
      aria-label="Партнёрство 4Life в России и Евразии"
      className="relative overflow-x-clip bg-[#03050a] text-[#F0EDE8]"
    >
      {/* Act I — Open Swiss Exhale Manifesto over Static Obsidian-Gold Silk */}
      <ZoomManifestoHeader profile={effectiveProfile} />

      {/* Act II — Signature 2D Frontal Anti-Blur Zoom-Parallax Portal (0 WebGL, 120Hz native on Touch/Low) */}
      <ZoomParallaxPortal profile={effectiveProfile} />

      {/* Act III — Shared Static Obsidian-Gold Silk Chamber: 3-Pillar Swiss Ledger + Engraved Exit Monolith */}
      <div className="relative overflow-x-clip bg-[#03050a]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <img
            src={ACT_SILK_BACKDROP_SRC}
            alt=""
            width={1600}
            height={900}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-center opacity-45"
          />
          <div
            className="absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage:
                "radial-gradient(rgba(201, 166, 89, 0.34) 1px, transparent 1px)",
              backgroundSize: "34px 34px",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 84% 72% at 50% 48%, rgba(3,5,10,0.42) 0%, rgba(3,5,10,0.88) 100%), linear-gradient(180deg, #03050a 0%, rgba(3,5,10,0.22) 18%, rgba(3,5,10,0.22) 82%, #03050a 100%)",
            }}
          />
        </div>

        <SwissPillarLedger profile={effectiveProfile} />
        <EngravedExitMonolith profile={effectiveProfile} />
      </div>
    </section>
  );
};

export default memo(PartnershipSection);
```

## FILE: `src/components/sections/PartnershipSection/zoom-portal.css`

```css
/**
 * @module src/components/sections/PartnershipSection/zoom-portal.css
 * @description Strictly scoped Baseline Dec 2026 GPU Compositor rules for Section 4
 * («Editorial Gold Zoom-Parallax Portal»). Zero global selectors. Zero WebGL dependencies.
 */

/* ── 1. Sticky Zoom Track Heights (cinematic slow-motion travel, vh fallback + svh precision) ── */
.s4-zoom-track[data-track-density="high"] {
  height: 360vh;
  height: 360svh;
}

.s4-zoom-track[data-track-density="medium"] {
  height: 320vh;
  height: 320svh;
}

.s4-zoom-track[data-track-density="mobile"] {
  height: 225vh;
  height: 225svh;
}

.s4-zoom-sticky {
  height: 100vh;
  height: 100svh;
}

.s4-zoom-layer {
  transform-origin: center center;
}

/* Promote composited layers strictly on desktop High/Med GSAP mode; keep desktop-low & touch-low at minimal idle VRAM */
.s4-zoom-track[data-zoom-mode="gsap"]:not([data-tier="low"]) .s4-zoom-layer {
  will-change: transform;
}

/* ── 2. Pure Champagne-Gold CTA Polish (on top of native Button variant="gold", 0% Cyan) ── */
.s4-zp-gold-cta-btn {
  box-shadow:
    inset 0 0 0 1px rgba(201, 166, 89, 0.56),
    inset 0 1px 0 rgba(240, 237, 232, 0.22),
    0 14px 38px rgba(0, 0, 0, 0.6);
}

@media (hover: hover) and (pointer: fine) {
  .s4-zp-gold-cta-btn:hover {
    box-shadow:
      inset 0 0 0 1px rgba(232, 211, 158, 0.88),
      inset 0 1px 0 rgba(240, 237, 232, 0.34),
      0 18px 46px rgba(185, 151, 74, 0.24);
  }
}

/* ── 3. Hardware CSS Grid 0fr -> 1fr Disclosure Accordion ── */
.s4-zp-grid-accordion {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition:
    grid-template-rows 360ms cubic-bezier(0.16, 1, 0.3, 1),
    opacity 280ms ease;
}

.s4-zp-grid-accordion[data-open="true"] {
  grid-template-rows: 1fr;
  opacity: 1;
}

/* ── 4. Native CSS linear() Physical Springs & Instant Touch-Low Feedback ── */
.s4-zp-spring-btn {
  transform: translate3d(0, 0, 0);
  transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
  transition: transform 0.52s linear(
    0, 0.009, 0.035 2.1%, 0.141, 0.281 6.7%, 0.723 12.9%, 0.938 16.7%,
    1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%,
    1.129 32.8%, 1.051 39.6%, 1.017 43.1%, 0.991, 0.977 51%, 0.974 53.8%,
    0.975 57.1%, 0.997 69.8%, 1.003 76.9%, 1.004 83.8%, 1
  );
}

.s4-zp-spring-btn:active {
  transform: scale3d(0.96, 0.96, 1);
}

.s4-zp-low-tap-btn {
  transform: translate3d(0, 0, 0);
  transition: transform 140ms cubic-bezier(0.16, 1, 0.3, 1);
}

.s4-zp-low-tap-btn:active {
  transform: scale3d(0.97, 0.97, 1);
}

/* ── 5. Touch-Low Lightweight IntersectionObserver Entrance ── */
.s4-zp-low-enter {
  opacity: 0;
  transform: translate3d(0, 14px, 0);
  transition:
    opacity 360ms cubic-bezier(0.16, 1, 0.3, 1),
    transform 360ms cubic-bezier(0.16, 1, 0.3, 1);
}

.s4-zp-low-enter.is-visible {
  opacity: 1;
  transform: translate3d(0, 0, 0);
}

/* ── 6. Top-Level Keyframes for GPU Compositor Scroll-Driven Animations ── */
@keyframes s4-zp-tile-dive {
  from {
    transform: scale3d(var(--zp-start-scale, 0.5), var(--zp-start-scale, 0.5), 1);
  }
  to {
    transform: scale3d(var(--zp-end-scale, 1.01), var(--zp-end-scale, 1.01), 1);
  }
}

@keyframes s4-zp-bezel-fade {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}

@keyframes s4-zp-veil-reveal {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes s4-zp-progress-grow {
  from {
    transform: scaleX(0.06);
  }
  to {
    transform: scaleX(1);
  }
}

@keyframes s4-zp-clip-unveil {
  from {
    clip-path: inset(0% 0% 100% 0%);
    transform: translate3d(0, 22px, 0);
    opacity: 0.01;
  }
  to {
    clip-path: inset(0% 0% 0% 0%);
    transform: translate3d(0, 0, 0);
    opacity: 1;
  }
}

@keyframes s4-zp-meridian-kf {
  from {
    transform: scaleX(0.08);
  }
  to {
    transform: scaleX(1);
  }
}

@keyframes s4-zp-ledger-emerge {
  from {
    transform: translate3d(0, 20px, 0);
    opacity: 0.25;
  }
  to {
    transform: translate3d(0, 0, 0);
    opacity: 1;
  }
}

@keyframes s4-zp-engraved-emerge {
  from {
    transform: translate3d(0, 16px, 0);
    opacity: 0.32;
  }
  to {
    transform: translate3d(0, 0, 0);
    opacity: 1;
  }
}

/* ── 7. Baseline Dec 2026 GPU Compositor Scroll-Driven Animations (0 KB JS) ── */
/* Base states remain visible (opacity: 1) for legacy engines & prefers-reduced-motion. */
/* Firefox 159+ requires explicit non-zero duration (`1ms`) and timeline/range strictly AFTER `animation`. */
@media (prefers-reduced-motion: no-preference) {
  @supports (
    (animation-timeline: view()) and
    (animation-range: contain 0% contain 100%) and
    (view-timeline-name: --s4-zoom-track)
  ) {
    .s4-zoom-track[data-zoom-mode="css-native"] {
      view-timeline-name: --s4-zoom-track;
      view-timeline-axis: block;
    }

    .s4-zoom-track[data-zoom-mode="css-native"] .s4-zoom-layer {
      animation: s4-zp-tile-dive 1ms cubic-bezier(0.42, 0, 0.58, 1) both;
      animation-timeline: --s4-zoom-track;
      animation-range: contain 0% contain 100%;
    }

    .s4-zoom-track[data-zoom-mode="css-native"] .s4-portal-bezel {
      animation: s4-zp-bezel-fade 1ms linear both;
      animation-timeline: --s4-zoom-track;
      animation-range: contain 62% contain 87%;
    }

    .s4-zoom-track[data-zoom-mode="css-native"] .s4-portal-veil {
      animation: s4-zp-veil-reveal 1ms linear both;
      animation-timeline: --s4-zoom-track;
      animation-range: contain 70% contain 96%;
    }

    .s4-zoom-track[data-zoom-mode="css-native"] .s4-portal-progress-bar {
      animation: s4-zp-progress-grow 1ms linear both;
      animation-timeline: --s4-zoom-track;
      animation-range: contain 0% contain 100%;
    }
  }

  @supports (animation-timeline: view()) {
    .s4-zp-clip-reveal {
      animation: s4-zp-clip-unveil 1ms linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 28%;
    }

    .s4-zp-meridian-grow {
      animation: s4-zp-meridian-kf 1ms linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 42%;
    }

    .s4-zp-ledger-reveal {
      animation: s4-zp-ledger-emerge 1ms linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 24%;
    }

    .s4-zp-engraved-reveal {
      animation: s4-zp-engraved-emerge 1ms linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 34%;
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .s4-zp-spring-btn,
  .s4-zp-low-tap-btn,
  .s4-zp-grid-accordion,
  .s4-zp-low-enter {
    transition: none !important;
  }

  .s4-zp-low-enter {
    opacity: 1 !important;
    transform: none !important;
  }
}
```

## FILE: `src/components/sections/PartnershipSection/ZoomParallaxPortal.tsx`

```tsx
/**
 * @module src/components/sections/PartnershipSection/ZoomParallaxPortal.tsx
 * @description Act II of Section 4 — Editorial Gold 2D Frontal Zoom-Parallax Portal.
 * Implements anti-blur full-bleed center scaling (`0.25 -> 1.01` desktop / `0.42 -> 1.01` mobile),
 * 2x-rasterized satellite tiles (4 visual + 3 atmospheric typographic markers on desktop;
 * 3 visual + 2 typographic balanced 5-tile mosaic on portrait mobile), and 6-bucket adaptive parity:
 * - `desktop-high` / `desktop-medium`: Hybrid OGL WebGL2 (4 photo plates with analytic `fwidth()` SDF
 *   champagne-gold frames, render-on-scroll 0% idle GPU) + DOM/GSAP (3 obsidian typo monoliths) synced
 *   1:1 to fractional `lenis.animatedScroll`.
 * - `desktop-low`: 0 WebGL, 0 blur shadows, lightweight DOM/GSAP over CSS sticky (avoids Firefox
 *   `css-native` scale(0.5) text raster pixelation while staying locked at 60 FPS).
 * - `touch-high` / `touch-medium` / `touch-low`: 120Hz/60Hz native CSS `animation-timeline: view()`
 *   with restored crisp champagne-gold frames (0 JS scroll, 0 WebGL; `touch-low` strips heavy blur shadows).
 * - `static-editorial`: automatic fallback strictly for `prefers-reduced-motion`, `touch-low` + `Save-Data`,
 *   or legacy browsers lacking CSS Scroll-Driven Animations.
 */

import { useMediaQuery } from "@/hooks";
import { type DeviceProfile } from "@/hooks/usePerformanceTier";
import { lenis } from "@/lib/lenis";
import { type LenisScrollCallback } from "@/lib/lenis.types";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React, { lazy, memo, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  computeAntiBlurCssBox,
  shapePortalDiveProgress,
  STATIC_LOW_MEDIA,
  ZOOM_PORTAL_VEIL_COPY,
  ZOOM_TILES,
  type ZoomTileAsset,
} from "./zoomPortalData";
import type {
  ZoomPortalWebGLHandle,
  ZoomPortalWebGLTileEntry,
} from "./ZoomPortalWebGLStage";

const ZoomPortalWebGLStage = lazy(() => import("./ZoomPortalWebGLStage"));

gsap.registerPlugin(ScrollTrigger);

export type ZoomPortalMode = "gsap" | "css-native" | "static-editorial";

interface ZoomParallaxPortalProps {
  profile: DeviceProfile;
}

function detectCssScrollDrivenSupport(): boolean {
  if (
    typeof window === "undefined" ||
    typeof CSS === "undefined" ||
    typeof CSS.supports !== "function"
  ) {
    return false;
  }
  return (
    CSS.supports("animation-timeline", "view()") &&
    CSS.supports("animation-range", "contain 0% contain 100%") &&
    CSS.supports("view-timeline-name", "--s4-zoom-track")
  );
}

/**
 * Curated Static Editorial Spread for `touch-low`, `prefers-reduced-motion`,
 * and legacy engines (iOS 17–18 / Firefox ESR) lacking CSS Scroll-Driven Animations.
 * Zero sticky tracks, zero `will-change`, locked 60 FPS.
 */
const StaticEditorialSpread: React.FC<{ reducedMotion: boolean }> = memo(({ reducedMotion }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<boolean>(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return undefined;
    }
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion]);

  return (
    <div
      ref={rootRef}
      data-testid="s4-zoom-static-editorial"
      className={`mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-8 sm:py-12 space-y-4 sm:space-y-5 ${
        reducedMotion ? "" : `s4-zp-low-enter ${visible ? "is-visible" : ""}`
      }`}
    >
      {/* Primary Architectural Portal Frame with Embedded Manifesto */}
      <div className="relative aspect-[16/10] sm:aspect-[21/9] w-full overflow-hidden rounded-[1.5rem] border border-[#C9A659]/30 bg-[#050811]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px"
          style={{
            backgroundImage:
              "linear-gradient(90deg, transparent 8%, rgba(232,211,158,0.75) 50%, transparent 92%)",
          }}
        />
        <img
          src={STATIC_LOW_MEDIA.heroSrc}
          alt={STATIC_LOW_MEDIA.heroAlt}
          width={STATIC_LOW_MEDIA.heroWidth}
          height={STATIC_LOW_MEDIA.heroHeight}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(3,5,10,0.22) 0%, rgba(3,5,10,0.48) 54%, rgba(3,5,10,0.92) 100%)",
          }}
        />
        <div className="absolute inset-x-5 sm:inset-x-8 bottom-5 sm:bottom-8 z-20 max-w-2xl space-y-2">
          <span className="block typography-mono text-[10px] sm:text-[10.5px] uppercase tracking-[0.18em] text-[#C9A659]">
            {ZOOM_PORTAL_VEIL_COPY.eyebrow}
          </span>
          <p className="font-sans text-xl sm:text-3xl font-semibold text-[#F0EDE8] leading-[1.15] tracking-[-0.022em] text-balance">
            {ZOOM_PORTAL_VEIL_COPY.headline}
          </p>
        </div>
      </div>

      {/* Curated 2-Column Asymmetric Companion Frames */}
      <div className="grid grid-cols-12 gap-3.5 sm:gap-5">
        <div className="col-span-7 relative aspect-[4/3] overflow-hidden rounded-[1.25rem] border border-white/[0.1] bg-[#050811]">
          <img
            src={STATIC_LOW_MEDIA.secondary1Src}
            alt={STATIC_LOW_MEDIA.secondary1Alt}
            width={STATIC_LOW_MEDIA.tileWidth}
            height={STATIC_LOW_MEDIA.tileHeight}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(180deg, transparent 45%, rgba(3,5,10,0.72) 100%)",
            }}
          />
        </div>

        <div className="col-span-5 relative aspect-[4/3] sm:aspect-auto overflow-hidden rounded-[1.25rem] border border-[#C9A659]/24 bg-[#060a14] p-4 sm:p-6 flex flex-col justify-between">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px"
            style={{
              backgroundImage:
                "linear-gradient(90deg, transparent 10%, rgba(201,166,89,0.68) 50%, transparent 90%)",
            }}
          />
          <span className="typography-mono text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.18em] text-[#C9A659]">
            04 · Глава
          </span>
          <div className="space-y-1">
            <span className="block font-sans text-2xl sm:text-4xl font-light tracking-[-0.04em] text-[#F0EDE8] tabular-nums">
              1998
            </span>
            <span className="block typography-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.14em] text-slate-400">
              РФ · ЕАЭС
            </span>
          </div>
        </div>
      </div>
    </div>
  );
});

StaticEditorialSpread.displayName = "StaticEditorialSpread";

const ZoomParallaxPortal: React.FC<ZoomParallaxPortalProps> = ({ profile }) => {
  const isPortraitMobile = useMediaQuery("(max-width: 767px)");
  const [supportsCssSDA] = useState<boolean>(() => detectCssScrollDrivenSupport());

  const isSaveData = useMemo(() => {
    if (typeof navigator === "undefined") return false;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    return Boolean(nav.connection?.saveData);
  }, []);

  const isTouchBucket = profile.inputClass === "touch" || isPortraitMobile;
  const isLow = profile.tier === "low";

  const zoomMode: ZoomPortalMode = useMemo(() => {
    if (profile.prefersReducedMotion) {
      return "static-editorial";
    }
    if (!isTouchBucket) {
      return "gsap";
    }
    if (isLow && isSaveData) {
      return "static-editorial";
    }
    return supportsCssSDA ? "css-native" : "static-editorial";
  }, [profile.prefersReducedMotion, isTouchBucket, isLow, isSaveData, supportsCssSDA]);

  const useWebGLPhotos = !isTouchBucket && !isLow && zoomMode === "gsap";
  const webglSsaaDpr = profile.bucket === "desktop-high" ? 2.0 : 1.5;

  const activeTiles = useMemo<
    readonly {
      readonly tile: ZoomTileAsset;
      readonly box: ReturnType<typeof computeAntiBlurCssBox>;
    }[]
  >(() => {
    const filtered: {
      tile: ZoomTileAsset;
      box: ReturnType<typeof computeAntiBlurCssBox>;
    }[] = [];
    for (const tile of ZOOM_TILES) {
      const placement = isPortraitMobile ? tile.mobile : tile.desktop;
      if (!placement) continue;
      filtered.push({
        tile,
        box: computeAntiBlurCssBox(placement),
      });
    }
    return filtered;
  }, [isPortraitMobile]);

  const webglTiles = useMemo<readonly ZoomPortalWebGLTileEntry[]>(
    () => activeTiles,
    [activeTiles],
  );

  const trackRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const veilRef = useRef<HTMLDivElement>(null);
  const centerBezelRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const webglRef = useRef<ZoomPortalWebGLHandle>(null);
  const progressRef = useRef<number>(0);

  const [isNearForWebGL, setIsNearForWebGL] = useState(false);
  const [isWebGLReady, setIsWebGLReady] = useState(false);
  const isWebGLActiveRef = useRef(false);
  isWebGLActiveRef.current = useWebGLPhotos && isWebGLReady;

  const handleWebGLReadyChange = useCallback((ready: boolean) => {
    setIsWebGLReady(ready);
  }, []);

  useEffect(() => {
    if (!useWebGLPhotos) {
      setIsNearForWebGL(false);
      setIsWebGLReady(false);
      return undefined;
    }

    // Mount event-driven OGL WebGL2 stage (0.0% idle GPU) immediately under the preloader
    // instead of firing a mid-scroll IntersectionObserver right on top of Section 3 (`#products`).
    // This completely eliminates the 70-80ms D3D11 WebGL2 context + HLSL compile jank at Section 3.
    let cancelled = false;
    const rafId = requestAnimationFrame(() => {
      if (!cancelled) setIsNearForWebGL(true);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [useWebGLPhotos]);

  // Desktop High / Medium / Low: subpixel Lenis animatedScroll -> synchronous GSAP + OGL draw
  // (eliminates integer window.scrollY ticks on Lenis's lerp: 0.07 tail & keeps OGL + DOM locked with 0 frames drift).
  useLayoutEffect(() => {
    if (zoomMode !== "gsap") return undefined;
    const track = trackRef.current;
    if (!track) return undefined;

    let handleLenisScroll: LenisScrollCallback | null = null;

    const ctx = gsap.context(() => {
      const domTl = gsap.timeline({ paused: true });
      const overlayTl = gsap.timeline({ paused: true });

      activeTiles.forEach((entry, idx) => {
        const layerEl = layerRefs.current[idx];
        if (!layerEl) return;
        domTl.fromTo(
          layerEl,
          { scale: entry.box.startScale, force3D: true },
          { scale: entry.box.endScale, ease: "none", force3D: true, duration: 1 },
          0,
        );
      });

      // Fade central golden viewfinder bezel out gently as center approaches full-bleed
      if (centerBezelRef.current) {
        overlayTl.fromTo(
          centerBezelRef.current,
          { opacity: 1 },
          { opacity: 0, ease: "none", duration: 0.25 },
          0.62,
        );
      }

      // Reveal static 1.0x obsidian veil & bridge manifesto in the final third of the dive
      if (veilRef.current) {
        overlayTl.fromTo(
          veilRef.current,
          { opacity: 0 },
          { opacity: 1, ease: "none", duration: 0.26 },
          0.7,
        );
      }

      if (progressBarRef.current) {
        overlayTl.fromTo(
          progressBarRef.current,
          { scaleX: 0.06, force3D: true },
          { scaleX: 1, ease: "none", force3D: true, duration: 1 },
          0,
        );
      }

      let lastRawProgress = -1;

      const syncFromScroll = (stInstance: ScrollTrigger, rawY: number, force = false) => {
        const span = stInstance.end - stInstance.start;
        const rawProgress =
          span > 0 ? Math.min(1, Math.max(0, (rawY - stInstance.start) / span)) : 0;
        if (force || Math.abs(rawProgress - lastRawProgress) > 1e-6) {
          lastRawProgress = rawProgress;
          const shapedProgress = shapePortalDiveProgress(rawProgress);
          progressRef.current = shapedProgress;
          overlayTl.progress(shapedProgress);
          // Skip scrubbing the 7 visibility:hidden DOM layers while unified OGL WebGL2 owns rendering
          if (!isWebGLActiveRef.current) {
            domTl.progress(shapedProgress);
          }
          webglRef.current?.setProgress(shapedProgress);
        }
      };

      const readSubpixelScrollY = (stInstance: ScrollTrigger): number => {
        if (lenis && typeof lenis.animatedScroll === "number") {
          return lenis.animatedScroll;
        }
        return stInstance.scroll();
      };

      // ScrollTrigger stays authoritative for st.start / st.end across pins, resizes & route restores
      const st = ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        invalidateOnRefresh: true,
        onRefresh: (self) => {
          syncFromScroll(self, readSubpixelScrollY(self), true);
        },
        onUpdate: (self) => {
          if (!lenis) {
            syncFromScroll(self, self.scroll());
          }
        },
      });

      syncFromScroll(st, readSubpixelScrollY(st), true);

      if (lenis) {
        handleLenisScroll = (scrollInfo) => {
          const rawY =
            typeof scrollInfo.animatedScroll === "number"
              ? scrollInfo.animatedScroll
              : scrollInfo.scroll;
          syncFromScroll(st, rawY);
        };
        lenis.on("scroll", handleLenisScroll);
      }
    }, track);

    return () => {
      if (lenis && handleLenisScroll) {
        lenis.off("scroll", handleLenisScroll);
      }
      ctx.revert();
    };
  }, [zoomMode, activeTiles]);

  if (zoomMode === "static-editorial") {
    return <StaticEditorialSpread reducedMotion={profile.prefersReducedMotion} />;
  }

  const isWebGLActive = useWebGLPhotos && isNearForWebGL && isWebGLReady;
  const trackDensity = isPortraitMobile
    ? "mobile"
    : profile.bucket === "desktop-high"
      ? "high"
      : "medium";

  return (
    <div
      ref={trackRef}
      data-testid="s4-zoom-track"
      data-zoom-mode={zoomMode}
      data-tier={profile.tier}
      data-webgl-photos={isWebGLActive ? "active" : "off"}
      data-track-density={trackDensity}
      className="s4-zoom-track relative w-full bg-[#03050a]"
    >
      <div className="s4-zoom-sticky sticky top-0 w-full overflow-clip bg-[#03050a]">
        {/* Restrained Radial Studio Warmth Behind Initial Mosaic */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 62% 52% at 50% 50%, rgba(201,166,89,0.09) 0%, rgba(22,68,248,0.03) 48%, transparent 74%)",
          }}
        />

        {/* Desktop High & Medium: Lazy Event-Driven OGL WebGL2 Stage (ALL 7 mipmapped tiles + Linear-RGB SDF gold frames, 2x/1.5x SSAA, 0% Idle GPU) */}
        {useWebGLPhotos && isNearForWebGL && (
          <Suspense fallback={null}>
            <ZoomPortalWebGLStage
              ref={webglRef}
              tiles={webglTiles}
              ssaaDpr={webglSsaaDpr}
              initialProgressRef={progressRef}
              onReadyChange={handleWebGLReadyChange}
            />
          </Suspense>
        )}

        {/* Semantic accessibility copy when all 7 tiles are rendered via WebGL2 mipmapped textures */}
        {isWebGLActive && (
          <div className="sr-only">
            {activeTiles
              .filter(({ tile }) => tile.kind === "typo")
              .map(({ tile }) => (
                <p key={tile.id}>
                  {tile.typoEyebrow} {tile.typoDisplay} {tile.typoCaption}
                </p>
              ))}
          </div>
        )}

        {/* 7 Desktop / 5 Portrait Mobile Anti-Blur Zoom Layers (hidden behind unified OGL stage on High/Med) */}
        {activeTiles.map(({ tile, box }, idx) => {
          const isCenter = tile.kind === "portal-center";
          const isTypo = tile.kind === "typo";
          const hiddenBehindWebGL = isWebGLActive;

          const layerStyle = {
            zIndex: isCenter ? 10 : 20,
            transform: `scale3d(${box.startScale}, ${box.startScale}, 1)`,
            "--zp-start-scale": String(box.startScale),
            "--zp-end-scale": String(box.endScale),
            ...(hiddenBehindWebGL ? { visibility: "hidden" as const, opacity: 0, willChange: "auto" as const } : {}),
          } as React.CSSProperties;

          const frameStyle: React.CSSProperties = {
            left: `calc(50% + ${box.rawLeftVw}vw)`,
            top: `calc(50% + ${box.rawTopSvh}svh)`,
            width: `${box.rawWidthVw}vw`,
            height: `${box.rawHeightSvh}svh`,
            transform: "translate3d(-50%, -50%, 0)",
          };

          // Touch buckets restore full original crisp gold frames (2x-3x Retina has 0 Firefox 1x snapping);
          // touch-low & desktop-low strip heavy blur drop shadows for locked 60 FPS.
          // Desktop High/Med render ALL 7 tiles inside OGL WebGL2 (DOM remains ready as instant fallback).
          const frameBoxClasses = isCenter
            ? isLow
              ? "rounded-[32px] bg-[#050811]"
              : isTouchBucket && profile.tier === "medium"
                ? "rounded-[32px] bg-[#050811] shadow-[0_24px_64px_rgba(0,0,0,0.78)]"
                : "rounded-[32px] bg-[#050811] shadow-[0_40px_120px_rgba(0,0,0,0.88)]"
            : isTouchBucket
              ? isLow
                ? "rounded-[24px] bg-[#050811] border-2 border-[#C9A659]/30"
                : profile.tier === "medium"
                  ? "rounded-[24px] bg-[#050811] border-2 border-[#C9A659]/28 shadow-[0_18px_48px_rgba(0,0,0,0.72)]"
                  : "rounded-[24px] bg-[#050811] border-2 border-[#C9A659]/28 shadow-[0_28px_80px_rgba(0,0,0,0.82)]"
              : isLow
                ? "rounded-[24px] bg-[#050811]"
                : "rounded-[24px] bg-[#050811] shadow-[0_28px_80px_rgba(0,0,0,0.84)]";

          return (
            <div
              key={tile.id}
              ref={(el) => {
                layerRefs.current[idx] = el;
              }}
              data-s4-zoom-tile={tile.id}
              className="s4-zoom-layer pointer-events-none absolute inset-0"
              style={layerStyle}
            >
              <div
                style={frameStyle}
                className={`absolute overflow-hidden ${frameBoxClasses}`}
              >
                {isTypo ? (
                  /* Sculpted Architectural Obsidian-Gold Typographic Marker (2x sized for crisp 0.5x start) */
                  <div
                    className={`relative flex h-full w-full flex-col justify-between p-7 md:p-10 select-none ${
                      !isTouchBucket && isLow ? "bg-[#070c18]" : "bg-[#060a14]"
                    }`}
                  >
                    {/* Omit thin 2px DOM hairline on desktop-low (prevents Firefox WebRender 144Hz strobe on slow scale);
                        Touch buckets (2x-3x Retina) keep crisp hairline, Desktop High/Med render it via OGL Linear-RGB */}
                    {isTouchBucket && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
                        style={{
                          backgroundImage:
                            "linear-gradient(90deg, transparent 8%, rgba(232,211,158,0.84) 50%, transparent 92%)",
                        }}
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        backgroundImage:
                          !isTouchBucket && isLow
                            ? "radial-gradient(ellipse 84% 62% at 32% 0%, rgba(201,166,89,0.16) 0%, transparent 74%)"
                            : "radial-gradient(ellipse 80% 60% at 30% 0%, rgba(201,166,89,0.12) 0%, transparent 72%)",
                      }}
                    />

                    <span className="relative z-10 typography-mono text-[18px] md:text-[21px] uppercase tracking-[0.2em] text-[#C9A659]">
                      {tile.typoEyebrow}
                    </span>

                    <div className="relative z-10 space-y-2">
                      <span className="block font-sans text-[2.5rem] sm:text-[3.1rem] md:text-[clamp(3.6rem,5.4vw,5.4rem)] font-light leading-none tracking-[-0.04em] text-[#F0EDE8] tabular-nums">
                        {tile.typoDisplay}
                      </span>
                      <span className="block typography-mono text-[17px] md:text-[19px] uppercase tracking-[0.16em] text-slate-400">
                        {isPortraitMobile
                          ? (tile.typoMobileCaption ?? tile.typoCaption)
                          : tile.typoCaption}
                      </span>
                    </div>
                  </div>
                ) : (
                  /* Crisp WebP Visual Plate (clean obsidian vignette, zero yellow haze) */
                  <div className="relative h-full w-full bg-[#04070e]">
                    {tile.imageSrc && (
                      <img
                        src={tile.imageSrc}
                        alt={tile.alt ?? ""}
                        width={tile.imgWidth}
                        height={tile.imgHeight}
                        loading="eager"
                        decoding="async"
                        className="h-full w-full object-cover"
                        style={{ objectPosition: tile.focalPosition ?? "50% 50%" }}
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        backgroundImage: isCenter
                          ? "linear-gradient(180deg, rgba(3,5,10,0.28) 0%, rgba(3,5,10,0.06) 45%, rgba(3,5,10,0.45) 100%)"
                          : "linear-gradient(180deg, rgba(3,5,10,0.18) 0%, rgba(3,5,10,0.05) 50%, rgba(3,5,10,0.52) 100%)",
                      }}
                    />
                    {isCenter && isTouchBucket && (
                      <div
                        ref={centerBezelRef}
                        aria-hidden="true"
                        className="s4-portal-bezel pointer-events-none absolute inset-0 rounded-[32px]"
                        style={{
                          boxShadow: "inset 0 0 0 3px rgba(201, 166, 89, 0.58)",
                        }}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Static 1.0x Sibling Obsidian Veil & Manifesto Bridge (Zero Y-parallax -> 0 Firefox glyph jitter!) */}
        <div
          ref={veilRef}
          data-testid="s4-portal-veil"
          className="s4-portal-veil pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-6 sm:px-10 text-center"
          style={{ opacity: 0 }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 74% 64% at 50% 50%, rgba(3,5,10,0.72) 0%, rgba(3,5,10,0.45) 58%, rgba(3,5,10,0.88) 100%), linear-gradient(180deg, rgba(3,5,10,0.75) 0%, transparent 22%, transparent 78%, #03050a 100%)",
            }}
          />

          <div className="relative z-10 max-w-3xl space-y-4 sm:space-y-5">
            <span className="block typography-mono text-[10.5px] sm:text-xs uppercase tracking-[0.22em] text-[#C9A659]">
              {ZOOM_PORTAL_VEIL_COPY.eyebrow}
            </span>
            <h3 className="font-sans text-2xl sm:text-4xl lg:text-[3.1rem] font-semibold text-[#F0EDE8] leading-[1.1] tracking-[-0.028em] text-balance">
              {ZOOM_PORTAL_VEIL_COPY.headline}
            </h3>
            <p className="typography-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-slate-300/85 pt-2">
              {ZOOM_PORTAL_VEIL_COPY.caption}
            </p>
          </div>
        </div>

        {/* Quiet 1px Gold Dive Progress Hairline Along Bottom Edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-40 h-[2px] bg-white/[0.06]"
        >
          <div
            ref={progressBarRef}
            className="s4-portal-progress-bar h-full w-full origin-left"
            style={{
              transform: "scaleX(0.06)",
              backgroundImage: "linear-gradient(90deg, #B9974A, #E8D39E, #F0EDE8)",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default memo(ZoomParallaxPortal);
```

## FILE: `src/components/sections/PartnershipSection/ZoomPortalWebGLStage.tsx`

```tsx
/**
 * @module src/components/sections/PartnershipSection/ZoomPortalWebGLStage.tsx
 * @description Event-driven OGL WebGL2 renderer for Section 4 (`desktop-high` & `desktop-medium`).
 *
 * Optical & GPU Engineering (Dec 2026):
 * - Renders ALL 7 tile plates (4 photos + 3 trilinear-mipmapped typography cards baked 1× offscreen
 *   after `document.fonts.ready`) + ALL 7 brushed champagne-gold frames in 1 unified OGL pass.
 * - Exact 1D pixel-box coverage + Linear-RGB (gamma 2.2) blending + 2x/1.5x SSAA supersampling on
 *   1x DPR monitors -> mathematically constant photon energy across every 0.01px subpixel position
 *   (eliminates half-pixel luminance dip & micro-shimmer in BOTH Firefox WebRender and Chrome Blink).
 * - Trilinear mipmapping (`LINEAR_MIPMAP_LINEAR` + 4x anisotropy) on all 7 tiles eliminates Windows
 *   ClearType / WebRender glyph-hinting jump on `1998`, `РФ · ЕАЭС`, and `4LIFE` during slow Lenis tails.
 * - Strictly event-driven dirty render (`setProgress()` called inside `lenis.on("scroll")`) -> 0% idle GPU.
 * - Fresh imperative `<canvas>` per mount + dynamic `dpr` updates -> zero `loseContext()` reuse crashes.
 */

import { getRetainedWarmupImage } from "@/utils/coldBootWarmup";
import { Mesh, Plane, Program, Renderer, Texture } from "ogl";
import React, {
  forwardRef,
  memo,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { type ZoomTileAsset } from "./zoomPortalData";
import {
  computeWebGLTileFrame,
  parseFocalPosition,
  type ComputedCssBox,
} from "./zoomPortalUtils";

export interface ZoomPortalWebGLTileEntry {
  readonly tile: ZoomTileAsset;
  readonly box: ComputedCssBox;
}

export interface ZoomPortalWebGLHandle {
  setProgress: (progress: number) => void;
}

interface ZoomPortalWebGLStageProps {
  tiles: readonly ZoomPortalWebGLTileEntry[];
  /** Target internal SSAA scale (`2.0` on High, `1.5` on Medium) for Retina-grade smoothness on 1x screens */
  ssaaDpr: number;
  initialProgressRef: React.MutableRefObject<number>;
  onReadyChange: (ready: boolean) => void;
}

const SHADOW_PAD_PX = 56;

const VERTEX_WEBGL2 = `#version 300 es
precision highp float;
in vec3 position;
in vec2 uv;
uniform vec2 uViewport;
uniform vec2 uCenterPx;
uniform vec2 uCardSize;
uniform float uPad;
out vec2 vUv;
void main() {
  vUv = uv;
  vec2 paddedSize = uCardSize + vec2(uPad * 2.0);
  vec2 localPx = position.xy * paddedSize;
  vec2 screenPx = vec2(uCenterPx.x + localPx.x, -uCenterPx.y + localPx.y);
  vec2 ndc = screenPx / max(uViewport * 0.5, vec2(1.0));
  gl_Position = vec4(ndc, 0.0, 1.0);
}
`;

const FRAGMENT_WEBGL2 = `#version 300 es
precision highp float;
uniform sampler2D tMap;
uniform vec2 uCardSize;
uniform float uPad;
uniform float uRadius;
uniform float uImgAspect;
uniform vec2 uFocal;
uniform float uTexReady;
uniform float uIsCenter;
uniform float uIsTypo;
uniform float uBorderPx;
uniform float uBezelAlpha;
in vec2 vUv;
out vec4 fragColor;

vec3 toLinear(vec3 srgb) {
  return pow(max(srgb, vec3(0.0)), vec3(2.2));
}

vec3 toSrgb(vec3 lin) {
  return pow(max(lin, vec3(0.0)), vec3(1.0 / 2.2));
}

vec2 getCoverUv(vec2 uv, float planeAspect, float imgAspect, vec2 focal) {
  vec2 outUv = uv;
  if (imgAspect > planeAspect) {
    float scaleX = planeAspect / imgAspect;
    outUv.x = (uv.x - focal.x) * scaleX + focal.x;
  } else {
    float scaleY = imgAspect / planeAspect;
    float glFocalY = 1.0 - focal.y;
    outUv.y = (uv.y - glFocalY) * scaleY + glFocalY;
  }
  return clamp(outUv, 0.0, 1.0);
}

void main() {
  vec2 paddedSize = uCardSize + vec2(uPad * 2.0);
  vec2 p = (vUv - 0.5) * paddedSize;
  vec2 halfSize = uCardSize * 0.5;
  float r = min(uRadius, min(halfSize.x, halfSize.y));

  // Analytic rounded-rect SDF in CSS pixels (negative inside, 0 on outer edge, positive outside)
  vec2 q = abs(p) - (halfSize - vec2(r));
  float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;

  // Soft downward-offset obsidian drop shadow outside the card
  float shadowOffsetY = mix(10.0, 14.0, uIsCenter);
  vec2 qS = abs(p + vec2(0.0, shadowOffsetY)) - (halfSize - vec2(r));
  float distS = length(max(qS, 0.0)) + min(max(qS.x, qS.y), 0.0) - r;
  float shadowSpread = mix(19.0, 24.0, uIsCenter);
  float shadowStrength = mix(0.56, 0.64, uIsCenter) * mix(1.0, uBezelAlpha, uIsCenter);
  float shadowFalloff = exp(-max(distS, 0.0) / shadowSpread) * smoothstep(uPad, uPad * 0.18, max(distS, 0.0));
  float shadowAlpha = shadowFalloff * shadowStrength;

  // Exact 1D pixel-box coverage integral (energy-conserving across every 0.01px subpixel offset)
  float pxW = max(fwidth(dist), 0.5);
  float cardAlpha = clamp(0.5 - dist / pxW, 0.0, 1.0);
  if (cardAlpha <= 0.002 && shadowAlpha <= 0.002) discard;

  vec2 cardUv = clamp((p + halfSize) / max(vec2(1.0), uCardSize), 0.0, 1.0);
  vec3 obsidian = vec3(0.0118, 0.0196, 0.0392); // #03050a
  vec3 champagne = vec3(0.7882, 0.6510, 0.3490); // #C9A659
  vec3 warmIvory = vec3(0.9098, 0.8275, 0.6196); // #E8D39E

  float planeAspect = uCardSize.x / max(1.0, uCardSize.y);
  vec2 texUv = uIsTypo > 0.5
    ? cardUv
    : getCoverUv(cardUv, planeAspect, max(0.01, uImgAspect), uFocal);
  vec3 texCol = texture(tMap, texUv).rgb;
  vec3 baseCol = mix(vec3(0.0157, 0.0275, 0.0549), vec3(0.0235, 0.0392, 0.0784), uIsTypo);
  vec3 col = mix(baseCol, texCol, uTexReady);

  // Subtle dark editorial vignette strictly for photo tiles (typo canvas already carries studio lighting)
  if (uIsTypo <= 0.5) {
    float topDark = smoothstep(0.55, 1.0, cardUv.y) * mix(0.18, 0.28, uIsCenter);
    float botDark = smoothstep(0.50, 0.0, cardUv.y) * mix(0.52, 0.45, uIsCenter);
    float midDark = mix(0.05, 0.06, uIsCenter);
    float vig = max(midDark, max(topDark, botDark));
    col = mix(col, obsidian, vig);
  }

  // Exact 1D pixel-box coverage for the inner champagne-gold frame strictly inside [-uBorderPx .. 0]
  // Blended in Linear Light (gamma 2.2) so thin hairline luminance NEVER dips on half-pixels!
  float innerCut = clamp(0.5 - (dist + uBorderPx) / pxW, 0.0, 1.0);
  float rimCov = max(0.0, cardAlpha - innerCut) / max(cardAlpha, 0.001);
  float topSpec = smoothstep(0.56, 1.0, cardUv.y);
  float topEdgeMask = smoothstep(0.94, 1.0, cardUv.y) * smoothstep(0.08, 0.48, cardUv.x) * smoothstep(0.92, 0.52, cardUv.x);
  vec3 rimColor = mix(champagne, warmIvory, clamp(topSpec * 0.55 + uIsTypo * topEdgeMask * 0.42, 0.0, 1.0));
  float satRimOpacity = mix(
    0.34 + topSpec * 0.14,
    0.30 + topSpec * 0.16 + topEdgeMask * 0.38,
    uIsTypo
  );
  float rimOpacity = mix(satRimOpacity, 0.58 * uBezelAlpha, uIsCenter);
  float rimBlend = clamp(rimCov * rimOpacity, 0.0, 1.0);
  col = toSrgb(mix(toLinear(col), toLinear(rimColor), rimBlend));

  // Premultiplied Porter-Duff Over: crisp card over soft obsidian drop shadow
  vec4 fg = vec4(col * cardAlpha, cardAlpha);
  vec4 sh = vec4(obsidian * shadowAlpha, shadowAlpha);
  vec4 outCol = fg + sh * (1.0 - fg.a);
  if (outCol.a <= 0.002) discard;
  fragColor = outCol;
}
`;

const VERTEX_WEBGL1 = `
precision highp float;
attribute vec3 position;
attribute vec2 uv;
uniform vec2 uViewport;
uniform vec2 uCenterPx;
uniform vec2 uCardSize;
uniform float uPad;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec2 paddedSize = uCardSize + vec2(uPad * 2.0);
  vec2 localPx = position.xy * paddedSize;
  vec2 screenPx = vec2(uCenterPx.x + localPx.x, -uCenterPx.y + localPx.y);
  vec2 ndc = screenPx / max(uViewport * 0.5, vec2(1.0));
  gl_Position = vec4(ndc, 0.0, 1.0);
}
`;

const FRAGMENT_WEBGL1 = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform sampler2D tMap;
uniform vec2 uCardSize;
uniform float uPad;
uniform float uRadius;
uniform float uImgAspect;
uniform vec2 uFocal;
uniform float uTexReady;
uniform float uIsCenter;
uniform float uIsTypo;
uniform float uBorderPx;
uniform float uBezelAlpha;
varying vec2 vUv;

vec3 toLinear(vec3 srgb) {
  return pow(max(srgb, vec3(0.0)), vec3(2.2));
}

vec3 toSrgb(vec3 lin) {
  return pow(max(lin, vec3(0.0)), vec3(1.0 / 2.2));
}

vec2 getCoverUv(vec2 uv, float planeAspect, float imgAspect, vec2 focal) {
  vec2 outUv = uv;
  if (imgAspect > planeAspect) {
    float scaleX = planeAspect / imgAspect;
    outUv.x = (uv.x - focal.x) * scaleX + focal.x;
  } else {
    float scaleY = imgAspect / planeAspect;
    float glFocalY = 1.0 - focal.y;
    outUv.y = (uv.y - glFocalY) * scaleY + glFocalY;
  }
  return clamp(outUv, 0.0, 1.0);
}

void main() {
  vec2 paddedSize = uCardSize + vec2(uPad * 2.0);
  vec2 p = (vUv - 0.5) * paddedSize;
  vec2 halfSize = uCardSize * 0.5;
  float r = min(uRadius, min(halfSize.x, halfSize.y));

  vec2 q = abs(p) - (halfSize - vec2(r));
  float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;

  float shadowOffsetY = mix(10.0, 14.0, uIsCenter);
  vec2 qS = abs(p + vec2(0.0, shadowOffsetY)) - (halfSize - vec2(r));
  float distS = length(max(qS, 0.0)) + min(max(qS.x, qS.y), 0.0) - r;
  float shadowSpread = mix(19.0, 24.0, uIsCenter);
  float shadowStrength = mix(0.56, 0.64, uIsCenter) * mix(1.0, uBezelAlpha, uIsCenter);
  float shadowFalloff = exp(-max(distS, 0.0) / shadowSpread) * smoothstep(uPad, uPad * 0.18, max(distS, 0.0));
  float shadowAlpha = shadowFalloff * shadowStrength;

  #ifdef GL_OES_standard_derivatives
    float pxW = max(fwidth(dist), 0.5);
  #else
    float pxW = 1.0;
  #endif
  float cardAlpha = clamp(0.5 - dist / pxW, 0.0, 1.0);
  if (cardAlpha <= 0.002 && shadowAlpha <= 0.002) discard;

  vec2 cardUv = clamp((p + halfSize) / max(vec2(1.0), uCardSize), 0.0, 1.0);
  vec3 obsidian = vec3(0.0118, 0.0196, 0.0392);
  vec3 champagne = vec3(0.7882, 0.6510, 0.3490);
  vec3 warmIvory = vec3(0.9098, 0.8275, 0.6196);

  float planeAspect = uCardSize.x / max(1.0, uCardSize.y);
  vec2 texUv = uIsTypo > 0.5
    ? cardUv
    : getCoverUv(cardUv, planeAspect, max(0.01, uImgAspect), uFocal);
  vec3 texCol = texture2D(tMap, texUv).rgb;
  vec3 baseCol = mix(vec3(0.0157, 0.0275, 0.0549), vec3(0.0235, 0.0392, 0.0784), uIsTypo);
  vec3 col = mix(baseCol, texCol, uTexReady);

  if (uIsTypo <= 0.5) {
    float topDark = smoothstep(0.55, 1.0, cardUv.y) * mix(0.18, 0.28, uIsCenter);
    float botDark = smoothstep(0.50, 0.0, cardUv.y) * mix(0.52, 0.45, uIsCenter);
    float midDark = mix(0.05, 0.06, uIsCenter);
    float vig = max(midDark, max(topDark, botDark));
    col = mix(col, obsidian, vig);
  }

  float innerCut = clamp(0.5 - (dist + uBorderPx) / pxW, 0.0, 1.0);
  float rimCov = max(0.0, cardAlpha - innerCut) / max(cardAlpha, 0.001);
  float topSpec = smoothstep(0.56, 1.0, cardUv.y);
  float topEdgeMask = smoothstep(0.94, 1.0, cardUv.y) * smoothstep(0.08, 0.48, cardUv.x) * smoothstep(0.92, 0.52, cardUv.x);
  vec3 rimColor = mix(champagne, warmIvory, clamp(topSpec * 0.55 + uIsTypo * topEdgeMask * 0.42, 0.0, 1.0));
  float satRimOpacity = mix(
    0.34 + topSpec * 0.14,
    0.30 + topSpec * 0.16 + topEdgeMask * 0.38,
    uIsTypo
  );
  float rimOpacity = mix(satRimOpacity, 0.58 * uBezelAlpha, uIsCenter);
  float rimBlend = clamp(rimCov * rimOpacity, 0.0, 1.0);
  col = toSrgb(mix(toLinear(col), toLinear(rimColor), rimBlend));

  vec4 fg = vec4(col * cardAlpha, cardAlpha);
  vec4 sh = vec4(obsidian * shadowAlpha, shadowAlpha);
  vec4 outCol = fg + sh * (1.0 - fg.a);
  if (outCol.a <= 0.002) discard;
  gl_FragColor = outCol;
}
`;

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  trackingPx: number,
): void {
  if (Math.abs(trackingPx) < 0.01) {
    ctx.fillText(text, x, y);
    return;
  }
  let cursorX = x;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    ctx.fillText(ch, cursorX, y);
    cursorX += ctx.measureText(ch).width + trackingPx;
  }
}

/**
 * Bakes a crisp high-resolution offscreen Canvas2D texture for an editorial obsidian typo card
 * (`1998`, `РФ · ЕАЭС`, `4LIFE`). Uploaded into WebGL2 with `LINEAR_MIPMAP_LINEAR` + 4x anisotropy
 * so typography scales with the exact same liquid cinema smoothness as mipmapped photographs.
 */
function bakeTypoCardCanvas(
  tile: ZoomTileAsset,
  box: ComputedCssBox,
  viewportW: number,
  viewportH: number,
  existingCanvas?: HTMLCanvasElement,
): HTMLCanvasElement {
  const rawW = Math.max(160, (box.rawWidthVw / 100) * viewportW);
  const rawH = Math.max(120, (box.rawHeightSvh / 100) * viewportH);

  // Oversample 1.5x above the already-2x raw CSS box (capped at 1536px max side)
  const maxSide = Math.max(rawW, rawH);
  const bakeScale = Math.min(1.5, 1536 / maxSide);
  const pxW = Math.max(64, Math.round(rawW * bakeScale));
  const pxH = Math.max(64, Math.round(rawH * bakeScale));

  const canvas = existingCanvas ?? document.createElement("canvas");
  if (canvas.width !== pxW || canvas.height !== pxH) {
    canvas.width = pxW;
    canvas.height = pxH;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.save();
  ctx.scale(pxW / rawW, pxH / rawH);

  // 1. Matte obsidian base (#060a14)
  ctx.fillStyle = "#060a14";
  ctx.fillRect(0, 0, rawW, rawH);

  // 2. Subtle top-left radial champagne studio sheen (matches CSS `ellipse 80% 60% at 30% 0%`)
  ctx.save();
  ctx.translate(rawW * 0.3, 0);
  ctx.scale(rawW * 0.8, rawH * 0.6);
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.72);
  grad.addColorStop(0, "rgba(201, 166, 89, 0.13)");
  grad.addColorStop(1, "rgba(201, 166, 89, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(-1.5, -0.5, 3, 2);
  ctx.restore();

  const isMd = viewportW >= 768;
  const pad = isMd ? 40 : 28;
  const monoFont = '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace';
  const sansFont = '"Manrope Variable", "Manrope", system-ui, sans-serif';

  // 3. Top eyebrow (`04 · ГЛАВА`, `ГЕОГРАФИЯ`, `ОСНОВА`)
  if (tile.typoEyebrow) {
    const eyebrowSize = isMd ? 21 : 18;
    ctx.font = `400 ${eyebrowSize}px ${monoFont}`;
    ctx.fillStyle = "#C9A659";
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    drawTrackedText(ctx, tile.typoEyebrow.toUpperCase(), pad, pad, eyebrowSize * 0.2);
  }

  // 4. Bottom caption (`ПАРТНЁРСТВО 4LIFE`, `ПРЯМАЯ МОДЕЛЬ БЕЗ ПОСРЕДНИКОВ`, `ЕДИНАЯ ПЛАТФОРМА`)
  const captionSize = isMd ? 19 : 17;
  const captionText = (tile.typoCaption ?? "").toUpperCase();
  const captionLineH = captionSize * 1.35;
  const captionY = rawH - pad - captionLineH;

  if (captionText) {
    ctx.font = `400 ${captionSize}px ${monoFont}`;
    ctx.fillStyle = "#94a3b8";
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    drawTrackedText(ctx, captionText, pad, captionY, captionSize * 0.16);
  }

  // 5. Monumental display numeral/title (`1998`, `РФ · ЕАЭС`, `4LIFE`)
  if (tile.typoDisplay) {
    const displaySize = isMd
      ? Math.min(86.4, Math.max(57.6, viewportW * 0.054))
      : 49.6;
    ctx.font = `300 ${displaySize}px ${sansFont}`;
    ctx.fillStyle = "#F0EDE8";
    ctx.textBaseline = "bottom";
    ctx.textAlign = "left";
    const gapBetween = 10;
    const displayBottomY = captionText ? captionY - gapBetween : rawH - pad;
    drawTrackedText(ctx, tile.typoDisplay, pad, displayBottomY, -displaySize * 0.04);
  }

  ctx.restore();
  return canvas;
}

interface TileDrawRecord {
  readonly entry: ZoomPortalWebGLTileEntry;
  readonly isCenter: boolean;
  readonly isTypo: boolean;
  readonly focal: readonly [number, number];
  readonly texture: Texture;
  typoCanvas?: HTMLCanvasElement;
  aspect: number;
  ready: boolean;
}

const ZoomPortalWebGLStage = forwardRef<ZoomPortalWebGLHandle, ZoomPortalWebGLStageProps>(
  ({ tiles, ssaaDpr, initialProgressRef, onReadyChange }, ref) => {
    const hostRef = useRef<HTMLDivElement>(null);
    const drawRef = useRef<((progress: number) => void) | null>(null);
    const updateDprRef = useRef<((nextSsaaDpr: number) => void) | null>(null);
    const ssaaDprRef = useRef(ssaaDpr);
    ssaaDprRef.current = ssaaDpr;
    const onReadyChangeRef = useRef(onReadyChange);
    onReadyChangeRef.current = onReadyChange;

    useImperativeHandle(
      ref,
      () => ({
        setProgress: (progress: number) => {
          drawRef.current?.(progress);
        },
      }),
      [],
    );

    // Update renderer SSAA DPR dynamically without destroying/recreating WebGL context on High <-> Mid toggles
    useEffect(() => {
      updateDprRef.current?.(ssaaDpr);
    }, [ssaaDpr]);

    useEffect(() => {
      const host = hostRef.current;
      if (!host || tiles.length === 0) return undefined;

      // Fresh <canvas> per mount guarantees prior `WEBGL_lose_context` cleanup can never poison a reused DOM node
      const canvas = document.createElement("canvas");
      canvas.setAttribute("data-testid", "s4-zoom-webgl-stage");
      canvas.className = "block h-full w-full";
      host.appendChild(canvas);

      let disposed = false;
      let contextLost = false;
      let readyNotified = false;
      let viewportW = Math.max(1, host.clientWidth || window.innerWidth);
      let viewportH = Math.max(1, host.clientHeight || window.innerHeight);
      let lastBakedW = viewportW;
      let lastBakedH = viewportH;
      let rebakeTimer: number | null = null;

      const computeEffectiveDpr = (targetSsaa: number): number => {
        const nativeDpr = window.devicePixelRatio || 1;
        return Math.min(2.0, Math.max(nativeDpr, targetSsaa));
      };

      let renderer: Renderer;
      try {
        renderer = new Renderer({
          canvas,
          alpha: true,
          antialias: false,
          depth: false,
          stencil: false,
          premultipliedAlpha: true,
          powerPreference: "high-performance",
          dpr: computeEffectiveDpr(ssaaDprRef.current),
        });
      } catch {
        canvas.remove();
        onReadyChangeRef.current(false);
        return undefined;
      }

      const gl = renderer.gl;
      if (!gl || gl.isContextLost()) {
        canvas.remove();
        onReadyChangeRef.current(false);
        return undefined;
      }

      const isWebGL2 = renderer.isWebgl2;
      if (!isWebGL2) {
        gl.getExtension("OES_standard_derivatives");
      }

      renderer.setSize(viewportW, viewportH);
      gl.clearColor(0, 0, 0, 0);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      const geometry = new Plane(gl, { width: 1, height: 1 });
      const placeholder = new Uint8Array([4, 7, 14, 255]);

      // Order strictly: center-portal drawn FIRST (background), 6 satellites drawn ON TOP
      const orderedTiles = [...tiles].sort((a, b) => {
        const aCenter = a.tile.kind === "portal-center" ? 0 : 1;
        const bCenter = b.tile.kind === "portal-center" ? 0 : 1;
        return aCenter - bCenter;
      });

      const anisoExt = isWebGL2
        ? gl.getExtension("EXT_texture_filter_anisotropic") ||
          gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic")
        : null;
      const maxAniso = anisoExt
        ? Math.min(4, Number(gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1))
        : 1;

      const records: TileDrawRecord[] = orderedTiles.map((entry) => {
        const isTypo = entry.tile.kind === "typo";
        const texture = new Texture(gl, {
          image: placeholder,
          width: 1,
          height: 1,
          generateMipmaps: isWebGL2,
          minFilter: isWebGL2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
          magFilter: gl.LINEAR,
          wrapS: gl.CLAMP_TO_EDGE,
          wrapT: gl.CLAMP_TO_EDGE,
          flipY: true,
          anisotropy: maxAniso,
        });
        return {
          entry,
          isCenter: entry.tile.kind === "portal-center",
          isTypo,
          focal: parseFocalPosition(entry.tile.focalPosition),
          texture,
          aspect:
            entry.tile.imgWidth && entry.tile.imgHeight
              ? entry.tile.imgWidth / entry.tile.imgHeight
              : 16 / 9,
          ready: false,
        };
      });

      const program = new Program(gl, {
        vertex: isWebGL2 ? VERTEX_WEBGL2 : VERTEX_WEBGL1,
        fragment: isWebGL2 ? FRAGMENT_WEBGL2 : FRAGMENT_WEBGL1,
        transparent: true,
        cullFace: false,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          tMap: { value: records[0]!.texture },
          uViewport: { value: [viewportW, viewportH] },
          uCenterPx: { value: [0, 0] },
          uCardSize: { value: [100, 100] },
          uPad: { value: SHADOW_PAD_PX },
          uRadius: { value: 12 },
          uImgAspect: { value: 16 / 9 },
          uFocal: { value: [0.5, 0.5] },
          uTexReady: { value: 0 },
          uIsCenter: { value: 0 },
          uIsTypo: { value: 0 },
          uBorderPx: { value: 1.5 },
          uBezelAlpha: { value: 1 },
        },
      });

      if (!program.uniformLocations) {
        for (const rec of records) {
          if (rec.texture.texture) gl.deleteTexture(rec.texture.texture);
        }
        geometry.remove();
        program.remove();
        canvas.remove();
        onReadyChangeRef.current(false);
        return undefined;
      }

      const mesh = new Mesh(gl, { geometry, program });

      const drawFrame = (progress: number) => {
        if (disposed || contextLost || gl.isContextLost() || !program.uniformLocations) return;
        gl.clear(gl.COLOR_BUFFER_BIT);
        const uViewport = program.uniforms.uViewport.value as number[];
        uViewport[0] = viewportW;
        uViewport[1] = viewportH;

        for (let i = 0; i < records.length; i++) {
          const rec = records[i]!;
          const frame = computeWebGLTileFrame(
            rec.entry.box,
            rec.isCenter,
            progress,
            viewportW,
            viewportH,
            SHADOW_PAD_PX,
          );
          if (!frame.visible) continue;

          program.uniforms.tMap.value = rec.texture;
          const uCenterPx = program.uniforms.uCenterPx.value as number[];
          uCenterPx[0] = frame.centerXPx;
          uCenterPx[1] = frame.centerYPx;
          const uCardSize = program.uniforms.uCardSize.value as number[];
          uCardSize[0] = frame.widthPx;
          uCardSize[1] = frame.heightPx;
          const uFocal = program.uniforms.uFocal.value as number[];
          uFocal[0] = rec.focal[0];
          uFocal[1] = rec.focal[1];

          program.uniforms.uRadius.value = frame.radiusPx;
          program.uniforms.uImgAspect.value = rec.aspect;
          program.uniforms.uTexReady.value = rec.ready ? 1 : 0;
          program.uniforms.uIsCenter.value = rec.isCenter ? 1 : 0;
          program.uniforms.uIsTypo.value = rec.isTypo ? 1 : 0;
          program.uniforms.uBorderPx.value = frame.borderPx;
          program.uniforms.uBezelAlpha.value = frame.bezelAlpha;

          renderer.render({ scene: mesh, clear: false });
        }
      };

      drawRef.current = drawFrame;
      updateDprRef.current = (nextSsaa: number) => {
        if (disposed || contextLost || gl.isContextLost()) return;
        renderer.dpr = computeEffectiveDpr(nextSsaa);
        renderer.setSize(viewportW, viewportH);
        drawFrame(initialProgressRef.current);
      };

      let prepRafId: number | null = null;
      const cancelPrepRaf = () => {
        if (prepRafId !== null) {
          cancelAnimationFrame(prepRafId);
          prepRafId = null;
        }
      };

      const maybeNotifyReady = () => {
        if (disposed || contextLost || readyNotified) return;
        if (records.every((r) => r.ready)) {
          readyNotified = true;
          drawFrame(initialProgressRef.current);
          onReadyChangeRef.current(true);
        }
      };

      // Time-sliced progressive baking (1 Canvas2D card per frame) eliminates the 71.9ms synchronous
      // main-thread jank spike when entering Section 3 (`#products`) 1500px above Section 4.
      const bakeTypoCardsProgressively = (forceRedrawAfterEach = false) => {
        if (disposed || contextLost || gl.isContextLost()) return;
        cancelPrepRaf();
        lastBakedW = viewportW;
        lastBakedH = viewportH;

        const typoRecords = records.filter((r) => r.isTypo);
        let idx = 0;

        const stepBake = () => {
          prepRafId = null;
          if (disposed || contextLost || gl.isContextLost()) return;
          const rec = typoRecords[idx];
          if (!rec) {
            if (readyNotified) {
              drawFrame(initialProgressRef.current);
            } else {
              maybeNotifyReady();
            }
            return;
          }

          const baked = bakeTypoCardCanvas(
            rec.entry.tile,
            rec.entry.box,
            viewportW,
            viewportH,
            rec.typoCanvas,
          );
          rec.typoCanvas = baked;
          rec.aspect = baked.width / Math.max(1, baked.height);
          rec.texture.image = baked;
          rec.texture.needsUpdate = true;
          rec.ready = true;
          idx += 1;

          if (forceRedrawAfterEach && readyNotified) {
            drawFrame(initialProgressRef.current);
          }

          if (idx < typoRecords.length) {
            prepRafId = requestAnimationFrame(stepBake);
          } else {
            if (readyNotified) {
              drawFrame(initialProgressRef.current);
            } else {
              maybeNotifyReady();
            }
          }
        };

        prepRafId = requestAnimationFrame(stepBake);
      };

      const bindImageToRecord = (rec: TileDrawRecord, img: HTMLImageElement) => {
        if (disposed || contextLost || gl.isContextLost()) return;
        rec.aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
        rec.texture.image = img;
        rec.texture.needsUpdate = true;
        rec.ready = true;
        if (readyNotified) {
          drawFrame(initialProgressRef.current);
        } else {
          maybeNotifyReady();
        }
      };

      // Stagger cached photo uploads 1 per frame, then progressively bake the 3 typo cards (0ms jank on Section 3)
      const cachedPhotoQueue: Array<{ rec: TileDrawRecord; img: HTMLImageElement }> = [];
      for (const rec of records) {
        if (rec.isTypo) continue;
        const src = rec.entry.tile.imageSrc;
        if (!src) {
          rec.ready = true;
          continue;
        }
        const cached = getRetainedWarmupImage(src);
        if (cached) {
          cachedPhotoQueue.push({ rec, img: cached });
          continue;
        }
        const img = new Image();
        img.decoding = "async";
        img.onload = () => bindImageToRecord(rec, img);
        img.onerror = () => {
          rec.ready = true;
          maybeNotifyReady();
        };
        img.src = src;
        if (img.complete && img.naturalWidth > 0) {
          cachedPhotoQueue.push({ rec, img });
        }
      }

      const startTypoBakeWhenFontsReady = () => {
        if (disposed || contextLost || gl.isContextLost()) return;
        // Fast-path avoids synchronous FontFaceSet::GetReady layout flush when fonts are already loaded
        if (typeof document !== "undefined" && document.fonts && document.fonts.status !== "loaded") {
          void document.fonts.ready.then(() => {
            bakeTypoCardsProgressively(false);
          });
        } else {
          bakeTypoCardsProgressively(false);
        }
      };

      let photoIdx = 0;
      const pumpCachedPhotos = () => {
        prepRafId = null;
        if (disposed || contextLost || gl.isContextLost()) return;
        const item = cachedPhotoQueue[photoIdx];
        if (item) {
          bindImageToRecord(item.rec, item.img);
          photoIdx += 1;
          prepRafId = requestAnimationFrame(pumpCachedPhotos);
        } else {
          startTypoBakeWhenFontsReady();
        }
      };

      prepRafId = requestAnimationFrame(pumpCachedPhotos);

      const resizeObserver = new ResizeObserver((entries) => {
        if (disposed || contextLost || gl.isContextLost()) return;
        const rect = entries[0]?.contentRect;
        if (!rect || rect.width < 2 || rect.height < 2) return;
        viewportW = Math.round(rect.width);
        viewportH = Math.round(rect.height);
        renderer.dpr = computeEffectiveDpr(ssaaDprRef.current);
        renderer.setSize(viewportW, viewportH);
        if (readyNotified) {
          drawFrame(initialProgressRef.current);
        }

        // Debounced progressive rebake of the 3 typo cards only when viewport geometry shifts noticeably
        if (Math.abs(viewportW - lastBakedW) > 32 || Math.abs(viewportH - lastBakedH) > 32) {
          if (rebakeTimer !== null) window.clearTimeout(rebakeTimer);
          rebakeTimer = window.setTimeout(() => {
            rebakeTimer = null;
            bakeTypoCardsProgressively(true);
          }, 180);
        }
      });
      resizeObserver.observe(host);

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        cancelPrepRaf();
        contextLost = true;
        readyNotified = false;
        onReadyChangeRef.current(false);
      };

      canvas.addEventListener("webglcontextlost", handleContextLost, false);

      return () => {
        disposed = true;
        cancelPrepRaf();
        drawRef.current = null;
        updateDprRef.current = null;
        if (rebakeTimer !== null) window.clearTimeout(rebakeTimer);
        resizeObserver.disconnect();
        canvas.removeEventListener("webglcontextlost", handleContextLost);
        for (const rec of records) {
          if (rec.texture.texture) {
            gl.deleteTexture(rec.texture.texture);
          }
          rec.typoCanvas = undefined;
        }
        geometry.remove();
        program.remove();
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        canvas.remove();
        onReadyChangeRef.current(false);
      };
    }, [tiles, initialProgressRef]);

    return (
      <div
        ref={hostRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      />
    );
  },
);

ZoomPortalWebGLStage.displayName = "ZoomPortalWebGLStage";

export default memo(ZoomPortalWebGLStage);
```

## FILE: `src/components/sections/PartnershipSection/zoomPortalUtils.ts`

```ts
/**
 * @module src/components/sections/PartnershipSection/zoomPortalUtils.ts
 * @description Asset-free pure domain copy (Layer-1 Russian Copywriting Constitution),
 * anti-blur 2D Zoom-Parallax geometry engine (Desktop 7-tile / Mobile Portrait 5-tile),
 * and deterministic overlap/coverage evaluators for Node unit testing.
 */

export type ZoomTileKind = "portal-center" | "photo" | "typo";
export type ZoomTileId =
  | "center-portal"
  | "top-wide"
  | "left-tall"
  | "right-mid"
  | "bottom-center"
  | "bottom-left"
  | "bottom-right-accent";

export interface VisualTilePlacement {
  /** Desired visible center X offset from viewport center in `vw` at progress = 0 */
  readonly cx: number;
  /** Desired visible center Y offset from viewport center in `svh` at progress = 0 */
  readonly cy: number;
  /** Desired visible width in `vw` at progress = 0 */
  readonly w: number;
  /** Desired visible height in `svh` at progress = 0 */
  readonly h: number;
  /** Layer scale at progress = 0 (0.25/0.42 for full-bleed center; 0.5 for 2x-rasterized satellites) */
  readonly startScale: number;
  /** Layer scale at progress = 1 */
  readonly endScale: number;
}

export interface ComputedCssBox {
  readonly rawLeftVw: number;
  readonly rawTopSvh: number;
  readonly rawWidthVw: number;
  readonly rawHeightSvh: number;
  readonly startScale: number;
  readonly endScale: number;
}

export interface VisualRect {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

export interface ZoomTileSpecBase {
  readonly id: ZoomTileId;
  readonly kind: ZoomTileKind;
  readonly desktop: VisualTilePlacement;
  /** `null` hides the tile on portrait viewports (<768px) to keep 5 balanced non-overlapping frames */
  readonly mobile: VisualTilePlacement | null;
  readonly alt?: string;
  readonly focalPosition?: string;
  /** Atmospheric editorial markers strictly for typo tiles (zero duplication of Act III pillars) */
  readonly typoEyebrow?: string;
  readonly typoDisplay?: string;
  readonly typoCaption?: string;
  /** Compact mobile caption for narrow portrait columns (guaranteed fit at 360px) */
  readonly typoMobileCaption?: string;
}

export interface PillarLedgerSpec {
  readonly id: "infrastructure" | "direct-model" | "mentorship";
  readonly index: "01" | "02" | "03";
  readonly category: string;
  readonly metric: string;
  readonly metricUnit: string;
  readonly title: string;
  readonly insight: string;
  readonly detailLabel: string;
  readonly detailText: string;
}

export interface ExitCoordinateSpec {
  readonly index: "01" | "02" | "03";
  readonly label: string;
  readonly value: string;
}

// ── ACT I: EXHALE MANIFESTO COPY (Layer 1 — Zero Jargon, Zero Root Echo) ──
export const ZOOM_MANIFESTO_COPY = {
  eyebrow: "04 · Партнёрство 4Life",
  coordinateCenter: "Прямая модель · Россия и Евразия",
  coordinateRight: "С 1998 года",
  headlineLine1: "Когда личный результат",
  headlineLine2Italic: "перерастает в своё дело",
  lead: "Сильные рекомендации обходятся без продаж и уговоров. Вы делитесь тем, во что верите сами, а производство и доставку по России уже взяла на себя компания.",
  scrollCue: "Листайте вниз · Войти в масштаб",
} as const;

// ── ACT II: PORTAL VEIL COPY (Reveals in static 1.0x sibling layer at progress 0.72 -> 1.0) ──
export const ZOOM_PORTAL_VEIL_COPY = {
  eyebrow: "От личного опыта к системе",
  headline: "Три опоры, на которых строится спокойное дело",
  caption: "Производство в США · Прямая выгода покупателя · Личное наставничество",
} as const;

// ── ACT II: 7 DESKTOP / 5 MOBILE PORTRAIT TILES (4 Visual + 3 Architectural Typo Markers) ──
// Zero overlap at progress = 0 verified mathematically by `zoomPortalUtils.test.ts`.
export const ZOOM_TILE_SPECS: readonly ZoomTileSpecBase[] = [
  {
    id: "center-portal",
    kind: "portal-center",
    alt: "Тёплый сумеречный архитектурный горизонт над тёмной зеркальной гладью",
    focalPosition: "50% 50%",
    desktop: { cx: 0, cy: 0, w: 25, h: 25, startScale: 0.25, endScale: 1.01 },
    mobile: { cx: 0, cy: 0, w: 42, h: 42, startScale: 0.42, endScale: 1.01 },
  },
  {
    id: "top-wide",
    kind: "photo",
    alt: "Научно-производственный комплекс 4Life в сумерках",
    focalPosition: "50% 44%",
    desktop: { cx: 4, cy: -29, w: 34, h: 26, startScale: 0.5, endScale: 2.45 },
    mobile: { cx: 4, cy: -33.5, w: 56, h: 18, startScale: 0.5, endScale: 1.7 },
  },
  {
    id: "left-tall",
    kind: "typo",
    typoEyebrow: "04 · Глава",
    typoDisplay: "1998",
    typoCaption: "Партнёрство 4Life",
    typoMobileCaption: "РФ · ЕАЭС",
    desktop: { cx: -27, cy: -8, w: 20, h: 42, startScale: 0.5, endScale: 3.35 },
    mobile: { cx: -36, cy: -3, w: 24, h: 34, startScale: 0.5, endScale: 2.15 },
  },
  {
    id: "right-mid",
    kind: "photo",
    alt: "Спокойный живой разговор и обмен личным опытом",
    focalPosition: "50% 36%",
    desktop: { cx: 28, cy: -1, w: 24, h: 25, startScale: 0.5, endScale: 3.15 },
    mobile: { cx: 36, cy: 2, w: 24, h: 32, startScale: 0.5, endScale: 2.3 },
  },
  {
    id: "bottom-center",
    kind: "photo",
    alt: "Камерное рабочее пространство для спокойного планирования",
    focalPosition: "50% 46%",
    desktop: { cx: 3.5, cy: 29.5, w: 21, h: 26, startScale: 0.5, endScale: 2.75 },
    mobile: { cx: -3, cy: 33.5, w: 60, h: 18, startScale: 0.5, endScale: 1.95 },
  },
  {
    id: "bottom-left",
    kind: "typo",
    typoEyebrow: "География",
    typoDisplay: "РФ · ЕАЭС",
    typoCaption: "Прямая модель без посредников",
    desktop: { cx: -24, cy: 28.5, w: 27, h: 23, startScale: 0.5, endScale: 3.85 },
    mobile: null,
  },
  {
    id: "bottom-right-accent",
    kind: "typo",
    typoEyebrow: "Основа",
    typoDisplay: "4LIFE",
    typoCaption: "Единая платформа",
    desktop: { cx: 26.5, cy: 25.5, w: 18, h: 18, startScale: 0.5, endScale: 4.25 },
    mobile: null,
  },
] as const;

// ── ACT III: UNBOXED 3-PILLAR SWISS LEDGER (Fresh First Reveal of 70+ / −25% / 1 на 1) ──
export const SWISS_PILLAR_LEDGER: readonly [
  PillarLedgerSpec,
  PillarLedgerSpec,
  PillarLedgerSpec,
] = [
  {
    id: "infrastructure",
    index: "01",
    category: "Инфраструктура",
    metric: "70+",
    metricUnit: "стран с единым доступом",
    title: "Завод и доставка уже работают за вас",
    insight:
      "Не нужны товарные запасы, закупки впрок и ручные отправки. Выпуск формул в США и доставка по России полностью на стороне 4Life.",
    detailLabel: "Как устроена отгрузка по России",
    detailText:
      "Официальный склад в Москве выдаёт заказы в день обращения и отправляет посылки курьерской службой в 89 регионов с проверкой подлинности на каждой упаковке.",
  },
  {
    id: "direct-model",
    index: "02",
    category: "Прямая модель",
    metric: "−25%",
    metricUnit: "от одной упаковки",
    title: "Вознаграждения вместо бюджета на рекламу",
    insight:
      "Вместо торговых сетей и наружной рекламы 4Life платит людям, которые делятся опытом и открывают покупателям прямой доступ к цене склада.",
    detailLabel: "Почему скидка действует сразу",
    detailText:
      "Партнёрский код сразу убирает розничную наценку без обязательных закупок, а единая облачная система автоматически закрепляет покупку за рекомендателем.",
  },
  {
    id: "mentorship",
    index: "03",
    category: "Сопровождение",
    metric: "1 на 1",
    metricUnit: "личное наставничество",
    title: "Спокойный ритм рядом с вашей профессией",
    insight:
      "Прямая поддержка Александра Тощева без давления и сложных анкет, с официальными рублёвыми выплатами в России с первого же месяца.",
    detailLabel: "Как происходит официальный вывод",
    detailText:
      "С первых начислений бонусы оплачивают ваши собственные заказы, а при росте дохода переводятся официально на банковскую карту или расчётный счёт в РФ.",
  },
] as const;

export const ZOOM_EXIT_COORDINATES: readonly [
  ExitCoordinateSpec,
  ExitCoordinateSpec,
  ExitCoordinateSpec,
] = [
  {
    index: "01",
    label: "Свободный старт",
    value: "От одной упаковки без обязательных закупок",
  },
  {
    index: "02",
    label: "Официально в РФ",
    value: "Прозрачные перечисления на карту или счёт",
  },
  {
    index: "03",
    label: "Глубина масштаба",
    value: "15 ступеней развития и премии первого года",
  },
] as const;

export const ZOOM_EXIT_COPY = {
  watermark: "LIFE REWARDS · 1998",
  eyebrow: "Открытая модель · Россия и Евразия",
  statement:
    "Точная математика выплат, все 15 ступеней развития и порядок официального вывода в России собраны на отдельной странице.",
  primaryCta: "Открыть модель партнёрства",
  secondaryCta: "Обсудить с Александром",
} as const;

/**
 * Converts target visible coordinates at `progress = 0` into anti-blur CSS layout box
 * inside a `transform-origin: center center` layer starting at `placement.startScale`.
 * Because `rawOffset = visualCenter / startScale` and `rawSize = visualSize / startScale`,
 * applying `scale3d(startScale, startScale, 1)` lands on the exact desired visual rect
 * while rasterizing the layer at 2x–4x native pixel density.
 */
export function computeAntiBlurCssBox(placement: VisualTilePlacement): ComputedCssBox {
  const s = placement.startScale;
  return {
    rawLeftVw: Number((placement.cx / s).toFixed(3)),
    rawTopSvh: Number((placement.cy / s).toFixed(3)),
    rawWidthVw: Number((placement.w / s).toFixed(3)),
    rawHeightSvh: Number((placement.h / s).toFixed(3)),
    startScale: s,
    endScale: placement.endScale,
  };
}

/**
 * Evaluates a tile's exact visible bounding rectangle in viewport units relative to screen center
 * `(-50..+50)` at any normalized scroll progress `p ∈ [0..1]`.
 */
export function computeVisualRectAtProgress(
  placement: VisualTilePlacement,
  rawProgress: number,
): VisualRect {
  const p = Math.max(0, Math.min(1, Number.isFinite(rawProgress) ? rawProgress : 0));
  const box = computeAntiBlurCssBox(placement);
  const currentScale = box.startScale + (box.endScale - box.startScale) * p;
  const cx = box.rawLeftVw * currentScale;
  const cy = box.rawTopSvh * currentScale;
  const width = box.rawWidthVw * currentScale;
  const height = box.rawHeightSvh * currentScale;
  return {
    left: Number((cx - width / 2).toFixed(3)),
    right: Number((cx + width / 2).toFixed(3)),
    top: Number((cy - height / 2).toFixed(3)),
    bottom: Number((cy + height / 2).toFixed(3)),
    width: Number(width.toFixed(3)),
    height: Number(height.toFixed(3)),
  };
}

/**
 * Returns the exact axis-aligned separation gap between two rectangles.
 * Positive value = clean Swiss gutter gap; `<= 0` = touching or overlapping.
 */
export function computeRectSeparation(a: VisualRect, b: VisualRect): number {
  const gapX = Math.max(b.left - a.right, a.left - b.right);
  const gapY = Math.max(b.top - a.bottom, a.top - b.bottom);
  return Number(Math.max(gapX, gapY).toFixed(3));
}

export interface WebGLTileFrame {
  readonly centerXPx: number;
  readonly centerYPx: number;
  readonly widthPx: number;
  readonly heightPx: number;
  readonly radiusPx: number;
  readonly borderPx: number;
  readonly bezelAlpha: number;
  readonly visible: boolean;
}

/**
 * C² smooth cinema crane dive curve (`f(0)=0`, `f(1)=1`, `f'(0)=0`, `f'(1)=0`).
 * Blends 65% cubic smoothstep + 35% quintic smootherstep so crossing the sticky entry
 * threshold accelerates smoothly from zero velocity (no abrupt "falling into a pit" shock),
 * glides steadily through the slow-motion dive, and settles softly into the exit veil.
 */
export function shapePortalDiveProgress(rawProgress: number): number {
  const p = Math.max(0, Math.min(1, Number.isFinite(rawProgress) ? rawProgress : 0));
  const cubic = p * p * (3 - 2 * p);
  const quintic = p * p * p * (p * (6 * p - 15) + 10);
  return 0.65 * cubic + 0.35 * quintic;
}

/**
 * Parses CSS `object-position` percentages (e.g. `"50% 36%"`) into normalized `[0..1, 0..1]`
 * top-down coordinates for 1:1 parity between DOM `object-cover` and OGL fragment UVs.
 */
export function parseFocalPosition(focalPosition?: string): readonly [number, number] {
  if (!focalPosition) return [0.5, 0.5];
  const parts = focalPosition.trim().split(/\s+/);
  const parsePart = (raw?: string): number => {
    if (!raw) return 0.5;
    const num = Number.parseFloat(raw);
    if (!Number.isFinite(num)) return 0.5;
    return Math.min(1, Math.max(0, raw.endsWith("%") ? num / 100 : num));
  };
  return [parsePart(parts[0]), parsePart(parts[1])];
}

/**
 * Computes exact viewport-space CSS pixel geometry for a photo tile in the OGL WebGL2 stage
 * at normalized scroll progress `p ∈ [0..1]`, matching DOM `computeAntiBlurCssBox` 1:1.
 */
export function computeWebGLTileFrame(
  box: ComputedCssBox,
  isCenter: boolean,
  rawProgress: number,
  viewportW: number,
  viewportH: number,
  shadowPadPx = 56,
): WebGLTileFrame {
  const p = Math.max(0, Math.min(1, Number.isFinite(rawProgress) ? rawProgress : 0));
  const scale = box.startScale + (box.endScale - box.startScale) * p;
  const centerXPx = ((box.rawLeftVw * scale) / 100) * viewportW;
  const centerYPx = ((box.rawTopSvh * scale) / 100) * viewportH;
  const widthPx = ((box.rawWidthVw * scale) / 100) * viewportW;
  const heightPx = ((box.rawHeightSvh * scale) / 100) * viewportH;
  const radiusPx = (isCenter ? 32 : 24) * scale;
  const borderPx = isCenter
    ? Math.min(2.7, Math.max(1.35, 3.2 * scale))
    : Math.min(2.2, Math.max(1.25, 2.2 * scale));
  // Matches centerBezelRef fade window [0.62 .. 0.87]
  const bezelAlpha = isCenter ? Math.max(0, Math.min(1, 1 - (p - 0.62) / 0.25)) : 1;

  const halfW = widthPx * 0.5 + shadowPadPx;
  const halfH = heightPx * 0.5 + shadowPadPx;
  const visible =
    isCenter ||
    (Math.abs(centerXPx) - halfW <= viewportW * 0.52 &&
      Math.abs(centerYPx) - halfH <= viewportH * 0.52);

  return {
    centerXPx,
    centerYPx,
    widthPx,
    heightPx,
    radiusPx,
    borderPx,
    bezelAlpha,
    visible,
  };
}
```
