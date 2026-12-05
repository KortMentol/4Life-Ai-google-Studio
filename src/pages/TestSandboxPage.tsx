/**
 * @module src/pages/TestSandboxPage.tsx
 * @description Clean Lookdev Sandbox (/test) dedicated exclusively to Section 4 («The Alchemical Aperture»).
 * Displays a quiet top calibration strip with the active 6-bucket profile so all desktop & touch tiers
 * can be verified authentically on scroll without overlapping floating docks.
 */

import SandboxPartnershipSection from "@/components/sandbox/partnership-s4/SandboxPartnershipSection";
import { useDeviceProfile } from "@/hooks";
import React from "react";

const TestSandboxPage: React.FC = () => {
  const profile = useDeviceProfile();

  return (
    <div className="relative min-h-[100svh] bg-[#03050a] text-[#F0EDE8]">
      {/* Quiet Scroll Lead-In & Active 6-Bucket Calibration Band */}
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-24 pb-2">
        <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 sm:pr-36 border-y border-white/[0.08] text-[10.5px] typography-mono uppercase tracking-[0.18em] text-slate-400">
          <span className="text-[#C9A659]">
            Lookdev Sandbox · Section 04 (The Alchemical Aperture)
          </span>
          <span data-testid="s4-active-bucket-readout" className="tabular-nums text-slate-300">
            Active Bucket: <strong className="text-[#E8D39E] font-medium">{profile.bucket}</strong>{" "}
            · DPR Cap: {profile.maxCanvasDpr}
          </span>
        </div>
      </div>

      <SandboxPartnershipSection />
    </div>
  );
};

export default TestSandboxPage;
