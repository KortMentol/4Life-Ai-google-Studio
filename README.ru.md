<div align="center">

[English](./README.md) · **Русский**

<br />

# 4Life Biophysics

**Флагманский сайт независимого дистрибьютора в эстетике Clinical Obsidian с 6-бакетной адаптивной архитектурой для РФ и ЕАЭС**

<p>
  <img src="https://img.shields.io/badge/React_18_%2B_TS_5.8-Strict-0891b2?style=flat-square&labelColor=060b15" alt="React 18 + TypeScript 5.8 Strict" />
  <img src="https://img.shields.io/badge/Engine-6--Bucket_Adaptive_V2-0891b2?style=flat-square&labelColor=060b15" alt="6-бакетный движок V2" />
  <img src="https://img.shields.io/badge/Motion-GSAP_3.13_%2B_Lenis_%2B_OGL-B9974A?style=flat-square&labelColor=060b15" alt="GSAP 3.13 + Lenis + OGL" />
  <img src="https://img.shields.io/badge/Unit_Tests-87_Passing-0891b2?style=flat-square&labelColor=060b15" alt="87 автотестов" />
</p>

<br />

<!-- Слот под 60fps MP4-демо: перетащите ролик (.mp4 <= 10 МБ) в черновик GitHub Issue и замените <img> ниже на полученную ссылку https://github.com/user-attachments/assets/... -->
<img src="./.github/media/hero-desktop.png" alt="4Life Biophysics — Главный экран в эстетике Clinical Obsidian" width="100%" />

</div>

<br />

## О проекте

**4Life Biophysics** — персональный флагман независимого дистрибьютора 4Life Research **Александра Тощева** (`ID 12299550`, квалификация `Builder Elite`) для аудитории России и Евразии. На сайте собрана коллекция всех **17 официально зарегистрированных в ЕАЭС формул Трансфер Фактор**, прямая схема заказа через московский склад **РЦ 67** с доставкой по **89 регионам РФ** по партнёрской цене `−25%` от 1 упаковки, научная база трансферцевтики и прозрачная модель плана Life Rewards.

Инженерно проект спроектирован как единый организм под **десктопы 144–240 Гц**, **смартфоны и планшеты 120 Гц (ProMotion)** и **бюджетные устройства 60 Гц** без «отключения дизайна» на слабом железе. Тяжёлые вычисления на мощных ПК заменяются визуально равноценными композиторными иллюзиями (`animation-timeline: view()`, нативные CSS-пружины `linear()`, пре-рендеренные атмосферные фоны, `0%` нагрузки в простое).

> [!NOTE]
> **Текущий этап разработки:** ядро движка, сцены 1–4 Главной страницы (`/`) и каталог 17 формул (`/products`) доведены и проверены на 144 FPS с 0 консольных ошибок. Пересборка 5-й секции Главной, полировка корзины/окна продукта, редизайн страниц 3–7, финальная переконвертация медиа в WebP Sharp-YUV и статический пререндер 7 HTML-роутов стоят следующими плановыми этапами.

---

## Визуальная витрина

### Десктоп (`1440×900` · High Tier)

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./.github/media/s2-morphing-cinema.png" alt="Секция 2 — WebGL Fluid, 3D OGL галерея и матовые видеоглавы" width="100%" />
      <br />
      <sub><strong>01 · Морфинг-киноглавы (<code>/</code> S2)</strong> — Интерактивный WebGL2 Fluid в связке с 3D OGL-лентой и матовыми стеклянными видеоглавами.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="./.github/media/s3-flagship-glass.png" alt="Секция 3 — Триада флагманов над горизонтом Земли со стеклянными плашками" width="100%" />
      <br />
      <sub><strong>02 · Триада флагманов (<code>/</code> S3)</strong> — Три базовые формулы над орбитальным горизонтом и матовые HUD-плашки без лишних перерисовок.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="./.github/media/s4-gold-portal.png" alt="Секция 4 — Золотой Zoom-Parallax портал на event-driven OGL WebGL2" width="100%" />
      <br />
      <sub><strong>03 · Редакционный золотой портал (<code>/</code> S4)</strong> — 7-плиточный Zoom-Parallax на event-driven OGL WebGL2 (рамки в Linear RGB, мипмап-типографика, <code>0%</code> GPU в покое).</sub>
    </td>
    <td width="50%" valign="top">
      <img src="./.github/media/catalog-products.png" alt="Каталог — Витрина 17 формул 4Life ЕАЭС" width="100%" />
      <br />
      <sub><strong>04 · Клинический каталог (<code>/products</code>)</strong> — 17 формул ЕАЭС, zero-CLS фильтры, быстрый поиск по клавише <code>/</code> и лёгкие карточки для Firefox WebRender.</sub>
    </td>
  </tr>
