# ЭТАЛОННЫЙ ВЕБ-АРСЕНАЛ AWWWARDS 2026+ (АДАПТИРОВАН ПОД СТЕК 4LIFE BIOPHYSICS)

> **Статус документа:** Полная, очищенная от противоречий Markdown-редакция 47-страничной инженерной памятки Awwwards 2026+ (перенесена из PDF со всеми полезными паттернами, цифрами охвата, 8-строчной матрицей паритета и эталонным кодом — и жёстко синхронизирована с реальным `package.json`, `src/utils/devicePerformance/`, `src/lib/rafLoop.ts` и `docs/MEDIA_SPEC_2026.md`).
> **Автоматическое правило стека (`package.json` — единственный источник версий):** перед использованием версионно-зависимых API агент обязан свериться с фактическими версиями в `package.json` (текущий стек: `Vite`, `React`, `TypeScript`, `Tailwind CSS 3.4`, `GSAP`, `Framer Motion`, `Lenis`, `OGL`, `Swiper`, `src/lib/rafLoop.ts`, `WebP Lossy + Sharp YUV`). **ЗАПРЕЩЕНО** без прямого запроса переводить проект на чужой стек (`Next.js`, `Tailwind v4 (@theme)`, `Tempus`, `Embla` при установленном `Swiper` / CSS `scroll-snap`, `AVIF/JXL` по умолчанию) или писать API из неустановленных версий пакетов.

---

## 1. ПРИНЦИП 80/20 И ИНЖЕНЕРНАЯ ЦЕЛЬ (CORE WEB VITALS)

Индустрия Awwwards-разработки 2026+ для коммерческих флагманов строится на балансе **80/20**:
- **80% движения** — нативный **GPU Compositor Thread** с `0 КБ` дополнительного JS (`transform`, `opacity`, композиторный `clip-path`, CSS `linear()` springs, `animation-timeline: view()/scroll()` внутри `@supports`, CSS Grid `0fr → 1fr`, `scroll-snap-type`, WAAPI).
- **20% хореографии** — полностью бесплатный **GSAP 3.13** (`ScrollTrigger`, `ScrollTrigger.batch()`, `SplitText`, `Flip`, `MorphSVG`, `DrawSVG`, `Observer`, `Draggable + InertiaPlugin`, `quickTo`, `quickSetter`, `gsap.matchMedia()`), **Lenis 1.3** (только десктоп с мышью), **Framer Motion 11** (декларативные UI-переходы / `layoutId` / модалки) и бюджетный **OGL** (управляется по реальному кадру `≤ 4.5 мс` и слотам `≤ 4` контекста на страницу, `0` на `low` и `touch-*`).
- **Пороги производительности (75-й перцентиль CrUX):** `LCP ≤ 2.5 с`, `INP ≤ 200 мс`, `CLS ≤ 0.1`, запас `≥ 30%` CPU/GPU (`≤ 4.5 мс` @144Hz, `≤ 2.8 мс` @240Hz, `≤ 9 мс` @60Hz Low).

---

## 2. СИСТЕМА ТИРИНГА ЖЕЛЕЗА V2 (ЖИВОЙ КОД В `src/utils/devicePerformance/devicePerformance.ts`)

Движок V2 отдаёт **6 рабочих корзин (`DeviceBucket`)** и выставляет `document.documentElement.dataset.perfTier` / `dataset.perfBucket` (что позволяет переключать визуальные режимы через чистый CSS `[data-perf-tier="low"]` без React-ререндеров):
`desktop-high` · `desktop-medium` · `desktop-low` · `touch-high` · `touch-medium` · `touch-low`.

### 9 критических уязвимостей V1, устранённых в V2:
1. **Не обрезать `rawGpu` до скоринга:** усечение до 50 символов допускается только для `displayGpu` (UI/логи), иначе ANGLE-строки (`ANGLE (Apple, ANGLE Metal Renderer: Apple M5 Ultra, ...)`) теряют маркеры `Ultra/Max/Xe` на 47-м символе.
2. **Очистка `(R)` и `(TM)` до парсинга (исправленная регулярка):**
   ```ts
   function normalizeGpuString(raw: string): string {
     return raw
       .toLowerCase()
       .replace(/\(r\)|\(tm\)|®|™/gi, "")
       .replace(/\s+/g, " ")
       .trim();
   }
   ```
   *(В исходном PDF была опечатка `/r|tm|®|™/g` без экранированных скобок — в проекте используется строго исправленный вариант. Без очистки `Intel(R) UHD 770` обходит фильтр в `medium`, а `Adreno(TM) X1-85` теряет 36 баллов.)*
3. **Точный фильтр `isWeakIntegrated` для AMD:** не роняет `AMD Radeon 8060S/8050S (Strix Halo)`, `Radeon PRO W7900` и современные `Ryzen 8000/9000` APU.
4. **Актуальный словарь чипов 2025–2026:** корректно распознаёт `Arm Mali-G1-Ultra MC12`, `Immortalis-G925`, `Samsung Exynos Xclipse 940/950/960`, `Snapdragon X Elite (Adreno X1)`, `Intel Arc 130V/140V`, `Apple M4/M5/M6`.
5. **Блокировка программных CPU-рендереров:** `SwiftShader`, `llvmpipe`, `softpipe`, `lavapipe`, `Microsoft Basic Render Driver`, `Apple Software Renderer`, `Mesa Offscreen`, `GDI Generic` → принудительно `score = 10`, `tier = "low"`.
6. **Маскировка Safari и Firefox RFP:** Safari маскирует `Apple GPU` + 2/8 ядер и не отдаёт `deviceMemory` (компенсируется через `hasWebGPU` и `physMaxPx`); Firefox с `privacy.resistFingerprinting` (`"mozilla"` или Firefox + 2 ядра + `"unknown"`) переводится в консервативный `medium`, не роняя RTX в `low`.
7. **Точное разделение Touch vs Desktop (`iPadOS` и сенсорные ноутбуки):**
   `(pointer: coarse) && (hover: none)`, `(any-pointer: fine)` и `maxTouchPoints > 1 && /macintosh/i.test(ua)` для iPadOS. **Запрещено** определять тач через `"ontouchstart" in window`!
