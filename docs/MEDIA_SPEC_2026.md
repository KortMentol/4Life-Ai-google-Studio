# 4LIFE BIOPHYSICS — ПОЛНЫЙ СТАНДАРТ РАБОТЫ С ИЗОБРАЖЕНИЯМИ И МЕДИА (2026+)

> **Назначение документа:** Единый технический стандарт для владельца проекта и любых ИИ-агентов (синхронизирован с реальной структурой Vite-проекта в `src/assets/`).
> **Цель:** Бритвенно чёткий текст на упаковках на любых экранах (Mobile 3x, FullHD 1x, 2K/QHD, 4K/Retina), минимальный вес для пользователей из РФ (включая мобильный 4G), ноль лагов видеокарты (VRAM / WebRender) и ноль CLS-скачков вёрстки.

---

## 1. ТРИ ЗАКОНА, КОТОРЫЕ НАДО ПОМНИТЬ ВСЕГДА

### Закон №1: Вес файла на диске ≠ Вес картинки в видеопамяти (VRAM)
- Файл `1000×1000` может весить **40 КБ** на диске, но в видеопамяти видеокарты он всегда разворачивается в несжатую текстуру:
  `1000 × 1000 × 4 байта (RGBA) = 4 МБ VRAM`.
- Файл `3840×2160` (4K фон) весит в VRAM **33 МБ**! Две такие картинки в одной секции = **66 МБ** на слабом телефоне.
- **Вывод:** Размер в пикселях важнее размера в килобайтах. Никогда не отдавай на экран картинку в 3–4 раза больше по пикселям, чем её реальный размер отображения (с учётом плотности пикселей `DPR`).

### Закон №2: Почему текст на банках превращается в «кашу» (и как сделать его идеальным)
У мыльного текста на этикетках всегда ровно **4 причины**:
1. **Мыльный исходник.** Если исходник уже был пережат в низком качестве или увеличен из маленького PNG — никакая конвертация не вернёт буквы. Всегда начинай с **чистого максимально чёткого оригинала** (`PNG` / оригинальный `WebP` от 1200–2000px с официального каталога / медиакита).
2. **Сильный даунскейл силами браузера.** Когда `1000×1000` сжимается в карточке до `230×230` на лету, браузер использует быструю билинейную интерполяцию — мелкие буквы расплываются или превращаются в «лесенку».
   - **Решение:** Делать ресайз заранее алгоритмом **Lanczos3** + лёгкий **Unsharp Mask** (`sigma: 0.5–0.7`) до точного целевого размера.
3. **Хрома-субдискретизация `4:2:0` (главный убийца цветного и мелкого текста).** Обычный JPEG/WebP урезает разрешение цветового канала вдвое — красные/синие/белые буквы на тёмной этикетке теряют резкость.
   - **Решение:** В WebP обязательно включать **`smartSubsample` / `-sharp_yuv`** (в Squoosh — галочка *Sharp YUV*, в `cwebp` — флаг `-sharp_yuv`, в `sharp` — `smartSubsample: true`) и качество **`q = 86–90`** для банок с текстом.
4. **Лишний пустой воздух вокруг банки.** Если исходник `1000×1000`, но сама банка занимает в нём только `550px` по высоте, а остальное — прозрачные поля, ты теряешь почти 50% полезных пикселей на этикетке!
   - **Решение:** Перед ресайзом обрезать лишнюю прозрачность (оставить единый аккуратный отступ `4–6%` от краёв холста).

### Закон №3: Не делай 4 копии руками — используй `srcset` (2 размера)
Тебе **НЕ нужно** вручную делать отдельные версии под FullHD, 2K, 4K, iPhone, Android и iPad.
Браузер сам знает реальную ширину контейнера (`sizes`) и коэффициент экрана (`window.devicePixelRatio`: `1x`, `1.25x`, `1.5x`, `2x`, `3x`).
- Если дать браузеру **2 правильно подобранных размера** (например, `600w` и `1200w` для банок, или `960w` и `1920w` для фонов), он **сам идеально** подставит нужный файл:
  - Обычный ПК `1920×1080` (`1x`) → возьмёт лёгкую версию.
  - ПК `2K` (`1.25x`–`1.5x`) / MacBook Retina (`2x`) / 4K / флагманский смартфон (`3x`) → возьмёт чёткую `2x`-версию.

---

## 2. ПОЛНАЯ МАТРИЦА ВСЕХ ИЗОБРАЖЕНИЙ И ВИДЕО САЙТА

