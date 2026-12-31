"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

export interface SequenceLoadStats {
  initialLoaded: number;
  initialTotal: number;
  totalLoaded: number;
  totalFrames: number;
  isInitialReady: boolean;
  isAllLoaded: boolean;
}

export interface ImageSequenceCanvasHandle {
  /** Draws the requested 0-based frame index (falls back to nearest cached frame). */
  renderFrame: (index: number) => void;
  /** Returns the cached HTMLImageElement for a 0-based frame index if loaded. */
  getFrame: (index: number) => HTMLImageElement | undefined;
  /** Returns the number of frames loaded across the full sequence. */
  getLoadedCount: () => number;
}

export interface ImageSequenceCanvasProps {
  /** Total number of frames in the sequence (default: 900). */
  totalFrames?: number;
  /** Number of initial frames required before hiding the preloader (default: 150). */
  preloadCount?: number;
  /** 1-based filename index offset (default: 1 for frame_0001.jpg). */
  startIndex?: number;
  /** Optional custom resolver for a 0-based frame index to image URL. */
  getFrameUrl?: (zeroBasedIndex: number) => string;
  /** Controlled 0-based frame index to display (default: 0). */
  frameIndex?: number;
  /** Invoked once the initial batch of frames finishes loading. */
  onInitialLoadComplete?: () => void;
  /** Invoked once all background frames finish loading. */
  onBackgroundLoadComplete?: () => void;
  /** Invoked on frame load progress changes. */
  onProgress?: (stats: SequenceLoadStats) => void;
  /** Accessible label for the canvas element. */
  ariaLabel?: string;
  /** Optional extra classes for the outer container. */
  className?: string;
}

interface CancelSignal {
  cancelled: boolean;
  registerTimer: (id: ReturnType<typeof setTimeout>) => void;
  unregisterTimer: (id: ReturnType<typeof setTimeout>) => void;
  registerImage: (img: HTMLImageElement) => void;
  unregisterImage: (img: HTMLImageElement) => void;
}

const INITIAL_CONCURRENCY = 8;
const BACKGROUND_CONCURRENCY = 4;
const MAX_DEVICE_PIXEL_RATIO = 2;
const DECODE_LOOKAHEAD = 3;
const FETCH_LOOKAHEAD = 18;

function buildDefaultFrameUrl(zeroBasedIndex: number, startIndex: number): string {
  const frameNumber = String(zeroBasedIndex + startIndex).padStart(4, "0");
  return `/frames/frame_${frameNumber}.jpg`;
}

function clampFrameIndex(index: number, totalFrames: number): number {
  if (totalFrames <= 0) return 0;
  return Math.max(0, Math.min(totalFrames - 1, Math.floor(index)));
}

function isImageReady(img: HTMLImageElement | null | undefined): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0);
}

/**
 * Finds the requested frame if loaded, or expands outward to the nearest
 * cached frame so fast scrubbing never flashes an empty canvas.
 */
function findNearestReadyFrame(
  frames: (HTMLImageElement | null)[],
  targetIndex: number
): HTMLImageElement | null {
  const direct = frames[targetIndex];
  if (isImageReady(direct)) return direct;

  const maxOffset = Math.max(targetIndex, frames.length - 1 - targetIndex);
  for (let offset = 1; offset <= maxOffset; offset += 1) {
    const before = frames[targetIndex - offset];
    if (isImageReady(before)) return before;

    const after = frames[targetIndex + offset];
    if (isImageReady(after)) return after;
  }

  return null;
}

/**
 * Draws an image onto an opaque 2D canvas with CSS `object-fit: cover` proportions.
 * Skips redundant `clearRect` since the cover rect always fills the entire canvas.
 */
