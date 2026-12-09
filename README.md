<div align="center">

**English** · [Русский](./README.ru.md)

<br />

# 4Life Biophysics

**Clinical Obsidian editorial flagship & 6-bucket adaptive web architecture for Russia and Eurasia**

<p>
  <img src="https://img.shields.io/badge/React_18_%2B_TS_5.8-Strict-0891b2?style=flat-square&labelColor=060b15" alt="React 18 + TypeScript 5.8 Strict" />
  <img src="https://img.shields.io/badge/Engine-6--Bucket_Adaptive_V2-0891b2?style=flat-square&labelColor=060b15" alt="6-Bucket Adaptive Engine V2" />
  <img src="https://img.shields.io/badge/Motion-GSAP_3.13_%2B_Lenis_%2B_OGL-B9974A?style=flat-square&labelColor=060b15" alt="GSAP 3.13 + Lenis + OGL" />
  <img src="https://img.shields.io/badge/Unit_Tests-87_Passing-0891b2?style=flat-square&labelColor=060b15" alt="87 Unit Tests Passing" />
</p>

<br />

<!-- Optional 60fps MP4 walkthrough slot: drag an MP4 (<=10MB) into any GitHub issue draft and replace the <img> below with the generated https://github.com/user-attachments/assets/... URL -->
<img src="./.github/media/hero-desktop.png" alt="4Life Biophysics — Desktop Home Hero in Clinical Obsidian" width="100%" />

</div>

<br />

## Overview

**4Life Biophysics** is an independent distributor flagship built for **Alexander Toshchev** (4Life Research Partner ID `12299550`, `Builder Elite`) serving the Russia and Eurasia (EAEU) market. It combines an apothecary catalog of all **17 registered EAEU Transfer Factor formulas**, direct Moscow Regional Center **RC 67** warehouse logistics across **89 regions of Russia** (`−25%` partner warehouse price from 1 pack), and a transparent Life Rewards compensation reference.

From an engineering standpoint, the site is built as a single unified organism targeting **144–240 Hz desktop displays**, **120 Hz ProMotion touch screens**, and **60 Hz low-tier hardware** without stripping away visual craft on weaker devices. Heavy WebGL/JS choreography on high-tier desktops is swapped for GPU-compositor illusions (`animation-timeline: view()`, CSS `linear()` physical springs, pre-rendered atmospheric plates, `0%` idle CPU/GPU) across lower and touch buckets.

> [!NOTE]
> **Active Milestone Status:** Core engine, HomePage Scenes 1–4 (`/`), and the 17-formula Catalog (`/products`) are production-tuned and verified at 144 FPS with 0 console errors. Scene 5 redesign, Cart/Product Modal refinements, Pages 3–7 rebuilds, final WebP Sharp-YUV media transcoding, and 7-route static prerendering are active upcoming milestones.

---

## Visual Showcase

### Desktop (`1440×900` · High Tier)

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./.github/media/s2-morphing-cinema.png" alt="Section 2 — WebGL Fluid, 3D OGL Gallery and Frosted Video Chapters" width="100%" />
      <br />
      <sub><strong>01 · Morphing Cinema (<code>/</code> S2)</strong> — Interactive WebGL2 Fluid simulation paired with a 3D OGL card stream and frosted glass video chapters.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="./.github/media/s3-flagship-glass.png" alt="Section 3 — Flagship Triad over Earth Horizon with Frosted Glass HUD" width="100%" />
      <br />
      <sub><strong>02 · Flagship Triad (<code>/</code> S3)</strong> — Three core formulas staged over an orbital light horizon with zero-paint hover HUD plates.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="./.github/media/s4-gold-portal.png" alt="Section 4 — Editorial Gold Zoom-Parallax Portal in Event-Driven OGL WebGL2" width="100%" />
      <br />
      <sub><strong>03 · Editorial Gold Portal (<code>/</code> S4)</strong> — 7-tile Zoom-Parallax driven by event-driven OGL WebGL2 (linear-RGB anti-aliased gold borders, mipmapped typography, <code>0%</code> idle GPU).</sub>
    </td>
    <td width="50%" valign="top">
      <img src="./.github/media/catalog-products.png" alt="Catalog — 17 EAEU Formulas Apothecary Grid" width="100%" />
      <br />
      <sub><strong>04 · Apothecary Catalog (<code>/products</code>)</strong> — 17 EAEU formulas with zero-CLS underline tabs, <code>/</code> keyboard search, and single-clip WebRender cards.</sub>
    </td>
  </tr>
