"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { INTERIOR_TIMELINE } from "@/lib/villaTimeline";

/**
 * Architectural footer rendered cleanly across the homepage, About, and Contact routes.
 */
export function SiteFooter() {
  const pathname = usePathname();
  const smoothScroll = useSmoothScroll();

  const handleBackToTop = () => {
    smoothScroll?.scrollToTarget(0, { duration: 1.6 });
  };

  const handleHomeAnchor = (
    event: React.MouseEvent<HTMLAnchorElement>,
    selector: string
  ) => {
    if (pathname !== "/") return;
    event.preventDefault();
    smoothScroll?.scrollToTarget(selector, { duration: 1.5 });
  };

  return (
    <footer className="relative z-20 border-t border-[#F4EFE6]/10 bg-[#090807] text-[#F4EFE6]">
      <div className="mx-auto max-w-7xl px-6 py-16 sm:px-10 sm:py-24">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-8">
          {/* Brand column */}
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-3 text-[#F4EFE6] transition-opacity duration-300 hover:opacity-80"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="h-6 w-6"
              >
                <path
                  d="M3 7.5H21"
                  stroke="#F4EFE6"
                  strokeWidth="1.25"
                  strokeLinecap="square"
                />
                <path
                  d="M6.5 7.5V16.5H17.5V11"
                  stroke="#F4EFE6"
                  strokeWidth="1.25"
                  strokeLinecap="square"
                />
                <path
                  d="M12 11.5V16.5"
                  stroke="#C8A97E"
                  strokeWidth="1.25"
                  strokeLinecap="square"
                />
              </svg>
              <span className="font-serif text-xl font-normal tracking-[0.24em] uppercase">
                Aurelia
              </span>
            </Link>

            <p className="mt-5 max-w-sm font-sans text-sm leading-relaxed text-[#C4BCB0]">
              A private architectural residence composed in honed limestone, bookmatched marble,
              and quarter-sawn American walnut along the Crestview ridge.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.24em] text-[#C8A97E]">
              <span>11,400 Sq Ft</span>
              <span aria-hidden="true" className="h-px w-4 bg-[#C8A97E]/40" />
              <span>06 Wings</span>
              <span aria-hidden="true" className="h-px w-4 bg-[#C8A97E]/40" />
              <span>Beverly Crest</span>
            </div>
          </div>

          {/* Navigation column */}
          <div className="md:col-span-2">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#8A8277]">
              Residence
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C4BCB0]">
              <li>
                <Link
                  href="/"
                  className="transition-colors duration-300 hover:text-[#F4EFE6]"
                >
                  Interactive Tour
                </Link>
              </li>
              <li>
                <Link
                  href="/#about"
                  onClick={(e) => handleHomeAnchor(e, "#about")}
                  className="transition-colors duration-300 hover:text-[#F4EFE6]"
                >
                  Philosophy
                </Link>
              </li>
              <li>
                <Link
                  href="/#spaces"
                  onClick={(e) => handleHomeAnchor(e, "#spaces")}
                  className="transition-colors duration-300 hover:text-[#F4EFE6]"
                >
                  Spatial Gallery
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="transition-colors duration-300 hover:text-[#F4EFE6]"
                >
                  About Estate
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition-colors duration-300 hover:text-[#F4EFE6]"
                >
                  Private Office
                </Link>
              </li>
            </ul>
          </div>

          {/* Spaces column */}
          <div className="md:col-span-2">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#8A8277]">
              Spaces
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C4BCB0]">
              {INTERIOR_TIMELINE.map((item) => (
                <li key={item.id}>
                  <Link
                    href="/#spaces"
                    onClick={(e) => handleHomeAnchor(e, "#spaces")}
                    className="transition-colors duration-300 hover:text-[#F4EFE6]"
                  >
                    {item.room}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Private Office column */}
          <div className="md:col-span-3">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#8A8277]">
              Private Office
            </h3>
            <address className="mt-4 space-y-2.5 not-italic text-sm text-[#C4BCB0]">
              <p className="text-[#F4EFE6]">1480 Crestview Ridge</p>
              <p>Beverly Hills, California</p>
              <p className="pt-1">
                <a
                  href="mailto:concierge@aurelia-residence.com"
                  className="text-[#C8A97E] transition-opacity duration-300 hover:opacity-80"
                >
                  concierge@aurelia-residence.com
                </a>
              </p>
              <p className="pt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#8A8277]">
                By Private Appointment Only
              </p>
            </address>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-[#F4EFE6]/10 pt-8 sm:flex-row sm:items-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#8A8277]">
            © 2026 Aurelia Residence. Private Architectural Edition.
          </p>

          <button
            type="button"
            onClick={handleBackToTop}
            className="inline-flex cursor-pointer items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-[#C8A97E] transition-opacity duration-300 hover:opacity-80"
          >
            <span>Return to Top</span>
            <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
