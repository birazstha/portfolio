"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_PROFILE } from "@/data/portfolio";
import type { SiteProfile } from "@/types/cms";
import { ThemeToggle } from "./ThemeToggle";

const NAV_LINKS = [
  { id: "work", label: "Work", href: "#work" },
  { id: "about", label: "About", href: "#about" },
  { id: "testimonials", label: "Testimonials", href: "#testimonials" },
  { id: "contact", label: "Contact", href: "#contact" },
] as const;

type SectionId = (typeof NAV_LINKS)[number]["id"] | "";

const TOP_THRESHOLD = 100;
const SCROLL_DELTA = 10;

export function Navbar({ profile = DEFAULT_PROFILE }: { profile?: SiteProfile }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>("");
  const [isPastTop, setIsPastTop] = useState(false);
  const [isHeaderHidden, setIsHeaderHidden] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const clickLockUntil = useRef<number>(0);
  const lastScrollY = useRef<number>(0);
  const isHiddenRef = useRef<boolean>(false);

  useEffect(() => {
    const getClampedScrollY = () => {
      const maxScrollable = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      return Math.max(0, Math.min(window.scrollY, maxScrollable));
    };

    lastScrollY.current = getClampedScrollY();

    const updateActiveOnScroll = () => {
      const viewportHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      const maxScrollable = Math.max(0, docHeight - viewportHeight);
      const maxScroll = Math.max(1, maxScrollable);
      const scrollY = Math.max(0, Math.min(window.scrollY, maxScrollable));

      const pastTop = scrollY > TOP_THRESHOLD;
      setIsPastTop(pastTop);
      setScrollProgress(Math.min(1, Math.max(0, scrollY / maxScroll)));

      if (!pastTop) {
        if (isHiddenRef.current) {
          isHiddenRef.current = false;
          setIsHeaderHidden(false);
        }
        lastScrollY.current = scrollY;
      } else {
        const delta = scrollY - lastScrollY.current;
        if (isHiddenRef.current) {
          if (delta > 0) {
            lastScrollY.current = scrollY;
          } else if (delta <= -SCROLL_DELTA) {
            isHiddenRef.current = false;
            setIsHeaderHidden(false);
            lastScrollY.current = scrollY;
          }
        } else {
          if (delta < 0) {
            lastScrollY.current = scrollY;
          } else if (delta >= SCROLL_DELTA) {
            isHiddenRef.current = true;
            setIsHeaderHidden(true);
            setMobileOpen(false);
            lastScrollY.current = scrollY;
          }
        }
      }

      if (Date.now() < clickLockUntil.current) return;

      // If at the very bottom of the page, highlight Contact
      if (scrollY + viewportHeight >= docHeight - 60) {
        setActiveSection("contact");
        return;
      }

      // Trigger line ~32% down from the top of the viewport (below sticky navbar)
      const probeY = scrollY + Math.max(140, viewportHeight * 0.32);

      let current: SectionId = "";
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (!el) continue;
        const top = el.offsetTop;
        if (probeY >= top) {
          current = link.id;
        }
      }

      setActiveSection(current);
    };

    updateActiveOnScroll();
    window.addEventListener("scroll", updateActiveOnScroll, { passive: true });
    window.addEventListener("resize", updateActiveOnScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateActiveOnScroll);
      window.removeEventListener("resize", updateActiveOnScroll);
    };
  }, []);

  function handleNavClick(id: SectionId) {
    setActiveSection(id);
    clickLockUntil.current = Date.now() + 750;
    setMobileOpen(false);
  }

  function handleScrollToTop() {
    setActiveSection("");
    clickLockUntil.current = Date.now() + 750;
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleToggleMobile() {
    const nextOpen = !mobileOpen;
    setMobileOpen(nextOpen);
    if (nextOpen) {
      isHiddenRef.current = false;
      setIsHeaderHidden(false);
      const maxScrollable = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      lastScrollY.current = Math.max(
        0,
        Math.min(window.scrollY, maxScrollable),
      );
    }
  }

  const hideHeader = isHeaderHidden && !mobileOpen;

  const ringRadius = 21;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - scrollProgress);

  return (
    <>
      <header
        aria-hidden={hideHeader}
        inert={hideHeader}
        className={`sticky top-0 z-40 border-b transition-[translate,transform,background-color,box-shadow,border-color] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none will-change-[translate,transform] ${
          isPastTop
            ? `bg-white/85 dark:bg-[#0b0b0c]/85 backdrop-blur-md border-[#e8e6e3]/90 dark:border-[#232325]/90 ${
                hideHeader
                  ? "shadow-none"
                  : "shadow-[0_8px_24px_rgba(14,14,14,0.06)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)]"
              }`
            : "bg-white/95 dark:bg-[#0b0b0c]/95 border-[#e8e6e3] dark:border-[#232325] shadow-none"
        } ${
          hideHeader
            ? "-translate-y-full pointer-events-none"
            : "translate-y-0"
        }`}
      >
      <div className="max-w-[1220px] mx-auto px-6 sm:px-12 h-20 flex items-center justify-between gap-6">
        <a
          href="#top"
          onClick={() => handleNavClick("")}
          className="flex items-baseline gap-0.5 text-lg tracking-tight text-[#0e0e0e] dark:text-[#f4f3f0]"
        >
          <span className="font-serif text-3xl font-normal leading-none">
            {profile.shortName}
          </span>
          <span className="text-[#ed403b] font-serif text-3xl leading-none">
            .
          </span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-10 text-xs uppercase tracking-[0.16em] font-medium text-[#525252] dark:text-[#a8a59f]"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? "location" : undefined}
                className={`link-editorial py-1 transition-colors ${
                  isActive
                    ? "is-active text-[#0e0e0e] dark:text-white font-semibold"
                    : "hover:text-[#0e0e0e] dark:hover:text-white"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle variant="pill" />

          <a
            href={profile.cvUrl}
            download={profile.cvFilename}
            className="px-5 py-2.5 rounded-full bg-[#0e0e0e] dark:bg-[#f4f3f0] text-white dark:text-[#0e0e0e] text-xs tracking-[0.1em] uppercase font-medium hover:bg-[#ed403b] dark:hover:bg-[#ed403b] dark:hover:text-white transition-colors"
          >
            Resume ↓
          </a>

          <button
            type="button"
            onClick={handleToggleMobile}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="md:hidden w-10 h-10 rounded-full border border-[#e8e6e3] dark:border-[#2a2a2e] flex items-center justify-center text-[#0e0e0e] dark:text-[#f4f3f0] hover:border-[#ed403b] hover:text-[#ed403b] transition-colors"
          >
            {mobileOpen ? (
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 7h16M4 12h16M4 17h16"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Animated Mobile Dropdown (mobile only — md:hidden) */}
      <div
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
        className={`md:hidden absolute top-full inset-x-0 grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          mobileOpen
            ? "grid-rows-[1fr] opacity-100 border-b border-[#e8e6e3] dark:border-[#232325] shadow-[0_12px_28px_rgba(14,14,14,0.08)] dark:shadow-[0_14px_32px_rgba(0,0,0,0.5)]"
            : "grid-rows-[0fr] opacity-0 pointer-events-none border-b border-transparent"
        }`}
      >
        <div className="overflow-hidden bg-white/95 dark:bg-[#0b0b0c]/95 backdrop-blur-md">
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-3.5 px-6 py-5"
          >
            {NAV_LINKS.map((item, idx) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  tabIndex={mobileOpen && !hideHeader ? 0 : -1}
                  onClick={() => handleNavClick(item.id)}
                  style={{
                    transitionDelay: mobileOpen ? `${idx * 45}ms` : "0ms",
                  }}
                  className={`w-fit py-1 text-sm uppercase tracking-[0.16em] transition-all duration-300 ease-out motion-reduce:transition-none ${
                    mobileOpen
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 -translate-y-2"
                  } ${
                    isActive
                      ? "text-[#ed403b] font-semibold border-b-2 border-[#ed403b]"
                      : "font-medium text-[#2b2b2b] dark:text-[#d4d1cb] hover:text-[#ed403b]"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      </div>
      </header>

      {/* Floating Theme Toggle + Scroll-to-Top Stack (appears when scrolled past top) */}
      <div
        aria-hidden={!isPastTop}
        inert={!isPastTop}
        className={`fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-50 flex flex-col items-center gap-3 transition-all duration-300 ease-out motion-reduce:transition-none ${
          isPastTop
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        <ThemeToggle variant="icon" />

        <button
          type="button"
          onClick={handleScrollToTop}
          aria-label="Scroll back to top"
          tabIndex={isPastTop ? 0 : -1}
          className="group relative w-12 h-12 rounded-full bg-[#161616] dark:bg-[#1e1e22] text-white shadow-[0_12px_28px_rgba(0,0,0,0.2)] dark:shadow-[0_12px_28px_rgba(0,0,0,0.5)] flex items-center justify-center cursor-pointer hover:bg-[#ed403b] dark:hover:bg-[#ed403b] hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(237,64,59,0.3)] transition-all duration-300 ease-out motion-reduce:transition-none"
        >
        <svg
          aria-hidden="true"
          viewBox="0 0 48 48"
          className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
        >
          <circle
            cx="24"
            cy="24"
            r={ringRadius}
            fill="none"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="2"
          />
          <circle
            cx="24"
            cy="24"
            r={ringRadius}
            fill="none"
            stroke="#ed403b"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={ringCircumference}
            strokeDashoffset={ringOffset}
            className="transition-[stroke-dashoffset] duration-150 ease-out motion-reduce:transition-none group-hover:stroke-white"
          />
        </svg>

        <svg
          aria-hidden="true"
          className="relative z-10 w-4 h-4 transition-transform duration-200 motion-reduce:transition-none group-hover:-translate-y-0.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 19V5m-6 6 6-6 6 6"
          />
        </svg>
        </button>
      </div>
    </>
  );
}
