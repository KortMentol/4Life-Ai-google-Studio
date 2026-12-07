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
