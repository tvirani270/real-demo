"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import InquiryForm from "@/components/InquiryForm";
import { INTERIOR_TIMELINE } from "@/lib/villaTimeline";

export interface HomeShowcaseSectionsProps {
  /** Scrolls smoothly back into the pinned 3D tour at a target 0-based frame index. */
  onSelectRoomFrame?: (frameIndex: number) => void;
}

const ESTATE_METRICS = [
  { label: "Interior Volume", value: "11,400", unit: "Sq Ft" },
  { label: "Promontory Site", value: "0.92", unit: "Acres" },
  { label: "Infinity Edge", value: "28", unit: "Meters" },
  { label: "Spatial Wings", value: "06", unit: "Suites" },
] as const;

const MATERIAL_PILLARS = [
  {
    index: "01",
    origin: " Carrara & Alicante",
    title: "Monolithic Stonework",
    body: "Hand-selected bookmatched Nero Marquina slabs and honed Roman travertine anchor every threshold, uniting interior galleries and exterior pool decks without visual seam.",
  },
  {
    index: "02",
    origin: "Pacific Northwest",
    title: "Fluted American Walnut",
    body: "Quarter-sawn walnut millwork, full-height pivot portals, and herringbone oak floors temper the mineral geometry with acoustic warmth and living grain.",
  },
  {
    index: "03",
    origin: "2700K Architectural",
    title: "Choreographed Light",
    body: "Recessed ceiling coves, backlit circular spa halos, and submerged terrace wash guide the residence effortlessly from crisp morning daylight into twilight stillness.",
  },
] as const;

/**
 * Editorial showcase sections revealed below the pinned 900-frame scroll sequence:
 * Prologue & Estate Signature, Spatial Monograph Gallery, Daylight-to-Twilight
 * Study, Materiality Provenance, and Private Acquisition Inquiry.
 */