function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  viewportWidth: number,
  viewportHeight: number
): void {
  if (viewportWidth <= 0 || viewportHeight <= 0 || img.naturalHeight === 0) return;

  const imgAspect = img.naturalWidth / img.naturalHeight;
  const canvasAspect = viewportWidth / viewportHeight;

  let drawWidth = viewportWidth;
  let drawHeight = viewportHeight;
  let offsetX = 0;
  let offsetY = 0;

  if (canvasAspect > imgAspect) {
    drawHeight = viewportWidth / imgAspect;
    offsetY = (viewportHeight - drawHeight) * 0.5;
  } else {
    drawWidth = viewportHeight * imgAspect;
    offsetX = (viewportWidth - drawWidth) * 0.5;
  }

  ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}

/**
 * Yields to an idle browser slice so background frame fetches never block 60 FPS scrolling.
 */
function yieldToIdle(signal: CancelSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal.cancelled) {
      resolve();
      return;
    }

    if (typeof window !== "undefined" && typeof window.requestIdleCallback === "function") {
      let settled = false;
      let guard: ReturnType<typeof setTimeout> | null = null;
      const idleId = window.requestIdleCallback(
        () => {
          if (settled) return;
          settled = true;
          if (guard !== null) {
            clearTimeout(guard);
            signal.unregisterTimer(guard);
          }
          resolve();
        },
        { timeout: 200 }
      );
      guard = setTimeout(() => {
        if (settled) return;
        settled = true;
        window.cancelIdleCallback(idleId);
        if (guard !== null) {
          signal.unregisterTimer(guard);
        }
        resolve();
      }, 220);
      signal.registerTimer(guard);
    } else {
      const timerId = setTimeout(() => {
        signal.unregisterTimer(timerId);
        resolve();
      }, 0);
      signal.registerTimer(timerId);
    }
  });
}

function loadFrameImage(url: string, signal: CancelSignal): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (signal.cancelled) {
      resolve(null);
      return;
    }

    const img = new Image();
    img.decoding = "async";
    signal.registerImage(img);

    const cleanup = () => {
      img.onload = null;
      img.onerror = null;
      signal.unregisterImage(img);
    };

    img.onload = () => {
      cleanup();
      resolve(signal.cancelled ? null : img);
    };

    img.onerror = () => {
      cleanup();
      resolve(null);
    };

    img.src = url;
  });
}

/**
 * Full-bleed high-DPI HTML5 Canvas component that renders an image sequence from `/public/frames/`.
 * Preloads the initial 150 frames behind a loading percentage overlay, lazily caches the
 * remaining frames in the background prioritizing the active scroll window, and redraws
 * strictly when the active frame index or canvas dimensions change.
 */
export const ImageSequenceCanvas = forwardRef<
  ImageSequenceCanvasHandle,
  ImageSequenceCanvasProps