</table>

### Mobile (`390×844` · Native Touch Architecture)

<table>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="./.github/media/mobile-hero.png" alt="Mobile Home Hero at 390x844" width="100%" />
      <br />
      <sub><strong>Home Hero</strong> · Native OS scroll &amp; 0px overflow</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="./.github/media/mobile-s4-portal.png" alt="Mobile Section 4 Gold Portal at 390x844" width="100%" />
      <br />
      <sub><strong>S4 Gold Portal</strong> · 5-tile CSS <code>view()</code> on 120Hz</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="./.github/media/mobile-products.png" alt="Mobile Catalog at 390x844" width="100%" />
      <br />
      <sub><strong>Apothecary Grid</strong> · Instant tactile feedback</sub>
    </td>
  </tr>
</table>

---

## 6-Bucket Adaptive Architecture

A custom Hardware Tiering Engine V2 ([`devicePerformance.ts`](./src/utils/devicePerformance/devicePerformance.ts)) scores full un-truncated GPU strings, CPU/RAM signals, Safari/Firefox anti-fingerprinting masks, software rasterizers (`SwiftShader` / `llvmpipe`), async WebGPU adapter info, and coarse vs. fine pointers (`isCoarseTouchDevice()`), plus a runtime frame-time governor for mobile thermal throttling.

```mermaid
flowchart LR
  Probe["Hardware Engine V2 (GPU / WebGPU / Pointer / Governor)"] --> Desk["Desktop Buckets (Lenis 1.3 + GSAP Ticker)"]
  Probe --> Touch["Touch Buckets (Native 120Hz OS Scroll)"]

  Desk --> DH["desktop-high (144-240Hz: OGL + Fluid + SplitText)"]
  Desk --> DM["desktop-medium (120-144Hz: Event OGL + Blur ≤ 8px)"]
  Desk --> DL["desktop-low (60Hz: 0 WebGL + Compositor CSS + WebP)"]

  Touch --> TH["touch-high (120Hz ProMotion: CSS view() + DrawSVG)"]
  Touch --> TM["touch-medium (60-120Hz: CSS view() + linear() Springs)"]
  Touch --> TL["touch-low (60Hz: 0 WebGL + IO Reveal + INP under 50ms)"]
```

| Hardware Bucket | Scroll Engine | Section 4 Zoom Portal | Atmosphere & Glass | Idle GPU / CPU |
| :--- | :--- | :--- | :--- | :--- |
| **`desktop-high`** | Lenis (`lerp` prioritized first in `gsap.ticker`) | Event-driven OGL WebGL2 (`2x` SSAA linear-RGB borders + mipmapped typo) | WebGL2 Fluid + 3D OGL + frosted HUD plates | `0%` idle on S4 / `idleSleep` loop |
| **`desktop-medium`** | Lenis (`lerp` prioritized first in `gsap.ticker`) | Event-driven OGL WebGL2 (`1.5x` SSAA, `dpr <= 1.5`) | Budgeted OGL + `blur <= 8px` modal/HUD | `0%` idle on S4 / `idleSleep` loop |
| **`desktop-low`** | Lenis (`syncTouch: false` for custom scrollbar) | Clean borderless DOM + GSAP sticky (0 WebGL) | Pre-rendered obsidian plates + `1px` anodized rims | `0` WebGL, governor auto-halted |
| **`touch-high`** | Native OS scroll (`lenis === null`, `pan-y`) | Native CSS `animation-timeline: view()` (`0 KB JS`) | 120Hz compositor parallax + `linear()` `:active` springs | `0` heavy WebGL (45s thermal safe) |
| **`touch-medium`** | Native OS scroll (`lenis === null`, `pan-y`) | Native CSS `animation-timeline: view()` (`0 KB JS`) | Sculpted WebP plates + `1px` specular rims | `0` WebGL |
| **`touch-low`** | Native OS scroll (`0 KB JS`) | Native CSS `view()` / static fallback on `Save-Data` | Dense obsidian surfaces + `140ms` `:active` | `0` WebGL, `0` blur |