</table>

### Мобильная версия (`390×844` · Нативный тач-движок)

<table>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="./.github/media/mobile-hero.png" alt="Мобильный Hero на 390x844" width="100%" />
      <br />
      <sub><strong>Главный экран</strong> · Нативный скролл ОС и 0px перелива</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="./.github/media/mobile-s4-portal.png" alt="Мобильная Секция 4 на 390x844" width="100%" />
      <br />
      <sub><strong>Золотой портал S4</strong> · 5 плиток на CSS <code>view()</code> (120 Гц)</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="./.github/media/mobile-products.png" alt="Мобильный каталог на 390x844" width="100%" />
      <br />
      <sub><strong>Каталог 17 формул</strong> · Мгновенный тактильный отклик</sub>
    </td>
  </tr>
</table>

---

## 6-бакетная адаптивная архитектура

Собственный движок определения железа V2 ([`devicePerformance.ts`](./src/utils/devicePerformance/devicePerformance.ts)) оценивает полную необрезанную строку GPU, CPU/RAM, маскировку Safari/Firefox RFP, программные рендереры (`SwiftShader` / `llvmpipe`), асинхронный WebGPU-адаптер и реальный тип ввода (`isCoarseTouchDevice()`), а фоновый контроллер кадра мягко страхует мобильные чипы при тепловом троттлинге.

```mermaid
flowchart LR
  Probe["Движок железа V2 (GPU / WebGPU / Ввод / Governor)"] --> Desk["Десктоп-корзины (Lenis 1.3 + GSAP Ticker)"]
  Probe --> Touch["Тач-корзины (Нативный скролл ОС 120 Гц)"]

  Desk --> DH["desktop-high (144-240 Гц: OGL + Fluid + SplitText)"]
  Desk --> DM["desktop-medium (120-144 Гц: Event OGL + Blur ≤ 8px)"]
  Desk --> DL["desktop-low (60 Гц: 0 WebGL + Композиторный CSS + WebP)"]

  Touch --> TH["touch-high (120 Гц ProMotion: CSS view() + DrawSVG)"]
  Touch --> TM["touch-medium (60-120 Гц: CSS view() + пружины linear())"]
  Touch --> TL["touch-low (60 Гц: 0 WebGL + IO-появление + INP до 50 мс)"]
```

| Корзина железа | Движок скролла | Портал Секции 4 | Атмосфера и стекло | Простой CPU / GPU |
| :--- | :--- | :--- | :--- | :--- |
| **`desktop-high`** | Lenis (`lerp`, приоритет 1-м в `gsap.ticker`) | Event-driven OGL WebGL2 (`2x` SSAA рамки + мипмап-шрифты) | WebGL2 Fluid + 3D OGL + матовые HUD-плашки | `0%` GPU в покое S4 / автосон `rafLoop` |
| **`desktop-medium`** | Lenis (`lerp`, приоритет 1-м в `gsap.ticker`) | Event-driven OGL WebGL2 (`1.5x` SSAA, `dpr <= 1.5`) | Облегчённый OGL + лимит `blur <= 8px` | `0%` GPU в покое S4 / автосон `rafLoop` |
| **`desktop-low`** | Lenis (`syncTouch: false` под кастомный скроллбар) | Чистый безрамочный DOM + GSAP sticky (`0` WebGL) | Пре-рендеренные фоны + `1px` анодированный край | `0` WebGL, governor остановлен |
| **`touch-high`** | Нативный скролл ОС (`lenis === null`, `pan-y`) | Нативный CSS `animation-timeline: view()` (`0 КБ JS`) | 120 Гц параллакс + пружины `linear()` на `:active` | `0` тяжёлого WebGL (защита от нагрева) |
| **`touch-medium`** | Нативный скролл ОС (`lenis === null`, `pan-y`) | Нативный CSS `animation-timeline: view()` (`0 КБ JS`) | Световые WebP-подложки + `1px` световой кант | `0` WebGL |
| **`touch-low`** | Нативный скролл ОС (`0 КБ JS`) | Нативный CSS `view()` / статика при `Save-Data` | Плотный обсидиан + отклик `:active` за `140 мс` | `0` WebGL, `0` blur |

