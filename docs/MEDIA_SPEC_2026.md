# 4LIFE BIOPHYSICS — ПОЛНЫЙ СТАНДАРТ РАБОТЫ С ИЗОБРАЖЕНИЯМИ И МЕДИА (2026+)

> **Назначение документа:** Единый технический стандарт для владельца проекта и любых ИИ-агентов.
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

## 2. ПОЛНАЯ МАТРИЦА ВСЕХ ИЗОБРАЖЕНИЙ САЙТА

> **Базовый формат проекта (2026+):** **`WebP`** (поддержка 98%+ браузеров РФ, мгновенное аппаратное/SIMD декодирование, есть альфа-канал, стабильный вес).
> **Про AVIF:** AVIF весит на 15–25% меньше WebP, **НО** декодируется на CPU в 3–5 раз медленнее (особенно на слабых телефонах и старых ПК → микро-фризы при быстром скролле) и хуже сохраняет микротекст на упаковках. **Для этого проекта стандарт — `WebP` (Lossy + Sharp YUV).** AVIF опционально имеет смысл только для 1–2 гигантских фоновых картинок внутри `<picture>`.

| Тип изображения | Где используется в проекте | Нужные копии (пиксели) | Формат и режим сжатия | Целевой вес 1 файла | Прозрачность (Alpha) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Упаковки БАДов (с мелким текстом)** | Каталог `/products`, модалка товара, `SynergyAtelier`, главная витрина | **2 копии:**<br>• `600×600` (`-600.webp`) — карточки и мобилка<br>• `1200×1200` (`-1200.webp`) — Retina / 2K / 4K и крупно в модалке | **WebP Lossy**<br>`q = 88`, `effort = 6`, **`sharp_yuv = ON`**, `alphaQuality = 90`<br>*(НЕ lossless VP8L!)* | `600px`: **25–55 КБ**<br>`1200px`: **65–140 КБ** | Да (чистый край, без белых ореолов, отступ 5%) |
| **2. Hero-фоны (первый экран)** | Главная, `/products`, `/about`, `/partnership` | **2 копии (Art Direction):**<br>• PC: `1920×1080` (16:9)<br>• Mobile: `900×1400` (вертикальный кроп 9:14) | **WebP Lossy**<br>`q = 80–82`, `effort = 6`, `sharp_yuv = OFF` | PC: **90–160 КБ**<br>Mobile: **45–85 КБ** | Нет (заливка `#03050a` по краям для бесшовного стыка) |
| **3. Атмосферные фоны секций / макро-текстуры** | `SynergyAtelier`, `ProductsFAQ`, фоны секций (`cellular_macro`, `cta_horizon`) | **1–2 копии:**<br>• PC: `1600×900` (или `1920×1080`, если важная детализация)<br>• Mobile (если секция тяжёлая): `800×1000` | **WebP Lossy**<br>`q = 75–78`, `effort = 6` *(эти фоны всё равно под scrim `opacity-35..45`, супер-резкость там не нужна)* | PC: **60–120 КБ**<br>Mobile: **30–55 КБ** | Нет |
| **4. Контентные фото (портрет, лаборатория, завод, табы, статьи)** | `/about-me` (`alexandr`), `/about` (`founders_archive`), фото в карточках/вкладках | **2 копии:**<br>• `800px` по длинной стороне<br>• `1400px` по длинной стороне (Retina/2K) | **WebP Lossy**<br>`q = 82–85`, `effort = 6`, `sharp_yuv = ON` (для лиц и текста) | `800px`: **35–75 КБ**<br>`1400px`: **80–160 КБ** | Нет |
| **5. Мелкие карточки / 3D-сетка (`HomePage/img/1..20`)** | 3D-лента / декоративные плитки | **1 копия:**<br>`640px` по ширине | **WebP Lossy**<br>`q = 75–80`, `effort = 6` | **18–40 КБ** | Нет |
| **6. Логотипы, иконки, схемы, QR-рамки** | Хедер, футер, UI-иконки | **1 копия (вектор)** | **SVG** (оптимизирован через SVGO, без растра внутри) | **1–15 КБ** | Да |
| **7. OpenGraph / соцсети (Telegram, VK, WhatsApp)** | Превью ссылки при отправке | **1 копия:**<br>`1200×630` | **JPG** (`q = 85`, progressive) или **PNG** *(Telegram/VK до сих пор надёжнее читают JPG/PNG для `og:image`, чем WebP!)* | **80–180 КБ** | Нет |

