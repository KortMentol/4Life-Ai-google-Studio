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