---

## Ключевые инженерные решения

- **Приоритет кадра без `Layout Flush`:** `lenis.raf` подключён первым в тике GSAP (`gsap.ticker.add(ticker, false, true)`), поэтому `window.scrollTo()` всегда отрабатывает до записи трансформаций GSAP — это убирает синхронные перерасчёты макета в Firefox.
- **Ноль компиляции WebGL2 посреди скролла:** event-driven OGL-сцены предзагружаются в [`coldBootWarmup.ts`](./src/utils/coldBootWarmup.ts) и инициализируются под прелоадером (либо строго в покое `!isScrolling`), дробя загрузку текстур и запечку карточек по 1 ресурсу за `rAF`-кадр.
- **Гигиена Firefox WebRender Display List:** удалены глобальные CSS-селекторы по подстроке атрибутов (`[style*="transform"]`, `[class*="bg-"]`); классы входа с `forwards` снимаются по `onAnimationEnd`; максимум 1 скруглённый `overflow: hidden` на карточку; неактивные hover-слои держатся в `visibility: hidden`.
- **Истинный `0%` простоя:** скролл-подписчики `rafLoop` засыпают через `950 мс` покоя (`{ idleSleep: true }`), все Canvas/WebGL/rAF-циклы ставятся на паузу при сворачивании вкладки (`document.hidden`), а физика нормируется по `dt` (`Math.pow(damping, dt * 60)`).
- **Отказоустойчивость и 87 автотестов:** корневые [`AppErrorBoundary` + `RouteErrorFallback`](./src/components/ui/ErrorBoundary.tsx) с защитой от устаревших чанков после деплоя, `404` внутри `<Layout>` с `noindex`, поддержка `/products?q=`, закрытие `TheodoreMenu` по `Escape`, ссылка пропуска к контенту для `Tab` и **87 юнит-тестов** (математика анимаций, скоринг 6 бакетов, проверка 17 продуктов ЕАЭС, расчёт Life Rewards и график склада РЦ 67 по МСК).

---

## Карта 7 страниц и статус

| Маршрут | Роль страницы | Палитра (`90 / 8 / 2`) | Статус |
| :--- | :--- | :--- | :--- |
| **`/`** | Главная: Hero · Морфинг-видео · Триада флагманов · Золотой портал · Финал | Обсидиан + Циан (S1–S3) → Золото (S4) | **~85–90% готова** *(редизайн S5 в очереди)* |
| **`/products`** | Каталог 17 формул ЕАЭС + детальное досье + конструктор списка заказа | Обсидиан + Циан *(цвет дают флаконы)* | **~85–90% готова** *(полировка модалки/корзины)* |
| **`/how-to-buy`** | Склад РЦ 67 Москва, `ID 12299550` (`−25%`), калькулятор Лояльности, СДЭК | Обсидиан + Циан | Рабочая v1 *(факты верны; редизайн в очереди)* |
| **`/about`** | Наука трансферцевтики (1949 → 2026), завод в Юте и исследования в РФ | Обсидиан + Циан | Рабочая v1 *(редизайн в очереди)* |
| **`/about-me`** | История независимого дистрибьютора и прямой переход к диалогу | Обсидиан + Циан | Рабочая v1 *(редизайн в очереди)* |
| **`/partnership`** | Симулятор Life Rewards ЕАЭС 2026, 15 верифицированных рангов и вывод РФ | Обсидиан + Золото + Крем *(0 Циана)* | Рабочая v1 *(цифры и ранги верны; редизайн в очереди)* |
| **`/contact`** | Прямая связь Telegram / WhatsApp / MAX и живой статус склада РЦ 67 | Обсидиан + Циан | Рабочая v1 *(редизайн в очереди)* |

---

## Быстрый старт и проверка

```bash
# Установка зависимостей (в проекте bun.lock — используйте npm install, не npm ci)
npm install

# Локальный dev-сервер на http://localhost:3000
npm run dev

# Строгая проверка TypeScript (strict + noUncheckedIndexedAccess + noUnusedLocals)
npm run typecheck

# Продакшн-сборка (удаляет console/debugger, делит чанки страниц и WebGL)
npm run build
```

Запуск всех **87 юнит-тестов** (19 тест-файлов):

