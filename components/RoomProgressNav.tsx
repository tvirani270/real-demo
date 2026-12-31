"use client";

import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import {
  INTERIOR_TIMELINE,
  type TimelineOverlayItem,
} from "@/lib/villaTimeline";

export interface RoomProgressNavHandle {
  /** Updates the spine fill and highlights the room matching the current frame. */
  syncProgress: (progress: number, currentFrame: number) => void;
}

export interface RoomProgressNavProps {
  /** Ordered interior timeline segments. */
  items?: readonly TimelineOverlayItem[];
  /** Total number of sequence frames (default: 900). */
  totalFrames?: number;
  /** Whether the navigation is visible (hidden behind the initial preloader). */
  isVisible?: boolean;
  /** Called with normalized progress (0 to 1) when a user selects a room. */
  onSelectProgress?: (progress: number) => void;
}

function findActiveRoomId(
  items: readonly TimelineOverlayItem[],
  frame: number
): string | null {
  for (const item of items) {
    if (frame >= item.startFrame && frame <= item.endFrame) {
      return item.id;
    }
  }
  return null;
}

/**
 * Floating vertical progress rail fixed to the right edge of the viewport.
 * Automatically highlights the active room for the current ScrollTrigger frame
 * and scrolls smoothly to any selected room via Lenis.
 */
export const RoomProgressNav = forwardRef<
  RoomProgressNavHandle,
  RoomProgressNavProps
>(function RoomProgressNav(
  {
    items = INTERIOR_TIMELINE,
    totalFrames = 900,
    isVisible = true,
    onSelectProgress,
  },
  ref
) {
  const effectiveTotal = Math.max(2, totalFrames);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const activeRoomIdRef = useRef<string | null>(null);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      syncProgress: (progress: number, currentFrame: number) => {
        const clamped = Math.max(0, Math.min(1, progress));
        if (progressFillRef.current) {
          progressFillRef.current.style.transform = `scaleY(${clamped})`;
        }

        const nextActiveId = findActiveRoomId(items, currentFrame);
        if (nextActiveId !== activeRoomIdRef.current) {
          activeRoomIdRef.current = nextActiveId;
          setActiveRoomId(nextActiveId);
        }
      },
    }),
    [items]
  );

  const handleRoomClick = (item: TimelineOverlayItem) => {
    // Target inside the room's steady frame span so both the room shot and overlay card settle cleanly.
    const targetFrame = Math.round(
      item.startFrame + (item.endFrame - item.startFrame) * 0.4
    );
    const targetProgress = targetFrame / (effectiveTotal - 1);
    onSelectProgress?.(Math.max(0, Math.min(1, targetProgress)));
  };

  return (
    <nav
      aria-label="Room progress navigation"
      aria-hidden={!isVisible}
      className={`fixed top-1/2 right-4 z-30 -translate-y-1/2 transition-opacity duration-700 ease-out motion-reduce:transition-none sm:right-8 ${
        isVisible ? "visible opacity-100" : "invisible opacity-0 pointer-events-none"
      }`}
    >
      <div className="relative flex flex-col items-end gap-3 py-1.5 pr-3 sm:gap-3.5 sm:pr-3.5">
        {/* Continuous vertical progress spine */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1.5 right-0 bottom-1.5 w-px bg-[#F4EFE6]/15"
        >
          <div
            ref={progressFillRef}
            className="h-full w-full origin-top bg-[#C8A97E]"
            style={{ transform: "scaleY(0)" }}
          />
        </div>

        {items.map((item) => {
          const isActive = activeRoomId === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleRoomClick(item)}
              aria-label={`Scroll to ${item.room}`}
              aria-current={isActive ? "step" : undefined}
              className="group relative flex cursor-pointer items-center justify-end gap-2.5 py-0.5 pl-4 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#C8A97E]"
            >
              <span
                className={`pointer-events-none hidden items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] transition-all duration-300 ease-out sm:inline-flex ${
                  isActive
                    ? "visible translate-x-0 border-[#C8A97E]/40 bg-[#0C0B0A]/65 text-[#F4EFE6] opacity-100 backdrop-blur-md"
                    : "invisible translate-x-1.5 border-[#F4EFE6]/12 bg-[#0C0B0A]/55 text-[#F4EFE6]/75 opacity-0 group-hover:visible group-hover:translate-x-0 group-hover:opacity-100 group-hover:backdrop-blur-md group-focus-visible:visible group-focus-visible:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:backdrop-blur-md"
                }`}
              >
                <span className={isActive ? "text-[#C8A97E]" : "text-[#8A8277]"}>
                  {item.indexLabel}
                </span>
                <span>{item.room}</span>
              </span>

              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={`block h-px transition-all duration-300 ease-out ${
                    isActive
                      ? "w-6 bg-[#C8A97E]"
                      : "w-3 bg-[#F4EFE6]/30 group-hover:w-5 group-hover:bg-[#F4EFE6]/75"
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`block h-1.5 w-1.5 rounded-full transition-all duration-300 ease-out ${
                    isActive
                      ? "scale-110 bg-[#C8A97E] shadow-[0_0_10px_rgba(200,169,126,0.85)]"
                      : "scale-75 bg-[#F4EFE6]/35 group-hover:scale-100 group-hover:bg-[#F4EFE6]"
                  }`}
                />
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
});

export default RoomProgressNav;
