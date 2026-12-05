# 4Life Biophysics — Canonical Design & Kinetic Typography System (2026/2027+)

> **Single Source of Truth** for typography, motion choreography, 3-tier hardware adaptation, and audio policy across all 7 pages. Any future work on Pages 1–7 MUST follow these rules without introducing competing animation libraries or extra WebGL contexts.

---

## 1. Color Law (90 / 8 / 2)
- **90% Clinical Obsidian:** Base `#03050a`–`#040914`, elevated plates `#060b15` / `#070f1f`, crisp white headings `#ffffff`, body `#cbd5e1` / `#94a3b8`, `1px` hairlines `rgba(255,255,255,0.08–0.12)`.
- **8% Single Scoped Accent:**
  - **Biophysical Cyan** (`#06b6d4` / `#22d3ee`) on health, science, catalog, how-to-buy, about, and contact pages.
  - **Editorial Gold** (`#B9974A` / `#C9A659`) + Warm Cream (`#F0EDE8`) + Royal Blue (`#1644F8`) **strictly** inside `PartnershipSection` & `PartnershipPage`. Never mix Cyan and Gold in one component.
- **2% Micro Semantic Dots:** Live status indicators (`6–8px`) or `16px` messenger icons inside monochrome buttons.

---

## 2. Typography Scale (2+1 Rule — `src/styles/base/typography.css`)
- **Primary Sans (`Manrope Variable`):** `.typography-display`, `.typography-h1`, `.typography-h2`, `.typography-h3`, `.typography-lead`, `.typography-body` — all asymmetric hero/section companion leads (Sections 1 & 3), glass chapter cards (`01–03`), catalog cards, dosages, and interactive UI.
- **Editorial Serif (`Cormorant Garamond`):**
  - **Upright Manifesto (`.typography-manifesto`, weight `400`, uniform clean light `#e8eef7`):** Strictly reserved for centered monumental section-opening statements / architectural breath openers (e.g., HomePage Section 2 under «Почему 4Life?», `/about` 1949 scientific thesis). NEVER use for dense body copy, small UI text, product cards, or next to multi-line italic serif headlines.
  - **Editorial Italic Accent (`.typography-editorial-italic`, `.typography-quote`):** Max 1 expressive phrase per key headline (`и живой энергии`, `4Life?`, `для иммунитета и ресурса`) or personal bio quote.
- **Precision Tabular Data (`JetBrains Mono Variable`):** `.typography-label`, `.typography-mono` (`tabular-nums`).

---

## 3. Kinetic Typography & Replay Law (`<KineticHeading>`)

### Replay Law (Hybrid Standard)
1. **Standard Entrance Reveals (`hero`, `statement`, `section`) — STRICTLY `once: true` per route mount:**
   Headings NEVER hide and re-animate when the user scrolls back up. Navigating to another route and returning replays the first reveal cleanly.
2. **Threshold-Triggered Mist Manifesto (`OrganicDissolveText` — Section 2 opener exclusive):**
   Time-driven smooth atmospheric emergence (`~1.35s`, independent of scroll velocity) triggered when the manifesto rises into the lower-middle reading zone (`centerRatio <= 0.78`). Stays **100% solid** when scrolling down past it (zero exit distraction above center), and smoothly reverses back into mist ONLY when the user scrolls back up above the section (`centerRatio >= 0.92`), ready to bloom fresh on the next downward pass.
3. **Scroll-Linked Mechanisms (`scrub`) — Bidirectional (Up & Down 1:1 with scroll):**
   Only physical scroll instruments reverse smoothly: `Grid3DCanvas`, `VideoBlock`, `ScrollNumber`, `ScrollTextReveal` / `SyncedScrollTextReveal` (Section 2 exclusive, pure `opacity: 0 -> 1` without ghost shadow), multi-plane floating depth (`GSAP ScrollTrigger + Lenis` on Desktop High/Med; native CSS `animation-timeline: view()` on Touch High/Med; static on Low), and `sda-parallax-img`.

### 4 Canonical Typography Modes (Zero Extra WebGL Contexts)
Do **NOT** add WebGL text shaders (`glText.js`, `Photon`, etc.) — they clash with dual-font Russian headings (`Manrope` + `Cormorant Garamond Italic`) and waste browser WebGL context slots.