```bash
# macOS / Linux / Git Bash
npx --yes tsx --test $(find src -name '*.test.ts' | sort)
```

```powershell
# Windows PowerShell
$tests = Get-ChildItem -Path src -Recurse -Filter "*.test.ts" | Sort-Object FullName | ForEach-Object { $_.FullName }
npx --yes tsx --test @tests
```

---

<details>
<summary><strong>Структура проекта и 5 канонических документов (<code>/docs</code>)</strong></summary>

<br />

```text
.
├── AGENTS.md                         # Системная конституция креативного технолога
├── docs/                             # 5 базовых документов (инженерия, режиссура, тексты, факты, медиа)
│   ├── README.md
│   ├── AWWWARDS_2026_ENGINEERING_ARSENAL.md
│   ├── AWWWARDS_CREATIVE_DIRECTION_BUSHIDO.md
│   ├── 4LIFE_EDITORIAL_COPYWRITING_2026.md
│   ├── 4LIFE_RF_EAEU_2026_MASTER_KNOWLEDGE_BASE.md
│   └── MEDIA_SPEC_2026.md
├── public/                           # Только служебные файлы с фиксированным URL (favicon, robots, sitemap)
└── src/
    ├── assets/                       # Контентные медиа с content-hash от Vite (флаконы, фоны, видео, аудио)
    ├── components/
    │   ├── debug/                    # DEV-панели Perf и 6-Bucket Effects Debug (0 байт в проде)
    │   ├── effects/                  # Мост WebGL2 Fluid и чистый CSS-блеск TextShineEffect
    │   ├── layout/                   # Капсульный Header, Sticky Curtain Footer, TheodoreMenu
    │   ├── sections/                 # HomeHero, MorphingVideoSection, PartnershipSection (OGL), ProductsCatalog
    │   ├── transitions/              # GPU WAAPI WaveTransition и PageEntrance
    │   └── ui/                       # ErrorBoundary, ImmersiveProductShowcase, ProductDetailModal, Корзина
    ├── data/                         # Верифицированный каталог 17 формул ЕАЭС + тест целостности
    ├── lib/                          # Обёртка Lenis, rafLoop с автосном, WebGL2 Fluid движок
    ├── pages/                        # 7 lazy-страниц + DEV-полигон /test
    ├── seo/                          # Нативный SEO-менеджер (title, meta, canonical, JSON-LD)
    ├── site-config/                  # Единый источник контактов, Partner ID 12299550 и РЦ 67
    └── utils/                        # Движок железа V2, coldBootWarmup, математика Life Rewards, график МСК
```

- [`docs/README.md`](./docs/README.md) — Оглавление 5 канонических спецификаций проекта.
- [`docs/AWWWARDS_2026_ENGINEERING_ARSENAL.md`](./docs/AWWWARDS_2026_ENGINEERING_ARSENAL.md) — Карта Baseline дек 2026, движок 6 корзин V2 и 16 законов FPS/VRAM/Gecko.
- [`docs/AWWWARDS_CREATIVE_DIRECTION_BUSHIDO.md`](./docs/AWWWARDS_CREATIVE_DIRECTION_BUSHIDO.md) — Уровни громкости движения (`L0–L3`), законы ритма и инварианты 7 страниц.
- [`docs/4LIFE_EDITORIAL_COPYWRITING_2026.md`](./docs/4LIFE_EDITORIAL_COPYWRITING_2026.md) — Закон трёх слоёв глубины и редактура русских текстов.
- [`docs/4LIFE_RF_EAEU_2026_MASTER_KNOWLEDGE_BASE.md`](./docs/4LIFE_RF_EAEU_2026_MASTER_KNOWLEDGE_BASE.md) — Верифицированная база РФ/ЕАЭС 2026: 17 составов, математика LP/БЛ и 15 рангов.
- [`docs/MEDIA_SPEC_2026.md`](./docs/MEDIA_SPEC_2026.md) — Стандарт WebP Lossy + Sharp YUV, `srcSet` и аппаратных видео-лупов.

</details>

---

<div align="center">
<sub>
Независимый дистрибьютор 4Life Research — Александр Тощев (ID <code>12299550</code>, Россия и Евразия). Сайт не является официальным корпоративным порталом ООО «ФорЛайф Ресерч Русс».<br />
Представленная продукция является биологически активной добавкой к пище (БАД) и не является лекарственным средством.
</sub>
</div>