>(function ImageSequenceCanvas(
  {
    totalFrames = 900,
    preloadCount = 150,
    startIndex = 1,
    getFrameUrl,
    frameIndex = 0,
    onInitialLoadComplete,
    onBackgroundLoadComplete,
    onProgress,
    ariaLabel = "Architectural villa image sequence",
    className = "",
  },
  ref
) {
  const effectiveTotal = Math.max(1, totalFrames);
  const effectivePreload = Math.min(Math.max(1, preloadCount), effectiveTotal);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewportSizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 0,
    height: 0,
    dpr: 1,
  });

  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const decodedImagesRef = useRef<WeakSet<HTMLImageElement>>(new WeakSet());
  const loadedCountRef = useRef<number>(0);
  const activeFrameRef = useRef<number>(clampFrameIndex(frameIndex, effectiveTotal));
  const drawnFrameRef = useRef<number>(-1);
  const lastDrawnImageRef = useRef<HTMLImageElement | null>(null);

  const callbacksRef = useRef({
    getFrameUrl,
    onInitialLoadComplete,
    onBackgroundLoadComplete,
    onProgress,
  });
  useEffect(() => {
    callbacksRef.current = {
      getFrameUrl,
      onInitialLoadComplete,
      onBackgroundLoadComplete,
      onProgress,
    };
  }, [getFrameUrl, onInitialLoadComplete, onBackgroundLoadComplete, onProgress]);

  const [loadingPercent, setLoadingPercent] = useState<number>(0);
  const [isPreloaderVisible, setIsPreloaderVisible] = useState<boolean>(true);
  const [isPreloaderMounted, setIsPreloaderMounted] = useState<boolean>(true);

  const preDecodeNeighbors = useCallback(
    (centerIndex: number) => {
      const frames = framesRef.current;
      const decoded = decodedImagesRef.current;

      for (let offset = 1; offset <= DECODE_LOOKAHEAD; offset += 1) {
        const candidates = [centerIndex + offset, centerIndex - offset];
        for (const idx of candidates) {
          if (idx < 0 || idx >= effectiveTotal) continue;
          const neighbor = frames[idx];
          if (isImageReady(neighbor) && !decoded.has(neighbor)) {
            decoded.add(neighbor);
            if (typeof neighbor.decode === "function") {
              neighbor.decode().catch(() => {});
            }
          }
        }
      }
    },
    [effectiveTotal]
  );

  const drawFrame = useCallback(
    (requestedIndex: number, forceRedraw = false) => {
      const clamped = clampFrameIndex(requestedIndex, effectiveTotal);
      activeFrameRef.current = clamped;

      if (!forceRedraw && clamped === drawnFrameRef.current) {
        return;
      }

      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;

      const { width, height } = viewportSizeRef.current;
      if (width <= 0 || height <= 0) return;

      const frame = findNearestReadyFrame(framesRef.current, clamped);
      if (!frame) return;

      if (!forceRedraw && frame === lastDrawnImageRef.current) {
        drawnFrameRef.current = clamped;
        return;
      }

      drawImageCover(ctx, frame, width, height);
      drawnFrameRef.current = clamped;
      lastDrawnImageRef.current = frame;
      decodedImagesRef.current.add(frame);
      preDecodeNeighbors(clamped);
    },
    [effectiveTotal, preDecodeNeighbors]
  );

  useImperativeHandle(
    ref,
    () => ({
      renderFrame: (index: number) => drawFrame(index),
      getFrame: (index: number) => {
        const clamped = clampFrameIndex(index, effectiveTotal);
        const frame = framesRef.current[clamped];
        return isImageReady(frame) ? frame : undefined;
      },
      getLoadedCount: () => loadedCountRef.current,
    }),
    [drawFrame, effectiveTotal]
  );

  // Sync backing canvas dimensions with container layout & Retina devicePixelRatio.
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let resizeRafId: number | null = null;

    const applyCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO);
      const cssWidth = Math.max(1, rect.width);
      const cssHeight = Math.max(1, rect.height);
      const backingWidth = Math.round(cssWidth * dpr);
      const backingHeight = Math.round(cssHeight * dpr);

      const prev = viewportSizeRef.current;
      const dimensionsUnchanged =
        canvas.width === backingWidth &&
        canvas.height === backingHeight &&
        prev.width === cssWidth &&
        prev.height === cssHeight &&
        prev.dpr === dpr;

      if (dimensionsUnchanged) {
        return;
      }

      if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
        canvas.width = backingWidth;
        canvas.height = backingHeight;
      }

      viewportSizeRef.current = { width: cssWidth, height: cssHeight, dpr };

      const ctx = canvas.getContext("2d", { alpha: false });
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "medium";
      }

      drawFrame(activeFrameRef.current, true);
    };

    const scheduleCanvasSize = () => {
      if (resizeRafId === null) {
        resizeRafId = window.requestAnimationFrame(() => {
          resizeRafId = null;
          applyCanvasSize();
        });
      }
    };

    applyCanvasSize();

    const observer = new ResizeObserver(scheduleCanvasSize);
    observer.observe(container);
    window.addEventListener("resize", scheduleCanvasSize, { passive: true });

    return () => {
      if (resizeRafId !== null) {
        window.cancelAnimationFrame(resizeRafId);
      }
      observer.disconnect();
      window.removeEventListener("resize", scheduleCanvasSize);
    };
  }, [drawFrame]);

  // Redraw when controlled frameIndex prop updates.
  useEffect(() => {
    drawFrame(frameIndex);
  }, [frameIndex, drawFrame]);

  // Two-phase loader: block UI with preloader for first 150 frames, then cache rest in background.
  useEffect(() => {
    const activeTimers = new Set<ReturnType<typeof setTimeout>>();
    const activeImages = new Set<HTMLImageElement>();

    const signal: CancelSignal = {
      cancelled: false,
      registerTimer: (id) => activeTimers.add(id),
      unregisterTimer: (id) => activeTimers.delete(id),
      registerImage: (img) => activeImages.add(img),
      unregisterImage: (img) => activeImages.delete(img),
    };

    framesRef.current = new Array<HTMLImageElement | null>(effectiveTotal).fill(null);
    decodedImagesRef.current = new WeakSet();
    loadedCountRef.current = 0;
    drawnFrameRef.current = -1;
    lastDrawnImageRef.current = null;

    queueMicrotask(() => {
      if (signal.cancelled) return;
      setLoadingPercent(0);
      setIsPreloaderMounted(true);
      setIsPreloaderVisible(true);
    });

    const resolveUrl = (index: number) =>
      callbacksRef.current.getFrameUrl
        ? callbacksRef.current.getFrameUrl(index)
        : buildDefaultFrameUrl(index, startIndex);

    // 0 = pending, 1 = claimed/loaded
    const claimMap = new Uint8Array(effectiveTotal);
    let initialSettled = 0;
    let totalSettled = 0;
    let lastReportedPercent = 0;
    let sequentialCursor = effectivePreload;

    const emitProgress = (isInitialReady: boolean, isAllLoaded: boolean) => {
      callbacksRef.current.onProgress?.({
        initialLoaded: initialSettled,
        initialTotal: effectivePreload,
        totalLoaded: totalSettled,
        totalFrames: effectiveTotal,
        isInitialReady,
        isAllLoaded,
      });
    };

    const claimNextBackgroundIndex = (): number | null => {
      // First check a small window around the active scroll frame so jumps settle rapidly.
      const focus = activeFrameRef.current;
      for (let offset = 0; offset <= FETCH_LOOKAHEAD; offset += 1) {
        const forward = focus + offset;
        if (forward >= 0 && forward < effectiveTotal && claimMap[forward] === 0) {
          claimMap[forward] = 1;
          return forward;
        }
        if (offset > 0) {
          const backward = focus - offset;
          if (backward >= 0 && backward < effectiveTotal && claimMap[backward] === 0) {
            claimMap[backward] = 1;
            return backward;
          }
        }
      }

      while (sequentialCursor < effectiveTotal) {
        const idx = sequentialCursor;
        sequentialCursor += 1;
        if (claimMap[idx] === 0) {
          claimMap[idx] = 1;
          return idx;
        }
      }

      return null;
    };

    const runSequenceLoad = async () => {
      // Phase 1: Eagerly fetch the first 150 frames before revealing the canvas.
      let initialCursor = 0;
      const initialWorker = async () => {
        while (!signal.cancelled) {
          const idx = initialCursor;
          initialCursor += 1;
          if (idx >= effectivePreload) return;

          claimMap[idx] = 1;
          const img = await loadFrameImage(resolveUrl(idx), signal);
          if (signal.cancelled) return;

          if (img) {
            framesRef.current[idx] = img;
            loadedCountRef.current += 1;
            if (idx === activeFrameRef.current || idx === 0) {
              drawFrame(activeFrameRef.current, true);
            }
          }

          initialSettled += 1;
          totalSettled += 1;

          const nextPercent = Math.min(
            100,
            Math.round((initialSettled / effectivePreload) * 100)
          );
          if (nextPercent !== lastReportedPercent) {
            lastReportedPercent = nextPercent;
            setLoadingPercent(nextPercent);
          }

          emitProgress(initialSettled >= effectivePreload, totalSettled >= effectiveTotal);
        }
      };

      await Promise.all(
        Array.from(
          { length: Math.min(INITIAL_CONCURRENCY, effectivePreload) },
          () => initialWorker()
        )
      );

      if (signal.cancelled) return;

      drawFrame(activeFrameRef.current, true);
      callbacksRef.current.onInitialLoadComplete?.();

      // Brief settle at 100% before fading out the preloader overlay.
      const hideDelayTimer = setTimeout(() => {
        activeTimers.delete(hideDelayTimer);
        if (signal.cancelled) return;
        setIsPreloaderVisible(false);

        const unmountFallbackTimer = setTimeout(() => {
          activeTimers.delete(unmountFallbackTimer);
          if (!signal.cancelled) {
            setIsPreloaderMounted(false);
          }
        }, 750);
        activeTimers.add(unmountFallbackTimer);
      }, 180);
      activeTimers.add(hideDelayTimer);

      // Phase 2: Lazily cache remaining frames in idle slices, prioritizing active scroll position.
      const remainingCount = effectiveTotal - effectivePreload;
      if (remainingCount > 0) {
        const backgroundWorker = async () => {
          while (!signal.cancelled) {
            await yieldToIdle(signal);
            if (signal.cancelled) return;

            const idx = claimNextBackgroundIndex();
            if (idx === null) return;

            const img = await loadFrameImage(resolveUrl(idx), signal);
            if (signal.cancelled) return;

            if (img) {
              framesRef.current[idx] = img;
              loadedCountRef.current += 1;
              if (idx === activeFrameRef.current) {
                drawFrame(activeFrameRef.current, true);
              }
            }

            totalSettled += 1;
            emitProgress(true, totalSettled >= effectiveTotal);
          }
        };

        await Promise.all(
          Array.from(
            { length: Math.min(BACKGROUND_CONCURRENCY, remainingCount) },
            () => backgroundWorker()
          )
        );

        if (!signal.cancelled) {
          callbacksRef.current.onBackgroundLoadComplete?.();
        }
      } else {
        callbacksRef.current.onBackgroundLoadComplete?.();
      }
    };

    runSequenceLoad();

    return () => {
      signal.cancelled = true;
      for (const timer of activeTimers) {
        clearTimeout(timer);
      }
      activeTimers.clear();

      for (const img of activeImages) {
        img.onload = null;
        img.onerror = null;
        img.src = "";
      }
      activeImages.clear();
    };
  }, [effectiveTotal, effectivePreload, startIndex, drawFrame]);

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden bg-[#0C0B0A] ${className}`}
    >
      <canvas
        ref={canvasRef}
        aria-label={ariaLabel}
        role="img"
        className="block h-full w-full"
      />

      {isPreloaderMounted && (
        <div
          role="status"
          aria-live="polite"
          aria-label={`Loading architectural sequence: ${loadingPercent}%`}
          aria-hidden={!isPreloaderVisible}
          onTransitionEnd={(event) => {
            if (event.target === event.currentTarget && !isPreloaderVisible) {
              setIsPreloaderMounted(false);
            }
          }}
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0C0B0A] px-6 text-[#F4EFE6] transition-opacity duration-700 ease-out motion-reduce:duration-0 ${
            isPreloaderVisible ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 60% 50% at 50% 48%, rgba(200, 169, 126, 0.08), transparent 70%)",
            }}
          />

          <div className="relative flex w-full max-w-xs flex-col items-center gap-6">
            <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#8A8277]">
              Villa Sequence
            </span>

            <div className="flex items-baseline gap-1 font-mono text-5xl font-light tracking-tight text-[#F4EFE6] tabular-nums sm:text-6xl">
              <span>{String(loadingPercent).padStart(2, "0")}</span>
              <span className="text-2xl text-[#C8A97E] sm:text-3xl">%</span>
            </div>

            <div className="h-px w-full overflow-hidden bg-[#F4EFE6]/15">
              <div
                className="h-full w-full origin-left bg-[#C8A97E] transition-transform duration-150 ease-out motion-reduce:transition-none"
                style={{ transform: `scaleX(${loadingPercent / 100})` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default ImageSequenceCanvas;