8. **Освобождение тестового WebGL-контекста:** обязательно вызывать `gl.getExtension("WEBGL_lose_context")?.loseContext()` сразу после чтения `UNMASKED_RENDERER_WEBGL`, чтобы не тратить один из 8–16 слотов браузера.
9. **Асинхронное уточнение WebGPU + Runtime Frame-Time Governor:** проверка `adapter.info?.isFallbackAdapter` (вместо устаревшего `adapter.isFallbackAdapter` с Chrome 138) + фоновый контроль времени кадра (`> 28 мс` в течение 14 кадров подряд → плавный даунгрейд тира при тепловом троттлинге TBDR GPU через ~45 с или 30 FPS в iOS Low Power Mode).

### Лимиты `maxCanvasDpr` из профиля V2:
- `desktop-high`: `Math.min(dpr, 2)` (для полноэкранных фоновых шейдеров рекомендуется `≤ 1.5`)
- `desktop-medium`: `Math.min(dpr, 1.5)` (для тяжёлых фоновых шейдеров — `1.0`)
- `touch-high`: `Math.min(dpr, 1.5)`
- `touch-medium`: `1.0`
- `desktop-low` и `touch-low`: `0` (**нулевой WebGL/Canvas**).

---

## 3. КАРТА ВЕБ-ПЛАТФОРМЫ (ДЕКАБРЬ 2026): ОХВАТ, ВЕРСИИ И ОБЯЗАТЕЛЬНЫЕ ФОЛБЭКИ

| Технология / API | Статус | Охват / Версии | Правило для агента и обязательный фолбэк |
| :--- | :--- | :--- | :--- |
| `transform`, `opacity`, `clip-path`, CSS Transitions, `@keyframes`, `scroll-snap-type`, WAAPI | **Baseline Widely Available** | ~100% | Фундамент всех 6 тиров; исполняется в GPU Compositor Thread без JS. Для `clip-path` на Safari добавлять `transform: translateZ(0)`. |
| CSS Grid (`97.56%`), Subgrid, `@layer`, Container Queries (`96.03%`), CSS Masks, `svh / dvh / lvh` (`94.26%`) | **Baseline Widely Available** | 94.3–97.6% | Использовать по умолчанию. Для `dvh/svh` всегда ставить фолбэк `height: 100vh;` строкой выше. |
| `backdrop-filter` | **Baseline 2024** | 97.25% (95.62% без префикса; Chrome 76+, FF 103+, Safari 9+) | Писать с `-webkit-backdrop-filter`. **Отключать** на `low`, при `prefers-reduced-transparency: reduce` и **поверх активного WebGL/видео на мобильных**. |
| CSS `linear()` easing (нативные физические пружины) | **Baseline Widely Available** | Все актуальные движки с дек 2023 | Каскадный фолбэк: первой строкой `cubic-bezier(...)`, следом строка с `linear(...)`. |
| `OffscreenCanvas`, `WebGL 2.0` (`97.29%`), `WebP` (`97.33%`), `WOFF2 Variable Fonts` | **Baseline Widely Available** | 97.3%+ | Стандарт изображений проекта: **WebP Lossy + Sharp YUV** (см. `docs/MEDIA_SPEC_2026.md`). |
| `@property`, `@starting-style`, Popover API | **Baseline 2024–2025** | Chrome 85–117+, Safari 16.4–18+, FF 125–128+ | Безопасное прогрессивное улучшение. Не крутить paint-лупы через `@property` на Medium/Low. |
| `Same-Document View Transitions` (`document.startViewTransition`) | **Baseline Окт 2025** | Chrome 111+, Safari 18+, FF 144+ | **НЕ смешивать** с роут-переходом `WaveTransition` (`PopTransitionOverlay`). Допустимо только для внутристраничных морфов (например, внутри `/products`) с обязательным `if (!document.startViewTransition) return update();` и **Just-In-Time Naming** (назначать `view-transition-name` динамически только кликнутому `<img>`, никогда всем карточкам сразу). |
| `CSS Anchor Positioning` (`anchor-name`, `position-area`, `@position-try`) | **Baseline Янв 2026** | ~84% (Chrome 125+, Safari 26+, FF 147+) | Только внутри `@supports (anchor-name: --a)` поверх рабочей базы; не полагаться на `position-visibility` (нет в Firefox). |
| `CSS Scroll-Driven Animations` (`animation-timeline: scroll()/view()`, `view-timeline-name`, `animation-range`) | **Baseline Окт 2026** | Chrome 115+, Safari 26+, FF 159+ | **Строго внутри `@supports (animation-timeline: view())` и `(prefers-reduced-motion: no-preference)`.** Базовое состояние элемента всегда видимое (`opacity: 1`). **Критично 1:** объявлять `animation-timeline` и `animation-range` строго **ПОСЛЕ** шортката `animation` (иначе шорткат молча сбросит таймлайн в `auto`)! **Критично 2:** задавать `animation-duration: 1ms` для Firefox 159+. **Критично 3:** НЕ вешать `view()` на элемент *внутри* `position: sticky` (его `exit-crossing` заморожен, пока блок прилип) — вешать `view-timeline-name` на **внешний не-sticky трек** или использовать `IntersectionObserver` / GSAP. Полифил `flackr/scroll-timeline` не использовать (конфликтует с CSS Nesting и `animation-range`). |
| `sizes="auto"` (с `loading="lazy"`), `contrast-color()`, `field-sizing: content` | **Baseline Осень 2026** | Safari 27 / FF 158–159 | Прогрессивное улучшение. **Запрещено** ставить `loading="lazy"` и `sizes="auto"` на LCP-картинку. |
| `WebGPU` (`navigator.gpu`) | **Limited** | ~88.6% (нет в FF на Linux/Android/Intel Mac) | Использовать только как хинт в `refineProfileWithWebGPU()` с автооткатом на WebGL 2.0 / CSS. |
| `transition-behavior: allow-discrete` (`89.61%`, нет в FF), `interpolate-size`, `calc-size()`, `::scroll-button()`, `Speculation Rules`, `LoAF` (`69.3%`), `@media (prefers-reduced-data)` (`0%`) | **НЕ Baseline / 0% поддержки** | Ограничено / Chromium-only | **Запрещено как единственный путь.** Аккордеоны — CSS Grid `0fr → 1fr` или GSAP Flip; карусели — CSS `scroll-snap` / Swiper 12; экономия трафика — `navigator.connection?.saveData`. |

