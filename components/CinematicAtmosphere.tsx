"use client";

const GRAIN_SVG_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='grain'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23grain)' opacity='1'/%3E%3C/svg%3E\")";

/**
 * Non-interactive cinematic film grain and soft radial edge vignette layered
 * directly above the canvas and beneath UI overlays.
 */
export function CinematicAtmosphere() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {/* Subtle 35mm photographic grain texture cached as a small repeating tile */}
      <div
        className="absolute inset-0 opacity-[0.045] mix-blend-overlay"
        style={{
          backgroundImage: GRAIN_SVG_DATA_URI,
          backgroundRepeat: "repeat",
          backgroundSize: "180px 180px",
        }}
      />

      {/* Soft perimeter vignette framing the architecture without dimming center highlights */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 84% 78% at 50% 50%, transparent 55%, rgba(12, 11, 10, 0.32) 82%, rgba(12, 11, 10, 0.62) 100%)",
        }}
      />
    </div>
  );
}

export default CinematicAtmosphere;
