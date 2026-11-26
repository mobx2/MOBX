"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRightIcon, ArrowUpRightIcon, ImagesIcon } from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";
import { RollText } from "@/components/Navbar";
import { ProjectGalleryDialog } from "@/components/ProjectGalleryDialog";
import { WaterRippleCard } from "@/components/WaterRippleCard";
import {
  getScreenshotUrl,
  PROJECTS,
  type ProjectItem,
} from "@/data/portfolio";

const ARCHITECTURE_HIGHLIGHTS: Record<
  string,
  { eyebrow: string; metrics: { label: string; value: string }[] }
> = {
  menumasry: {
    eyebrow: "MULTI-TENANT ARCHITECTURE",
    metrics: [
      { label: "Route Isolation", value: "Marketing · Storefront · Owner · Super-Admin" },
      { label: "Data & Forms", value: "Next.js Server Actions · RHF + Zod" },
      { label: "Analytics", value: "Recharts Owner & Platform Dashboards" },
    ],
  },
  "king-tal": {
    eyebrow: "TYPESCRIPT MONOREPO",
    metrics: [
      { label: "Shared Types", value: "Next.js Web + Companion Expo Mobile App" },
      { label: "Auth Flow", value: "Supabase SSR + WhatsApp OTP Verification" },
      { label: "Admin Suite", value: "ApexCharts · FullCalendar · Drag & Drop Media" },
    ],
  },
  "alorouba-foods": {
    eyebrow: "RTL COMMERCE + R2 MEDIA",
    metrics: [
      { label: "Storefront", value: "Arabic RTL Wholesale & Retail · JSON-LD SEO" },
      { label: "Media CDN", value: "Cloudflare R2 Optimized Asset Pipeline" },
      { label: "Operations", value: "Dedicated React + Vite Admin Dashboard" },
    ],
  },
};

