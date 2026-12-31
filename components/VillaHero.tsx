"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export interface VillaHeroProps {
  /** Whether the hero scroll cue is visible (hidden behind the initial preloader). */
  isVisible?: boolean;
  /** Switches subtle top vignette scrim off once scrolled and blurred navbar takes over. */
  isScrolled?: boolean;
  /** Shows the animated scroll cue at the top of the sequence; fades once scrolling starts. */
  showScrollIndicator?: boolean;
}

/**
 * Hero scroll prompt and subtle edge contrast scrim layered over the opening architectural frame.
 */
export function VillaHero({
  isVisible = true,
  isScrolled = false,
  showScrollIndicator = true,
}: VillaHeroProps) {
  const scrollCueRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const scrollCue = scrollCueRef.current;
    if (!scrollCue) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    gsap.to(scrollCue, {
      autoAlpha: showScrollIndicator ? 1 : 0,
      y: showScrollIndicator ? 0 : 8,
      duration: prefersReducedMotion ? 0 : 0.45,
      ease: "power3.out",
      overwrite: "auto",
    });

    return () => {
      gsap.killTweensOf(scrollCue);
    };
  }, [showScrollIndicator]);

  return (
    <div
      aria-hidden={!isVisible}
      className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-700 ease-out motion-reduce:transition-none ${
        isVisible ? "visible opacity-100" : "invisible opacity-0"
      }`}
    >
      <h1 className="sr-only">Aurelia Residence</h1>

      {/* Subtle top sky contrast scrim while the global navbar is transparent */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0C0B0A]/50 via-[#0C0B0A]/18 to-transparent transition-opacity duration-500 ease-out ${
          isScrolled ? "opacity-0" : "opacity-100"
        }`}
      />

      {/* Bottom-center animated scroll indicator */}
      <div
        ref={scrollCueRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2.5 sm:bottom-8"
      >
        <span className="font-mono text-[9px] uppercase tracking-[0.32em] text-[#F4EFE6]/80">
          Scroll
        </span>
        <div className="relative h-9 w-px overflow-hidden bg-[#F4EFE6]/25">
          <span className="animate-scroll-line motion-reduce:animate-none absolute inset-x-0 top-0 h-4 w-full bg-gradient-to-b from-transparent via-[#C8A97E] to-[#F4EFE6]" />
        </div>
      </div>
    </div>
  );
}

export default VillaHero;