---

## 3. ПОЧЕМУ НУЖНО ПЕРЕСОБРАТЬ ТЕКУЩИЕ ФАЙЛЫ В ПРОЕКТЕ (АУДИТ)

Чтобы понимать, что именно сейчас не идеально:
1. **В `public/images/products/`** 8 из 17 банок (`riovida-burst`, `tf-plus`, `tf-trifactor`, `energy-go-stix`, `tf-classic`, `protf-chocolate`, `protf-vanilla`, `bellevie`) сейчас сохранены в **Lossless WebP (`VP8L`)** — весят по **170–433 КБ** (как несжатый PNG), а остальные 9 — в Lossy `VP8X` по **32–61 КБ**. Из-за `VP8L` суммарный вес 17 картинок раздут до **2.6 МБ**, хотя с `q=88 + sharp_yuv` они должны весить в 2–3 раза меньше при той же или лучшей резкости.
2. **В `src/assets/images/`** несколько фоновых `.jpg` весят по **480–722 КБ** (`about_founders_archive`, `biotech_immune_caustics`, `cellular_macro_obsidian`, `cta_horizon_light`, `mentor_editorial_atmosphere`, `5.jpg`). Конвертация их в **WebP `q=78` шириной `1600px`** уменьшит их с **3.6 МБ до ~550 КБ** вообще без видимой потери качества (они лежат под тёмными градиентами `opacity-45`).
3. **В `public/images/backgrounds/HomePage/img/`** лежат 20 `.jpg` файлов — перевод в `.webp` даст ещё `-30%` веса.

---

## 4. КАК ИДЕАЛЬНО ОБРАБОТАТЬ КАРТИНКИ: 3 ПРОСТЫХ СПОСОБА

### Способ 1 — Самый простой без установки программ (1–5 картинок): **Squoosh.app**
Открываешь `https://squoosh.app` (работает локально в браузере, картинки никуда не уходят).

**Настройки для банок БАДов (чтобы текст был бритвенно чётким):**
1. Включи **Resize**:
   - Для `-600.webp`: Width `600`, Height `600` (соотношение сторон `Maintain aspect ratio`).
   - Method: **`Lanczos3`** (обязательно! Не Browser GPU и не Triangle).
   - Premultiply alpha: `ON`, Linear RGB: `ON`.
2. Compress: выбери **WebP**:
   - Lossless: **OFF** (выключено!)
   - Effort: **`6`** (максимум сжатия без потери качества)
   - Quality: **`88`** (для банок с мелким текстом; `80` для фонов)
   - Alpha quality: **`90`**
   - **Slight loss / Sharp YUV (или `Exact` / `Sharp YUV` в продвинутых настройках):** **ВКЛЮЧИТЬ!**
3. Повтори для `-1200.webp` с размером `1200×1200` (из того же чистого исходника!).

---

### Способ 2 — Самый удобный для пачки (17+ банок, Windows, без терминала): **XnConvert**
Бесплатная, мгновенная программа (`xnview.com/en/xnconvert`), делает всё за 1 клик по сохранённому пресету.

**Пресет для банок (сохрани 2 пресета: `4life-600` и `4life-1200`):**
1. Вкладка **Входные файлы:** перетащи все 17 чистых исходников (`.png` / `.webp` высокого разрешения).
2. Вкладка **Действия (Actions)** — добавь строго в таком порядке:
   1. `Обрезка (Automatic crop)` *(опционально, если вокруг банок разный пустой воздух)* → цвет прозрачности, допуск 5.
   2. `Размер холста (Canvas resize)` → сделать квадрат с полями `5%` (чтобы банка не прилипала к краям).
   3. `Изменение размера (Resize)` → По ширине/высоте: **`600 × 600`** (или `1200 × 1200`), Режим: `Вписать (Fit)`, Фильтр: **`Lanczos`**, галочка `Уменьшать только большие`.
   4. `Резкость (Sharpen)` или `Нерезкое маскирование (Unsharp Mask)` → **очень деликатно!** Радиус `0.6`, Сила `35–45%`, Порог `2` *(возвращает бритвенную чёткость буквам на этикетке после уменьшения!)*.
