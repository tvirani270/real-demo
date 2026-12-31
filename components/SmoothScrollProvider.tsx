"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";
import { useLenis, type UseLenisOptions } from "@/hooks/useLenis";

interface SmoothScrollContextValue {
  lenisRef: RefObject<Lenis | null>;
  isScrollLocked: boolean;
  setScrollLocked: (locked: boolean) => void;
  isPreloading: boolean;
  setIsPreloading: (preloading: boolean) => void;
  scrollToTarget: (
    target: number | string | HTMLElement,
    options?: { duration?: number; immediate?: boolean; offset?: number }
  ) => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue | null>(null);

export interface SmoothScrollProviderProps {
  children: ReactNode;
  options?: Omit<UseLenisOptions, "enabled">;
}

/**
 * Replaces native browser scrolling across the Next.js app with Lenis,
 * synchronized to GSAP ScrollTrigger via `useLenis`, and coordinates route resets
 * and preloader scroll locking.
 */
export function SmoothScrollProvider({
  children,
  options,
}: SmoothScrollProviderProps) {
  const pathname = usePathname();
  const [isScrollLocked, setScrollLocked] = useState(false);
  const [isPreloading, setIsPreloading] = useState(false);

  const lenisRef = useLenis({
    ...options,
    enabled: !isScrollLocked,
  });

  // Reset Lenis & ScrollTrigger measurements when navigating between routes.
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;

    const hash = typeof window !== "undefined" ? window.location.hash : "";
    if (!hash) {
      lenis.scrollTo(0, { immediate: true });
    }
    lenis.resize();
    ScrollTrigger.refresh();
  }, [pathname, lenisRef]);

  const scrollToTarget = useCallback(
    (
      target: number | string | HTMLElement,
      scrollOptions?: { duration?: number; immediate?: boolean; offset?: number }
    ) => {
      const lenis = lenisRef.current;
      const duration = scrollOptions?.duration ?? 1.5;
      const immediate = scrollOptions?.immediate ?? false;
      const offset = scrollOptions?.offset ?? 0;

      if (lenis) {
        lenis.scrollTo(target, { duration, immediate, offset });
        return;
      }

      if (typeof target === "number") {
        window.scrollTo({
          top: target + offset,
          behavior: immediate ? "auto" : "smooth",
        });
      } else if (typeof target === "string") {
        const el = document.querySelector<HTMLElement>(target);
        if (el) {
          el.scrollIntoView({ behavior: immediate ? "auto" : "smooth" });
        }
      } else {
        target.scrollIntoView({ behavior: immediate ? "auto" : "smooth" });
      }
    },
    [lenisRef]
  );

  const contextValue = useMemo(
    () => ({
      lenisRef,
      isScrollLocked,
      setScrollLocked,
      isPreloading,
      setIsPreloading,
      scrollToTarget,
    }),
    [lenisRef, isScrollLocked, isPreloading, scrollToTarget]
  );

  return (
    <SmoothScrollContext.Provider value={contextValue}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

/**
 * Returns the active Lenis smooth-scroll controller when mounted inside `SmoothScrollProvider`.
 */
export function useSmoothScroll(): SmoothScrollContextValue | null {
  return useContext(SmoothScrollContext);
}

export default SmoothScrollProvider;
