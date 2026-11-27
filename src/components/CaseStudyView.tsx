"use client";

import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "lucide-react";
import { ContactSection } from "@/components/ContactSection";
import { useExperience } from "@/components/ExperienceProvider";
import { InkCursor } from "@/components/InkCursor";
import { BrandMark, RollText } from "@/components/Navbar";
import { ThemeTogglePill } from "@/components/ThemeTogglePill";
import type { CaseStudyData, CaseStudyMedia } from "@/data/caseStudies";
import type { ProjectItem } from "@/data/portfolio";

interface CaseStudyViewProps {
  project: ProjectItem;
  study: CaseStudyData;
  nextProject: ProjectItem;
}

function MediaElement({
  media,
  priority = false,
  className = "block size-full object-cover object-top",
}: {
  media: CaseStudyMedia;
  priority?: boolean;
  className?: string;
}) {
  if (media.type === "video") {
    return (
      <video
        src={media.src}
        poster={media.poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={media.alt}
        className={className}
      />
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={media.src}
      alt={media.alt}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      className={className}
    />
  );
}

function CaseMediaBlock({
  media,
  stageBg,
  priority = false,
  showCaption = true,
}: {
  media: CaseStudyMedia;
  stageBg: string;
  priority?: boolean;
  showCaption?: boolean;
}) {
  return (
    <figure className="flex flex-col gap-3">
      {media.frame === "studio" ? (
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_28px_72px_-30px_rgba(0,0,0,0.28)]">
          <MediaElement media={media} priority={priority} />
        </div>
      ) : media.frame === "phone" ? (
        <div
          className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-2xl border border-border/70 p-6 sm:p-10"
          style={{ background: stageBg }}
        >
          <div className="relative h-full max-h-[540px] aspect-[9/19.2] rounded-[36px] bg-gradient-to-br from-[#4b4e57] via-[#1a1c21] to-[#32353d] p-[7px] shadow-[0_36px_80px_-18px_rgba(0,0,0,0.5)]">
            <div className="relative flex size-full flex-col overflow-hidden rounded-[30px] bg-black p-[3px]">
              <div className="relative size-full overflow-hidden rounded-[27px] bg-white">
                <div className="pointer-events-none absolute top-2.5 left-1/2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-[#09090b]" />
                <MediaElement
                  media={media}
                  priority={priority}
                  className="block size-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-2xl border border-border/70 p-5 sm:p-10 md:p-12"
          style={{ background: stageBg }}
        >
          <div
            className={`flex w-full max-w-[88%] flex-col overflow-hidden rounded-xl border shadow-[0_32px_80px_-20px_rgba(0,0,0,0.45)] ${
              media.chromeTheme === "dark"
                ? "border-white/15 bg-[#131316]"
                : "border-black/10 bg-[#f6f6f4]"
            }`}
          >
            <div
              className={`flex h-8 shrink-0 items-center justify-between border-b px-3.5 ${
                media.chromeTheme === "dark"
                  ? "border-white/10 bg-[#18181c]"
                  : "border-black/10 bg-[#ededeb]"
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span
                  className={`size-2 rounded-full ${
                    media.chromeTheme === "dark" ? "bg-white/20" : "bg-black/20"
                  }`}
                />
                <span
                  className={`size-2 rounded-full ${
                    media.chromeTheme === "dark" ? "bg-white/20" : "bg-black/20"
                  }`}
                />
                <span
                  className={`size-2 rounded-full ${
                    media.chromeTheme === "dark" ? "bg-white/20" : "bg-black/20"
                  }`}
                />
              </div>
              {media.urlLabel ? (
                <span
                  className={`rounded-md px-3 py-0.5 font-mono text-[10px] tracking-[0.04em] ${
                    media.chromeTheme === "dark"
                      ? "bg-white/6 text-white/45"
                      : "bg-black/6 text-black/45"
                  }`}
                >
                  {media.urlLabel}
                </span>
              ) : null}
              <span className="w-8" aria-hidden="true" />
            </div>
            <div className="relative aspect-[1.97/1] w-full overflow-hidden">
              <MediaElement media={media} priority={priority} />
            </div>
          </div>
        </div>
      )}

      {showCaption && media.caption ? (
        <figcaption className="font-mono text-[11px] tracking-[0.04em] text-muted-foreground">
          {media.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

export function CaseStudyView({
  project,
  study,
  nextProject,
}: CaseStudyViewProps) {
  const { theme } = useExperience();
  const accent = theme === "dark" ? study.accentDark : study.accentLight;
  const stageBg = theme === "dark" ? study.stageBgDark : study.stageBgLight;

  return (
    <div id="top" className="relative min-h-dvh w-full bg-background text-foreground">
      <InkCursor />
      <ThemeTogglePill />

      {/* Top Editorial Header */}
      <header className="w-full px-5 pt-6 sm:px-8 sm:pt-7 xl:px-10">
        <div className="mx-auto flex max-w-[1760px] items-start justify-between gap-4">
          <BrandMark href="/" />

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-5 pt-1 font-mono text-[11px] tracking-[0.16em] uppercase sm:gap-8"
          >
            <Link
              href="/#work"
              className="text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
            >
              <RollText text="Work" />
            </Link>
            <Link
              href="/#about"
              className="text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
            >
              <RollText text="About" />
            </Link>
            <a
              href="#contact"
              className="text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
            >
              <RollText text="Contact" />
            </a>
          </nav>
        </div>
      </header>

      {/* Main Centered Editorial Column (POMU proportions) */}
      <main id="main-content" className="mx-auto w-full max-w-[960px] px-5 pt-14 pb-24 sm:px-8 sm:pt-20 md:pb-32">
        {/* Back Link */}
        <Link
          href="/#work"
          className="inline-flex items-center gap-2.5 font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
        >
          <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
          <RollText text="Back to Work" />
        </Link>

        {/* Hero Title & Lead */}
        <div className="mt-10 flex flex-col gap-6 sm:mt-12">
          <h1 className="text-[clamp(2.8rem,6.4vw,5.4rem)] leading-[0.94] font-light tracking-[-0.035em] text-foreground uppercase">
            {project.title}
          </h1>

          <p className="max-w-[44ch] text-[clamp(1.2rem,2.1vw,1.65rem)] leading-[1.4] font-normal tracking-[-0.015em] text-foreground/90">
            {study.leadStatement}
          </p>
        </div>

        {/* 4-Column Metadata Strip */}
        <dl className="mt-12 grid grid-cols-2 gap-6 border-y border-border py-6 sm:grid-cols-4 sm:gap-8">
          <div className="flex flex-col gap-1.5">
            <dt className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
              Role
            </dt>
            <dd className="text-[13px] leading-snug text-foreground">
              {study.meta.role}
            </dd>
          </div>
          <div className="flex flex-col gap-1.5">
            <dt className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
              Audience
            </dt>
            <dd className="text-[13px] leading-snug text-foreground">
              {study.meta.audience}
            </dd>
          </div>
          <div className="flex flex-col gap-1.5">
            <dt className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
              Scope
            </dt>
            <dd className="text-[13px] leading-snug text-foreground">
              {study.meta.scope}
            </dd>
          </div>
          <div className="flex flex-col gap-1.5">
            <dt className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
              Platforms
            </dt>
            <dd className="text-[13px] leading-snug text-foreground">
              {study.meta.platforms}
            </dd>
          </div>
        </dl>

        {/* Hero Caption Row + Optional Live Link */}
        <div className="mt-5 mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[11px] tracking-[0.04em] text-muted-foreground">
            {study.heroCaption}
          </p>
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.16em] text-foreground uppercase transition-opacity hover:opacity-70"
            >
              <RollText text="Live Site" />
              <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>

        {/* Hero Showcase Visual */}
        <CaseMediaBlock
          media={study.heroMedia}
          stageBg={stageBg}
          priority
          showCaption={false}
        />

        {/* THE PROBLEM */}
        <section className="mt-20 grid grid-cols-1 gap-6 md:mt-28 md:grid-cols-[200px_minmax(0,1fr)] md:gap-12">
          <h2
            className="pt-1 font-mono text-[11px] font-medium tracking-[0.2em] uppercase"
            style={{ color: accent }}
          >
            {study.problem.eyebrow}
          </h2>
          <div className="flex flex-col gap-5 text-[16px] leading-[1.72] text-secondary-foreground sm:text-[17px]">
            {study.problem.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </section>

        {/* Editorial Pull-Quote */}
        <blockquote className="my-20 border-l-2 pl-6 sm:my-24 sm:pl-8" style={{ borderColor: accent }}>
          <p className="max-w-[36ch] text-[clamp(1.35rem,2.4vw,1.95rem)] leading-[1.35] font-light tracking-[-0.02em] text-foreground">
            &ldquo;{study.quote.text}&rdquo;
          </p>
          <footer className="mt-4 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
            {study.quote.attribution}
          </footer>
        </blockquote>

        {/* Narrative Chapters + Visual Showcases (video-ready slots) */}
        <div className="flex flex-col gap-24 sm:gap-28">
          {study.sections.map((section, idx) => (
            <section key={idx} className="flex flex-col gap-12 sm:gap-14">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-[200px_minmax(0,1fr)] md:gap-12">
                <h2
                  className="pt-1 font-mono text-[11px] font-medium tracking-[0.2em] uppercase"
                  style={{ color: accent }}
                >
                  {section.eyebrow}
                </h2>
                <div className="flex flex-col gap-5 text-[16px] leading-[1.72] text-secondary-foreground sm:text-[17px]">
                  {section.paragraphs.map((p, pIdx) => (
                    <p key={pIdx}>{p}</p>
                  ))}
                </div>
              </div>

              {section.media ? (
                <CaseMediaBlock media={section.media} stageBg={stageBg} />
              ) : null}
            </section>
          ))}
        </div>

        {/* THE IMPACT + 3 Accent Metrics */}
        <section className="mt-24 border-t border-border pt-16 sm:mt-28 sm:pt-20">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-[200px_minmax(0,1fr)] md:gap-12">
            <h2
              className="pt-1 font-mono text-[11px] font-medium tracking-[0.2em] uppercase"
              style={{ color: accent }}
            >
              {study.impact.eyebrow}
            </h2>
            <div className="flex flex-col gap-5 text-[16px] leading-[1.72] text-secondary-foreground sm:text-[17px]">
              {study.impact.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 border-t border-border pt-10 sm:grid-cols-3 sm:gap-10">
            {study.impact.stats.map((stat, idx) => (
              <div key={idx} className="flex flex-col gap-2">
                <span
                  className="text-[clamp(2rem,3.6vw,3rem)] leading-none font-light tracking-[-0.03em]"
                  style={{ color: accent }}
                >
                  {stat.value}
                </span>
                <span className="text-[13px] leading-relaxed text-muted-foreground">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom Case Study Navigation: ALL WORK / NEXT PROJECT */}
        <nav
          aria-label="Case study pagination"
          className="mt-24 flex items-end justify-between gap-6 border-t border-border pt-10 sm:mt-28"
        >
          <Link
            href="/#work"
            className="inline-flex items-center gap-2.5 border-b border-border pb-1.5 font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase transition-colors hover:border-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
          >
            <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
            <RollText text="All Work" />
          </Link>

          <Link
            href={`/work/${nextProject.id}`}
            className="group flex flex-col items-end gap-1.5 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
          >
            <span className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
              Next Project
            </span>
            <span className="inline-flex items-center gap-2.5 border-b border-border pb-1.5 font-mono text-xs font-medium tracking-[0.16em] text-foreground uppercase transition-colors group-hover:border-foreground sm:text-sm">
              <RollText text={nextProject.title} />
              <ArrowRightIcon className="size-3.5" aria-hidden="true" />
            </span>
          </Link>
        </nav>
      </main>

      {/* Shared Editorial Footer */}
      <ContactSection />
    </div>
  );
}
