"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import { TESTIMONIALS } from "@/data/portfolio";
import { Reveal } from "./Reveal";

const TOTAL = TESTIMONIALS.length;
// 3x cloned list enables seamless infinite sliding in both directions
const SLIDES = [...TESTIMONIALS, ...TESTIMONIALS, ...TESTIMONIALS];
const AUTOPLAY_MS = 4200;

export function TestimonialsSection() {
  const [virtualIndex, setVirtualIndex] = useState(TOTAL);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const isSnapping = useRef(false);

  const activeRealIndex = ((virtualIndex % TOTAL) + TOTAL) % TOTAL;

  const goNext = useCallback(() => {
    if (isSnapping.current) return;
    setAnimate(true);
    setVirtualIndex((prev) =>
      prev >= TOTAL * 3 - 2 ? TOTAL : prev + 1,
    );
  }, []);

  const goPrev = useCallback(() => {
    if (isSnapping.current) return;
    setAnimate(true);
    setVirtualIndex((prev) => (prev <= 1 ? TOTAL * 2 - 1 : prev - 1));
  }, []);

  const goToRealIndex = useCallback(
    (targetReal: number) => {
      if (isSnapping.current) return;
      const diff = targetReal - activeRealIndex;
      if (diff === 0) return;

      // Choose shortest circular step
      let step = diff;
      if (step > TOTAL / 2) step -= TOTAL;
      if (step < -TOTAL / 2) step += TOTAL;

      setAnimate(true);
      setVirtualIndex((prev) => prev + step);
    },
    [activeRealIndex],
  );

  // Silently re-center into the middle clone band after boundary transitions
  function handleTransitionEnd(e: React.TransitionEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget || e.propertyName !== "transform") return;

    if (virtualIndex >= TOTAL * 2 || virtualIndex < TOTAL) {
      isSnapping.current = true;
      setAnimate(false);
      setVirtualIndex(TOTAL + activeRealIndex);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setAnimate(true);
          isSnapping.current = false;
        });
      });
    }
  }

  // Automatic sliding (pauses on hover/focus and respects reduced motion)
  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(goNext, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [paused, goNext]);

  return (
    <section
      id="testimonials"
      className="scroll-mt-20 bg-[#faf9f8] border-t border-[#e8e6e3] py-20 sm:py-24 overflow-hidden"
    >
      <div className="max-w-[1260px] mx-auto px-4 sm:px-8 lg:px-12">
        {/* Centered Header */}
        <Reveal>
          <div className="text-center max-w-2xl mx-auto space-y-3.5 mb-8 sm:mb-10">
            <span className="inline-block px-3.5 py-1 rounded-full text-xs font-medium tracking-wide bg-[#fff1f0] text-[#ed403b] border border-[#fbd5d3]">
              Testimonials
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl font-normal tracking-[-0.02em] text-[#0e0e0e]">
              Trusted by Clients &amp; <em className="italic">Founders</em>
            </h2>
            <p className="text-sm sm:text-base text-[#6b6b6b] font-light leading-relaxed">
              Hear directly from the founders and business owners I&rsquo;ve
              partnered with to ship reliable digital products.
            </p>
          </div>
        </Reveal>

        {/* Carousel Stage with Left/Right Circular Arrow Controls */}
        <div
          className="relative px-2 sm:px-12 lg:px-14"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
          role="region"
          aria-roledescription="carousel"
          aria-label="Client testimonials"
        >
          {/* Previous Button */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous testimonial"
            className="hidden sm:flex absolute left-0 lg:left-1 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-white border border-[#eae7e2] shadow-[0_6px_20px_rgba(14,14,14,0.06)] items-center justify-center text-[#1c1c1c] hover:border-[#ed403b] hover:text-[#ed403b] hover:scale-105 transition-all cursor-pointer"
          >
            <svg
              aria-hidden="true"
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          {/* Next Button */}
          <button
            type="button"
            onClick={goNext}
            aria-label="Next testimonial"
            className="hidden sm:flex absolute right-0 lg:right-1 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-white border border-[#eae7e2] shadow-[0_6px_20px_rgba(14,14,14,0.06)] items-center justify-center text-[#1c1c1c] hover:border-[#ed403b] hover:text-[#ed403b] hover:scale-105 transition-all cursor-pointer"
          >
            <svg
              aria-hidden="true"
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>

          {/* Viewport Window */}
          <div className="overflow-hidden py-6 sm:py-8">
            <div
              onTransitionEnd={handleTransitionEnd}
              style={{ "--v-index": virtualIndex } as CSSProperties}
              className={`testimonial-track flex items-stretch ${
                animate
                  ? "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  : ""
              }`}
            >
              {SLIDES.map((item, slideIdx) => {
                const isCenter = slideIdx === virtualIndex;
                const isSide =
                  slideIdx === virtualIndex - 1 ||
                  slideIdx === virtualIndex + 1;

                return (
                  <div
                    key={`${item.id}-${slideIdx}`}
                    className="testimonial-slide px-3 sm:px-3.5 flex"
                  >
                    <article
                      onClick={() => {
                        if (slideIdx === virtualIndex - 1) goPrev();
                        if (slideIdx === virtualIndex + 1) goNext();
                      }}
                      className={`w-full min-w-0 min-h-[380px] sm:h-[410px] p-7 sm:p-8 flex flex-col justify-between bg-white rounded-2xl border transition-[transform,opacity,box-shadow,border-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isCenter
                          ? "z-20 scale-100 lg:scale-[1.04] opacity-100 border-[#eceae6] shadow-[0_22px_55px_rgba(14,14,14,0.09)]"
                          : isSide
                            ? "z-10 scale-[0.9] opacity-70 hover:opacity-90 border-[#f0eeea] shadow-[0_8px_24px_rgba(14,14,14,0.035)] cursor-pointer"
                            : "z-0 scale-[0.84] opacity-0 pointer-events-none border-transparent"
                      }`}
                    >
                      <div className="min-w-0">
                        {/* Bold Opening Quotation Mark Icon */}
                        <div className="flex items-center justify-between gap-3 mb-5 min-w-0">
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 36 28"
                            className={`w-8 h-6 shrink-0 text-[#ed403b] transition-opacity duration-500 ${
                              isCenter ? "opacity-100" : "opacity-75"
                            }`}
                            fill="currentColor"
                          >
                            <path d="M0 16.5C0 7.4 5.8 1.8 14.2 0l1.4 3.4C10.5 5 8.1 8.5 7.7 13H15v15H0V16.5zm21 0C21 7.4 26.8 1.8 35.2 0l1.4 3.4C31.5 5 29.1 8.5 28.7 13H36v15H21V16.5z" />
                          </svg>
                          <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#8a8680] truncate">
                            {item.project}
                          </span>
                        </div>

                        <p className="text-[14.5px] sm:text-[15px] leading-[1.75] text-[#333333] font-normal">
                          {item.quote}
                        </p>
                      </div>

                      <div className="flex items-center gap-4 mt-6 pt-5 border-t border-[#f0eeea]">
                        <div className="w-16 h-16 sm:w-[68px] sm:h-[68px] rounded-full overflow-hidden shrink-0 border border-[#e5e2dc] ring-2 ring-[#f6f5f2] bg-[#f8f7f5] shadow-sm">
                          <Image
                            src={item.avatar}
                            alt={`${item.author} — ${item.role}`}
                            width={144}
                            height={144}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-serif text-lg sm:text-[19px] font-semibold text-[#0e0e0e] leading-snug truncate">
                            {item.author}
                          </h3>
                          <p className="text-xs sm:text-[13px] text-[#6b6b6b] mt-0.5 leading-snug">
                            {item.role}
                          </p>
                        </div>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Pagination Dots + Mobile Prev/Next */}
          <div className="mt-4 flex items-center justify-center gap-5">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous testimonial"
              className="sm:hidden w-9 h-9 rounded-full bg-white border border-[#e5e2dc] flex items-center justify-center text-[#1c1c1c] active:scale-95"
            >
              <svg
                aria-hidden="true"
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>

            <div
              className="flex items-center gap-2.5"
              role="tablist"
              aria-label="Select testimonial"
            >
              {TESTIMONIALS.map((item, idx) => {
                const isActive = idx === activeRealIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show testimonial from ${item.author}`}
                    onClick={() => goToRealIndex(idx)}
                    className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "w-7 bg-[#ed403b]"
                        : "w-2.5 bg-[#d6d3ce] hover:bg-[#aba69f]"
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next testimonial"
              className="sm:hidden w-9 h-9 rounded-full bg-white border border-[#e5e2dc] flex items-center justify-center text-[#1c1c1c] active:scale-95"
            >
              <svg
                aria-hidden="true"
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