3. Вкладка **Выходные данные (Output):**
   - Имя файла: `{Filename}-600` (для второго прохода `{Filename}-1200`).
   - Формат: **WEBP** → Настройки:
     - Качество: **`88`**
     - Метод сжатия (Compression): **`6`**
     - Потеря качества (Lossless): **НЕТ**
     - Sharp YUV: **ДА** (если доступно в версии)
     - **Убрать метаданные (EXIF/ICC/XMP):** снять галочку «Сохранять метаданные» *(экономит 5–30 КБ с файла)*.
     - Цветовой профиль: **конвертировать в sRGB** (если исходник был в Display-P3 / CMYK).
4. Нажми **Конвертировать** — через 3 секунды готовы идеальные файлы.

---

### Способ 3 — Автоматический профи-уровень (Node.js `sharp` или `ffmpeg` / `cwebp`)

#### Вариант 3A: Идеальный скрипт на Node.js + `sharp` (рекомендуется для разработчика и ИИ-агентов)
`sharp` использует библиотеку `libvips` + `libwebp` — быстрее `ffmpeg` в 5 раз, сам поддерживает **Lanczos3**, **Sharp YUV (`smartSubsample`)**, **умный unsharp mask**, **конвертацию в sRGB** и генерацию сразу `600w` + `1200w`.

```js
// scripts/optimize-products.mjs
// Запуск: node scripts/optimize-products.mjs ./raw-products ./public/images/products
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const [inputDir = "./raw-products", outputDir = "./public/images/products"] = process.argv.slice(2);
fs.mkdirSync(outputDir, { recursive: true });

const SIZES = [
  { width: 600, suffix: "-600", quality: 88, sharpen: { sigma: 0.55, m1: 0.6, m2: 1.5 } },
  { width: 1200, suffix: "-1200", quality: 88, sharpen: { sigma: 0.45, m1: 0.5, m2: 1.2 } },
];

const files = fs.readdirSync(inputDir).filter((f) => /\.(png|webp|jpe?g|tiff?)$/i.test(f));

for (const file of files) {
  const baseName = path.parse(file).name.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  const srcPath = path.join(inputDir, file);

  // 1. Обрезаем лишние прозрачные поля вокруг банки, оставляя аккуратную рамку 5%
  const trimmed = sharp(srcPath).toColorspace("srgb").trim({ threshold: 10 });
  const meta = await trimmed.metadata();
  const maxSide = Math.max(meta.width ?? 1000, meta.height ?? 1000);
  const pad = Math.round(maxSide * 0.05);
  const squaredBuffer = await trimmed
    .resize({
      width: maxSide,
      height: maxSide,
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .extend({
      top: pad,
      bottom: pad,
      left: pad,
      right: pad,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

  for (const cfg of SIZES) {
    const outPath = path.join(outputDir, `${baseName}${cfg.suffix}.webp`);
    const info = await sharp(squaredBuffer)
      .resize(cfg.width, cfg.width, {
        kernel: sharp.kernel.lanczos3,
        withoutEnlargement: true,
      })
      .sharpen(cfg.sharpen) // Деликатная резкость этикетки после даунскейла
      .webp({
        quality: cfg.quality,
        alphaQuality: 90,
        effort: 6,
        smartSubsample: true, // Sharp YUV — критично для читаемого мелкого текста!
      })
      .toFile(outPath);

    console.log(`${path.basename(outPath).padEnd(32)} ${(info.size / 1024).toFixed(1)} KB`);
  }
}
```

