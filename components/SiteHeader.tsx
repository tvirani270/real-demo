"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";

const HEADER_LINKS = [
  { label: "Tour", href: "/", targetId: "top" },
  { label: "Spaces", href: "/#spaces", targetId: "#spaces" },
  { label: "About", href: "/about", targetId: null },
  { label: "Contact", href: "/contact", targetId: null },
] as const;

/**
 * Global transparent architectural navbar that transitions via GSAP (`power3.out`)
 * into a frosted obsidian blur bar once the visitor scrolls.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const smoothScroll = useSmoothScroll();
  const isPreloading = smoothScroll?.isPreloading ?? false;
  const scrollToTarget = smoothScroll?.scrollToTarget;

  const navBarRef = useRef<HTMLDivElement | null>(null);
  const hasMountedRef = useRef<boolean>(false);
  const isScrolledRef = useRef<boolean>(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Track scroll position to toggle navbar backdrop cleanly across all routes.
  useEffect(() => {
    const syncScrollState = () => {
      const nextScrolled = window.scrollY > 36;
      if (nextScrolled !== isScrolledRef.current) {
        isScrolledRef.current = nextScrolled;
        setIsScrolled(nextScrolled);
      }
    };

    syncScrollState();
    window.addEventListener("scroll", syncScrollState, { passive: true });
    return () => {
      window.removeEventListener("scroll", syncScrollState);
    };
  }, [pathname]);

  // GSAP ease transition between transparent header and frosted glass navbar.
  useEffect(() => {
    const navBar = navBarRef.current;
    if (!navBar) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isSmallScreen = window.matchMedia("(max-width: 639px)").matches;
    const duration = !hasMountedRef.current || prefersReducedMotion ? 0 : 0.55;
    hasMountedRef.current = true;

    const targetVars: gsap.TweenVars = isScrolled
      ? {
          backgroundColor: "rgba(12, 11, 10, 0.68)",
          borderBottomColor: "rgba(244, 239, 230, 0.10)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          paddingTop: isSmallScreen ? 14 : 18,
          paddingBottom: isSmallScreen ? 14 : 18,
          duration,
          ease: "power3.out",
          overwrite: "auto",
        }
      : {
          backgroundColor: "rgba(12, 11, 10, 0)",
          borderBottomColor: "rgba(244, 239, 230, 0)",
          backdropFilter: "blur(0px)",
          WebkitBackdropFilter: "blur(0px)",
          paddingTop: isSmallScreen ? 22 : 28,
          paddingBottom: isSmallScreen ? 22 : 28,
          duration,
          ease: "power3.out",
          overwrite: "auto",
        };

    gsap.to(navBar, targetVars);

    return () => {
      gsap.killTweensOf(navBar);
    };
  }, [isScrolled]);

  const handleInPageClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    targetId: string | null
  ) => {
    if (pathname !== "/" || !targetId) return;
    event.preventDefault();
    if (targetId === "top") {
      scrollToTarget?.(0, { duration: 1.5 });
    } else {
      scrollToTarget?.(targetId, { duration: 1.6 });
    }
  };

  return (
    <header
      aria-hidden={isPreloading}
      className={`fixed inset-x-0 top-0 z-30 transition-opacity duration-700 ease-out motion-reduce:transition-none ${
        isPreloading ? "invisible opacity-0 pointer-events-none" : "visible opacity-100"
      }`}
    >
      <div
        ref={navBarRef}
        className={`flex items-center justify-between border-b border-transparent px-5 py-[22px] sm:px-10 sm:py-7 ${
          isPreloading ? "pointer-events-none" : "pointer-events-auto"
        }`}
      >
        <Link
          href="/"
          onClick={(e) => handleInPageClick(e, "top")}
          aria-label="Aurelia Residence — Home"
          className="flex items-center gap-2.5 text-[#F4EFE6] transition-opacity duration-300 hover:opacity-80 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#C8A97E] sm:gap-3"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="h-5 w-5 shrink-0 sm:h-6 sm:w-6"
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
          <span className="font-serif text-base font-normal tracking-[0.24em] uppercase sm:text-lg">
            Aurelia
          </span>
        </Link>

        <div className="flex items-center gap-4 sm:gap-8">
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-4 sm:gap-7"
          >
            {HEADER_LINKS.map((item) => {
              const isRouteActive =
                item.href === "/"
                  ? pathname === "/"
                  : item.href === "/about" || item.href === "/contact"
                    ? pathname === item.href
                    : false;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleInPageClick(e, item.targetId)}
                  className={`relative font-sans text-[10px] font-normal uppercase tracking-[0.2em] transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#C8A97E] after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:bg-[#C8A97E] after:transition-transform after:duration-300 sm:text-[11px] sm:tracking-[0.22em] ${
                    isRouteActive
                      ? "text-[#F4EFE6] after:scale-x-100"
                      : "text-[#F4EFE6]/75 hover:text-[#F4EFE6] after:scale-x-0 hover:after:scale-x-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Link
            href="/contact"
            className="hidden rounded-full border border-[#C8A97E]/45 px-5 py-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#F4EFE6] transition-all duration-300 hover:border-[#C8A97E] hover:bg-[#C8A97E] hover:text-[#0C0B0A] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#C8A97E] md:inline-flex"
          >
            Private Viewing
          </Link>
        </div>
      </div>
    </header>
  );
}

export default SiteHeader;
