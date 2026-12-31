"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import gsap from "gsap";
import {
  INTERIOR_TIMELINE,
  type OverlayPlacement,
  type TimelineOverlayItem,
} from "@/lib/villaTimeline";

export { INTERIOR_TIMELINE, type OverlayPlacement, type TimelineOverlayItem };

export interface TimelineOverlaysHandle {
  /** Synchronizes all overlay GSAP timelines to normalized ScrollTrigger progress (0 to 1). */
  syncProgress: (progress: number) => void;
}

export interface TimelineOverlaysProps {
  /** Total frame count in the sequence (default: 900). */
  totalFrames?: number;
  /** Whether overlays are enabled/visible (hidden behind preloader until ready). */
  isVisible?: boolean;
  /** Optional custom timeline segments; defaults to the 6 villa interior spaces. */
  items?: readonly TimelineOverlayItem[];
}

// Keep right-aligned cards comfortably clear of the fixed RoomProgressNav rail.
const PLACEMENT_CLASSES: Record<OverlayPlacement, string> = {
  "bottom-left": "bottom-6 left-4 right-14 sm:bottom-10 sm:left-10 sm:right-auto",
  "bottom-right": "bottom-6 left-4 right-14 sm:bottom-10 sm:left-auto sm:right-24",
  "side-left": "top-1/2 left-4 right-14 -translate-y-1/2 sm:left-10 sm:right-auto",
  "side-right": "top-1/2 left-4 right-14 -translate-y-1/2 sm:left-auto sm:right-24",
};

const FADE_FRAME_SPAN = 22;
const PARALLAX_X_RANGE = 10;
const PARALLAX_Y_RANGE = 7;
const PARALLAX_ROTATE_RANGE = 1.4;

/**
 * Renders architectural glassmorphism timeline plates for each villa space, driven
 * strictly by ScrollTrigger progress through a paused master GSAP timeline with
 * damped mouse parallax on the inner card surface.
 */
export const TimelineOverlays = forwardRef<
  TimelineOverlaysHandle,
  TimelineOverlaysProps