> **Базовый формат изображений проекта (2026+):** **`WebP Lossy + Sharp YUV`** (поддержка 98%+ браузеров РФ, мгновенное аппаратное/SIMD декодирование, есть альфа-канал, стабильный вес).
> **Про AVIF / JXL:** AVIF весит на 15–25% меньше WebP, **НО** декодируется на CPU в 3–5 раз медленнее (микро-фризы при быстром скролле на слабых телефонах и старых ПК) и хуже сохраняет мелкий русский текст на этикетках. **Приоритет проекта — `WebP` (Lossy + Sharp YUV).**

| Тип медиа | Где используется в проекте | Нужные копии (пиксели) | Формат и режим сжатия | Целевой вес 1 файла | Прозрачность (Alpha) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Упаковки БАДов (с мелким текстом)** | Каталог `/products`, модалка товара, `SynergyAtelier`, главная витрина (`src/assets/images/products/`) | **1–2 копии:**<br>• `600×600` (`-600.webp`) — карточки и мобилка<br>• `1200×1200` (`-1200.webp`) — Retina / 2K / 4K и крупно в модалке | **WebP Lossy**<br>`q = 88`, `effort = 6`, **`sharp_yuv = ON`**, `alphaQuality = 90`<br>*(НЕ lossless VP8L!)* | `600px`: **25–55 КБ**<br>`1200px`: **65–140 КБ** | Да (чистый край, без белых ореолов, отступ 5%) |
| **2. Hero-фоны (первый экран)** | Главная, `/products`, `/about`, `/partnership` (`src/assets/images/backgrounds/`) | **2 копии (Art Direction):**<br>• PC: `1920×1080` (16:9)<br>• Mobile: `900×1400` (вертикальный кроп 9:14) | **WebP Lossy**<br>`q = 80–82`, `effort = 6`, `sharp_yuv = OFF` | PC: **90–160 КБ**<br>Mobile: **45–85 КБ** | Нет (заливка `#03050a` по краям для бесшовного стыка) |
| **3. Атмосферные фоны секций / макро-текстуры** | `SynergyAtelier`, `ProductsFAQ`, фоны секций (`s4-gold-silk-backdrop`, `cellular_macro`, `cta_horizon`) | **1–2 копии:**<br>• PC: `1600×900` (или `1920×1080`)<br>• Mobile (если секция тяжёлая): `800×1000` | **WebP Lossy**<br>`q = 75–80`, `effort = 6` *(лежат под scrim `opacity-35..45`)* | PC: **60–120 КБ**<br>Mobile: **30–55 КБ** | Нет |
| **4. Контентные фото (портрет, завод, галереи, зум-порталы)** | `/about-me`, `/about`, Секция 4, вкладки | **2 копии:**<br>• `800px` по длинной стороне (внешние плитки / мобилка)<br>• `1400–1920px` (Retina / центральный зум-кадр, масштабируемый до 100vw) | **WebP Lossy**<br>`q = 82–85`, `effort = 6`, `sharp_yuv = ON` (для лиц и текста) | `800px`: **35–75 КБ**<br>`1600px`: **80–160 КБ** | Нет |
| **5. Мелкие карточки / 3D-сетка (`grid3dAssets.ts`)** | 3D-лента Секции 2 / декоративные плитки | **1 копия:**<br>`640px` по ширине | **WebP Lossy**<br>`q = 75–80`, `effort = 6` | **18–40 КБ** | Нет |
| **6. Логотипы, иконки, схемы** | Хедер, футер, UI-иконки | **1 копия (вектор)** | **SVG** (оптимизирован через SVGO, без растра внутри) | **1–15 КБ** | Да |
| **7. OpenGraph / соцсети (Telegram, VK, WhatsApp)** | Превью ссылки (`public/og-image.jpg`) | **1 копия:**<br>`1200×630` | **JPG** (`q = 85`, progressive) *(Telegram/VK надёжнее читают JPG/PNG для `og:image`)* | **80–180 КБ** | Нет |
| **8. Фоновые видео-лупы и превью-трейлеры (4–25 с)** | Hero, Секция 2 (`VideoBlock` / `MobileChapterStage`), медиа-окна Секции 4 (`src/assets/mediaAssets.ts`) | **PC:** `1080p` (`24–30fps`)<br>**Mobile:** `720p` | **2-pass VP9 WebM + H.264 MP4** (`8-bit yuv420p`, `-movflags +faststart`, без аудио-дорожки для немых лупов) + WebP-постер | Луп 4–6 с: **400 КБ – 1.8 МБ**<br>Трейлер 20–25 с: **2.5 – 4.5 МБ** (стриминг по `HTTP 206` Byte-Range) | Подложка `#03050a`, ноль CSS `filter` на `<video>`, аппаратный VPU-декод |

