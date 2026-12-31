import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About — Aurelia Residence",
  description:
    "Architectural philosophy, material provenance, and technical specifications of Aurelia Residence.",
};

const DESIGN_CHRONICLE = [
  {
    number: "01",
    phase: "Site & Massing",
    title: "Topography & Horizon",
    description:
      "Anchored into a southern limestone promontory, the cantilevered upper level creates deep natural shade below while framing uninterrupted dusk views across the 28-meter infinity edge.",
  },
  {
    number: "02",
    phase: "Fabrication",
    title: "Stone & Timber Craft",
    description:
      "Honed basalt approach pavers, bookmatched Nero Marquina kitchen blocks, and fluted American walnut joinery establish a serene tactile dialogue between mineral and organic surfaces.",
  },
  {
    number: "03",
    phase: "Atmosphere",
    title: "2700K Light Choreography",
    description:
      "Linear ceiling coves, minimal-frame acoustic glass, and submerged water-court illumination allow the entire estate to shift smoothly from morning clarity to evening sanctuary.",
  },
] as const;

const ESTATE_SPECIFICATIONS = [
  { label: "Total Living Volume", value: "11,400 sq ft (1,059 sq m)" },
  { label: "Promontory Parcel", value: "0.92 Acres · Beverly Crest Ridge" },
  { label: "Bedroom & Bath Wings", value: "6 Primary & Guest Suites · 7.5 Stone Baths" },
  { label: "Envelope & Glazing", value: "Minimal-Frame Acoustic Low-Iron Curtain Wall" },
  { label: "Water & Grounds", value: "28m Heated Saltwater Infinity Pool & Fire Lounge" },
  { label: "Lighting & Systems", value: "Lutron HomeWorks Linear Cove & Geothermal Climate" },
] as const;

export default function AboutPage() {
  return (
    <main className="relative z-20 min-h-screen bg-[#0C0B0A] pt-28 text-[#F4EFE6] sm:pt-36">
      {/* Editorial Monograph Opening */}
      <section className="mx-auto max-w-7xl px-6 pb-20 sm:px-10 sm:pb-28">
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-[#C8A97E]">
          <span>Architectural Monograph</span>
          <span aria-hidden="true" className="h-px w-6 bg-[#C8A97E]/45" />
          <span>Aurelia Residence</span>
        </div>

        <h1 className="mt-6 max-w-4xl font-serif text-4xl font-light leading-[1.08] tracking-wide text-[#F4EFE6] sm:text-6xl">
          Architecture sculpted in stone, timber, and{" "}
          <span className="italic text-[#C8A97E]">quiet proportion</span>.
        </h1>

        <p className="mt-6 max-w-2xl font-sans text-base leading-relaxed text-[#C4BCB0] sm:text-lg">
          Realized over eighteen months of bespoke stone masonry and custom millwork, Aurelia pairs
          monumental cantilevered geometry with the intimate poise of a private resort sanctuary.
        </p>

        <div className="relative mt-12 aspect-[16/9] w-full overflow-hidden rounded-lg border border-[#F4EFE6]/12 bg-[#12110F]">
          <Image
            src="/frames/frame_0001.jpg"
            alt="Aurelia Residence front architectural facade"
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0B0A]/75 via-transparent to-transparent"
          />
          <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-center justify-between gap-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#F4EFE6]/90">
              Elevation 01 · Main Limestone Approach &amp; Water Court
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-[#F4EFE6]/25 bg-[#0C0B0A]/65 px-5 py-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#C8A97E] backdrop-blur-md transition-colors hover:border-[#C8A97E]"
            >
              <span>Experience Interactive Tour</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Realization Chronicle */}
      <section className="border-t border-[#F4EFE6]/10 bg-[#100F0D] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="max-w-xl">
            <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C8A97E]">
              Design Chronicle
            </span>
            <h2 className="mt-4 font-serif text-3xl font-light tracking-wide text-[#F4EFE6] sm:text-5xl">
              Three Movements of Craft
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {DESIGN_CHRONICLE.map((item) => (
              <div
                key={item.number}
                className="relative rounded-lg border border-[#F4EFE6]/12 bg-[#0C0B0A]/80 p-8"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#C8A97E]/50 via-transparent to-transparent"
                />
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.24em]">
                  <span className="text-[#C8A97E]">{item.number}</span>
                  <span className="text-[#8A8277]">{item.phase}</span>
                </div>
                <h3 className="mt-5 font-serif text-2xl font-light text-[#F4EFE6]">
                  {item.title}
                </h3>
                <p className="mt-3 font-sans text-sm leading-relaxed text-[#C4BCB0]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technical Dossier & Study Frames */}
      <section className="border-t border-[#F4EFE6]/10 bg-[#0C0B0A] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C8A97E]">
                Technical Dossier
              </span>
              <h2 className="mt-4 font-serif text-3xl font-light tracking-wide text-[#F4EFE6] sm:text-4xl">
                Estate Schedule
              </h2>

              <dl className="mt-8 divide-y divide-[#F4EFE6]/10 border-y border-[#F4EFE6]/10">
                {ESTATE_SPECIFICATIONS.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-center sm:gap-6"
                  >
                    <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#8A8277]">
                      {spec.label}
                    </dt>
                    <dd className="font-sans text-sm text-[#F4EFE6] sm:text-right">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-10 flex flex-wrap gap-4">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#C8A97E] px-7 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-[#0C0B0A] transition-colors hover:bg-[#D9BE97]"
                >
                  <span>Schedule Private Viewing</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-full border border-[#F4EFE6]/20 px-6 py-3 font-mono text-[10px] uppercase tracking-[0.22em] text-[#F4EFE6] transition-colors hover:border-[#C8A97E] hover:text-[#C8A97E]"
                >
                  <span>Return to Sequence</span>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:col-span-6">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-[#F4EFE6]/12 bg-[#12110F]">
                <Image
                  src="/frames/frame_0900.jpg"
                  alt="Aurelia Residence twilight rear elevation and infinity pool"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-[#F4EFE6]/12 bg-[#12110F]">
                  <Image
                    src="/frames/frame_0380.jpg"
                    alt="Monolithic Nero Marquina kitchen island"
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-[#F4EFE6]/12 bg-[#12110F]">
                  <Image
                    src="/frames/frame_0600.jpg"
                    alt="Primary marble spa bathroom sanctuary"
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
