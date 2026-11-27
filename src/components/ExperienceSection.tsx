"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { DarkroomPortrait } from "@/components/DarkroomPortrait";
import { useExperience } from "@/components/ExperienceProvider";
import { EDUCATION } from "@/data/portfolio";

const HELLO_PHRASES = [
  {
    line1: "HI, I'M",
    line2: "IBRAHEEM.",
    holdMs: 3600,
    sizeClass: "text-[clamp(3.2rem,10.8vw,12.5rem)]",
  },
  {
    line1: "YOU CAN",
    line2: "CALL ME MOBX.",
    holdMs: 3400,
    sizeClass: "text-[clamp(2.35rem,8vw,9.4rem)]",
  },
] as const;

function rnd(a: number, b: number): number {
  return a + Math.random() * (b - a);
}

function splitChars(text: string) {
  return text.split(" ").map((word, wi, arr) => (
    <span key={`${word}-${wi}`} className="inline-block whitespace-nowrap">
      {word.split("").map((ch, ci) => (
        <span
          key={ci}
          className="ab-ch inline-block will-change-[transform,opacity,filter]"
        >
          {ch}
        </span>
      ))}
      {wi < arr.length - 1 ? <span>&nbsp;</span> : null}
    </span>
  ));
}

export function ExperienceSection() {
  const { motionEnabled } = useExperience();
  const stageRef = useRef<HTMLDivElement>(null);
  const helloRef = useRef<HTMLHeadingElement>(null);

  const [phraseIdx, setPhraseIdx] = useState(0);
  const [animKey, setAnimKey] = useState(0);
  const [stageVisible, setStageVisible] = useState(false);

  // Track visibility so the animation begins gracefully once the portrait enters view
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const io = new IntersectionObserver(
      (entries) => {
        setStageVisible(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.15 }
    );
    io.observe(stage);
    return () => io.disconnect();
  }, []);

  // Cycle between "HI, I'M / IBRAHEEM." and "YOU CAN / CALL ME MOBX." with ink-soak dissolve
  useEffect(() => {
    if (!motionEnabled || !stageVisible) return;

    const helloEl = helloRef.current;
    let holdTimer = 0;
    let swapTimer = 0;
    let current = phraseIdx;
    let cancelled = false;

    const triggerNext = () => {
      holdTimer = window.setTimeout(() => {
        if (cancelled) return;
        if (helloEl) {
          helloEl.querySelectorAll<HTMLElement>(".ab-ch").forEach((ch) => {
            ch.getAnimations().forEach((a) => a.cancel());
            ch.animate(
              [
                { filter: "blur(0px)", opacity: 1, transform: "none" },
                {
                  filter: "blur(18px)",
                  opacity: 0,
                  transform: `translateY(${rnd(-16, 16).toFixed(1)}px) scale(1.22)`,
                },
              ],
              {
                duration: 520,
                delay: rnd(0, 160),
                easing: "cubic-bezier(.4,0,.2,1)",
                fill: "forwards",
              }
            );
          });
        }

        swapTimer = window.setTimeout(() => {
          if (cancelled) return;
          current = (current + 1) % HELLO_PHRASES.length;
          setPhraseIdx(current);
          setAnimKey((k) => k + 1);
          triggerNext();
        }, 560);
      }, HELLO_PHRASES[current].holdMs);
    };

    triggerNext();
    return () => {
      cancelled = true;
      window.clearTimeout(holdTimer);
      window.clearTimeout(swapTimer);
      helloEl
        ?.querySelectorAll<HTMLElement>(".ab-ch")
        .forEach((ch) => ch.getAnimations().forEach((a) => a.cancel()));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motionEnabled, stageVisible]);

  // Animate newly mounted phrase letters coalescing out of the ink
  useLayoutEffect(() => {
    if (animKey === 0 || !motionEnabled) return;
    const helloEl = helloRef.current;
    if (!helloEl) return;

    helloEl.querySelectorAll<HTMLElement>(".ab-ch").forEach((ch) => {
      ch.getAnimations().forEach((a) => a.cancel());
      ch.animate(
        [
          { filter: "blur(18px)", opacity: 0, transform: "scale(1.22)" },
          { filter: "blur(0px)", opacity: 1, transform: "none" },
        ],
        {
          duration: 880,
          delay: rnd(0, 280),
          easing: "cubic-bezier(.2,.7,.2,1)",
          fill: "backwards",
        }
      );
    });
  }, [animKey, motionEnabled]);

  // Scroll-driven horizontal slide over the portrait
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

  const activePhrase = motionEnabled
    ? HELLO_PHRASES[phraseIdx]
    : HELLO_PHRASES[0];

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

      {/* Centered Borderless Portrait Stage with Cycling Sliding Headline */}
      <div
        ref={stageRef}
        className="relative mb-20 flex justify-center sm:mb-28"
      >
        <h3
          ref={helloRef}
          aria-label="Hi, I'm Ibraheem. You can call me MOBX."
          className={`pointer-events-none absolute inset-0 z-20 m-0 leading-[0.86] font-normal tracking-[-0.02em] whitespace-nowrap text-white uppercase mix-blend-difference select-none ${activePhrase.sizeClass}`}
          style={{ ["--s" as string]: "0" }}
        >
          <span
            key={`l1-${phraseIdx}-${animKey}`}
            aria-hidden="true"
            className="absolute top-[10%] left-0 block will-change-transform"
            style={{ transform: "translateX(calc(var(--s, 0) * -14vw))" }}
          >
            {splitChars(activePhrase.line1)}
          </span>
          <span
            key={`l2-${phraseIdx}-${animKey}`}
            aria-hidden="true"
            className="absolute top-[52%] right-0 block will-change-transform"
            style={{ transform: "translateX(calc(var(--s, 0) * 14vw))" }}
          >
            {splitChars(activePhrase.line2)}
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