#### Вариант 3B: Команда `ffmpeg` (если хочешь прогнать одной строкой без Node)
Для **одной банки** (с Lanczos + лёгким unsharp для текста + WebP `q=88`):
```bash
# 600px версия (карточки)
ffmpeg -i input.png \
  -vf "scale=600:600:force_original_aspect_ratio=decrease:flags=lanczos,pad=600:600:(ow-iw)/2:(oh-ih)/2:color=0x00000000,unsharp=3:3:0.45:3:3:0.0" \
  -c:v libwebp -lossless 0 -q:v 88 -compression_level 6 -preset picture \
  output-600.webp

# 1200px версия (Retina / 2K / 4K / модалка)
ffmpeg -i input.png \
  -vf "scale=1200:1200:force_original_aspect_ratio=decrease:flags=lanczos,pad=1200:1200:(ow-iw)/2:(oh-ih)/2:color=0x00000000,unsharp=3:3:0.35:3:3:0.0" \
  -c:v libwebp -lossless 0 -q:v 88 -compression_level 6 -preset picture \
  output-1200.webp
```
Для **фонового изображения (PC 1920px, без прозрачности)**:
```bash
ffmpeg -i bg-raw.jpg \
  -vf "scale='min(1920,iw)':-2:flags=lanczos" \
  -c:v libwebp -lossless 0 -q:v 78 -compression_level 6 -preset photo \
  bg-desktop.webp
```
*(Примечание: для текста на банках `sharp` / `cwebp -sharp_yuv` чуть лучше `ffmpeg`, потому что умеют включать `sharp_yuv` напрямую.)*

---

## 5. ГДЕ ХРАНИТЬ И КАК ПОДКЛЮЧАТЬ В ЭТОМ ПРОЕКТЕ (VITE + REACT)

### Правило размещения папок (`public/` vs `src/assets/`)

| Папка | Что туда класть | Почему именно сюда |
| :--- | :--- | :--- |
| **`public/images/products/`** | Все 17 банок (`tf-plus-600.webp`, `tf-plus-1200.webp`) | Пути хранятся строками в `src/data/productsData.ts`, используются в JSON-LD/SEO и динамических списках. Не раздувают JS-бандл, удобно заменять файлы без пересборки импортов. |
| **`public/images/og/`** | OpenGraph превью (`og-default.jpg`, `1200×630`) | Требует стабильного абсолютного URL без хэша (`https://site.ru/images/og/og-default.jpg`) для ботов Telegram/VK/Google. |
| **`src/assets/images/`** | Фоны секций, Hero-фоны, фото разделов (`/about`, `/about-me`), иллюстрации | Vite автоматически добавляет хэш к имени файла при сборке (`hero.a8f3c.webp`) — браузер и CDN могут кэшировать их на 1 год (`immutable`), а при замене картинки кэш сбросится мгновенно. |

### Правило именования файлов
- Строго `kebab-case` латиницей, без пробелов, заглавных букв и кириллицы:
  - Хорошо: `tf-trifactor-600.webp`, `tf-trifactor-1200.webp`, `hero-products-desktop.webp`, `hero-products-mobile.webp`.
  - Плохо: `Трай Фактор 2 (финал).PNG`, `photo_1795409513409.jpg`.

---

## 6. ЭТАЛОННЫЕ ПАТТЕРНЫ ПОДКЛЮЧЕНИЯ В REACT (КОД ДЛЯ ИИ-АГЕНТОВ)

### Паттерн A: Банка товара в карточке каталога (`srcSet` + `sizes`, 0 CLS, 0 фризов)
```tsx
<img
  src={`/images/products/${product.id}-600.webp`}
  srcSet={`/images/products/${product.id}-600.webp 600w, /images/products/${product.id}-1200.webp 1200w`}
  sizes="(max-width: 639px) 240px, (max-width: 1023px) 280px, 320px"
  alt={product.name}
  width={600}
  height={600}
  loading="eager"       // Для короткой сетки <= 20 товаров: без взрыва декодера посреди скролла!
  decoding="async"
  className="apothecary-bottle relative z-10 max-h-[88%] max-w-[82%] w-auto h-auto object-contain"
/>
```
*(Как работает выбор браузера: на обычном FullHD ПК `320px × 1 = 320px` → грузит `600w`; на MacBook Retina `320px × 2 = 640px` или телефоне `240px × 3 = 720px` → грузит `1200w`, текст остаётся идеально резким!)*

### Паттерн B: Банка крупно в модальном окне (`ProductDetailModal`)
```tsx
<img
  src={`/images/products/${product.id}-1200.webp`}
  srcSet={`/images/products/${product.id}-600.webp 600w, /images/products/${product.id}-1200.webp 1200w`}
  sizes="(max-width: 767px) 80vw, 480px"
  alt={product.name}
  width={1200}
  height={1200}
  decoding="async"
  className="max-h-full max-w-full object-contain"
/>
```

