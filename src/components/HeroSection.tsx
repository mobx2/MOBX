"use client";

import { useEffect, useState } from "react";
import { ArrowDownIcon } from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";
import { InkPoolCanvas } from "@/components/InkPoolCanvas";
import { Navbar, RollText } from "@/components/Navbar";
import { SITE_IDENTITY } from "@/data/portfolio";

const HERO_ROLES = [
  { top: "FRONT-END", bottom: "DEVELOPER" },
  { top: "NEXT.JS", bottom: "ENGINEER" },
  { top: "REACT &", bottom: "TYPESCRIPT" },
] as const;

export function HeroSection() {
  const { motionEnabled, theme } = useExperience();
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    if (!motionEnabled) return;
    const id = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % HERO_ROLES.length);
    }, 3800);
    return () => window.clearInterval(id);
  }, [motionEnabled]);

  const activeIndex = motionEnabled ? roleIndex : 0;

  return (
    <section
      id="top"
      className="relative flex min-h-svh w-full flex-col justify-between overflow-hidden bg-background select-none"
    >
      {/* Interactive liquid ink simulation */}
      <InkPoolCanvas id="inkTop" ambientCount={5} />

      {/* Top Hero Header */}
      <Navbar />

      {/* Accessible semantic h1 for screen readers & SEO */}
      <h1 className="sr-only">
        {SITE_IDENTITY.name} ({SITE_IDENTITY.brand}) — {SITE_IDENTITY.role} in{" "}
        {SITE_IDENTITY.location}
      </h1>

      {/* Center Giant Staggered Typography with Difference Blend (crossfaded, never blank) */}
      <div
        aria-hidden="true"
        className="ink-blend pointer-events-none relative z-10 my-auto grid w-full place-items-center px-5 py-24 sm:px-10"
      >
        {HERO_ROLES.map((item, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <div
              key={item.top}
              className="col-start-1 row-start-1 mx-auto flex w-full max-w-[1440px] flex-col gap-1 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:gap-2"
              style={{
                opacity: isCurrent ? 1 : 0,
                filter: isCurrent ? "blur(0px)" : "blur(14px)",
                transform: isCurrent
                  ? "translateY(0px) scale(1)"
                  : "translateY(10px) scale(0.985)",
              }}
            >
              <span className="block text-left text-[clamp(3.1rem,11.6vw,10.5rem)] leading-[0.88] font-light tracking-[-0.035em] uppercase">
                {item.top}
              </span>
              <span className="block text-right text-[clamp(3.1rem,11.6vw,10.5rem)] leading-[0.88] font-light tracking-[-0.035em] uppercase">
                {item.bottom}
              </span>
            </div>
          );
        })}
      </div>

      {/* Bottom Architectural Metadata Bar */}
      <div className="ink-blend pointer-events-none relative z-20 flex flex-col gap-3 px-5 pb-6 sm:flex-row sm:items-end sm:justify-between sm:px-10 sm:pb-8">
        <div className="flex flex-col text-[11px] leading-[1.45] font-medium tracking-[0.12em] uppercase sm:text-xs">
          <span>FULL-STACK DEVELOPER AT START AGENCY</span>
          <span className="opacity-75">
            {SITE_IDENTITY.location.toUpperCase()} · {SITE_IDENTITY.domain.toUpperCase()}
          </span>
        </div>

        <p className="text-left text-xs tracking-[0.02em] opacity-80 sm:text-center sm:text-[13px]">
          {motionEnabled
            ? theme === "dark"
              ? "Move to stir the gold ink. Click to drop more."
              : "Move to stir the ink. Click to drop more."
            : "Motion paused — toggle Motion in the header to stir the ink."}
        </p>

        <a
          href="#intro"
          className="pointer-events-auto inline-flex items-center gap-2 self-start text-[11px] font-medium tracking-[0.16em] uppercase sm:self-end sm:text-xs"
        >
          <RollText text="SCROLL" />
          <ArrowDownIcon className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