| Mode | Component | Visual Behavior | Desktop High | Desktop Mid | Desktop Low | Touch (High/Mid/Low) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`hero`** | `<PageEntrance>` | Masked vertical rise + clean settle on page `H1` | Line rise + ease | Line rise + ease | Instant crisp fade | Crisp single-shot rise |
| **`statement`** | `<KineticHeading variant="statement">` | Monumental staggered word-by-word masked rise (**max 1–2 `H2`/quotes per page**, reading-zone `-14%` bottom trigger) | Staggered word rise (`y: 112% -> 0%`, `55ms` stagger, `0.88s`) + optical focus `blur(8px) -> none` (clears `filter: none`) | Staggered word masked rise (**0 blur**) | Whole-block fade-up (`y: 20px -> 0`) | Whole-block fade-up (`once: true`) |
| **`section`** | `<KineticHeading variant="section">` | Architectural Swiss staggered word masked rise for standard `H2`s | Staggered word masked rise (`y: 105% -> 0%`, `45ms` stagger, `0.78s`) | Staggered word masked rise | Whole-block fade-up | Whole-block fade-up (`once: true`) |
| **`scrub-editorial`** | `<ScrollTextReveal>` + `<ScrollNumber>` | **Exclusive to HomePage Section 2** (`MorphingVideoSection`) | Per-word `blur` + fill numeral | Per-word `opacity` + fill numeral | Static readable block | Static readable block |

> **Optical Rule:** `<KineticHeading>` uses generous inline mask bleed (`padding: 0.14em 0.08em; margin: -0.14em -0.08em`) and switches mask `overflow` to `"visible"` + clears `filter` to `"none"` on settle so italic Russian descenders (`у`, `д`, `р`, `ф`) are never clipped and zero compositor blur layers linger.

---

## 4. 7-Page Typography & Motion Map

| # | Page | Hero (`H1`) | `statement` (1–2 max) | `section` (Standard `H2`) | Special Rule |
| :- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Главная (`/`)** | `HomeHeroSection` (`hero`) | Sec 2 `Почему 4Life?`, Sec 4 `Когда личный опыт...`, Sec 5 `Соберите рабочую связку...` | Sec 3 `Три базовые формулы...` | Sec 2 owns exclusive `ScrollTextReveal` + WebGL Fluid + OGL `Grid3DCanvas` (lazy-loaded: 0 bytes on Low/Touch). |
| 2 | **Продукты (`/products`)** | `ProductsHero` (`hero`) | — (catalog starts immediately) | `SynergyAtelier`, `ProductsFAQ` | **0 heading animations on catalog product cards** for instant scanning. |
| 3 | **Как приобрести (`/how-to-buy`)** | `PageEntrance` (`hero`) | — (business utility pace) | Route stages, Moscow РЦ 67 office | Emphasize `tabular-nums` for Partner ID `12299550` & Moscow schedule. |
| 4 | **О 4Life (`/about`)** | `PageEntrance` (`hero`) | Core scientific manifesto (`1949`) | Timeline epochs, `DocumentaryFilmReel` | Calm scientific authority; keep regulatory details in dedicated dossier. |
| 5 | **Обо мне (`/about-me`)** | `PageEntrance` (`hero`) | Personal philosophy quote (`.typography-quote`) | Biography chapters | Human warmth via `Cormorant Garamond Italic`. |
| 6 | **Партнёрство (`/partnership`)** | `PageEntrance` (`hero`, Gold) | Core income architecture statement | Chapters & Life Rewards breakdown | Strictly Gold/Cream palette; `tabular-nums` on all LP/bonus figures. |
| 7 | **Контакты (`/contact`)** | `PageEntrance` (`hero`) | — (zero theatrical delay) | Direct channels & Moscow office | Instant utility access to Telegram / WhatsApp / MAX & office map. |

---

## 5. Audio & Modal Lock Policy (`scrollLock.ts` + `SoundWaveToggle.tsx`)
- **Video Modals (`VideoModal`) & Hidden Browser Tab:** hard mute to **`0%`** (`acquireScrollLock({ audioMode: "mute" })`). Tab visibility and modal lock states are tracked independently so returning from another tab never unmutes music over an open video.
- **Reading / Shopping Modals (`ProductListModal`, `ProductDetailModal`):** gentle **−50% soft ducking** (`0.35 -> 0.17`, default `audioMode: "soft"`), preserving atmosphere without an abrupt audio cut.
