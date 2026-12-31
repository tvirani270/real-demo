"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";

export interface LuxuryCursorProps {
  /** Activates once the initial preloader finishes so the cursor reveals alongside the scene. */
  isVisible?: boolean;
}

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, select, textarea, [data-cursor="interactive"]';

/**
 * Dual-element precision pointer cursor driven by `gsap.quickTo` (`power3.out`).
 * Automatically disables itself on touch/coarse pointers and when `prefers-reduced-motion` is set.
 */
export function LuxuryCursor({ isVisible = true }: LuxuryCursorProps) {
  const smoothScroll = useSmoothScroll();
  const effectiveVisible = isVisible && !(smoothScroll?.isPreloading ?? false);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!effectiveVisible) return;

    const supportsFinePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!supportsFinePointer || prefersReducedMotion) {
      return;
    }

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    document.documentElement.classList.add("has-custom-cursor");

    gsap.set([ring, dot], {
      xPercent: -50,
      yPercent: -50,
      autoAlpha: 0,
      scale: 1,
    });

    const dotX = gsap.quickTo(dot, "x", { duration: 0.14, ease: "power3.out" });
    const dotY = gsap.quickTo(dot, "y", { duration: 0.14, ease: "power3.out" });
    const ringX = gsap.quickTo(ring, "x", { duration: 0.48, ease: "power3.out" });
    const ringY = gsap.quickTo(ring, "y", { duration: 0.48, ease: "power3.out" });

    let hasPointerMoved = false;
    let isHoveringInteractive = false;
    let lastEventTarget: EventTarget | null = null;

    const handlePointerMove = (event: PointerEvent) => {
      if (!hasPointerMoved) {
        hasPointerMoved = true;
        // Snap initial coordinates so cursor reveals at the real pointer position.
        gsap.set([ring, dot], { x: event.clientX, y: event.clientY });
        gsap.to([ring, dot], {
          autoAlpha: 1,
          duration: 0.35,
          ease: "power3.out",
          overwrite: "auto",
        });
      }

      dotX(event.clientX);
      dotY(event.clientY);
      ringX(event.clientX);
      ringY(event.clientY);
    };

    const handlePointerOver = (event: PointerEvent) => {
      if (event.target === lastEventTarget) return;
      lastEventTarget = event.target;

      const target = event.target as Element | null;
      const interactive = Boolean(target?.closest(INTERACTIVE_SELECTOR));
      if (interactive === isHoveringInteractive) return;

      isHoveringInteractive = interactive;

      gsap.to(ring, {
        scale: interactive ? 1.65 : 1,
        borderColor: interactive
          ? "rgba(200, 169, 126, 0.95)"
          : "rgba(200, 169, 126, 0.55)",
        backgroundColor: interactive
          ? "rgba(200, 169, 126, 0.10)"
          : "rgba(200, 169, 126, 0)",
        duration: 0.35,
        ease: "power3.out",
        overwrite: "auto",
      });

      gsap.to(dot, {
        scale: interactive ? 0.5 : 1,
        backgroundColor: interactive ? "#C8A97E" : "#F4EFE6",
        duration: 0.25,
        ease: "power3.out",
        overwrite: "auto",
      });
    };

    const handlePointerDown = () => {
      gsap.to(ring, {
        scale: isHoveringInteractive ? 1.35 : 0.82,
        duration: 0.2,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const handlePointerUp = () => {
      gsap.to(ring, {
        scale: isHoveringInteractive ? 1.65 : 1,
        duration: 0.35,
        ease: "power3.out",
        overwrite: "auto",
      });
    };

    const handleMouseLeaveWindow = () => {
      hasPointerMoved = false;
      gsap.to([ring, dot], {
        autoAlpha: 0,
        duration: 0.25,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerover", handlePointerOver, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    document.documentElement.addEventListener(
      "mouseleave",
      handleMouseLeaveWindow,
      { passive: true }
    );

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerover", handlePointerOver);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      document.documentElement.removeEventListener(
        "mouseleave",
        handleMouseLeaveWindow
      );
      gsap.killTweensOf([ring, dot]);
    };
  }, [effectiveVisible]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
    >
      <div
        ref={ringRef}
        className="fixed top-0 left-0 h-8 w-8 rounded-full border border-[#C8A97E]/55 opacity-0 will-change-transform"
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-[#F4EFE6] opacity-0 will-change-transform"
      />
    </div>
  );
}

export default LuxuryCursor;
