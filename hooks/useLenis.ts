"use client";

import { useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis, { type LenisOptions } from "lenis";

export interface UseLenisOptions extends Omit<LenisOptions, "autoRaf"> {
  /** Whether smooth scrolling is active (false pauses Lenis via `stop()`). */
  enabled?: boolean;
}

const DEFAULT_LERP = 0.08;
const DEFAULT_WHEEL_MULTIPLIER = 0.9;
const DEFAULT_TOUCH_MULTIPLIER = 1.5;

/**
 * Initializes Lenis smooth scrolling, synchronizes it with GSAP's `ScrollTrigger`
 * and `gsap.ticker`, and tears down all listeners and instances on unmount.
 */
export function useLenis(
  options: UseLenisOptions = {}
): RefObject<Lenis | null> {
  const {
    enabled = true,
    lerp = DEFAULT_LERP,
    duration,
    smoothWheel = true,
    wheelMultiplier = DEFAULT_WHEEL_MULTIPLIER,
    touchMultiplier = DEFAULT_TOUCH_MULTIPLIER,
    syncTouch = false,
    respectReducedMotion = true,
    ...restOptions
  } = options;

  const lenisRef = useRef<Lenis | null>(null);
  const enabledRef = useRef<boolean>(enabled);
  const restOptionsRef = useRef(restOptions);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    restOptionsRef.current = restOptions;
  });

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      lerp,
      duration,
      smoothWheel,
      wheelMultiplier,
      touchMultiplier,
      syncTouch,
      respectReducedMotion,
      ...restOptionsRef.current,
      // Driven manually by GSAP's ticker so Lenis and ScrollTrigger share one clock.
      autoRaf: false,
    });

    lenisRef.current = lenis;

    if (!enabledRef.current) {
      lenis.stop();
    }

    const unsubscribeScroll = lenis.on("scroll", ScrollTrigger.update);

    const updateLenis = (timeInSeconds: number) => {
      lenis.raf(timeInSeconds * 1000);
    };

    gsap.ticker.add(updateLenis);
    // Disable GSAP lag smoothing so ScrollTrigger never jumps out of phase with Lenis.
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateLenis);
      gsap.ticker.lagSmoothing(500, 33);
      unsubscribeScroll();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [
    lerp,
    duration,
    smoothWheel,
    wheelMultiplier,
    touchMultiplier,
    syncTouch,
    respectReducedMotion,
  ]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;

    if (enabled) {
      lenis.start();
      lenis.resize();
      ScrollTrigger.refresh();
    } else {
      lenis.stop();
    }
  }, [enabled]);

  return lenisRef;
}

export default useLenis;