export function HomeShowcaseSections({
  onSelectRoomFrame,
}: HomeShowcaseSectionsProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const revealEls = gsap.utils.toArray<HTMLElement>("[data-reveal]", root);
      for (const el of revealEls) {
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 26 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true,
            },
          }
        );
      }
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="relative z-20 border-t border-[#F4EFE6]/10 bg-[#0C0B0A] text-[#F4EFE6]"
    >
      {/* 01 · Editorial Prologue & Estate Signature */}
      <section
        id="about"
        className="mx-auto max-w-7xl px-6 py-24 sm:px-10 sm:py-36"
      >
        <div
          data-reveal
          className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16"
        >
          <div className="lg:col-span-6">
            <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-[#C8A97E]">
              <span>01</span>
              <span aria-hidden="true" className="h-px w-6 bg-[#C8A97E]/45" />
              <span>Prologue · Residence 01</span>
            </div>

            <h2 className="mt-6 font-serif text-4xl font-light leading-[1.1] tracking-wide text-[#F4EFE6] sm:text-6xl">
              Where monolithic stone meets{" "}
              <span className="italic text-[#C8A97E]">coastal stillness</span>.
            </h2>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                href="/about"
                className="inline-flex items-center gap-3 rounded-full border border-[#F4EFE6]/22 px-7 py-3 font-mono text-[10px] uppercase tracking-[0.24em] text-[#F4EFE6] transition-all duration-300 hover:border-[#C8A97E] hover:text-[#C8A97E]"
              >
                <span>Read the Monograph</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/contact"
                className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#C8A97E] transition-opacity duration-300 hover:opacity-80"
              >
                Private Representation
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-10 lg:col-span-6">
            <div className="space-y-5 font-sans text-base leading-relaxed text-[#C4BCB0] sm:text-[17px]">
              <p>
                Aurelia Residence was sculpted as a singular continuous horizon rather than a
                sequence of rooms. Cantilevered travertine planes shelter floor-to-ceiling low-iron
                glass, dissolving the boundary between canyon breeze and interior sanctuary.
              </p>
              <p className="text-sm text-[#8A8277] sm:text-base">
                Eighteen months of bespoke fabrication unite quarter-sawn American walnut, brushed
                architectural bronze, and monolithic Nero Marquina marble into an estate built to
                age with quiet permanence.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 border-t border-[#F4EFE6]/12 pt-8 sm:grid-cols-4">
              {ESTATE_METRICS.map((metric) => (
                <div key={metric.label} className="space-y-1.5">
                  <span className="block font-mono text-[9px] uppercase tracking-[0.24em] text-[#8A8277]">
                    {metric.label}
                  </span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-serif text-3xl font-light text-[#F4EFE6] sm:text-4xl">
                      {metric.value}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#C8A97E]">
                      {metric.unit}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Architectural Quote Band */}
        <blockquote
          data-reveal
          className="mt-20 border-y border-[#F4EFE6]/10 py-12 sm:mt-28 sm:py-16"
        >
          <p className="mx-auto max-w-4xl text-center font-serif text-2xl font-light italic leading-relaxed tracking-wide text-[#F4EFE6]/90 sm:text-4xl">
            &ldquo;True luxury is measured in silence, natural proportion, and the way late
            afternoon light moves across honed stone.&rdquo;
          </p>
          <footer className="mt-5 text-center font-mono text-[10px] uppercase tracking-[0.28em] text-[#C8A97E]">
            Aurelia Architectural Studio · Beverly Crest Edition
          </footer>
        </blockquote>
      </section>

      {/* 02 · Curated Spatial Monograph */}
      <section
        id="spaces"
        className="border-t border-[#F4EFE6]/10 bg-[#100F0D] py-24 sm:py-32"
      >
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div
            data-reveal
            className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"
          >
            <div>
              <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-[#C8A97E]">
                <span>02</span>
                <span aria-hidden="true" className="h-px w-6 bg-[#C8A97E]/45" />
                <span>Spatial Index</span>
              </div>
              <h2 className="mt-4 font-serif text-3xl font-light tracking-wide text-[#F4EFE6] sm:text-5xl">
                Six Choreographed Wings
              </h2>
            </div>

            <p className="max-w-md font-sans text-sm leading-relaxed text-[#C4BCB0]">
              Select any wing below to glide directly back to its frame inside the interactive
              architectural tour.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {INTERIOR_TIMELINE.map((space) => {
              const targetFrame = Math.round(
                space.startFrame + (space.endFrame - space.startFrame) * 0.4
              );

              return (
                <article
                  key={space.id}
                  data-reveal
                  className="group flex flex-col overflow-hidden rounded-lg border border-[#F4EFE6]/12 bg-[#0C0B0A] transition-colors duration-500 hover:border-[#C8A97E]/45"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#161412]">
                    <Image
                      src={space.previewImage}
                      alt={`${space.room} — ${space.title}`}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0B0A]/85 via-[#0C0B0A]/15 to-transparent"
                    />
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                      <span className="rounded-full border border-[#F4EFE6]/20 bg-[#0C0B0A]/65 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.24em] text-[#C8A97E] backdrop-blur-md">
                        {space.indexLabel} · {space.room}
                      </span>
                      <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#F4EFE6]/75">
                        {space.elevationSpec}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#8A8277]">
                        {space.wingLabel}
                      </span>
                      <h3 className="mt-1.5 font-serif text-2xl font-light text-[#F4EFE6]">
                        {space.title}
                      </h3>
                      <p className="mt-2 font-sans text-xs leading-relaxed text-[#C4BCB0]">
                        {space.description}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#F4EFE6]/10 pt-4">
                      <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#8A8277]">
                        {space.materialSpec}
                      </span>

                      <button
                        type="button"
                        onClick={() => onSelectRoomFrame?.(targetFrame)}
                        className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#C8A97E] transition-opacity duration-300 hover:opacity-80"
                      >
                        <span>Enter Wing</span>
                        <span aria-hidden="true">↑</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 03 · Daylight-to-Twilight Architectural Study */}
      <section className="border-t border-[#F4EFE6]/10 bg-[#0C0B0A] py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div
            data-reveal
            className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14"
          >
            <div className="grid grid-cols-2 gap-4 lg:col-span-7">
              <div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-[#F4EFE6]/12 bg-[#141210]">
                <Image
                  src="/frames/frame_0080.jpg"
                  alt="Reflecting water court and travertine approach in morning light"
                  fill
                  sizes="(max-width: 1024px) 50vw, 28vw"
                  className="object-cover"
                />
                <span className="absolute bottom-3 left-3 font-mono text-[9px] uppercase tracking-[0.22em] text-[#F4EFE6]/85">
                  08:30 · Approach
                </span>
              </div>

              <div className="relative mt-8 aspect-[4/5] overflow-hidden rounded-lg border border-[#F4EFE6]/12 bg-[#141210]">
                <Image
                  src="/frames/frame_0900.jpg"
                  alt="Illuminated rear elevation and infinity pool at twilight"
                  fill
                  sizes="(max-width: 1024px) 50vw, 28vw"
                  className="object-cover"
                />
                <span className="absolute bottom-3 left-3 font-mono text-[9px] uppercase tracking-[0.22em] text-[#C8A97E]">
                  19:45 · Twilight
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-[#C8A97E]">
                <span>03</span>
                <span aria-hidden="true" className="h-px w-6 bg-[#C8A97E]/45" />
                <span>Solar Orientation</span>
              </div>

              <h2 className="mt-5 font-serif text-3xl font-light leading-tight tracking-wide text-[#F4EFE6] sm:text-5xl">
                Designed from dawn to{" "}
                <span className="italic text-[#C8A97E]">dusk</span>.
              </h2>

              <p className="mt-5 font-sans text-sm leading-relaxed text-[#C4BCB0] sm:text-base">
                Oriented along a southern solar axis, deep cantilevered eaves temper midday glare
                while welcoming low golden light across the water court. At sunset, warm 2700K
                interior planes glow like a lantern over the pool terrace.
              </p>

              <Link
                href="/about"
                className="mt-8 inline-flex items-center gap-3 rounded-full border border-[#F4EFE6]/20 px-6 py-3 font-mono text-[10px] uppercase tracking-[0.24em] text-[#F4EFE6] transition-colors duration-300 hover:border-[#C8A97E] hover:text-[#C8A97E]"
              >
                <span>Technical Specifications</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 04 · Materiality & Provenance */}
      <section
        id="craft"
        className="border-t border-[#F4EFE6]/10 bg-[#100F0D] py-24 sm:py-32"
      >
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div data-reveal className="max-w-2xl">
            <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-[#C8A97E]">
              <span>04</span>
              <span aria-hidden="true" className="h-px w-6 bg-[#C8A97E]/45" />
              <span>Provenance</span>
            </div>
            <h2 className="mt-4 font-serif text-3xl font-light tracking-wide text-[#F4EFE6] sm:text-5xl">
              Tactile Craft at Architectural Scale
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
            {MATERIAL_PILLARS.map((pillar) => (
              <div
                key={pillar.index}
                data-reveal
                className="relative flex flex-col justify-between rounded-lg border border-[#F4EFE6]/12 bg-[#0C0B0A]/80 p-8"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#C8A97E]/50 via-transparent to-transparent"
                />
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.24em]">
                    <span className="text-[#C8A97E]">{pillar.index}</span>
                    <span className="text-[#8A8277]">{pillar.origin}</span>
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-light text-[#F4EFE6]">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 font-sans text-sm leading-relaxed text-[#C4BCB0]">
                    {pillar.body}
                  </p>
                </div>
                <div className="mt-8 h-px w-12 bg-[#C8A97E]/45" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 05 · Private Acquisition & Consultation */}
      <section
        id="contact"
        className="border-t border-[#F4EFE6]/10 bg-[#0C0B0A] py-24 sm:py-32"
      >
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <div data-reveal className="lg:col-span-5">
              <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-[#C8A97E]">
                <span>05</span>
                <span aria-hidden="true" className="h-px w-6 bg-[#C8A97E]/45" />
                <span>Private Acquisition</span>
              </div>

              <h2 className="mt-4 font-serif text-3xl font-light leading-tight tracking-wide text-[#F4EFE6] sm:text-5xl">
                Arrange an Architectural Walkthrough
              </h2>

              <p className="mt-5 font-sans text-sm leading-relaxed text-[#C4BCB0] sm:text-base">
                Private tours are hosted individually during late afternoon golden hour so guests
                experience the transition from open daylight to illuminated dusk architecture.
              </p>

              <div className="mt-9 space-y-5 border-t border-[#F4EFE6]/10 pt-7 text-sm text-[#C4BCB0]">
                <div>
                  <span className="block font-mono text-[9px] uppercase tracking-[0.24em] text-[#8A8277]">
                    Estate Location
                  </span>
                  <span className="mt-1 block text-[#F4EFE6]">
                    1480 Crestview Ridge · Beverly Hills, California
                  </span>
                </div>
                <div>
                  <span className="block font-mono text-[9px] uppercase tracking-[0.24em] text-[#8A8277]">
                    Concierge Desk
                  </span>
                  <a
                    href="mailto:concierge@aurelia-residence.com"
                    className="mt-1 inline-block text-[#C8A97E] transition-opacity duration-300 hover:opacity-80"
                  >
                    concierge@aurelia-residence.com
                  </a>
                </div>
                <div>
                  <span className="block font-mono text-[9px] uppercase tracking-[0.24em] text-[#8A8277]">
                    Appointment Windows
                  </span>
                  <span className="mt-1 block text-[#C4BCB0]">
                    Tuesday through Sunday · Daylight &amp; Sunset Private Sessions
                  </span>
                </div>
              </div>

              <Link
                href="/contact"
                className="mt-8 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-[#F4EFE6]/85 transition-colors duration-300 hover:text-[#C8A97E]"
              >
                <span>Open Full Consultation Desk</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div data-reveal className="lg:col-span-7">
              <InquiryForm variant="compact" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomeShowcaseSections;
