"use client";

import { useExperience } from "@/components/ExperienceProvider";

export function ThemeTogglePill() {
  const { theme, toggleTheme } = useExperience();
  const isDark = theme === "dark";

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <div className="theme-toggle-root fixed right-5 bottom-[68px] z-[700] flex items-center gap-3 sm:right-10 sm:bottom-[76px]">
      <button
        type="button"
        onClick={handleClick}
        aria-label={isDark ? "Switch back to paper theme" : "Switch to dark champagne theme"}
        aria-pressed={isDark}
        className="group flex min-h-12 items-center gap-3 focus-visible:outline-none"
      >
        <span className="pointer-events-none hidden translate-x-2 rounded-full border border-border bg-background/95 px-3 py-1.5 font-mono text-[11px] tracking-[0.12em] text-foreground uppercase opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 sm:inline-block">
          {isDark ? "Back to paper" : "Add some sparkle"}
        </span>

        <span
          className={`relative block h-9 w-[68px] overflow-hidden rounded-full border transition-all duration-500 active:scale-95 group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-background ${
            isDark
              ? "border-[#E6C994]/60 bg-[#0F0F12] shadow-[0_8px_26px_-10px_rgba(230,201,148,0.45)]"
              : "border-[#111111] bg-[#E9E9E6] shadow-[0_8px_24px_-12px_rgba(0,0,0,0.45)]"
          }`}
        >
          {/* Sparkle hint dots on right (visible in Paper mode) */}
          <span
            aria-hidden="true"
            className={`tgl-star-twinkle absolute top-1/2 right-2.5 flex -translate-y-1/2 items-center gap-0.5 transition-opacity duration-300 ${
              isDark ? "opacity-0" : "opacity-75"
            }`}
          >
            <svg viewBox="0 0 16 16" className="size-3.5 fill-[#111111]">
              <path d="M8 0 L9.7 6.3 L16 8 L9.7 9.7 L8 16 L6.3 9.7 L0 8 L6.3 6.3 Z" />
            </svg>
          </span>

          {/* Paper dot hint on left (visible in Dark mode) */}
          <span
            aria-hidden="true"
            className={`absolute top-1/2 left-3 size-2.5 -translate-y-1/2 rounded-full bg-[#E9E9E6]/35 transition-opacity duration-300 ${
              isDark ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Tactile sliding knob: liquid ink bead -> glowing champagne star */}
          <span
            aria-hidden="true"
            className="tgl-knob-ink absolute top-[3px] left-[3px] flex size-7 items-center justify-center rounded-full transition-transform duration-700 ease-[cubic-bezier(0.6,-0.35,0.25,1.35)]"
            style={{
              transform: isDark ? "translateX(32px)" : "translateX(0px)",
              background: isDark
                ? "radial-gradient(circle at 35% 30%, #FFF7E4 0%, #E6C994 55%, #B0884E 100%)"
                : "radial-gradient(circle at 34% 30%, #52525A 0%, #161619 48%, #000000 100%)",
            }}
          >
            {/* Specular highlight in Paper mode */}
            <span
              className={`absolute top-1.5 left-1.5 h-1 w-1.5 -rotate-30 rounded-full bg-white/55 transition-opacity duration-300 ${
                isDark ? "opacity-0" : "opacity-100"
              }`}
            />
          </span>
        </span>
      </button>
    </div>
  );
}