>(function TimelineOverlays(
  {
    totalFrames = 900,
    isVisible = true,
    items = INTERIOR_TIMELINE,
  },
  ref
) {
  const effectiveTotal = Math.max(2, totalFrames);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const parallaxCardRefs = useRef<(HTMLElement | null)[]>([]);
  const masterTlRef = useRef<gsap.core.Timeline | null>(null);
  const latestProgressRef = useRef<number>(0);

  useImperativeHandle(
    ref,
    () => ({
      syncProgress: (progress: number) => {
        const clamped = Math.max(0, Math.min(1, progress));
        latestProgressRef.current = clamped;
        masterTlRef.current?.progress(clamped);
      },
    }),
    []
  );

  // ScrollTrigger-driven timeline for opacity, translateY, and blur on the outer slots.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      const masterTl = gsap.timeline({ paused: true });
      const frameDenominator = effectiveTotal - 1;

      items.forEach((item, index) => {
        const slot = slotRefs.current[index];
        if (!slot) return;

        const enterProgress = Math.max(0, Math.min(1, item.startFrame / frameDenominator));
        const exitProgress = Math.max(
          enterProgress + 0.01,
          Math.min(1, item.endFrame / frameDenominator)
        );
        const span = exitProgress - enterProgress;
        const fadeDuration = Math.min(
          span * 0.28,
          FADE_FRAME_SPAN / frameDenominator
        );

        const enterFromVars: gsap.TweenVars = prefersReducedMotion
          ? { autoAlpha: 0 }
          : { autoAlpha: 0, y: 24, filter: "blur(8px)" };

        const visibleVars: gsap.TweenVars = prefersReducedMotion
          ? { autoAlpha: 1, duration: fadeDuration, ease: "power2.out" }
          : {
              autoAlpha: 1,
              y: 0,
              filter: "blur(0px)",
              duration: fadeDuration,
              ease: "power3.out",
            };

        const exitToVars: gsap.TweenVars = prefersReducedMotion
          ? { autoAlpha: 0, duration: fadeDuration, ease: "power2.in" }
          : {
              autoAlpha: 0,
              y: -16,
              filter: "blur(8px)",
              duration: fadeDuration,
              ease: "power2.in",
            };

        gsap.set(slot, enterFromVars);

        masterTl.fromTo(slot, enterFromVars, visibleVars, enterProgress);
        masterTl.to(slot, exitToVars, exitProgress - fadeDuration);
      });

      masterTl.add(() => {}, 1);
      masterTl.progress(latestProgressRef.current);
      masterTlRef.current = masterTl;
    }, containerRef);

    return () => {
      masterTlRef.current = null;
      ctx.revert();
    };
  }, [effectiveTotal, items]);

  // Subtle mouse parallax on the inner glassmorphism cards via GSAP quickTo.
  useEffect(() => {
    if (!isVisible) return;

    const supportsFinePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!supportsFinePointer || prefersReducedMotion) {
      return;
    }

    const frameDenominator = effectiveTotal - 1;
    const controllers = items.map((item, index) => {
      const card = parallaxCardRefs.current[index];
      if (!card) return null;

      gsap.set(card, { transformPerspective: 900, transformOrigin: "50% 50%" });
      return {
        startProgress: item.startFrame / frameDenominator,
        endProgress: item.endFrame / frameDenominator,
        xTo: gsap.quickTo(card, "x", { duration: 0.75, ease: "power3.out" }),
        yTo: gsap.quickTo(card, "y", { duration: 0.75, ease: "power3.out" }),
        rotXTo: gsap.quickTo(card, "rotationX", {
          duration: 0.85,
          ease: "power3.out",
        }),
        rotYTo: gsap.quickTo(card, "rotationY", {
          duration: 0.85,
          ease: "power3.out",
        }),
      };
    });

    const handlePointerMove = (event: PointerEvent) => {
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      const normX = (event.clientX / vw - 0.5) * 2;
      const normY = (event.clientY / vh - 0.5) * 2;
      const progress = latestProgressRef.current;

      for (const ctrl of controllers) {
        if (!ctrl) continue;
        if (progress < ctrl.startProgress - 0.02 || progress > ctrl.endProgress + 0.02) {
          continue;
        }
        ctrl.xTo(-normX * PARALLAX_X_RANGE);
        ctrl.yTo(-normY * PARALLAX_Y_RANGE);
        ctrl.rotYTo(normX * PARALLAX_ROTATE_RANGE);
        ctrl.rotXTo(-normY * PARALLAX_ROTATE_RANGE);
      }
    };

    const handleMouseLeave = () => {
      for (const ctrl of controllers) {
        if (!ctrl) continue;
        ctrl.xTo(0);
        ctrl.yTo(0);
        ctrl.rotXTo(0);
        ctrl.rotYTo(0);
      }
    };

    const cards = parallaxCardRefs.current.filter(
      (el): el is HTMLElement => el !== null
    );

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", handleMouseLeave, {
      passive: true,
    });

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener(
        "mouseleave",
        handleMouseLeave
      );
      gsap.killTweensOf(cards);
      gsap.set(cards, { clearProps: "x,y,rotationX,rotationY,transformPerspective" });
    };
  }, [isVisible, items, effectiveTotal]);

  return (
    <div
      ref={containerRef}
      aria-hidden={!isVisible}
      className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-500 ease-out ${
        isVisible ? "visible opacity-100" : "invisible opacity-0"
      }`}
    >
      {items.map((item, index) => (
        <div
          key={item.id}
          ref={(el) => {
            slotRefs.current[index] = el;
          }}
          className={`pointer-events-none absolute will-change-[opacity,transform,filter] sm:w-[390px] ${PLACEMENT_CLASSES[item.placement]}`}
        >
          <article
            ref={(el) => {
              parallaxCardRefs.current[index] = el;
            }}
            aria-label={`${item.room}: ${item.title}`}
            className="pointer-events-none relative w-full overflow-hidden rounded-lg border border-[#F4EFE6]/14 bg-[#0C0B0A]/62 px-5 py-4 text-[#F4EFE6] backdrop-blur-xl shadow-[0_28px_64px_-18px_rgba(0,0,0,0.8),inset_0_1px_0_0_rgba(244,239,230,0.14)] will-change-transform sm:px-6 sm:py-5"
          >
            {/* Architectural bronze corner registration accents */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t border-l border-[#C8A97E]/70"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-0 h-3 w-3 border-r border-b border-[#C8A97E]/45"
            />

            {/* Top chapter & elevation metadata */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.26em] text-[#C8A97E]">
                <span>{item.indexLabel}</span>
                <span aria-hidden="true" className="text-[#F4EFE6]/25">
                  /
                </span>
                <span>06</span>
                <span aria-hidden="true" className="ml-1 h-px w-3 bg-[#C8A97E]/50" />
                <span className="text-[#F4EFE6]/90">{item.room}</span>
              </div>
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#8A8277]">
                {item.elevationSpec}
              </span>
            </div>

            <div className="my-3 h-px w-full bg-gradient-to-r from-[#C8A97E]/35 via-[#F4EFE6]/10 to-transparent" />

            <h2 className="font-serif text-[22px] font-light leading-tight tracking-wide text-[#F4EFE6] sm:text-[27px]">
              {item.title}
            </h2>

            <p className="mt-2 font-sans text-xs leading-relaxed text-[#C4BCB0] sm:text-[13px]">
              {item.description}
            </p>

            {/* Materiality & Illumination footer */}
            <div className="mt-4 grid grid-cols-2 gap-4 border-t border-[#F4EFE6]/10 pt-3">
              <div className="min-w-0">
                <span className="block font-mono text-[8px] uppercase tracking-[0.24em] text-[#8A8277]">
                  Materiality
                </span>
                <span className="mt-0.5 block truncate font-sans text-[11px] text-[#F4EFE6]/90">
                  {item.materialSpec}
                </span>
              </div>
              <div className="min-w-0">
                <span className="block font-mono text-[8px] uppercase tracking-[0.24em] text-[#8A8277]">
                  Illumination
                </span>
                <span className="mt-0.5 block truncate font-sans text-[11px] text-[#F4EFE6]/90">
                  {item.lightingSpec}
                </span>
              </div>
            </div>
          </article>
        </div>
      ))}
    </div>
  );
});

export default TimelineOverlays;
