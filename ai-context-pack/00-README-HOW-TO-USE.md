# Как использовать `ai-context-pack` в AI Studio Playground

## Что здесь лежит
В этой папке собрано **актуальное ядро проекта** (66 файлов, ~395 КБ ≈ **98–110 тыс. токенов** вместо полного репозитория):

- `ALL_IN_ONE_PLAYGROUND_CONTEXT.md` — **главный файл для загрузки в 1 клик** (всё ядро склеено в один чистый Markdown-документ). Перетащите его в чат Playground вместе с системным промптом, документами из `docs/` и скриншотами.
- `01-config-and-routing/` — `package.json`, строгий TypeScript (`tsconfig.app.json` + `tsconfig.base.json`), Tailwind, Vite, `index.html`, `App.tsx`, `Layout`, `Header`, `Footer`, `SEO`.
- `02-design-system-and-css/` — все глобальные стили, типографика (`.typography-*`), анимации, утилиты, фиксы.
- `03-engines-hooks-and-contexts/` — все хуки, 6-бакетный движок производительности (`devicePerformance.ts`, `usePerformanceTier.ts`), Lenis, `rafLoop`, `scrollLock`, `coldBootWarmup`, `TransitionProvider`, `PageEntrance`, GPU WAAPI `WaveTransition.tsx` + `waveTransitionConfig.ts`.
- `04-ui-primitives-and-icons/` — все переиспользуемые UI-компоненты (`Button`, `KineticHeading`, `OpticalSurface`, `ZeroPaintSpecularRim`, `ParallaxSection`, `SmoothModalScroll`, `LpInfoPopover` и др.) и полный реестр иконок (`icons.tsx`).
- `05-domain-data-and-assets/` — `site.ts`, `Product.ts`, `mediaAssets.ts`, `HomePage.tsx`, `TestSandboxPage.tsx`, `homeExperienceData.ts` + авто-индекс `PROJECT_TREE_AND_CATALOG_INDEX.md` (все 17 продуктов, `docs/`, 215 исходников, 91 медиа-ассет и 6 сервисных файлов `public/`).
- `06-gold-standard-reference/` — актуальный эталон 2026+ (перенесённая на Главную Секция 4 `PartnershipSection`: 6 бакетов, 0 WebGL, 2D анти-блюр Zoom-Parallax Portal, Baseline 2026 CSS `view()`).

## Что прикладывать дополнительно (1–3 файла под конкретную задачу)
Ядро покрывает 100% контрактов сайта, поэтому модель ничего не выдумает. Под конкретную задачу докидывайте к `ALL_IN_ONE_PLAYGROUND_CONTEXT.md` только целевые файлы:

- **Редизайн Секции 5 или другой секции на Главной** → файл самой секции (например, `src/components/sections/FinalCTASection/FinalCTASection.tsx`) + 1 соседняя секция сверху/снизу.
- **Редизайн внутренней страницы** (`/products`, `/how-to-buy`, `/about`, `/about-me`, `/partnership`, `/contact`) → саму страницу (`src/pages/...Page.tsx`) и, если задача касается каталога/экономики, `src/data/productsData.ts` или `src/utils/partnershipEconomics.ts`.
- **Новая страница с нуля** → достаточно `ALL_IN_ONE_PLAYGROUND_CONTEXT.md` + `docs/`.

> Папка лежит в корне вне `src/`, поэтому TypeScript (`tsc`), Vite и продакшен-сборка её полностью игнорируют (0 байт в `dist/`).