---

## 4. ИНЖЕНЕРНАЯ РЕАЛЬНОСТЬ: WASM, БИБЛИОТЕКИ, ВИДЕО И ТИПОГРАФИКА

1. **Миф о «WASM быстрее для UI»:** WASM не имеет прямого доступа к DOM; каждый переход через мост `JS ↔ WASM` стоит ~100 нс, а бинарник ~480 КБ добавляет 60–80 мс к старту. Рантаймы Rive (`~373 КБ brotli`) и ThorVG dotLottie (`~433 КБ brotli + 23 КБ JS`) тяжелы для первого экрана. Обычный DOM/UI всегда быстрее на **GPU Compositor (CSS/WAAPI)** или чистом JS/GSAP. Если Rive/dotLottie когда-либо понадобятся — строго `import()` при входе в экран и строго один рендер-бэкенд (не импортировать Canvas2D + WebGL2 + WebGPU разом).
2. **Инструменты нашего проекта (уже в `package.json`, без лишнего веса):**
   - **Скролл и хореография:** `gsap@3.13` (`ScrollTrigger`, `ScrollTrigger.batch()`, `SplitText`, `Flip`, `MorphSVG`, `DrawSVG`, `Observer`, `Draggable + InertiaPlugin`, `quickTo` без аллокаций GC, `quickSetter` на 50–250% быстрее `gsap.set()`, `gsap.matchMedia()`) + `lenis@1.3` (только десктоп с мышью, `syncTouch: false`, `data-lenis-prevent` на скроллируемых модалках).
   - **Единый Master-Loop:** `src/lib/rafLoop.ts` + синхронизация `lenis` и `gsap.ticker` (`gsap.ticker.lagSmoothing(0)`) в `src/App.tsx`. **Не создавать** лишние конкурирующие `requestAnimationFrame`-циклы в компонентах!
   - **Декларативный UI React:** `framer-motion@11` (общие `layoutId`, модалки, аккуратные переходы).
   - **2D-шейдеры и GPU-плоскости:** `ogl@1.0` (~15 КБ core / ~29 КБ total — в 10× легче Three.js / PixiJS v8 ~249 КБ).
   - **Карусели:** сначала чистый CSS `scroll-snap-type: x mandatory` (`0 КБ JS`), а для сложных свайп-галерей с виртуальными слайдами — уже установленный `swiper@12`.
3. **Аппаратные видео-лупы (4–6 с):** декодируются выделенным медиаблоком чипа (VPU), не грузят шейдерные ядра GPU — идеальны для атмосферы на Medium и Touch-High.
   - Обычные лупы проекта: `VP9 WebM + H.264 MP4` (см. `docs/MEDIA_SPEC_2026.md`, `muted loop playsInline`, постер `WebP`, пауза offscreen через `IntersectionObserver`, выкл. при `saveData`).
   - Видео с прозрачным фоном (альфа-канал): `VP9 WebM` (Chrome/Firefox) + `HEVC с альфа-каналом` (Safari).
4. **Кинетическая и вариативная типографика:**
   - Кегль масштабировать через `clamp(minRem, calc(rem + vw), maxRem)` (WCAG 1.4.4).
   - **Ось `GRAD` против оси `wght`:** анимация `wght` меняет ширину глифов и провоцирует layout reflow всей строки на каждом кадре; ось `GRAD` (Grade) меняет оптическую толщину без сдвига геометрии. Любые цикличные анимации `font-variation-settings` ставить на паузу вне экрана через `IntersectionObserver`.

---

## 5. ШЕСТНАДЦАТЬ ЖЁСТКИХ ЗАКОНОВ 60/120/240 FPS, ОПТИКИ И ПАМЯТИ (VRAM / SAFARI / GECKO)

