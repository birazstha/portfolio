"use client";

import { useTheme } from "./ThemeProvider";

interface ThemeToggleProps {
  variant?: "pill" | "icon";
  className?: string;
}

export function ThemeToggle({
  variant = "pill",
  className = "",
}: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  if (variant === "icon") {
    return (
      <button
        type="button"
        data-theme-toggle=""
        onClick={toggleTheme}
        aria-label={isDark ? "Switch to day mode" : "Switch to night mode"}
        title={isDark ? "Switch to day mode" : "Switch to night mode"}
        className={`group relative w-12 h-12 rounded-full bg-white dark:bg-[#161618] text-[#0e0e0e] dark:text-[#f4f3f0] border border-[#e8e6e3] dark:border-[#2a2a2e] shadow-[0_12px_28px_rgba(0,0,0,0.14)] dark:shadow-[0_12px_28px_rgba(0,0,0,0.45)] flex items-center justify-center cursor-pointer overflow-hidden hover:border-[#ed403b] hover:text-[#ed403b] hover:-translate-y-0.5 active:scale-95 transition-[translate,scale,transform,background-color,border-color,color,box-shadow] duration-300 ease-out motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 ${className}`}
      >
        {/* Sun icon (slides smoothly into center in night mode so user can switch to day) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute w-[18px] h-[18px] text-amber-400 transition-[translate,opacity] duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none translate-y-7 opacity-0 dark:translate-y-0 dark:opacity-100"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>

        {/* Moon icon (slides smoothly out upward when entering night mode) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute w-[18px] h-[18px] transition-[translate,opacity] duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none translate-y-0 opacity-100 dark:-translate-y-7 dark:opacity-0"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      </button>
    );
  }

  return (
    <button
      type="button"
      data-theme-toggle=""
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to day mode" : "Switch to night mode"}
      title={isDark ? "Switch to day mode" : "Switch to night mode"}
      onClick={toggleTheme}
      className={`group relative inline-flex items-center h-9 w-[68px] p-1 rounded-full bg-[#f4f2ee] dark:bg-[#1a1a1d] border border-[#e5e2dc] dark:border-[#2c2c31] hover:border-[#ed403b]/60 active:scale-95 transition-[scale,transform,background-color,border-color] duration-300 ease-out motion-reduce:transition-none motion-reduce:active:scale-100 cursor-pointer shrink-0 ${className}`}
    >
      {/* Sliding active thumb */}
      <span
        aria-hidden="true"
        className="absolute top-1 left-1 w-7 h-7 rounded-full bg-white dark:bg-[#0e0e10] shadow-[0_2px_8px_rgba(0,0,0,0.12)] dark:shadow-[0_2px_10px_rgba(0,0,0,0.55)] ring-1 ring-black/5 dark:ring-white/10 transition-[translate,transform,background-color] duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none translate-x-0 dark:translate-x-[30px]"
      />

      {/* Day / Sun icon */}
      <span className="relative z-10 w-7 h-7 flex items-center justify-center text-amber-500 dark:text-[#73706a] transition-colors duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-3.5 h-3.5 transition-[rotate,translate,transform] duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none translate-x-0 rotate-0 dark:-translate-x-0.5 dark:-rotate-30"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      </span>

      {/* Night / Moon icon */}
      <span className="relative z-10 w-7 h-7 ml-auto flex items-center justify-center text-[#8a8680] dark:text-[#f4f3f0] transition-colors duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-3.5 h-3.5 transition-[rotate,translate,transform] duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none translate-x-0.5 rotate-12 dark:translate-x-0 dark:rotate-0"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      </span>
    </button>
  );
}
