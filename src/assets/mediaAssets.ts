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
