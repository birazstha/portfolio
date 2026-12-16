"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { DEFAULT_PROJECTS, type ProjectItem } from "@/data/portfolio";
import { ProjectMockup } from "./ProjectMockup";
import { Reveal } from "./Reveal";

function ProjectPreviewFrame({
  project,
  sizes,
  interactive = true,
}: {
  project: ProjectItem;
  sizes: string;
  interactive?: boolean;
}) {
  return (
    <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden border border-[#e5e2dc] dark:border-[#28282f] bg-[#f4f2ee] dark:bg-[#141418] shadow-[0_10px_28px_rgba(14,14,14,0.05)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.45)] flex flex-col relative">
      {/* Subtle Browser Chrome Header */}
      <div className="h-8 sm:h-9 px-3.5 flex items-center justify-between gap-2 border-b border-[#e8e5df] dark:border-[#24242b] bg-[#faf9f7] dark:bg-[#19191f] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-[#ed403b]/85" />
            <span className="w-2 h-2 rounded-full bg-[#d8d4cd] dark:bg-[#32323c]" />
            <span className="w-2 h-2 rounded-full bg-[#d8d4cd] dark:bg-[#32323c]" />
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-white/85 dark:bg-[#111116] border border-[#ece9e3] dark:border-[#272730] font-mono text-[10px] text-[#73706a] dark:text-[#9a9791] truncate">
            {project.displayUrl}
          </span>
        </div>
        <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full bg-white dark:bg-[#121216] text-[#0e0e0e] dark:text-[#e6e4de] font-mono text-[10px] border border-[#e8e6e3] dark:border-[#2c2c35] shrink-0">
          {project.highlight}
        </span>
      </div>

      {/* Preview Viewport */}
      <div className="relative flex-1 overflow-hidden bg-white dark:bg-[#0f0f13]">
        {project.previewImage ? (
          <div
            className={`relative w-full h-full ${
              interactive
                ? "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                : ""
            }`}
          >
            <Image
              src={project.previewImage}
              alt={project.previewAlt ?? project.title}
              fill
              quality={95}
              sizes={sizes}
              unoptimized={project.previewImage.startsWith("/api/uploads/")}
              className="object-cover object-top"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent dark:from-black/35"
            />
          </div>
        ) : (
          <div
            className={`w-full h-full ${
              interactive
                ? "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                : ""
            }`}
          >
            <ProjectMockup slug={project.slug} />
          </div>
        )}

        {/* Subtle Bottom Scrim for Uniform Badge Contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/14 via-black/4 to-transparent dark:from-black/38 dark:via-black/10"
        />

        {/* Uniform Bottom-Right Client Logo Badge across all projects */}
        {project.image && (
          <div
            className={`absolute bottom-3 right-3 h-10 sm:h-11 w-[112px] sm:w-[124px] rounded-xl bg-white/95 dark:bg-[#f6f5f2]/95 backdrop-blur-sm border border-[#e5e2dc] dark:border-white/20 shadow-[0_6px_18px_rgba(0,0,0,0.14)] flex items-center justify-center ${
              project.logoPadding ?? "px-2.5 py-1.5"
            }`}
          >
            <div className="relative w-full h-full">
              <Image
                src={project.image}
                alt={project.imageAlt ?? project.title}
                fill
                quality={95}
                sizes="124px"
                unoptimized={project.image.startsWith("/api/uploads/")}
                className="object-contain"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function PortfolioSection({
  projects = DEFAULT_PROJECTS,
}: {
  projects?: ProjectItem[];
}) {
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [contentSlideDir, setContentSlideDir] = useState<"left" | "right" | null>(
    null,
  );
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const openProject = useCallback((project: ProjectItem) => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setContentSlideDir(null);
    setActiveProject(project);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsOpen(true);
      });
    });
  }, []);

  const closeDrawer = useCallback(() => {
    setIsOpen(false);
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setActiveProject(null);
      setContentSlideDir(null);
      closeTimerRef.current = null;
    }, 380);
  }, []);

  const stepProject = useCallback(
    (delta: 1 | -1) => {
      if (!activeProject || projects.length === 0) return;
      const idx = projects.findIndex((p) => p.slug === activeProject.slug);
      if (idx === -1) return;
      const nextIdx = (idx + delta + projects.length) % projects.length;
      setContentSlideDir(delta === 1 ? "left" : "right");
      setActiveProject(projects[nextIdx]);
      if (panelRef.current) {
        panelRef.current.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [activeProject, projects],
  );

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!activeProject) return;

    const prevOverflow = document.body.style.overflow;
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = prevOverflow;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
      if (e.key === "ArrowRight") stepProject(1);
      if (e.key === "ArrowLeft") stepProject(-1);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeProject, isOpen, closeDrawer, stepProject]);

  return (
    <section
      id="work"
      className="relative scroll-mt-20 bg-white/62 dark:bg-[#0b0b0c]/62 border-t border-[#e8e6e3] dark:border-[#232325] py-24 sm:py-32"
    >
      <div className="max-w-[1160px] mx-auto px-6 sm:px-12">
        {/* Section Header */}
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 sm:mb-20">
            <div className="space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#ed403b]">
                01 / Selected Work
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl font-normal tracking-[-0.02em] text-[#0e0e0e] dark:text-[#f4f3f0]">
                Projects built for <em className="italic">real scale.</em>
              </h2>
            </div>
            <p className="text-sm text-[#6b6b6b] dark:text-[#9e9b95] max-w-sm font-light leading-relaxed">
              A selection of eCommerce storefronts, national platforms, and
              custom business systems. Click any project for full details.
            </p>
          </div>
        </Reveal>

        {/* 2-Column Editorial Image + Name + Description Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16">
          {projects.map((project, idx) => (
            <Reveal
              key={project.slug}
              delay={(idx % 2) * 110}
              className="flex flex-col"
            >
              <article
                onClick={() => openProject(project)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openProject(project);
                  }
                }}
                tabIndex={0}
                role="button"
                className="group cursor-pointer flex flex-col flex-1 focus:outline-none"
              >
                {/* Browser-Framed Live Preview + Subtle Logo Badge */}
                <ProjectPreviewFrame
                  project={project}
                  sizes="(max-width: 768px) 100vw, 50vw"
                />

                {/* Project Name & Description */}
                <div className="pt-6 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono uppercase tracking-[0.16em] text-[#ed403b]">
                        {project.num} · {project.categoryLabel}
                      </span>
                      <span className="font-mono text-[#6b6b6b] dark:text-[#9e9b95]">
                        {project.year}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="font-serif text-2xl sm:text-[28px] font-normal text-[#0e0e0e] dark:text-[#f4f3f0] leading-snug transition-colors duration-200 group-hover:text-[#ed403b]">
                        {project.title}
                      </h3>
                      <span className="text-xl text-[#0e0e0e] dark:text-[#f4f3f0] pt-1.5 shrink-0 transition-all duration-200 group-hover:text-[#ed403b] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                        ↗
                      </span>
                    </div>
                    <p className="text-sm leading-[1.75] text-[#525252] dark:text-[#b4b1aa] font-light">
                      {project.summary}
                    </p>
                  </div>

                  <div className="pt-3 flex items-center justify-between border-t border-[#efede9] dark:border-[#232325] text-xs">
                    <span className="font-mono text-[#6b6b6b] dark:text-[#9e9b95]">
                      {project.stack.slice(0, 3).join(" · ")}
                    </span>
                    <span className="font-medium text-[#0e0e0e] dark:text-[#f4f3f0] group-hover:text-[#ed403b] transition-colors">
                      Read Case Study
                    </span>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Smooth Slide-Over Case Study Drawer */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDrawer();
          }}
          className={`fixed inset-0 z-50 flex items-center justify-end transition-colors duration-[350ms] ease-out ${
            isOpen ? "bg-black/45 dark:bg-black/70 backdrop-blur-[2px]" : "bg-black/0 pointer-events-none"
          }`}
        >
          <div
            ref={panelRef}
            className={`bg-white dark:bg-[#111113] text-[#0e0e0e] dark:text-[#f4f3f0] w-full max-w-2xl h-full overflow-y-auto p-8 sm:p-12 shadow-2xl transform transition-transform duration-[480ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
              isOpen ? "translate-x-0" : "translate-x-full"
            }`}
          >
            {/* Sticky Top Bar inside Drawer with Prev/Next Slider Controls */}
            <div className="flex items-center justify-between gap-4 pb-6 border-b border-[#e8e6e3] dark:border-[#26262a]">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#ed403b]">
                {activeProject.num} / {activeProject.categoryLabel}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepProject(-1)}
                  aria-label="Previous project"
                  className="w-8 h-8 rounded-full border border-[#e8e6e3] dark:border-[#2c2c31] flex items-center justify-center text-[#525252] dark:text-[#b4b1aa] hover:border-[#ed403b] hover:text-[#ed403b] transition-colors cursor-pointer"
                >
                  <svg
                    aria-hidden="true"
                    className="w-3.5 h-3.5"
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
                <button
                  type="button"
                  onClick={() => stepProject(1)}
                  aria-label="Next project"
                  className="w-8 h-8 rounded-full border border-[#e8e6e3] dark:border-[#2c2c31] flex items-center justify-center text-[#525252] dark:text-[#b4b1aa] hover:border-[#ed403b] hover:text-[#ed403b] transition-colors cursor-pointer"
                >
                  <svg
                    aria-hidden="true"
                    className="w-3.5 h-3.5"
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
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="ml-2 px-3 py-1.5 rounded-full border border-[#e8e6e3] dark:border-[#2c2c31] text-xs uppercase tracking-[0.14em] text-[#525252] dark:text-[#b4b1aa] hover:border-[#0e0e0e] dark:hover:border-white hover:text-[#0e0e0e] dark:hover:text-white font-medium transition-colors cursor-pointer"
                >
                  Close ✕
                </button>
              </div>
            </div>

            {/* Animated Inner Slide Content */}
            <div
              key={activeProject.slug}
              className={`pt-8 space-y-8 ${
                contentSlideDir === "left"
                  ? "animate-drawer-slide-left"
                  : contentSlideDir === "right"
                    ? "animate-drawer-slide-right"
                    : ""
              }`}
            >
              <div
                className={`transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isOpen
                    ? "opacity-100 translate-y-0 delay-75"
                    : "opacity-0 translate-y-4"
                }`}
              >
                <ProjectPreviewFrame
                  project={activeProject}
                  sizes="(max-width: 768px) 100vw, 600px"
                  interactive={false}
                />
              </div>

              <div
                className={`space-y-4 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isOpen
                    ? "opacity-100 translate-y-0 delay-150"
                    : "opacity-0 translate-y-4"
                }`}
              >
                <h2
                  id="case-study-title"
                  className="font-serif text-4xl text-[#0e0e0e] dark:text-[#f4f3f0] leading-tight"
                >
                  {activeProject.title}
                </h2>
                <p className="text-base leading-[1.8] text-[#525252] dark:text-[#b4b1aa] font-light">
                  {activeProject.summary}
                </p>
              </div>

              <div
                className={`grid grid-cols-2 gap-6 py-6 border-y border-[#e8e6e3] dark:border-[#26262a] text-xs transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isOpen
                    ? "opacity-100 translate-y-0 delay-200"
                    : "opacity-0 translate-y-4"
                }`}
              >
                <div>
                  <p className="uppercase tracking-[0.15em] text-[#6b6b6b] dark:text-[#9e9b95] mb-1">
                    Role
                  </p>
                  <p className="font-medium text-[#0e0e0e] dark:text-[#f4f3f0] text-sm">
                    {activeProject.role}
                  </p>
                </div>
                <div>
                  <p className="uppercase tracking-[0.15em] text-[#6b6b6b] dark:text-[#9e9b95] mb-1">
                    Key Outcome
                  </p>
                  <p className="font-medium text-[#ed403b] text-sm">
                    {activeProject.highlight}
                  </p>
                </div>
              </div>

              <div
                className={`space-y-6 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isOpen
                    ? "opacity-100 translate-y-0 delay-[250ms]"
                    : "opacity-0 translate-y-4"
                }`}
              >
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#ed403b] mb-2">
                    The Challenge
                  </p>
                  <p className="text-sm leading-[1.8] text-[#404040] dark:text-[#c7c4bd]">
                    {activeProject.challenge}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#ed403b] mb-2">
                    Engineering Solution
                  </p>
                  <p className="text-sm leading-[1.8] text-[#404040] dark:text-[#c7c4bd]">
                    {activeProject.solution}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#ed403b] mb-2">
                    Impact
                  </p>
                  <p className="text-sm leading-[1.8] text-[#0e0e0e] dark:text-[#f4f3f0] font-medium">
                    {activeProject.impact}
                  </p>
                </div>
              </div>

              <div className="pt-6 border-t border-[#e8e6e3] dark:border-[#26262a] flex flex-wrap items-center justify-between gap-4">
                <p className="font-mono text-xs text-[#6b6b6b] dark:text-[#9e9b95]">
                  {activeProject.stack.join(" · ")}
                </p>
                {activeProject.liveUrl ? (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs font-semibold text-[#ed403b] hover:underline"
                  >
                    {activeProject.displayUrl} ↗
                  </a>
                ) : (
                  <span className="font-mono text-xs font-semibold text-[#ed403b]">
                    {activeProject.displayUrl}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
