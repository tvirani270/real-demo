"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ImageSequenceCanvas, {
  type ImageSequenceCanvasHandle,
} from "@/components/ImageSequenceCanvas";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import RoomProgressNav, {
  type RoomProgressNavHandle,
} from "@/components/RoomProgressNav";
import TimelineOverlays, {
  type TimelineOverlaysHandle,
} from "@/components/TimelineOverlays";
import VillaHero from "@/components/VillaHero";
import { INTERIOR_TIMELINE } from "@/lib/villaTimeline";

export interface VillaScrollScrubHandle {
  /** Smoothly scrolls Lenis to a specific 0-based frame index inside the pinned sequence. */
  scrollToFrame: (frameIndex: number) => void;
}

export interface VillaScrollScrubProps {
  /** Total number of frames in `/public/frames/` (default: 900). */
  totalFrames?: number;
  /** Number of initial frames fetched behind the preloader (default: 150). */
  preloadCount?: number;
  /** Scroll distance for scrubbing the entire frame sequence (default: `+=5400`). */
  scrollDistance?: number | string;
}

/**
 * Single pinned ScrollTrigger section that scrubs the villa image sequence 1:1
 * with Lenis scroll progress, driving canvas rendering, glassmorphism timeline cards,
 * and floating room progress navigation.
 */
export const VillaScrollScrub = forwardRef<
  VillaScrollScrubHandle,
  VillaScrollScrubProps
