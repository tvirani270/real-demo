import type { Metadata } from "next";
import Link from "next/link";
import InquiryForm from "@/components/InquiryForm";

export const metadata: Metadata = {
  title: "Contact — Aurelia Residence",
  description:
    "Schedule a private architectural walkthrough or request the acquisition dossier for Aurelia Residence.",
};

const CONSULTATION_STEPS = [
  {
    step: "01",
    label: "Private Walkthrough",
    detail: "Individual twilight and daylight tours coordinated directly with senior representation.",
  },
  {
    step: "02",
    label: "Architectural Dossier",
    detail: "Full floorplans, structural drawings, and stone/millwork schedules provided upon request.",
  },
] as const;

export default function ContactPage() {
  return (
    <main className="relative z-20 min-h-screen bg-[#0C0B0A] pt-28 pb-24 text-[#F4EFE6] sm:pt-36 sm:pb-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-[#C8A97E]">
              <span>Private Office</span>
              <span aria-hidden="true" className="h-px w-6 bg-[#C8A97E]/45" />
              <span>Acquisition &amp; Viewings</span>
            </div>

            <h1 className="mt-6 font-serif text-4xl font-light leading-[1.08] tracking-wide text-[#F4EFE6] sm:text-6xl">
              Private Inquiries &amp;{" "}
              <span className="italic text-[#C8A97E]">Viewings</span>.
            </h1>

            <p className="mt-6 font-sans text-base leading-relaxed text-[#C4BCB0]">
              All viewings of Aurelia Residence are conducted privately by appointment. Reach our
              concierge office to arrange an on-site sunset walkthrough or request the complete
              architectural monograph.
            </p>

            <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {CONSULTATION_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-lg border border-[#F4EFE6]/10 bg-[#12110F]/70 p-4"
                >
                  <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#C8A97E]">
                    {item.step} · {item.label}
                  </span>
                  <p className="mt-1.5 font-sans text-xs leading-relaxed text-[#C4BCB0]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-9 space-y-5 border-t border-[#F4EFE6]/10 pt-7">
              <div>
                <span className="block font-mono text-[9px] uppercase tracking-[0.24em] text-[#8A8277]">
                  Estate Location
                </span>
                <p className="mt-1.5 text-sm text-[#F4EFE6]">
                  1480 Crestview Ridge · Beverly Hills, California
                </p>
              </div>

              <div>
                <span className="block font-mono text-[9px] uppercase tracking-[0.24em] text-[#8A8277]">
                  Concierge Correspondence
                </span>
                <p className="mt-1.5 text-sm">
                  <a
                    href="mailto:concierge@aurelia-residence.com"
                    className="text-[#C8A97E] transition-opacity hover:opacity-80"
                  >
                    concierge@aurelia-residence.com
                  </a>
                </p>
              </div>

              <div>
                <span className="block font-mono text-[9px] uppercase tracking-[0.24em] text-[#8A8277]">
                  Viewing Schedule
                </span>
                <p className="mt-1.5 text-sm text-[#C4BCB0]">
                  Tuesday – Sunday · Daylight &amp; Golden Hour Sessions
                </p>
              </div>
            </div>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full border border-[#F4EFE6]/20 px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#F4EFE6] transition-colors hover:border-[#C8A97E] hover:text-[#C8A97E]"
              >
                <span>← Return to Scroll Tour</span>
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full border border-[#F4EFE6]/20 px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#C4BCB0] transition-colors hover:border-[#C8A97E] hover:text-[#F4EFE6]"
              >
                <span>Read Monograph</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <InquiryForm variant="full" />
          </div>
        </div>
      </div>
    </main>
  );
}
