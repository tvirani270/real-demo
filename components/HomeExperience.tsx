"use client";

import { useRef } from "react";
import HomeShowcaseSections from "@/components/HomeShowcaseSections";
import VillaScrollScrub, {
  type VillaScrollScrubHandle,
} from "@/components/VillaScrollScrub";

/**
 * Coordinates the pinned 900-frame villa tour with the editorial homepage
 * sections below so space cards can scroll smoothly back into exact tour frames.
 */
export function HomeExperience() {
  const scrubRef = useRef<VillaScrollScrubHandle | null>(null);

  return (
    <main className="relative w-full bg-[#0C0B0A]">
      <VillaScrollScrub
        ref={scrubRef}
        totalFrames={900}
        preloadCount={150}
      />
      <HomeShowcaseSections
        onSelectRoomFrame={(frameIndex) => scrubRef.current?.scrollToFrame(frameIndex)}
      />
    </main>
  );
}

export default HomeExperience;