1. **Единый цикл (`rafLoop.ts` / `gsap.ticker`) и разделение Read-then-Write:** никогда не чередуй чтение геометрии (`getBoundingClientRect()`, `offsetHeight`) и запись стилей в одном кадре (Layout Thrashing убивает INP) — кэшируй `rect + window.scrollY` на `pointerenter` и `ResizeObserver`. Ноль `setState` внутри `scroll` / `pointermove` / `rAF`.
2. **Только композиторные свойства GPU + трюк с тенью:** анимируй исключительно `transform` (`translate3d`, `scale3d`), `opacity` и композиторный `clip-path` (с `transform: translateZ(0)` для Safari). Не анимировать `top/left/width/height/margin/padding/font-size/box-shadow/background-position` и ось `wght` в потоковом тексте. **Трюк для дорогой hover-тени:** рендери тень один раз на псевдоэлементе `::after` и плавно анимируй только его `opacity`.
3. **Точечный `will-change` против крашей iOS Jetsam:** каждый композитный слой ест физическую VRAM (~300–500 МБ практический предел WebGL-вкладки на iOS, жёсткий потолок процесса WebContent ~2 ГБ). **Запрещено** вешать постоянный `will-change: transform` на десятки карточек и на `low` / `touch-*` — добавлять только перед движением и сбрасывать в `auto`.
4. **Бюджет WebGL-контекстов и лимит DPR:** Chrome ограничивает до 16 WebGL-контекстов на домен, мобильные браузеры могут терять контекст после 8, а ресайз экранного WebGL-канваса в iOS Safari исторически даёт утечку памяти. Управляй WebGL по **реальному бюджету кадра (`≤ 4.5 мс @144Hz`, запас `≥ 30%`) и слотам (`≤ 4` контекста на страницу, `0` WebGL на `low` и `touch-*`)**. Совмещение двух лёгких WebGL-слоёв в одном вьюпорте на `desktop-high`/`desktop-medium` (как `Fluid + Grid3D` в Секции 2) и event-driven OGL с `0%` idle GPU (как Секция 4) разрешены при подтверждённом запасе 144 FPS; всегда ставь паузу через `IntersectionObserver + document.hidden`, вызывай `destroy()/dispose()` + `WEBGL_lose_context` при `unmount` и избегай 30+ октавных FBM-шейдеров.
5. **Дисциплина `backdrop-filter` на `low` и мобильных:** на `low`, при `prefers-reduced-transparency: reduce` и **на мобильных (`touch-*`) поверх активного WebGL/видео** стекло заменяется плотным обсидианом (`rgba(15, 23, 42, 0.92)` + статичный `1px` анодированный край) — на iPhone/iPad это сразу возвращает 8–12 FPS. На `desktop-high`/`desktop-medium` аккуратный `backdrop-filter` поверх `SectionFluidEffect` (как в главах Секции 2) или в `visibility: hidden` hover-плашках допустим при подтверждённом 144 FPS бюджете.
6. **Правило статичного шума для SVG-фильтров:** запрещено анимировать `baseFrequency`/`seed` в `feTurbulence` или вешать полноэкранный `feDisplacementMap` на скролл (убивает средний Android, вызывает «плиточный разрыв» в Safari; `backdrop-filter: url(#svg)` не работает в Safari/Firefox). Для зерна используй статичный тайл (`obsidian-grain-256.png` или SVG `200×200` с `color-interpolation-filters="sRGB"`, `opacity: 0.04–0.06`) на `1.0×` (вне параллакса). Если на `desktop-high` нужна «живая киноплёнка», смещай чуть увеличенный статический слой через `steps(4)` + `translate3d()`, без пересчёта самого фильтра.
7. **Двойной запрет на `content-visibility: auto`:**
   - Никогда на секциях с `ScrollTrigger` (`pin: true`) и их родителях (ломает координаты пина).
   - Никогда на компактных/средних скроллящихся витринах карточек с картинками (≤ 40 шт.) — в Windows Firefox/WebRender вызывает `ZwGdiDdDDICreateAllocation` фризы 35–50 мс.
8. **Нативные 120 Гц ProMotion на iOS Safari:** WebKit на iPhone/iPad (включая Chrome/Firefox на iOS) ограничивает `requestAnimationFrame` до 60 Гц (и 30 Гц в Low Power Mode), тогда как нативный скролл и композиторный CSS (`scroll-snap`, `animation-timeline: view()`) работают до **120 Гц**. На всех `touch-*` — строго `lenis === null`, `syncTouch: false`, `touch-action: pan-y`. (Хрупкий эксплойт обхода 60 FPS через `MessageChannel + OffscreenCanvas` в продакшне запрещён.)
9. **Физика `Lenis` (`lerp` против `duration`) и приоритет `Lenis + GSAP` в кадре:** в `lenis@1.3+` одновременная передача `duration` + `easing` **полностью отключает `lerp`** и растягивает последние `10px` в длинный `1px`-дёрганый хвост (это касается и `SmoothModalScroll`!). Для колеса мыши использовать **чистый физический `lerp` (`0.045–0.11`, без `duration`/`easing`)** — `duration` оставлять только для программных `scrollTo`. В `App.tsx` подключать Lenis строго с приоритетом **`gsap.ticker.add(ticker, false, true)`**, чтобы `window.scrollTo()` исполнялся **ДО** любых transform-записей GSAP и не провоцировал синхронный `FlushPendingNotifications(Layout)` в Firefox (`57% Layout` в `FrameRequestCallback`). Для зум-порталов на ПК оставлять `ScrollTrigger.create({ trigger, start, end, invalidateOnRefresh: true, onRefresh })` источником границ `st.start`/`st.end`, а `tl.progress()` и OGL кормить напрямую из дробного `lenis.animatedScroll` в `lenis.on("scroll")`. В многословных скролл-эффектах (`SyncedScrollTextReveal`) кэшировать `prevLocalT` на слово, пропуская уже зафиксированные узлы.
10. **Тонкие рамки и шрифт на масштабируемых плитках (Firefox WebRender & Chrome Blink):** в Firefox на `1×` DPR тонкий CSS `border: 1–2px` поверх масштабируемого (`scale()`) DOM-элемента щёлкает `1px ↔ 2px`, а в OGL смешивание тонких `1.25px` линий в `sRGB` без гамма-коррекции даёт провал яркости на полупикселях даже в Chrome; масштабируемый DOM-текст в Windows дёргается от ClearType/WebRender-хинтинга. **Не лечить фальш-фиксами** `rotateZ(0.01deg)`, `padding: 2px` или жёлтым `inset` blur. Эталонный 6-бакетный стандарт (Секция 4):
    - `desktop-high` / `desktop-medium`: **все 7 плиток** (4 фото + 3 текстовые карточки, запечённые 1× после `document.fonts.status === "loaded"` / `ready` в `LINEAR_MIPMAP_LINEAR` текстуры) и все 7 золотых рамок рисует 1 **event-driven OGL WebGL2** с **точным 1D бокс-интегралом покрытия + Linear RGB (`pow 2.2` / `pow 1/2.2`) + `2×`/`1.5×` SSAA на 1× мониторах** (`0%` idle GPU, предзагрузка чанка в `coldBootWarmup`, прогрессивная заливка по 1 текстуре/карточке за `rAF`-кадр под прелоадером, свежий `<canvas>` на каждый маунт, динамический `renderer.dpr`, `sr-only` текст для SEO/доступности, пропуск GSAP-скраба скрытых DOM-плиток).
    - `desktop-low`: `0` WebGL, `0` blur-теней, лёгкий DOM/GSAP поверх CSS `position: sticky` (чёткий шрифт без `scale(0.5)` пикселизации Firefox) и чистые безрамочные фото.
    - `touch-high / medium / low`: нативный CSS `animation-timeline: view()` (`0` JS на скролле) с чёткими золотыми рамками (на `2x–3x` Retina рамки не щёлкают; на `touch-low` убираем тяжёлые blur-тени ради 60 FPS; статика — только для `prefers-reduced-motion`, `Save-Data` и браузеров без `view()`).