---

## 3. АУДИТ ОСТАТОЧНЫХ ТЯЖЁЛЫХ МЕДИА В РЕПОЗИТОРИИ

1. **Упаковки БАДов (`src/assets/images/products/*.webp`):** уже перенесены в `src/assets/` для Vite content-hashing. При финальном обновлении фото — пересобирать все 17 банок в **WebP Lossy (`q=88 + sharp_yuv`)** без `VP8L` lossless (экономия в 2–3× по весу при идеальной резкости этикеток).
2. **Тяжёлые `.jpg` в `src/assets/images/`:** ряд фоновых и галерейных файлов (`about_founders_archive`, `biotech_immune_caustics`, `cellular_macro_obsidian`, `cta_horizon_light`, `mentor_editorial_atmosphere` и др.) всё ещё лежат в `.jpg` — конвертация в **WebP Lossy `q=78` шириной `1600px`** сократит их вес в 5–6 раз без видимой потери качества.
3. **Временные загрузки чата (`public/assets/aistudio/`):** папка используется только на этапе разработки в AI Studio; **обязательно удалить перед финальным продакшн-экспортом**.

---

## 4. КАК ИДЕАЛЬНО ОБРАБОТАТЬ КАРТИНКИ: 3 ПРОСТЫХ СПОСОБА

### Способ 1 — Без установки программ (1–5 картинок): **Squoosh.app**
1. Включи **Resize** → `600×600` (и второй проход `1200×1200`), Method: **`Lanczos3`**, Premultiply alpha: `ON`, Linear RGB: `ON`.
2. Compress: **WebP** → Lossless: **OFF**, Effort: **`6`**, Quality: **`88`** (банки) / **`80`** (фоны), Alpha quality: **`90`**, **Sharp YUV: ON**.

### Способ 2 — Пачкой на Windows (17+ банок): **XnConvert**
Actions по порядку:
1. `Automatic crop` (цвет прозрачности, допуск 5)
2. `Canvas resize` → квадрат с полями `5%`
3. `Resize` → `600×600` (или `1200×1200`), `Fit`, фильтр **`Lanczos`**, «Уменьшать только большие»
4. `Unsharp Mask` → радиус `0.6`, сила `35–45%`, порог `2`
Output: **WEBP**, качество `88`, сжатие `6`, Lossless: **НЕТ**, Sharp YUV: **ДА**, снять «Сохранять метаданные», профиль **sRGB**.

### Способ 3 — Автоматический скрипт (Node.js + `sharp` / `ffmpeg`)
```js
// scripts/optimize-products.mjs
// Запуск: node scripts/optimize-products.mjs ./raw-products ./src/assets/images/products
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const [inputDir = "./raw-products", outputDir = "./src/assets/images/products"] = process.argv.slice(2);
fs.mkdirSync(outputDir, { recursive: true });

const SIZES = [
  { width: 600, suffix: "-600", quality: 88, sharpen: { sigma: 0.55, m1: 0.6, m2: 1.5 } },
  { width: 1200, suffix: "-1200", quality: 88, sharpen: { sigma: 0.45, m1: 0.5, m2: 1.2 } },
];

const files = fs.readdirSync(inputDir).filter((f) => /\.(png|webp|jpe?g|tiff?)$/i.test(f));

for (const file of files) {
  const baseName = path.parse(file).name.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  const srcPath = path.join(inputDir, file);

  const trimmed = sharp(srcPath).toColorspace("srgb").trim({ threshold: 10 });
  const meta = await trimmed.metadata();
  const maxSide = Math.max(meta.width ?? 1000, meta.height ?? 1000);
  const pad = Math.round(maxSide * 0.05);
  const squaredBuffer = await trimmed
    .resize({ width: maxSide, height: maxSide, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  for (const cfg of SIZES) {
    const outPath = path.join(outputDir, `${baseName}${cfg.suffix}.webp`);
    await sharp(squaredBuffer)
      .resize(cfg.width, cfg.width, { kernel: sharp.kernel.lanczos3, withoutEnlargement: true })
      .sharpen(cfg.sharpen)
      .webp({ quality: cfg.quality, alphaQuality: 90, effort: 6, smartSubsample: true })
      .toFile(outPath);
  }
}
```

---

## 5. ПРАВИЛО РАЗМЕЩЕНИЯ ПАПОК В ЭТОМ ПРОЕКТЕ (`src/assets/` vs `public/`)

> **Единый стандарт проекта:** ВСЁ контентное медиа (изображения, банки, фоны, плитки 3D-галереи, видео, аудио) хранится в **`src/assets/`** для автоматического content-hashing и вечного кэширования (`immutable`).