### Паттерн C: Hero-фон (разный кроп для PC и Mobile + приоритет LCP)
```tsx
<picture>
  <source media="(max-width: 767px)" srcSet={heroMobileWebp} type="image/webp" />
  <img
    src={heroDesktopWebp}
    alt=""
    width={1920}
    height={1080}
    fetchPriority="high"
    loading="eager"
    decoding="async"
    className="w-full h-full object-cover object-center"
  />
</picture>
```
**Жёсткое правило для Hero:** На главном Hero-изображении **НИКОГДА** не ставить `loading="lazy"`. Только `fetchPriority="high"` + `loading="eager"`.

### Паттерн D: Атмосферный фон секции ниже первого экрана
```tsx
<img
  src={sectionBackdropWebp}
  alt=""
  aria-hidden="true"
  width={1600}
  height={900}
  loading="lazy"
  decoding="async"
  className="w-full h-full object-cover object-center opacity-45"
/>
```

---

## 7. ЖЁСТКИЕ ЗАПРЕТЫ ДЛЯ ПРОИЗВОДИТЕЛЬНОСТИ (ANTI-JANK LAWS)

1. **ЗАПРЕЩЕНО вешать `content-visibility: auto` на карточки с картинками внутри скроллящихся витрин ≤ 40 товаров.** В Firefox/WebRender (Windows D3D11) это уничтожает текстуры при выходе из экрана и вызывает `ZwGdiDdDDICreateAllocation` (фризы по 35–50 мс) каждый раз, когда пользователь скроллит вверх-вниз!
2. **ЗАПРЕЩЕНО вешать `transform: translate3d(0,0,0)` / `translateZ(0)` / `will-change: transform` в состоянии покоя на десятки `<img>` внутри карточек.** Это плодит десятки постоянных GPU-слоёв даже на `Low` тире. Включай `transform` только на `:hover` и только для `Medium/High` на десктопе.
3. **ЗАПРЕЩЕНО вешать CSS `filter: drop-shadow(...)` или `filter: blur(...)` на картинки внутри сетки.** Вместо этого используй статическую радиальную тень под банкой (`radial-gradient` на пустом `<span>`).
4. **ЗАПРЕЩЕНО сохранять фотографии и упаковки в `WebP Lossless (VP8L)` или сырой `PNG`.** Только `WebP Lossy` с `sharp_yuv` (`q = 86–90` для этикеток, `q = 76–82` для фонов).
5. **ЗАПРЕЩЕНО оставлять `<img>` без `width` и `height` (или `aspect-ratio` у контейнера)** — это вызывает сдвиги вёрстки (CLS) и лишние срабатывания `ResizeObserver`.

---

## 8. ГОТОВЫЙ ПРОМПТ-ВСТАВКА ДЛЯ ДРУГИХ ИИ-АГЕНТОВ

> Скопируй этот блок и вставляй в начало промпта, когда просишь другого ИИ добавить или обновить изображения/галереи на сайте:

```text
[MEDIA STANDARD 2026+ — STRICT RULES]
1. Format: WebP Lossy (sRGB, EXIF stripped, effort 6). NEVER use lossless VP8L WebP or heavy PNG for photos/bottles. For product bottles with small text: quality 88 + sharp_yuv (smartSubsample: true) + Lanczos3 resize + gentle unsharp mask. For dark atmospheric backdrops: quality 76–80, max width 1600–1920px. For og:image: 1200x630 JPG q=85.
2. Responsive copies: Product bottles use 2 sizes (`-600.webp` and `-1200.webp`) wired via `srcSet` + accurate `sizes`. Hero images use `<picture>` with separate desktop (1920x1080) and mobile (900x1400) WebP crops + `fetchPriority="high"` + `loading="eager"`.
3. Placement: Dynamic catalog/product assets go in `public/images/products/` (kebab-case); static section/hero backdrops go in `src/assets/images/` (Vite-hashed imports); OG images go in `public/images/og/`.
4. Zero-Jank Rendering: ALWAYS set explicit `width`/`height` (or container `aspect-ratio`) and `decoding="async"`. NEVER put `content-visibility: auto` on small/medium product card grids (<=40 items) — it causes D3D11/WebRender texture reallocation stalls on scroll. NEVER apply idle `translate3d(0,0,0)` or `filter: drop-shadow()` to grid `<img>` nodes.
```