11. **Холодный старт (`coldBootWarmup`) и компиляция WebGL2 — БЕЗ взрывов посреди активного скролла:**
    - Все прогретые под прелоадером `HTMLImageElement` обязаны удерживаться в модульном `Map` с лимитом (иначе GC выкинет декодированный буфер ещё до скролла), а в JSX рендериться с `lazyLoad={false}` / `loading="eager"` (и без лишнего `useInView` при `lazyLoad={false}`).
    - **Запрещено запускать создание WebGL2-контекста (`new Renderer()`) и компиляцию HLSL-шейдеров (`new Program()`, `50–80 мс` на Windows D3D11) через `IntersectionObserver(1200–1500px)` или принудительный `requestIdleCallback({ timeout })` прямо посреди скролла!** Event-driven WebGL2-сцены (`0%` idle GPU) обязаны предзагружать чанк в `coldBootWarmup` и инициализироваться либо **под непрозрачной шторкой прелоадера**, либо строго в реальном покое (`requestIdleCallback` **без** `timeout` + проверка `!getScrollState().isScrolling`).
    - Тяжёлую загрузку текстур и Canvas2D-запечку карточек дробить по **1 ресурсу за кадр (`rAF`)** и проверять быстрый путь `document.fonts.status === "loaded"` до `document.fonts.ready` (избегая синхронного `DoFlushLayout`).
    - Реальную гладкость первого холодного скролла всегда измерять строго на **`npm run build` + `npm run preview`** (в `vite dev` unbundled ES-модули и HMR дают ложный джанк).
12. **Порталы, блокировка скролла, `.selectable-text` и SVG-анимации:**
    - Нескроллящиеся модальные порталы (`createPortal(..., document.body)`, например `DocumentaryFilmReel`) помимо `acquireScrollLock()` обязаны глушить фоновый скролл через `{ passive: false }` обработчик `wheel` (иначе `Lenis` на `window` может продолжить крутить фон).
    - Плавающие DEV-панели обязаны скрываться по событию `modal-state-change`, чтобы не перекрывать контент модалок.
    - Никогда не оборачивать копируемый адрес/текст (`.selectable-text`) внутрь `<a href>` — клик-ссылку на карту выносить на заголовок/кнопку, а сам адрес оставлять чистым выделяемым текстом.
    - В `Framer Motion` никогда не анимировать атрибут SVG `<circle cx={...}>` без явного `initial` (даёт `cx="undefined"` в консоли) — задавай статический `cx` и двигай через композиторный `x`.
13. **Гигиена Firefox WebRender Display List и глобальных CSS-селекторов:**
    - **Запрет вечного `animation-fill-mode: forwards`** с `opacity`/`transform` на карточках сеток: в Gecko это навсегда оставляет все карточки в активных `nsDisplayOpacity` + `nsDisplayTransform` слоях. Снимать класс входа по `onAnimationEnd` (`e.currentTarget.classList.remove(...)`, `0` `setState`).
    - **Максимум 1 скруглённый клип (`overflow: hidden + border-radius`) на карточку:** 2–3 вложенных `overflow: hidden` + `border-radius` перегружают `ClipManager::DefineClipChain` / `DefineRoundedRectClip` (30–44 мс CPU).
    - **Неактивные декоративные hover-слои** (`orb`-подсветки, HUD-плашки) держать в `visibility: hidden` в покое (с отложенным `transition: visibility 0s linear ...`): Gecko полностью выкидывает их из Display List на скролле, позволяя спокойно сохранять богатый `backdrop-filter` на `:hover`.
    - **Жёсткий запрет глобальных CSS-селекторов по подстроке атрибута** (`[style*="transform"]`, `[style*="background-image"]`, `[class*="bg-"]`): каждая запись `style.transform` от GSAP/Framer/Lenis превращается в рестайл поддерева по всему документу.
