"use client";

import { BrandGlyph } from "@/components/BrandGlyph";
import { useExperience } from "@/components/ExperienceProvider";
import { StudioPlasmaCanvas } from "@/components/StudioPlasmaCanvas";

export function ExperienceSection() {
  const { motionEnabled, theme } = useExperience();

  return (
    <section
      id="about"
      className="studio-section relative left-1/2 w-screen max-w-none -translate-x-1/2 overflow-hidden border-y border-border"
    >
      <div className="absolute inset-x-0 top-[7.5%] z-10 mx-auto flex w-full max-w-[1440px] items-center gap-4 px-5 sm:px-10">
        <span className="h-px w-8 bg-foreground/60" aria-hidden="true" />
        <h2 className="font-mono text-xs font-medium tracking-[0.18em] text-foreground uppercase">
          The studio
        </h2>
      </div>

      <div className="studio-plasma-stage relative isolate flex h-[min(92svh,56rem)] min-h-[24rem] w-full items-center overflow-hidden">
        <StudioPlasmaCanvas theme={theme} motionEnabled={motionEnabled} />
        <div className="studio-plasma-lockup relative z-10 ml-[clamp(2rem,10.2vw,12rem)] flex items-center gap-[clamp(0.5rem,1vw,0.9rem)] text-[#111111] dark:text-[#e8e8e8]">
          <BrandGlyph className="h-[clamp(2.35rem,4.2vw,4rem)] w-[clamp(2.35rem,4.2vw,4rem)] shrink-0" />
          <div className="flex items-baseline gap-2 whitespace-nowrap">
            <span className="font-sans text-[clamp(1.8rem,3.5vw,3.4rem)] leading-none font-semibold tracking-[-0.04em]">
              MOBX
            </span>
            <span className="font-serif text-[clamp(1.65rem,3.2vw,3.1rem)] leading-none font-normal tracking-[-0.04em] italic">
              studio
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