---

## Core Engineering Highlights

- **Zero-Layout-Flush Scroll Loop:** `lenis.raf` is registered with `prioritize = true` in `gsap.ticker` (`gsap.ticker.add(ticker, false, true)`), ensuring `window.scrollTo()` runs before GSAP writes transforms — eliminating synchronous `FlushPendingNotifications(Layout)` spikes in Firefox.
- **No Mid-Scroll WebGL2 Compilation Spikes:** Event-driven OGL scenes preload their chunks in [`coldBootWarmup.ts`](./src/utils/coldBootWarmup.ts) and initialize under the preloader (or strictly while `!isScrolling`), slicing heavy texture uploads and Canvas2D card bakes to 1 item per `rAF` frame.
- **Firefox WebRender Display-List Hygiene:** Zero global `[style*="transform"]` / `[class*="bg-"]` CSS selectors; card entrance animations strip their `forwards` class via `onAnimationEnd`; max 1 rounded `overflow: hidden` clip per card; idle hover orbs and HUD plates stay `visibility: hidden` until hovered.
- **True `0%` Idle Cost:** Scroll-only `rafLoop` subscribers auto-sleep after `950ms` of inactivity (`{ idleSleep: true }`), every Canvas/WebGL/rAF loop pauses immediately on `document.hidden`, and all physics step by clamped `dt` (`Math.pow(damping, dt * 60)`).
- **Resilience & Automated Verification:** Root [`AppErrorBoundary` + `RouteErrorFallback`](./src/components/ui/ErrorBoundary.tsx) with graceful chunk-reload recovery, `<Layout>`-wrapped 404 with `noindex`, `/products?q=` query filtering, keyboard `Escape` + skip-to-content navigation, and **87 deterministic `node:test` unit tests** covering animation math, hardware scoring, 17 EAEU product integrity, Life Rewards economics, and Moscow UTC+3 warehouse hours.

---

## 7-Page Map & Status

| Route | Role | Scoped Palette (`90 / 8 / 2`) | Status |
| :--- | :--- | :--- | :--- |
| **`/`** | Flagship journey: Hero · Morphing Cinema · Flagship Triad · Gold Zoom Portal · Finale | Obsidian + Cyan (S1–S3) → Champagne Gold (S4) | **~85–90% ready** *(S5 redesign queued)* |
| **`/products`** | Clinical Apothecary gallery of all 17 EAEU formulas + modal dossier + order list | Obsidian + Cyan *(bottles carry color)* | **~85–90% ready** *(modal/cart polish queued)* |
| **`/how-to-buy`** | Moscow RC 67 logistics, `ID 12299550` (`−25%`), Loyalty calculator & CDEK map | Obsidian + Cyan | Working v1 *(facts verified; redesign queued)* |
| **`/about`** | Transfer Factor science (1949 → 2026), Utah R&D/cGMP plant & RF clinical data | Obsidian + Cyan | Working v1 *(redesign queued)* |
| **`/about-me`** | Independent distributor story & direct consultation bridge | Obsidian + Cyan | Working v1 *(redesign queued)* |
| **`/partnership`** | EAEU 2026 Life Rewards simulator, 15 verified ranks & RF payout modes | Obsidian + Editorial Gold + Ivory *(0 Cyan)* | Working v1 *(15 ranks & math verified; redesign queued)* |
| **`/contact`** | Direct Telegram / WhatsApp / MAX channels & RC 67 live MSK desk status | Obsidian + Cyan | Working v1 *(redesign queued)* |

---

## Quick Start & Verification

```bash
# Install dependencies (repo uses bun.lock; use npm install, not npm ci)
npm install

# Start local development server on http://localhost:3000
npm run dev

# Strict TypeScript check (strict + noUncheckedIndexedAccess + noUnusedLocals)
npm run typecheck

# Production build (drops console/debugger, code-splits routes & WebGL engines)
npm run build
```

