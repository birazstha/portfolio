"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { DEFAULT_PROFILE, DEFAULT_TESTIMONIALS } from "@/data/portfolio";
import type { SiteProfile, TestimonialItem } from "@/types/cms";

export function Hero({
  profile = DEFAULT_PROFILE,
  testimonials = DEFAULT_TESTIMONIALS,
}: {
  profile?: SiteProfile;
  testimonials?: TestimonialItem[];
}) {
  const heroRoles =
    profile.heroRoles.length > 0 ? profile.heroRoles : [profile.role];
  const trustAvatars = testimonials.slice(0, 5);
  const [roleIndex, setRoleIndex] = useState(0);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const [ctaOffset, setCtaOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (heroRoles.length <= 1) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % heroRoles.length);
    }, 3200);

    return () => window.clearInterval(timer);
  }, [heroRoles.length]);

  const currentRole = heroRoles[roleIndex % heroRoles.length] ?? profile.role;

  function handleCtaMove(e: React.MouseEvent<HTMLAnchorElement>) {
    const el = ctaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    setCtaOffset({ x: relX * 6, y: relY * 4 });
  }

  function handleCtaLeave() {
    setCtaOffset({ x: 0, y: 0 });
  }

  return (
    <section
      id="top"
      className="relative w-full bg-transparent min-h-[calc(100svh-81px)] lg:h-[calc(100svh-81px)] lg:min-h-[600px] lg:max-h-[1080px] flex flex-col overflow-hidden pt-6 sm:pt-8 lg:pt-[clamp(18px,3svh,40px)]"
    >
      {/* Subtle ambient night rim-glow behind portrait in dark mode */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 dark:opacity-100 transition-opacity duration-500 bg-[radial-gradient(ellipse_55%_48%_at_50%_62%,rgba(237,64,59,0.12),transparent_72%)]"
      />
      {/* Main Centered Full-Viewport Container */}
      <div className="relative z-10 w-full max-w-[1520px] mx-auto px-6 sm:px-10 lg:px-10 xl:px-14 2xl:px-20 flex-1 flex flex-col">
        {/* Giant Stacked Center Display Headline (behind top of portrait) */}
        <div
          className="animate-hero-up relative z-10 flex-none text-center select-none"
          style={{ animationDelay: "80ms" }}
        >
          <h1 className="flex flex-col items-center">
            <span className="font-sans font-medium text-[#141414] dark:text-[#f4f3f0] text-[42px] sm:text-[62px] lg:text-[clamp(56px,7.8svh,94px)] leading-[1.03] tracking-[-0.035em]">
              Hi I&rsquo;m {profile.shortName}
            </span>
            <span className="relative block h-[64px] sm:h-[94px] lg:h-[clamp(96px,13.6svh,164px)] w-full overflow-hidden mt-1">
              <span
                key={currentRole}
                className="animate-role-in block font-[family-name:var(--font-hero-serif)] italic font-light text-[#111111] dark:text-white text-[52px] sm:text-[82px] lg:text-[clamp(84px,12.2svh,146px)] leading-[0.95] tracking-[-0.02em] sm:whitespace-nowrap"
              >
                {currentRole}
              </span>
            </span>
          </h1>
        </div>

        {/* Center Portrait + Floating Left/Right/Bottom Anchors */}
        <div className="relative flex-1 flex flex-col items-center justify-start sm:justify-end mt-0 sm:mt-2 lg:mt-0">
          {/* Viewport-Fitted Cutout Color Portrait flush to bottom edge */}
          <div className="animate-hero-portrait relative z-20 flex justify-center items-end w-full pointer-events-none -mt-12 sm:-mt-22 lg:mt-0 lg:absolute lg:inset-x-0 lg:bottom-0 lg:h-[calc(100%+clamp(96px,13.8svh,172px))]">
            <Image
              src={profile.portraitUrl || "/images/biraj-portrait.png"}
              alt={`${profile.name} — ${profile.role}`}
              width={692}
              height={832}
              priority
              unoptimized={(profile.portraitUrl || "").startsWith("/api/uploads/")}
              className="w-[116%] max-w-[440px] shrink-0 sm:w-[440px] sm:max-w-none md:w-[500px] lg:h-full lg:w-auto lg:max-w-[54vw] object-contain object-bottom contrast-[1.02] select-none block"
            />
          </div>

          {/* Left Floating Availability Pill with gentle vertical float */}
          {profile.isAvailable && profile.availabilityText && (
            <div
              className="animate-hero-up relative z-30 mt-3 sm:mt-5 lg:mt-0 lg:absolute lg:left-0 lg:top-[30%] xl:top-[32%]"
              style={{ animationDelay: "200ms" }}
            >
              <div className="animate-float-slow inline-flex items-center gap-3 rounded-full bg-white dark:bg-[#161619] pl-4 pr-5 py-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)] border border-[#e8e6e3] dark:border-[#2a2a2e] transition-shadow hover:shadow-[0_12px_30px_rgba(0,0,0,0.1)] dark:hover:shadow-[0_14px_34px_rgba(0,0,0,0.6)]">
                <span className="availability-dot w-2.5 h-2.5 rounded-full bg-[#ed403b] shrink-0" />
                <span className="text-[13px] sm:text-sm font-medium tracking-[-0.01em] text-[#1c1c1c] dark:text-[#eceae6]">
                  {profile.availabilityText}
                </span>
              </div>
            </div>
          )}

          {/* Right Floating Concise Bio Blurb */}
          <div
            className="animate-hero-up relative z-30 mt-4 lg:mt-0 lg:absolute lg:right-0 lg:top-[30%] xl:top-[32%] max-w-[300px] lg:max-w-[250px] xl:max-w-[285px] text-center lg:text-left"
            style={{ animationDelay: "240ms" }}
          >
            <p className="text-[14px] sm:text-[15px] leading-[1.55] font-normal tracking-[-0.01em] text-[#1a1a1a] dark:text-[#d4d1cb]">
              {profile.heroBio}
            </p>
          </div>

          {/* Bottom Bar: Left Client Trust Cluster + Right Animated CTA */}
          <div className="relative z-30 w-full flex flex-col-reverse sm:flex-row items-center justify-between gap-5 pt-6 pb-8 sm:pb-9 lg:pt-0 lg:pb-0 lg:absolute lg:inset-x-0 lg:bottom-7 xl:bottom-9">
            {/* Bottom-Left Social Proof */}
            <a
              href="#testimonials"
              className="animate-hero-up group inline-flex items-center gap-3.5 text-left"
              style={{ animationDelay: "300ms" }}
            >
              <div className="flex items-center -space-x-3.5 shrink-0">
                {trustAvatars.map((item, index) => (
                  <span
                    key={item.id}
                    title={`${item.author} — ${item.role}`}
                    className="relative inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full overflow-hidden ring-2 ring-white dark:ring-[#0b0b0c] bg-[#f3f2ef] dark:bg-[#1c1c1f] shadow-sm transition-transform duration-300 group-hover:translate-x-1"
                    style={{
                      transitionDelay: `${index * 45}ms`,
                      backgroundColor: item.avatar ? undefined : item.avatarBg,
                    }}
                  >
                    {item.avatar ? (
                      <Image
                        src={item.avatar}
                        alt={`${item.author} — ${item.role}`}
                        width={96}
                        height={96}
                        unoptimized={item.avatar.startsWith("/api/uploads/")}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <span className="font-mono text-xs font-semibold text-white">
                        {item.initials}
                      </span>
                    )}
                  </span>
                ))}
              </div>
              <p className="text-[11px] sm:text-xs leading-[1.45] text-[#555555] dark:text-[#9e9b95] max-w-[155px] 2xl:max-w-[175px]">
                Trusted across{" "}
                <strong className="font-semibold text-[#111111] dark:text-[#f4f3f0]">
                  {profile.heroTrustHighlight}
                </strong>{" "}
                {profile.heroTrustSuffix}
              </p>
            </a>

            {/* Bottom-Right Animated Magnetic + Sheen + Dual-Arrow CTA */}
            <div
              className="animate-hero-up"
              style={{ animationDelay: "320ms" }}
            >
              <a
                ref={ctaRef}
                href="#contact"
                onMouseMove={handleCtaMove}
                onMouseLeave={handleCtaLeave}
                style={{
                  transform: `translate3d(${ctaOffset.x}px, ${ctaOffset.y}px, 0)`,
                }}
                className="btn-sheen group inline-flex items-center justify-center gap-2.5 rounded-full bg-[#161616] dark:bg-[#f4f3f0] text-white dark:text-[#0e0e0e] px-7 sm:px-8 py-3.5 sm:py-4 text-[13px] sm:text-sm font-medium tracking-[-0.01em] shadow-[0_12px_28px_rgba(0,0,0,0.16)] dark:shadow-[0_12px_28px_rgba(0,0,0,0.45)] hover:bg-[#ed403b] dark:hover:bg-[#ed403b] hover:text-white dark:hover:text-white hover:shadow-[0_16px_34px_rgba(237,64,59,0.28)] transition-[background-color,box-shadow,transform,color] duration-300 ease-out"
              >
                <span className="relative w-4 h-4 overflow-hidden inline-flex items-center justify-center">
                  <svg
                    aria-hidden="true"
                    className="w-4 h-4 transition-transform duration-300 ease-out group-hover:translate-x-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 12h14m-5-5 5 5-5 5"
                    />
                  </svg>
                  <svg
                    aria-hidden="true"
                    className="w-4 h-4 absolute -translate-x-5 transition-transform duration-300 ease-out group-hover:translate-x-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 12h14m-5-5 5 5-5 5"
                    />
                  </svg>
                </span>
                <span>Get in Touch</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