>(function VillaScrollScrub(
  { totalFrames = 900, preloadCount = 150, scrollDistance },
  ref
) {
  const effectiveTotal = Math.max(1, totalFrames);
  const resolvedEnd =
    typeof scrollDistance === "number"
      ? `+=${scrollDistance}`
      : (scrollDistance ?? `+=${Math.max(1200, effectiveTotal * 6)}`);

  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<ImageSequenceCanvasHandle | null>(null);
  const overlaysRef = useRef<TimelineOverlaysHandle | null>(null);
  const progressNavRef = useRef<RoomProgressNavHandle | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const smoothScroll = useSmoothScroll();
  const setScrollLocked = smoothScroll?.setScrollLocked;
  const setIsPreloading = smoothScroll?.setIsPreloading;
  const scrollToTarget = smoothScroll?.scrollToTarget;

  const [isInitialReady, setIsInitialReady] = useState(false);
  const [isAtTop, setIsAtTop] = useState(true);
  const [isTourActive, setIsTourActive] = useState(true);

  const isAtTopRef = useRef<boolean>(true);
  const isTourActiveRef = useRef<boolean>(true);
  const lastCalculatedFrameRef = useRef<number>(0);
  const pendingFrameRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);

  const scheduleFrameRender = useCallback((nextFrame: number) => {
    if (nextFrame === lastCalculatedFrameRef.current) {
      return;
    }

    lastCalculatedFrameRef.current = nextFrame;
    pendingFrameRef.current = nextFrame;

    // Schedule a single post-scroll canvas render; never advance or loop frames independently.
    if (rafIdRef.current === null) {
      rafIdRef.current = window.requestAnimationFrame(() => {
        rafIdRef.current = null;
        canvasRef.current?.renderFrame(pendingFrameRef.current);
      });
    }
  }, []);

  const handleInitialLoadComplete = useCallback(() => {
    setIsInitialReady(true);
  }, []);

  const handleNavigateProgress = useCallback(
    (progress: number) => {
      const trigger = scrollTriggerRef.current;
      if (!trigger) return;

      const clamped = Math.max(0, Math.min(1, progress));
      const targetY = trigger.start + (trigger.end - trigger.start) * clamped;
      scrollToTarget?.(targetY, { duration: 1.6 });
    },
    [scrollToTarget]
  );

  useImperativeHandle(
    ref,
    () => ({
      scrollToFrame: (frameIndex: number) => {
        const clamped = Math.max(0, Math.min(effectiveTotal - 1, frameIndex));
        const progress = clamped / Math.max(1, effectiveTotal - 1);
        handleNavigateProgress(progress);
      },
    }),
    [effectiveTotal, handleNavigateProgress]
  );

  // Lock page & Lenis scroll while initial preloader is visible, then unlock and sync ScrollTrigger.
  useEffect(() => {
    setScrollLocked?.(!isInitialReady);
    setIsPreloading?.(!isInitialReady);

    if (!isInitialReady) {
      const prevHtmlOverflow = document.documentElement.style.overflow;
      const prevBodyOverflow = document.body.style.overflow;
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";

      return () => {
        setScrollLocked?.(false);
        setIsPreloading?.(false);
        document.documentElement.style.overflow = prevHtmlOverflow;
        document.body.style.overflow = prevBodyOverflow;
      };
    }

    ScrollTrigger.refresh();

    // If visitor arrived via a cross-page hash like `/#spaces`, glide there once ready.
    const hash = window.location.hash;
    if (hash) {
      const timer = setTimeout(() => {
        scrollToTarget?.(hash, { duration: 1.4 });
      }, 220);
      return () => {
        clearTimeout(timer);
        setScrollLocked?.(false);
        setIsPreloading?.(false);
      };
    }

    return () => {
      setScrollLocked?.(false);
      setIsPreloading?.(false);
    };
  }, [isInitialReady, setScrollLocked, setIsPreloading, scrollToTarget]);

  // One pinned ScrollTrigger whose progress maps scroll position -> frame index & overlays.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);

    const setTourVisible = (visible: boolean) => {
      if (visible !== isTourActiveRef.current) {
        isTourActiveRef.current = visible;
        setIsTourActive(visible);
      }
    };

    const syncFrameFromProgress = (progress: number) => {
      const clampedProgress = Math.max(0, Math.min(1, progress));
      const nextIsAtTop = clampedProgress <= 0.015;
      if (nextIsAtTop !== isAtTopRef.current) {
        isAtTopRef.current = nextIsAtTop;
        setIsAtTop(nextIsAtTop);
      }

      const currentFrame = Math.floor(clampedProgress * (effectiveTotal - 1));
      scheduleFrameRender(currentFrame);
      overlaysRef.current?.syncProgress(clampedProgress);
      progressNavRef.current?.syncProgress(clampedProgress, currentFrame);
    };

    const ctx = gsap.context(() => {
      scrollTriggerRef.current = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: resolvedEnd,
        pin: true,
        pinSpacing: true,
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          syncFrameFromProgress(self.progress);
        },
        onRefresh: (self) => {
          syncFrameFromProgress(self.progress);
          setTourVisible(self.isActive || window.scrollY <= self.end + 40);
        },
        onEnter: () => setTourVisible(true),
        onEnterBack: () => setTourVisible(true),
        onLeaveBack: () => setTourVisible(true),
        onLeave: () => setTourVisible(false),
      });
    }, sectionRef);

    return () => {
      scrollTriggerRef.current = null;
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      ctx.revert();
    };
  }, [effectiveTotal, resolvedEnd, scheduleFrameRender]);

  return (
    <>
      <section
        ref={sectionRef}
        className="relative h-dvh w-full overflow-hidden bg-[#0C0B0A]"
      >
        <ImageSequenceCanvas
          ref={canvasRef}
          totalFrames={effectiveTotal}
          preloadCount={preloadCount}
          onInitialLoadComplete={handleInitialLoadComplete}
        />
        <TimelineOverlays
          ref={overlaysRef}
          totalFrames={effectiveTotal}
          isVisible={isInitialReady}
        />
        <VillaHero
          isVisible={isInitialReady}
          isScrolled={!isAtTop}
          showScrollIndicator={isAtTop}
        />
      </section>

      <RoomProgressNav
        ref={progressNavRef}
        items={INTERIOR_TIMELINE}
        totalFrames={effectiveTotal}
        isVisible={isInitialReady && isTourActive}
        onSelectProgress={handleNavigateProgress}
      />
    </>
  );
});

export default VillaScrollScrub;