Run all **87 unit tests** across all 19 suites:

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
<summary><strong>Project Architecture & Canonical Documentation (<code>/docs</code>)</strong></summary>

<br />

```text
.
├── AGENTS.md                         # Principal Creative Technologist system constitution
├── docs/                             # 5 canonical engineering, copy, media & RF domain specs
│   ├── README.md
│   ├── AWWWARDS_2026_ENGINEERING_ARSENAL.md
│   ├── AWWWARDS_CREATIVE_DIRECTION_BUSHIDO.md
│   ├── 4LIFE_EDITORIAL_COPYWRITING_2026.md
│   ├── 4LIFE_RF_EAEU_2026_MASTER_KNOWLEDGE_BASE.md
│   └── MEDIA_SPEC_2026.md
├── public/                           # Fixed-URL service files only (favicon, robots, sitemap, preloader assets)
└── src/
    ├── assets/                       # Vite content-hashed media (bottles, backdrops, videos, audio)
    ├── components/
    │   ├── debug/                    # DEV-only Perf & 6-Bucket Effects Debug panels (0 bytes in prod)
    │   ├── effects/                  # WebGL2 Fluid bridge, pure-CSS metallic TextShineEffect
    │   ├── layout/                   # Header capsule, Sticky Curtain Footer, TheodoreMenu
    │   ├── sections/                 # HomeHero, MorphingVideoSection, PartnershipSection (OGL), ProductsCatalog
    │   ├── transitions/              # WAAPI GPU WaveTransition & PageEntrance
    │   └── ui/                       # ErrorBoundary, ImmersiveProductShowcase, ProductDetailModal, Cart
    ├── data/                         # Verified 17-formula EAEU catalog + integrity test suite
    ├── lib/                          # Lenis wrapper, idle-sleeping rafLoop, WebGL2 Fluid engine
    ├── pages/                        # 7 lazy-loaded routes + DEV-only /test lookdev sandbox
    ├── seo/                          # Zero-dependency native DOM SEO & JSON-LD manager
    ├── site-config/                  # Single source of truth for Partner ID 12299550 & RC 67
    └── utils/                        # Hardware Engine V2, coldBootWarmup, Life Rewards math, MSK schedule
```

- [`docs/README.md`](./docs/README.md) — Index of the 5 canonical project specifications.
- [`docs/AWWWARDS_2026_ENGINEERING_ARSENAL.md`](./docs/AWWWARDS_2026_ENGINEERING_ARSENAL.md) — Baseline Dec 2026 web map, 6-bucket engine V2, and 16 FPS/VRAM/Gecko laws.
- [`docs/AWWWARDS_CREATIVE_DIRECTION_BUSHIDO.md`](./docs/AWWWARDS_CREATIVE_DIRECTION_BUSHIDO.md) — Motion loudness hierarchy (`L0–L3`), pacing laws, and 7-page invariants.
- [`docs/4LIFE_EDITORIAL_COPYWRITING_2026.md`](./docs/4LIFE_EDITORIAL_COPYWRITING_2026.md) — Three-layer progressive copywriting and Russian editorial rules.
- [`docs/4LIFE_RF_EAEU_2026_MASTER_KNOWLEDGE_BASE.md`](./docs/4LIFE_RF_EAEU_2026_MASTER_KNOWLEDGE_BASE.md) — Verified 2026 RF/EAEU catalog compositions, LP/BL math, and 15 ranks.
- [`docs/MEDIA_SPEC_2026.md`](./docs/MEDIA_SPEC_2026.md) — WebP Lossy + Sharp YUV, `srcSet`, and hardware video loop standards.

</details>

---

<div align="center">
<sub>
Independent Distributor of 4Life Research — Alexander Toshchev (ID <code>12299550</code>, Russia &amp; Eurasia). Not the official corporate portal of 4Life Research Russ LLC.<br />
Products presented are biologically active food supplements (БАД) and are not medicinal products.
</sub>
</div>