14. **Истинный `0%` Idle CPU, `dt`-независимая физика и чистые таймеры:**
    - Скролл-подписчики в `rafLoop.ts` обязаны передавать `{ idleSleep: true }` (полный сон `rAF` через `~950 мс` покоя); `startRuntimeGovernor` обязан мгновенно останавливаться на `tier === "low"`; все `rAF`/Canvas/WebGL/CSS-анимации обязаны ставиться на паузу на `document.hidden`.
    - Любая Canvas/WebGL-физика обязана быть `dt`-независимой (`Math.pow(damping, dt * 60)` — одинаковая скорость на 60/120/144/240 Гц), кэшировать `CanvasGradient` вне `drawFrame` и батчить отрисовку рёбер в 2–3 бакета прозрачности вместо сотен `stroke()`.
    - В обработчиках скролла — только настоящий leading/trailing throttle (запрет `clearTimeout + setTimeout` 144 раза/сек); `clearInterval` вызывать вне условных флагов (защита от гонок).
15. **Запрет «скрытых CSS-дублей» (`hidden lg:flex`), стабильный `React.memo` и физика Хедера:**
    - Компоненты со слушателями, `ResizeObserver`, `useScroll`, анимациями или картинками (`TextShineEffect`, `SynergyAtelier`, `TubelightNavbar`, фоны закрытого `TheodoreMenu`) **запрещено прятать через `display: none` (`hidden lg:flex` / `lg:hidden`)** — монтировать взаимоисключающе через `useMediaQuery` + `useDeviceProfile()`, а тяжёлые картинки закрытых меню/модалок грузить только после первого открытия.
    - В мемоизированных списках (`React.memo(Card)`) не передавать инлайновые замыкания `() => fn(item)` — только стабильные колбэки.
    - Автоскрытие десктопного Хедера строить по стандарту: верхняя зона фиксации (`scroll <= 90px`), направленный гистерезис (`~14px` вниз / `~18px` вверх), защита только от реальных телепортов (`> 900px`, не `> 150px`), переключение `data-header-hidden` строго при пересечении порога (автопауза CSS-блеска offscreen).
16. **Чистое профилирование в Firefox и `translate="no"`:**
    - В Firefox Profiler для замеров GPU/скролла **всегда снимать галочку «Скриншоты»** (`RendererScreenshotGrabber` съедает ~29% `Renderer` через `glBuffer::mapRange → memcpy`) и тестировать в чистом инкогнито без расширений (переводчики вроде `TransOver` вешают `querySelectorAll` на `scroll` и ломают текстовые узлы без `translate="no"` — ставить `translate="no" className="notranslate"` на DEV-панели и технические счётчики).

---

## 6. МАТРИЦА ВИЗУАЛЬНОГО ПАРИТЕТА ПО 6 КОРЗИНАМ (ПОЛНЫЕ 8 СТРОК ПОД НАШ СТЕК)

> **Принцип:** мы никогда не «отключаем дизайн» на слабых устройствах — мы заменяем тяжёлую вычислительную механику визуально эквивалентной композиторной иллюзией.

| Паттерн | `desktop-high` | `desktop-medium` | `desktop-low` | `touch-high` | `touch-medium` | `touch-low` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Скролл и цикл** | Lenis + `rafLoop` + GSAP | Lenis (облегчённый lerp) + `rafLoop` | Нативный скролл (или лёгкий Lenis для `CustomScrollbar`, `syncTouch: false`), 0 тяжёлых лупов | Нативный 120 Гц скролл (`lenis === null`) | Нативный скролл (`lenis === null`) | Нативный скролл (`0 КБ JS`) |
| **2. Скролл-сцены и параллакс** | GSAP 3.13 `ScrollTrigger` (`scrub`, sticky-порталы) + CSS `view()` | GSAP `ScrollTrigger` на 1–2 ключевых сценах + CSS `view()` | Чистый CSS `animation-timeline` (на не-sticky треке, `@supports`) + фолбэк `IntersectionObserver` | CSS `view()` (нативные 120 Гц) + точечный лёгкий `ScrollTrigger` без тяжёлых пинов | Чистый CSS `view()` (`@supports`) + мягкий `translate3d` | `IntersectionObserver` (`once: true`) + короткий CSS-переход `translate3d(0,14px,0) + opacity` |
| **3. Живая атмосфера / свет** | 1 активный OGL 2D-шейдер (`dpr ≤ 1.5`, пауза offscreen) или видео-луп | Аппаратный видео-луп (`VP9/H.264`) или лёгкий OGL (`dpr = 1.0`, throttle 30–60 FPS) | Пре-рендеренный `WebP` + 1–2 статичных `radial-gradient` + тонкий `1px` анодированный край | Аппаратный видео-луп (720p, пауза offscreen, выкл. при `saveData`) или `WebP` + CSS-дрейф | Пре-рендеренный `WebP` + `radial-gradient` | Статичный `WebP` + многослойный `radial-gradient` (0 WebGL/Canvas) |
| **4. Кинетическая типографика** | GSAP `SplitText` (`lines, words`, `mask: "lines"`, `autoSplit`, после `document.fonts.ready`) | GSAP `SplitText` (`lines`, `self.revert()` после входа) | Шторка `clip-path: inset(0 0 100% 0) → inset(0)` + `force3D: true` на весь заголовок (0 новых DOM-узлов) | GSAP `SplitText` строго `lines` (`self.revert()`) | Шторка `clip-path: inset()` на заголовок | Editorial-выезд `translate3d(0,14px,0) + opacity` за 360 мс |
| **5. Стекло, зерно и тактильность** | `backdrop-filter: blur(14px)` (не поверх WebGL/video), `quickTo` магнит, `translate3d` specular-орб, `linear()` spring, статичный тайл зерна | `backdrop-filter: blur(8px)`, упрощённый магнит, `linear()` spring, статичный тайл зерна | Плотный `#060a14` + `1px` световой кант + `linear()` spring (0 `backdrop-filter`, 0 pointer-лупов) | Нет `:hover`! Тактильный `:active scale(0.96)` на `linear()` spring; `blur ≤ 8px` не поверх видео | Плотный обсидиан + `:active scale(0.97)` на `linear()` spring | Плотный обсидиан + мгновенный `:active scale(0.97)` (140 мс, `INP < 50 мс`) |
| **6. Карусели и аккордеоны** | CSS `scroll-snap` / Swiper 12 (где нужны сложные слайды), CSS Grid `0fr → 1fr` | CSS `scroll-snap` / Swiper 12, CSS Grid `0fr → 1fr` | CSS `scroll-snap` (`0 КБ JS`), CSS Grid `0fr → 1fr` | CSS `scroll-snap` (120 Гц свайп ОС), CSS Grid `0fr → 1fr` | CSS `scroll-snap`, CSS Grid `0fr → 1fr` | CSS `scroll-snap`, CSS Grid `0fr → 1fr` |
| **7. Переходы и FLIP-корзина** | `WaveTransition` (роуты) + Framer `layoutId` / GSAP `Flip` / JIT `view-transition-name` внутри каталога | `WaveTransition` + Framer `layoutId` / CSS `@starting-style` | GPU-композиторная волна `WaveTransition` (`0.15 мс/кадр`) + CSS `@starting-style` дровер | `WaveTransition` + Framer `layoutId` для шторки корзины | `WaveTransition` + CSS `@starting-style` дровер | GPU-композиторная волна `WaveTransition` + быстрый CSS-дровер `translate3d` |
| **8. Вектор и графика** | GSAP `DrawSVG` / `MorphSVG` (или lazy `import()` Rive/dotLottie только если реально нужен сложный стейт-риг) | GSAP `DrawSVG` + оптимизированный SVG | Статичный / CSS-анимированный SVG (`stroke-dashoffset`) + `WebP` | GSAP `DrawSVG` / чистый SVG + CSS | Облегчённый SVG + CSS или короткий видео-клип | Оптимизированный SVG + статичный `WebP` (0 КБ WASM) |

