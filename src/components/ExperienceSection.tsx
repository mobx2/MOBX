"use client";

import { useEffect, useRef } from "react";
import { DarkroomPortrait } from "@/components/DarkroomPortrait";
import { useExperience } from "@/components/ExperienceProvider";
import { EDUCATION } from "@/data/portfolio";

export function ExperienceSection() {
  const { motionEnabled } = useExperience();
  const stageRef = useRef<HTMLDivElement>(null);
  const helloRef = useRef<HTMLHeadingElement>(null);

  // Scroll-driven horizontal slide of "HI, I'M" / "IBRAHEEM." over the portrait
  useEffect(() => {
    const stage = stageRef.current;
    const hello = helloRef.current;
    if (!stage || !hello) return;

    if (!motionEnabled) {
      hello.style.setProperty("--s", "0");
      return;
    }

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const r = stage.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const center = r.top + r.height * 0.5;
      const norm = Math.max(-0.7, Math.min(0.7, (vh * 0.5 - center) / vh));
      hello.style.setProperty("--s", norm.toFixed(4));
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [motionEnabled]);

  return (
    <section
      id="about"
      className="mx-auto max-w-[1440px] overflow-x-clip px-5 py-20 sm:px-10 md:py-28"
    >
      {/* Section Eyebrow */}
      <div className="mb-10 flex items-center gap-4 sm:mb-16">
        <span className="h-px w-8 bg-foreground/60" aria-hidden="true" />
        <h2 className="font-mono text-xs font-medium tracking-[0.18em] text-foreground uppercase">
          About
        </h2>
      </div>

      {/* Centered Borderless Portrait Stage with Overlapping Sliding "HI, I'M / IBRAHEEM." */}
      <div
        ref={stageRef}
        className="relative mb-20 flex justify-center sm:mb-28"
      >
        <h3
          ref={helloRef}
          aria-label="Hi, I'm Ibraheem."
          className="pointer-events-none absolute inset-0 z-20 m-0 text-[clamp(3.2rem,10.8vw,12.5rem)] leading-[0.86] font-normal tracking-[-0.02em] whitespace-nowrap text-white uppercase mix-blend-difference select-none"
          style={{ ["--s" as string]: "0" }}
        >
          <span
            aria-hidden="true"
            className="absolute top-[10%] left-0 block will-change-transform"
            style={{ transform: "translateX(calc(var(--s, 0) * -14vw))" }}
          >
            HI, I&apos;M
          </span>
          <span
            aria-hidden="true"
            className="absolute top-[52%] right-0 block will-change-transform"
            style={{ transform: "translateX(calc(var(--s, 0) * 14vw))" }}
          >
            IBRAHEEM.
          </span>
        </h3>

        <DarkroomPortrait />
      </div>

      {/* Clean Minimal Education Row */}
      <div className="mx-auto max-w-3xl border-t border-border pt-6">
        <span className="block font-mono text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          Education
        </span>

        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex flex-col gap-1">
            <h4 className="text-2xl font-normal tracking-tight text-foreground">
              {EDUCATION.institution}
            </h4>
            <p className="text-[15px] text-secondary-foreground">
              {EDUCATION.degree}
            </p>
          </div>
          <span className="font-mono text-xs tracking-[0.08em] text-muted-foreground tabular-nums">
            {EDUCATION.period}
          </span>
        </div>
      </div>
    </section>
  );
}