| Папка | Что туда класть | Почему именно сюда |
| :--- | :--- | :--- |
| **`src/assets/images/products/`** | Все 17 банок (`tf-plus.webp` или пара `-600.webp` / `-1200.webp`, импортируются в `src/data/productsData.ts`) | Vite автоматически хэширует файлы при сборке, CDN кэширует их навсегда, а при обновлении этикетки кэш сбрасывается мгновенно без 404. |
| **`src/assets/images/`** | Фоны секций, Hero-фоны, фото разделов (`/about`, `/about-me`, `partnership-s4`), 3D-плитки (`grid3dAssets.ts`) | Единый content-hashed пайплайн Vite + tree-shaking неиспользуемых файлов. |
| **`src/assets/mediaAssets.ts`** | Все видео-лупы (`.webm` / `.mp4`) и фоновое аудио | Контролируемая подгрузка, content-hash, отсутствие мёртвых ссылок. |
| **`public/`** | **ТОЛЬКО** файлы с фиксированным URL: `favicon.svg`, `robots.txt`, `sitemap.xml`, `og-image.jpg`, ассеты прелоадера (`4life-logo-light.svg`, `obsidian-grain-256.png`) | Эти файлы читаются до старта JS или внешними краулерами Telegram/VK/Google по неизменному URL. |

**Правило именования:** строго `kebab-case` латиницей (`tf-trifactor-600.webp`, `s4-gold-silk-backdrop.webp`).

---

## 6. ЭТАЛОННЫЕ ПАТТЕРНЫ ПОДКЛЮЧЕНИЯ В REACT

### Паттерн A: Банка товара (статический Vite-импорт, 0 CLS, 0 фризов)
```tsx
<img
  src={product.image}
  alt={product.name}
  width={600}
  height={600}
  loading="eager" // Для короткой сетки <= 20 товаров: без взрыва декодера посреди скролла
  decoding="async"
  className="apothecary-bottle relative z-10 max-h-[88%] max-w-[82%] w-auto h-auto object-contain"
/>
```
*(При подключении двух копий `-600.webp` и `-1200.webp` добавляется `srcSet={`${img600} 600w, ${img1200} 1200w`}` и `sizes="(max-width: 639px) 240px, (max-width: 1023px) 280px, 320px"`.)*

### Паттерн B: Hero-фон (Art Direction PC + Mobile, приоритет LCP)
```tsx
<picture>
  <source media="(max-width: 767px)" srcSet={heroMobileWebp} type="image/webp" />
  <img
    src={heroDesktopWebp}
    alt=""
    width={1920}
    height={1080}
    {...({ fetchpriority: "high" } as React.ImgHTMLAttributes<HTMLImageElement>)}
    loading="eager"
    decoding="async"
    className="w-full h-full object-cover object-center"
  />
</picture>
```
**Жёсткое правило для Hero:** НИКОГДА не ставить `loading="lazy"` на LCP-картинку.

### Паттерн C: Отложенный аппаратный `<video>` с двумя `<source>` (`VP9 WebM + H.264 MP4`, ноль `video.src = ...`)
```tsx
// ВАЖНО: никогда не присваивай `video.src = ...` при использовании дочерних `<source>` —
// по спецификации HTMLMediaElement свойство `video.src` полностью игнорирует `<source>`!
// Вместо этого рендери `<source>` условно при входе в pre-buffer зону (~850–1100px до экрана)
// и вызывай `video.preload = "auto"; video.load();` ровно один раз.
<video
  ref={videoRef}
  muted
  loop
  playsInline
  preload="none"
  poster={posterWebp}
  disablePictureInPicture
  className="w-full h-full object-cover bg-[#03050a]"
>
  {isPrebufferZone && (
    <>
      <source src={loopWebm} type="video/webm" />
      <source src={loopMp4} type="video/mp4" onError={handleVideoError} />
    </>
  )}
</video>
```
*(Для 20–25 с трейлеров на 3–4 МБ обязателен `-movflags +faststart` в MP4 и `8-bit yuv420p` для аппаратного VPU-декода без CPU-скачков. Учитывай, что `preload="auto"` на быстром Wi-Fi может догружать ролик дальше стартового порога 300–600 КБ — поэтому всегда гейть рендер `<source>` через `IntersectionObserver` и отключай автопревью при `navigator.connection?.saveData`.)*