---

## 7. ЭТАЛОННЫЕ ПРОДАКШН-ШАБЛОНЫ КОДА (ПОД НАШ СТЕК)

### Шаблон A. Нативная CSS-пружина `linear()`, безопасный `@supports (animation-timeline: view())` и Smart Glassmorphism (`0 КБ JS`)
```css
/* Базовое состояние ВСЕГДА видимое (защита старых браузеров и reduced-motion) */
.aw-card {
  opacity: 1;
  transform: translate3d(0, 0, 0);
  transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
  /* Каскадный апгрейд на нативную физическую пружину (Baseline Widely Available) */
  transition: transform 0.55s linear(
    0, 0.009, 0.035 2.1%, 0.141, 0.281 6.7%, 0.723 12.9%, 0.938 16.7%,
    1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%,
    1.129 32.8%, 1.051 39.6%, 1.017 43.1%, 0.991, 0.977 51%, 0.974 53.8%,
    0.975 57.1%, 0.997 69.8%, 1.003 76.9%, 1.004 83.8%, 1
  );
}

/* Ховер строго для мыши; тач получает тактильный :active */
@media (hover: hover) and (pointer: fine) {
  .aw-card:hover { transform: translate3d(0, -6px, 0) scale(1.015); }
}
.aw-card:active { transform: translate3d(0, 0, 0) scale(0.97); }

/* Нативный скролл-таймлайн в GPU Compositor (Baseline окт 2026) */
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    @keyframes aw-reveal-up {
      from { opacity: 0; transform: translate3d(0, 28px, 0) scale(0.98); }
      to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
    }
    .aw-reveal {
      /* ВАЖНО: 1ms для Firefox 159+, а animation-timeline строго ПОСЛЕ шортката animation! */
      animation: aw-reveal-up 1ms linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 28%;
    }
  }
}

/* Умный Glassmorphism: стекло на high/medium, плотный обсидиан на low и reduced-transparency */
.aw-glass {
  background: color-mix(in oklch, var(--surface-dark, #060b15) 74%, transparent);
  -webkit-backdrop-filter: blur(14px) saturate(140%);
  backdrop-filter: blur(14px) saturate(140%);
  border: 1px solid color-mix(in oklch, white 12%, transparent);
}
[data-perf-tier="low"] .aw-glass {
  background: color-mix(in oklch, var(--surface-dark, #060b15) 94%, transparent);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}
@media (prefers-reduced-transparency: reduce) {
  .aw-glass {
    background: color-mix(in oklch, var(--surface-dark, #060b15) 94%, transparent);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}
```

### Шаблон B. 6-бакетный GSAP 3.13 `SplitText` (с защитой `document.fonts.ready` и очисткой DOM)
```ts
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import type { DeviceProfile } from "@/utils/devicePerformance/devicePerformance";

gsap.registerPlugin(SplitText, ScrollTrigger);

export function animateEditorialHeadline(el: HTMLElement, profile: DeviceProfile): () => void {
  if (profile.prefersReducedMotion) return () => {};

  // На low-тирах и touch-medium не дробим DOM — шторка на весь блок (force3D для Safari)
  if (profile.tier === "low" || profile.bucket === "touch-medium") {
    const tween = gsap.fromTo(
      el,
      { clipPath: "inset(0 0 100% 0)", y: 20, opacity: 0, force3D: true },
      {
        clipPath: "inset(0 0 0% 0)",
        y: 0,
        opacity: 1,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "clipPath,transform",
        scrollTrigger: { trigger: el, start: "top 86%", once: true },
      },
    );
    return () => tween.kill();
  }

  let cancelled = false;
  let splitInstance: SplitText | null = null;

  const init = () => {
    if (cancelled) return;
    splitInstance = SplitText.create(el, {
      type: profile.inputClass === "touch" ? "lines" : "lines, words",
      mask: "lines",
      autoSplit: true,
      deepSlice: true,
      aria: "auto",
      onSplit(self) {
        const targets = profile.inputClass === "touch" ? self.lines : self.words;
        return gsap.from(targets, {
          yPercent: 110,
          duration: 0.85,
          stagger: profile.inputClass === "touch" ? 0.08 : 0.035,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
          onComplete: () => {
            if (profile.tier !== "high") self.revert();
          },
        });
      },
    });
  };

  if (typeof document !== "undefined" && document.fonts?.ready) {
    void document.fonts.ready.then(init);
  } else {
    init();
  }

  return () => {
    cancelled = true;
    splitInstance?.revert();
  };
}
```

