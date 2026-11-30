"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useExperience } from "@/components/ExperienceProvider";

const INTRO_STATEMENT =
  "We think beyond the brief, design with purpose, build with care, ship with confidence, and scale alongside ambitious teams. From the first idea to the finished experience, we create digital products that move businesses forward.";

const SERVICE_TAGS = [
  "Websites",
  "Mobile Apps",
  "Digital Products",
  "Brand Systems",
] as const;

export function IntroStatement() {
  const { motionEnabled } = useExperience();
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);

  const words = useMemo(() => INTRO_STATEMENT.split(" "), []);

  useEffect(() => {
    if (!motionEnabled) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      setProgress(scrolled / total);
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [motionEnabled]);

  const effectiveProgress = motionEnabled ? progress : 1;

  return (
    <section
      id="intro"
      ref={sectionRef}
      className={motionEnabled ? "relative min-h-[148vh] w-full" : "relative w-full py-24"}
    >
      <div
        className={
          motionEnabled
            ? "sticky top-0 flex min-h-svh flex-col items-center justify-center px-6 py-20 sm:px-12"
            : "flex flex-col items-center justify-center px-6 sm:px-12"
        }
      >
        <p className="mx-auto max-w-5xl text-center text-[clamp(1.45rem,3.3vw,2.85rem)] leading-[1.32] font-light tracking-[-0.02em] text-foreground uppercase">
          {words.map((word, index) => {
            const start = (index / words.length) * 0.85;
            const end = start + 0.15;
            const t = Math.min(
              1,
              Math.max(0, (effectiveProgress - start) / (end - start))
            );
            const opacity = 0.16 + t * 0.84;
            return (
              <span
                key={`${word}-${index}`}
                style={{ opacity }}
                className="inline-block transition-opacity duration-100"
              >
                {word}
                {index < words.length - 1 ? "\u00A0" : ""}
              </span>
            );
          })}
        </p>

        <ul className="mt-10 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 sm:mt-12 sm:gap-x-5">
          {SERVICE_TAGS.map((service, index) => (
            <li
              key={service}
              className="flex items-center gap-3 font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase sm:gap-5 sm:text-[11px]"
            >
              {index > 0 ? (
                <span
                  aria-hidden="true"
                  className="size-1 rounded-full bg-foreground/40"
                />
              ) : null}
              {service}
            </li>
          ))}
        </ul>

        {/* Subtle ink-line progress bar */}
        <div
          aria-hidden="true"
          className="mt-14 h-[1.5px] w-28 overflow-hidden bg-border"
        >
          <div
            className="h-full bg-foreground transition-[width] duration-100"
            style={{ width: `${Math.round(effectiveProgress * 100)}%` }}
          />
        </div>
      </div>
    </section>
  );
}