### Паттерн D: Защита прогретых картинок от сборщика мусора (`coldBootWarmup.ts`)
- Если картинка декодируется под прелоадером (`img.decode()`), **обязательно удерживай ссылку на `HTMLImageElement` в ограниченном модульном `Map`** (например, до 24 ключей) — иначе GC в Chrome может сбросить декодированный буфер до того, как пользователь доскроллит до Секции 3–4.
- В DOM-разметке уже прогретых фонов и плиток главной (`ParallaxSection` S3, плитки `ZoomParallaxPortal` S4) **обязательно ставь `loading="eager"` (`lazyLoad={false}`)**, иначе браузер отложит привязку текстуры до момента попадания в кадр.

---

## 7. ЖЁСТКИЕ ЗАПРЕТЫ ДЛЯ ПРОИЗВОДИТЕЛЬНОСТИ (ANTI-JANK LAWS)

1. **ЗАПРЕЩЕНО вешать `content-visibility: auto` на карточки с картинками внутри скроллящихся витрин ≤ 40 товаров.** В Firefox/WebRender (Windows D3D11) это уничтожает текстуры при выходе из экрана и вызывает `ZwGdiDdDDICreateAllocation` (фризы по 35–50 мс) при каждом скролле вверх-вниз.
2. **ЗАПРЕЩЕНО вешать `transform: translate3d(0,0,0)` / `translateZ(0)` / `will-change: transform` в состоянии покоя на десятки `<img>` внутри карточек.** Это плодит десятки постоянных GPU-слоёв даже на `low` и грозит крашем iOS Jetsam.
3. **ЗАПРЕЩЕНО вешать CSS `filter: drop-shadow(...)` или `filter: blur(...)` на картинки внутри сетки и на `<video>`.** Используй статическую радиальную тень (`radial-gradient`) под банкой.
4. **ЗАПРЕЩЕНО сохранять фотографии и упаковки в `WebP Lossless (VP8L)` или сырой `PNG`.** Только `WebP Lossy` с `sharp_yuv`.
5. **ЗАПРЕЩЕНО оставлять `<img>` без `width` и `height` (или `aspect-ratio` у контейнера)** — защита от CLS и лишних `ResizeObserver`.
6. **ЗАПРЕЩЕНО присваивать `video.src = ...` в JS поверх `<video>` с дочерними `<source>` (`WebM + MP4`)** — браузер полностью проигнорирует `<source>` и сломает кроссбраузерный фолбэк. Используй условный рендер `<source>` + однократный `video.load()`.
7. **ЗАПРЕЩЕНО ставить `loading="lazy"` на изображения главной страницы, которые уже прогреты в `coldBootWarmup.ts`, и бросать временные `new Image()` без сохранения ссылки** — это сводит пользу прогрева к нулю и вызывает микроджанк первого скролла в Chrome.

---

## 8. ПРОМПТ-ВСТАВКА ДЛЯ ДРУГИХ ИИ-АГЕНТОВ

```text
[MEDIA STANDARD 2026+ — STRICT RULES FOR 4LIFE BIOPHYSICS]
1. Format: WebP Lossy (sRGB, EXIF stripped, effort 6). NEVER use lossless VP8L WebP or heavy PNG for photos/bottles. Product bottles: q=88 + sharp_yuv (smartSubsample: true) + Lanczos3 + gentle unsharp mask. Dark backdrops: q=76–80, 1600–1920px. OG preview: public/og-image.jpg (1200x630 JPG q=85). Videos: 2-pass VP9 WebM + H.264 MP4 (8-bit yuv420p, -movflags +faststart), #03050a underlay, zero CSS filter on <video>.
2. Placement: ALL content media (bottles, backdrops, gallery tiles, videos) live inside `src/assets/` (Vite content-hashed imports). `public/` holds ONLY fixed-URL service files (favicon, robots, sitemap, og-image, preloader assets).
3. Zero-Jank Rendering: ALWAYS set explicit `width`/`height` and `decoding="async"`. Hero LCP image uses `<picture>` (PC 1920x1080 + Mobile 900x1400) with React 18 lowercase `fetchpriority="high"` spread and `loading="eager"`. NEVER put `content-visibility: auto` on product grids <=40 items (Firefox WebRender D3D11 stalls). NEVER apply idle `will-change`, `translate3d(0,0,0)`, or `filter: drop-shadow()` to grid images.
4. Lazy Video & Warmup Retention: NEVER assign `video.src = ...` when using `<source>` (WebM + MP4) — conditionally mount `<source>` inside the IntersectionObserver pre-buffer zone and call `video.load()` once. Retain pre-decoded `coldBootWarmup` `Image` instances in a bounded module `Map` (prevents Chrome GC eviction) and render warmed HomePage backdrops/tiles with `loading="eager"`.
```