---

## 8. ЖЁСТКИЕ ДИРЕКТИВЫ (DO / NEVER) ДЛЯ ВСЕХ ИИ-АГЕНТОВ ПРОЕКТА

### DO (Обязательно):
1. **Проектируй каждую секцию сразу под все 6 корзин `useDeviceProfile()`** (`desktop/touch × low/medium/high`) и `prefers-reduced-motion: reduce`.
2. **Соблюдай 80/20:** если задача решается GPU-композитором (CSS `transform`/`opacity`/`clip-path`/`linear()`/CSS Grid `0fr → 1fr`/`scroll-snap`), не подключай тяжёлый JS.
3. **Пиши строго под актуальный `package.json`:** проверяй установленные версии (`React`, `Tailwind 3.4`, `GSAP` с `gsap.context()` + `ctx.revert()`, `Framer Motion`, `Lenis`, `OGL`, `Swiper`, `src/lib/rafLoop.ts`, `WebP Lossy + Sharp YUV` по `docs/MEDIA_SPEC_2026.md`).
4. **Храни Zero-Paint дисциплину:** `getBoundingClientRect()` кэшировать на `pointerenter` / `ResizeObserver`; блик по курсору делать движением пре-рендеренного узла через `translate3d`, а НЕ мутацией `radial-gradient(... at var(--x) var(--y))` или `mask-image` на каждый `pointermove`; hover-тени анимировать через `opacity` на `::after`.
5. **Разделяй мышь и тач:** `:hover`, магниты и блики строго внутри `@media (hover: hover) and (pointer: fine)` и `profile.canHover`; на тачах — тактильный `:active` на пружине `linear()` + нативный скролл (`touch-action: pan-y`).
6. **Холодный старт, приоритет кадра, субпиксель и отказоустойчивость:** удерживай прогретые в `coldBootWarmup.ts` картинки в ограниченном модульном `Map` с `loading="eager"`; подключай Lenis первым в тике (`gsap.ticker.add(ticker, false, true)`); скролл-подписчики `rafLoop` вешай с `{ idleSleep: true }`; event-driven WebGL2-сцены (`0%` idle GPU) инициализируй под прелоадером или строго в покое (`!getScrollState().isScrolling`, без принудительного `requestIdleCallback({ timeout })`), дробя тяжёлые текстуры/запечки по `1 шт./rAF`; для длинных десктопных зум-порталов читай дробный `lenis.animatedScroll` поверх границ `ScrollTrigger`; держи корневой `ErrorBoundary`/`errorElement` и на финальном релизном этапе (после готовности всех 7 страниц) добавь статический prerender 7 HTML-страниц + `public/og-image.jpg`.

### NEVER (Строго запрещено):
1. **Не тащи чужие или устаревшие пакеты/API (и не выдумывай фичи не из `package.json`):** `Next.js`, `Tailwind v4 (@theme)`, `Tempus`, `TweenMax/TweenLite/TimelineMax`, `@gsap/shockingly` / `.npmrc`, `ScrollMagic`, `skrollr`, `AOS`, `WOW.js`, `@barba/core`, `keen-slider`, `slick-carousel`, `owl.carousel`, `SplitType`, `Splitting.js`, `Lettering.js`, `lottie-web`, `@use-gesture/react`, `@studio-freight/lenis`, `smoothTouch`, `"ontouchstart" in window`, `navigator.maxTouchPoints > 0` как единственный тест тача.
2. **Не ломай FPS/VRAM, Gecko Display List и оптику:** ноль постоянных `will-change` на Low/Touch и десятках карточек; ноль вечного `animation-fill-mode: forwards` на карточках сеток (снимай класс по `onAnimationEnd`); максимум 1 скруглённый `overflow: hidden + border-radius` на карточку и `visibility: hidden` на неактивных hover-орбах/HUD; ноль глобальных `[style*="transform"]`/`[style*="background-image"]`/`[class*="bg-"]` CSS-селекторов; ноль скрытых через `hidden lg:flex` дублей с хуками/анимациями и инлайновых колбэков в `React.memo(Card)`; ноль компиляции WebGL2 посреди активного скролла (`IO 1200–1500px` / `requestIdleCallback({ timeout })`); ноль `animation-timeline` перед шорткатом `animation`; ноль `animation-timeline: view()` на элементах *внутри* `position: sticky`; ноль `content-visibility: auto` на GSAP-пинах и товарных сетках ≤ 40 шт.; ноль `backdrop-filter` на `low` и поверх WebGL/видео на мобильных (`touch-*`); ноль `y`-параллакса на читаемом тексте (защита от subpixel-дрожания в Firefox WebRender); ноль тонких жёстких CSS `border: 1–2px` на `scale()`-анимируемых десктопных DOM-плитках (использовать event-driven OGL `fwidth()` SDF или чистый безрамочный край, без `rotateZ(0.01deg)` / `padding: 2px` / жёлтого `inset` blur); ноль WebGL сверх бюджета кадра (`≤ 4` контекста на страницу, `0` на `low`/`touch-*`); ноль анимированного `feTurbulence` / скролл-`feDisplacementMap`; ноль 30+ октавных FBM-шейдеров; ноль смешивания Циана и Золота в одной секции.