function ArchitectureCard({
  project,
  indexLabel,
}: {
  project: ProjectItem;
  indexLabel: string;
}) {
  const details = ARCHITECTURE_HIGHLIGHTS[project.id];

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-[0_26px_65px_-28px_rgba(0,0,0,0.22)] sm:p-8">
        {/* Subtle geometric blueprint grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <span className="font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
            {details?.eyebrow ?? project.subtitle}
          </span>
          <span className="rounded-full border border-border bg-background/70 px-3 py-1 font-mono text-[11px] tracking-[0.14em] text-foreground">
            {indexLabel}
          </span>
        </div>

        <div className="relative z-10 my-auto flex flex-col gap-3.5 py-4">
          {details?.metrics.map((m) => (
            <div
              key={m.label}
              className="flex flex-col gap-0.5 border-b border-border/80 pb-2.5 last:border-b-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
            >
              <span className="font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
                {m.label}
              </span>
              <span className="text-sm font-medium text-foreground sm:text-right">
                {m.value}
              </span>
            </div>
          ))}
        </div>

        <div className="relative z-10 flex flex-wrap gap-2">
          {project.stack.slice(0, 5).map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-border bg-background/80 px-2.5 py-1 font-mono text-[10px] tracking-[0.08em] text-secondary-foreground uppercase"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      <p className="text-right font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
        Production architecture specification
      </p>
    </div>
  );
}

export function ProjectsSection() {
  const { motionEnabled } = useExperience();
  const primaryProjects = useMemo(
    () => PROJECTS.filter((p) => p.category === "Production & Client Platforms"),
    []
  );
  const archiveProjects = useMemo(
    () => PROJECTS.filter((p) => p.category === "Agency & Concept Archive"),
    []
  );

  const trackRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [slideProgress, setSlideProgress] = useState(0);

  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const handleOpenGallery = useCallback(
    (project: ProjectItem, triggerEl?: HTMLElement | null) => {
      lastTriggerRef.current =
        triggerEl ??
        (document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null);
      setActiveProject(project);
      setActiveIndex(0);
      setDialogOpen(true);
    },
    []
  );

  const handlePrev = useCallback(() => {
    if (!activeProject || activeProject.screenshots.length === 0) return;
    setActiveIndex((c) =>
      c === 0 ? activeProject.screenshots.length - 1 : c - 1
    );
  }, [activeProject]);

  const handleNext = useCallback(() => {
    if (!activeProject || activeProject.screenshots.length === 0) return;
    setActiveIndex((c) =>
      c === activeProject.screenshots.length - 1 ? 0 : c + 1
    );
  }, [activeProject]);

  useEffect(() => {
    if (!motionEnabled) return;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const track = trackRef.current;
      if (!track || window.innerWidth < 1024) return;
      const rect = track.getBoundingClientRect();
      const totalScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const current = Math.min(Math.max(-rect.top, 0), totalScroll);
      const ratio = current / totalScroll;
      const count = primaryProjects.length;
      const scaled = ratio * count;
      const idx = Math.min(count - 1, Math.floor(scaled));
      const localProgress =
        idx === count - 1 && ratio >= 1 ? 1 : scaled - idx;

      setActiveSlide(idx);
      setSlideProgress(Math.min(1, Math.max(0, localProgress)));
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
  }, [motionEnabled, primaryProjects.length]);

  const jumpToSlide = (index: number) => {
    const track = trackRef.current;
    if (!track || !motionEnabled || window.innerWidth < 1024) {
      setActiveSlide(index);
      return;
    }
    const totalScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const targetY =
      trackTop + ((index + 0.12) / primaryProjects.length) * totalScroll;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const currentProject = primaryProjects[activeSlide] ?? primaryProjects[0];
  const currentHasShots =
    Boolean(currentProject.screenshotFolder) &&
    currentProject.screenshots.length > 0;
  const currentCover =
    currentHasShots && currentProject.screenshotFolder
      ? getScreenshotUrl(
          currentProject.screenshotFolder,
          currentProject.screenshots[0]
        )
      : null;

  return (
    <section id="work" className="relative w-full">
      {/* DESKTOP PINNED SHOWCASE STAGE (when Motion is ON) */}
      {motionEnabled ? (
        <div
          ref={trackRef}
          className="relative hidden lg:block"
          style={{ height: `${primaryProjects.length * 88}vh` }}
        >
          <div className="sticky top-0 flex h-svh w-full flex-col justify-between overflow-hidden px-10 py-9">
            {/* Top Bar: Selected Work + Index Counter */}
            <div className="flex items-center gap-5">
              <span className="h-px w-8 bg-foreground/60" aria-hidden="true" />
              <h2 className="font-mono text-xs font-medium tracking-[0.18em] text-foreground uppercase">
                Selected Work
              </h2>
              <span className="font-mono text-xs tracking-[0.14em] text-muted-foreground tabular-nums">
                {String(activeSlide + 1).padStart(2, "0")} /{" "}
                {String(primaryProjects.length).padStart(2, "0")}
              </span>
            </div>

            {/* Center Split Stage */}
            <div
              key={currentProject.id}
              className="mx-auto grid w-full max-w-[1380px] grid-cols-12 items-center gap-12 animate-in fade-in duration-300"
            >
              {/* Left Info Column */}
              <div className="col-span-5 flex min-w-0 flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <h3 className="text-[clamp(2.2rem,4.1vw,4rem)] leading-[0.96] font-light tracking-[-0.03em] text-foreground uppercase">
                    {currentProject.title}
                  </h3>
                  <p className="font-mono text-xs tracking-[0.16em] text-muted-foreground uppercase">
                    {currentProject.subtitle}
                    {currentProject.badge ? ` · ${currentProject.badge}` : ""}
                  </p>
                </div>

                <p className="max-w-[46ch] text-[15px] leading-[1.68] text-secondary-foreground">
                  {currentProject.description}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {currentProject.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-border px-2.5 py-1 font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-2">
                  {currentHasShots ? (
                    <button
                      type="button"
                      onClick={(e) =>
                        handleOpenGallery(currentProject, e.currentTarget)
                      }
                      className="inline-flex cursor-pointer items-center gap-2 border-b border-foreground pb-1.5 font-mono text-xs font-medium tracking-[0.14em] text-foreground uppercase transition-opacity hover:opacity-70"
                    >
                      <RollText
                        text={`VIEW GALLERY (${currentProject.screenshots.length})`}
                      />
                      <ArrowRightIcon className="size-3.5" aria-hidden="true" />
                    </button>
                  ) : null}

                  {currentProject.liveUrl ? (
                    <a
                      href={currentProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 border-b border-border pb-1.5 font-mono text-xs font-medium tracking-[0.14em] text-secondary-foreground uppercase transition-colors hover:border-foreground hover:text-foreground"
                    >
                      <RollText text="VISIT LIVE" />
                      <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </div>

              {/* Right Visual / Water-Ripple Stage */}
              <div className="col-span-7">
                {currentHasShots && currentCover ? (
                  <WaterRippleCard
                    src={currentCover}
                    alt={`${currentProject.title} interface preview`}
                    onClick={(e) =>
                      handleOpenGallery(currentProject, e.currentTarget)
                    }
                    ariaLabel={`Open ${currentProject.title} screenshot gallery (${currentProject.screenshots.length} screenshots)`}
                    badgeText={`${currentProject.screenshots.length} Screens`}
                  />
                ) : (
                  <ArchitectureCard
                    project={currentProject}
                    indexLabel={`${String(activeSlide + 1).padStart(2, "0")} / ${String(primaryProjects.length).padStart(2, "0")}`}
                  />
                )}
              </div>
            </div>

            {/* Bottom 7-Segment Clickable Progress Rail */}
            <div
              role="tablist"
              aria-label="Selected projects progress rail"
              className="grid w-full grid-cols-7 gap-4"
            >
              {primaryProjects.map((proj, idx) => {
                const isDone = idx < activeSlide;
                const isActive = idx === activeSlide;
                const fillPct = isDone
                  ? 100
                  : isActive
                    ? Math.round(slideProgress * 100)
                    : 0;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => jumpToSlide(idx)}
                    className="group flex cursor-pointer flex-col gap-2.5 text-left focus-visible:outline-none"
                  >
                    <span className="relative block h-[1.5px] w-full overflow-hidden bg-border">
                      <span
                        className="absolute inset-y-0 left-0 bg-foreground transition-[width] duration-150"
                        style={{ width: `${fillPct}%` }}
                      />
                    </span>
                    <span
                      className={`truncate font-mono text-[10px] tracking-[0.12em] uppercase transition-colors ${
                        isActive
                          ? "font-medium text-foreground"
                          : "text-muted-foreground group-hover:text-foreground"
                      }`}
                    >
                      {String(idx + 1).padStart(2, "0")} {proj.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      {/* MOBILE / REDUCED-MOTION VERTICAL EDITORIAL FALLBACK */}
      <div
        className={
          motionEnabled
            ? "mx-auto flex max-w-5xl flex-col gap-12 px-5 py-16 sm:px-8 lg:hidden"
            : "mx-auto flex max-w-6xl flex-col gap-14 px-5 py-20 sm:px-10"
        }
      >
        <div className="flex items-center gap-4">
          <span className="h-px w-8 bg-foreground/60" aria-hidden="true" />
          <h2 className="font-mono text-xs font-medium tracking-[0.18em] text-foreground uppercase">
            Selected Work ({primaryProjects.length})
          </h2>
        </div>

        <div className="flex flex-col divide-y divide-border">
          {primaryProjects.map((project, idx) => {
            const hasShots =
              Boolean(project.screenshotFolder) &&
              project.screenshots.length > 0;
            const cover =
              hasShots && project.screenshotFolder
                ? getScreenshotUrl(project.screenshotFolder, project.screenshots[0])
                : null;

            return (
              <article
                key={project.id}
                className="grid grid-cols-1 gap-6 py-10 lg:grid-cols-12 lg:items-center lg:gap-10"
              >
                <div className="flex flex-col gap-4 lg:col-span-5">
                  <span className="font-mono text-xs tracking-[0.16em] text-muted-foreground">
                    {String(idx + 1).padStart(2, "0")} /{" "}
                    {String(primaryProjects.length).padStart(2, "0")}
                  </span>
                  <h3 className="text-3xl font-light tracking-[-0.025em] text-foreground uppercase">
                    {project.title}
                  </h3>
                  <p className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
                    {project.subtitle}
                  </p>
                  <p className="text-sm leading-[1.7] text-secondary-foreground">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-border px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground uppercase"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-5 pt-1">
                    {hasShots ? (
                      <button
                        type="button"
                        onClick={(e) =>
                          handleOpenGallery(project, e.currentTarget)
                        }
                        className="inline-flex items-center gap-2 border-b border-foreground pb-1 font-mono text-xs tracking-[0.14em] text-foreground uppercase"
                      >
                        <ImagesIcon className="size-3.5" aria-hidden="true" />
                        <span>View gallery ({project.screenshots.length})</span>
                      </button>
                    ) : null}
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 border-b border-border pb-1 font-mono text-xs tracking-[0.14em] text-secondary-foreground uppercase hover:text-foreground"
                      >
                        <span>Visit live</span>
                        <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>

                <div className="lg:col-span-7">
                  {hasShots && cover ? (
                    <WaterRippleCard
                      src={cover}
                      alt={`${project.title} interface preview`}
                      onClick={(e) =>
                        handleOpenGallery(project, e.currentTarget)
                      }
                      ariaLabel={`Open ${project.title} screenshot gallery`}
                      badgeText={`${project.screenshots.length} Screens`}
                    />
                  ) : (
                    <ArchitectureCard
                      project={project}
                      indexLabel={`${String(idx + 1).padStart(2, "0")} / ${String(primaryProjects.length).padStart(2, "0")}`}
                    />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* AGENCY & CONCEPT ARCHIVE INDEX (Remaining 4 Portfolio Projects) */}
      <div className="mx-auto max-w-[1380px] px-5 pt-12 pb-20 sm:px-10">
        <div className="mb-8 flex items-center justify-between gap-4 border-b border-border pb-4">
          <div className="flex items-center gap-4">
            <span className="h-px w-6 bg-foreground/50" aria-hidden="true" />
            <h3 className="font-mono text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
              Agency &amp; Concept Archive
            </h3>
          </div>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            0{archiveProjects.length} BUILDS
          </span>
        </div>

        <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-2 md:gap-x-12 md:divide-y-0">
          {archiveProjects.map((project) => {
            const hasShots =
              Boolean(project.screenshotFolder) &&
              project.screenshots.length > 0;
            return (
              <article
                key={project.id}
                className="flex flex-col justify-between gap-4 border-b border-border py-6"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-lg font-medium tracking-tight text-foreground">
                      {project.title}
                    </h4>
                    <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                      {project.subtitle}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-secondary-foreground">
                    {project.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-border px-2 py-0.5 font-mono text-[10px] text-muted-foreground uppercase"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-4">
                    {hasShots ? (
                      <button
                        type="button"
                        onClick={(e) =>
                          handleOpenGallery(project, e.currentTarget)
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] text-foreground uppercase hover:opacity-70"
                      >
                        <ImagesIcon className="size-3.5" aria-hidden="true" />
                        <span>Screens ({project.screenshots.length})</span>
                      </button>
                    ) : null}
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase hover:text-foreground"
                      >
                        <span>Live</span>
                        <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <ProjectGalleryDialog
        project={activeProject}
        open={dialogOpen}
        activeIndex={activeIndex}
        returnFocusRef={lastTriggerRef}
        onOpenChange={setDialogOpen}
        onSelectIndex={setActiveIndex}
        onPrev={handlePrev}
        onNext={handleNext}
      />
    </section>
  );
}
