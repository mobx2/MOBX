"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { ArrowRightIcon, ArrowUpRightIcon, ImagesIcon } from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";
import { RollText } from "@/components/Navbar";
import { ProjectGalleryDialog } from "@/components/ProjectGalleryDialog";
import {
  getScrollYForProject,
  getStageTrackHeight,
  ProjectsStageCanvas,
  type ProjectsStageHandle,
} from "@/components/ProjectsStageCanvas";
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
      {
        label: "Route Isolation",
        value: "Marketing · Storefront · Owner · Super-Admin",
      },
      {
        label: "Data & Forms",
        value: "Next.js Server Actions · RHF + Zod",
      },
      {
        label: "Analytics",
        value: "Recharts Owner & Platform Dashboards",
      },
    ],
  },
  "king-tal": {
    eyebrow: "TYPESCRIPT MONOREPO",
    metrics: [
      {
        label: "Shared Types",
        value: "Next.js Web + Companion Expo Mobile App",
      },
      {
        label: "Auth Flow",
        value: "Supabase SSR + WhatsApp OTP Verification",
      },
      {
        label: "Admin Suite",
        value: "ApexCharts · FullCalendar · Drag & Drop Media",
      },
    ],
  },
  "alorouba-foods": {
    eyebrow: "RTL COMMERCE + R2 MEDIA",
    metrics: [
      {
        label: "Storefront",
        value: "Arabic RTL Wholesale & Retail · JSON-LD SEO",
      },
      {
        label: "Media CDN",
        value: "Cloudflare R2 Optimized Asset Pipeline",
      },
      {
        label: "Operations",
        value: "Dedicated React + Vite Admin Dashboard",
      },
    ],
  },
};

function subscribeViewport(cb: () => void) {
  window.addEventListener("resize", cb, { passive: true });
  return () => window.removeEventListener("resize", cb);
}

function getDesktopStageViewportSnapshot(): boolean {
  return window.innerWidth > 960 && window.innerHeight > 560;
}

function subscribeReducedMotion(cb: () => void) {
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function rnd(a: number, b: number): number {
  return a + Math.random() * (b - a);
}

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

function StaticScreenshotCard({
  src,
  alt,
  onClick,
  ariaLabel,
  badgeText,
}: {
  src: string;
  alt: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  ariaLabel: string;
  badgeText: string;
}) {
  return (
    <div className="flex w-full flex-col gap-3">
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        className="group relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-2xl border border-border bg-card shadow-[0_26px_65px_-28px_rgba(0,0,0,0.28)] transition-transform duration-300 hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="size-full object-cover object-top"
        />
        <span className="pointer-events-none absolute right-3.5 bottom-3.5 rounded-full border border-white/20 bg-black/70 px-3 py-1 font-mono text-[11px] tracking-[0.12em] text-white uppercase backdrop-blur-md">
          {badgeText}
        </span>
      </button>

      <p className="text-right font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
        Click picture to open full gallery
      </p>
    </div>
  );
}

export function ProjectsSection() {
  const { motionEnabled, theme } = useExperience();
  const isDesktopStageViewport = useSyncExternalStore(
    subscribeViewport,
    getDesktopStageViewportSnapshot,
    () => false
  );
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );
  const [webglFailed, setWebglFailed] = useState(false);

  const useInteractiveStage =
    isDesktopStageViewport &&
    motionEnabled &&
    !prefersReducedMotion &&
    !webglFailed;

  const primaryProjects = useMemo(
    () => PROJECTS.filter((p) => p.category === "Production & Client Platforms"),
    []
  );
  const archiveProjects = useMemo(
    () => PROJECTS.filter((p) => p.category === "Agency & Concept Archive"),
    []
  );

  // Stage DOM refs driven directly by the 60fps WebGL RAF loop (zero React scroll jank)
  const trackRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<ProjectsStageHandle>(null);

  // Editorial copy elements for Web Animations API per-letter ink-soak transitions
  const titleElRef = useRef<HTMLHeadingElement>(null);
  const metaElRef = useRef<HTMLParagraphElement>(null);
  const descElRef = useRef<HTMLParagraphElement>(null);
  const stackElRef = useRef<HTMLDivElement>(null);
  const ctaElRef = useRef<HTMLDivElement>(null);

  const shownIdxRef = useRef(-1);
  const copyTokenRef = useRef(0);
  const swapTimerRef = useRef<number | null>(null);

  // activeIdx updates counter + rail tab immediately; displayedIdx swaps after 560ms dissolve
  const [activeIdx, setActiveIdx] = useState(0);
  const [displayedIdx, setDisplayedIdx] = useState(0);
  const [animInKey, setAnimInKey] = useState(0);

  // Gallery dialog state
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

  // Clear pending copy-swap timer on unmount
  useEffect(() => {
    return () => {
      if (swapTimerRef.current !== null) {
        window.clearTimeout(swapTimerRef.current);
      }
    };
  }, []);

  /**
   * Exact reference copy transition:
   * 1. Outgoing letters soak into ink (blur 0 -> 18px, random Y -16..16px, scale 1.25, 520ms)
   * 2. Supporting copy blurs & lifts out (420ms, staggered 40ms)
   * 3. After 560ms, swap DOM to the new project and coalesce letters in (900ms, random 0..320ms delay)
   */
  const handleActiveChange = useCallback((nextIdx: number) => {
    if (nextIdx === shownIdxRef.current) return;
    const isInitial = shownIdxRef.current === -1;
    shownIdxRef.current = nextIdx;
    setActiveIdx(nextIdx);

    const token = ++copyTokenRef.current;
    if (swapTimerRef.current !== null) {
      window.clearTimeout(swapTimerRef.current);
      swapTimerRef.current = null;
    }

    if (isInitial) {
      setDisplayedIdx(nextIdx);
      return;
    }

    const titleEl = titleElRef.current;
    const restEls: HTMLElement[] = [
      metaElRef.current,
      descElRef.current,
      stackElRef.current,
      ctaElRef.current,
    ].filter((el): el is HTMLParagraphElement | HTMLDivElement => el !== null);

    if (titleEl) {
      titleEl.querySelectorAll<HTMLElement>(".w-ch").forEach((ch) => {
        ch.getAnimations().forEach((a) => a.cancel());
        ch.animate(
          [
            { filter: "blur(0px)", opacity: 1, transform: "none" },
            {
              filter: "blur(18px)",
              opacity: 0,
              transform: `translateY(${rnd(-16, 16).toFixed(1)}px) scale(1.25)`,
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

    restEls.forEach((el, i) => {
      el.getAnimations().forEach((a) => a.cancel());
      el.animate(
        [
          { opacity: 1, transform: "none", filter: "blur(0px)" },
          { opacity: 0, transform: "translateY(-8px)", filter: "blur(8px)" },
        ],
        {
          duration: 420,
          delay: i * 40,
          easing: "cubic-bezier(.4,0,.2,1)",
          fill: "forwards",
        }
      );
    });

    swapTimerRef.current = window.setTimeout(() => {
      if (token !== copyTokenRef.current) return;
      setDisplayedIdx(nextIdx);
      setAnimInKey((k) => k + 1);
    }, 560);
  }, []);

  const displayedProject =
    primaryProjects[displayedIdx] ?? primaryProjects[0];
  const displayedHasShots =
    Boolean(displayedProject.screenshotFolder) &&
    displayedProject.screenshots.length > 0;

  const titleWords = useMemo(
    () => displayedProject.title.split(" "),
    [displayedProject.title]
  );

  // Auto-fit giant display title so long words scale down cleanly to fill column width
  useLayoutEffect(() => {
    const titleEl = titleElRef.current;
    const copyEl = copyRef.current;
    if (!titleEl || !copyEl) return;

    const fitTitle = () => {
      titleEl.style.fontSize = "";
      const cw = copyEl.clientWidth;
      if (cw <= 0) return;
      const words = Array.from(titleEl.querySelectorAll<HTMLElement>(".w-wd"));
      const widest = words.reduce(
        (max, w) => Math.max(max, w.offsetWidth),
        0
      );
      if (widest > cw) {
        const basePx = parseFloat(getComputedStyle(titleEl).fontSize);
        if (basePx > 0) {
          titleEl.style.fontSize = `${(basePx * (cw / widest) * 0.96).toFixed(1)}px`;
        }
      }
    };

    fitTitle();
    window.addEventListener("resize", fitTitle, { passive: true });
    return () => window.removeEventListener("resize", fitTitle);
  }, [displayedProject.title, animInKey, useInteractiveStage]);

  // Animate newly mounted title letters & supporting copy coalescing out of the ink
  useLayoutEffect(() => {
    if (animInKey === 0) return;

    const titleEl = titleElRef.current;
    if (titleEl) {
      titleEl.querySelectorAll<HTMLElement>(".w-ch").forEach((ch) => {
        ch.getAnimations().forEach((a) => a.cancel());
        ch.animate(
          [
            { filter: "blur(18px)", opacity: 0, transform: "scale(1.25)" },
            { filter: "blur(0px)", opacity: 1, transform: "none" },
          ],
          {
            duration: 900,
            delay: rnd(0, 320),
            easing: "cubic-bezier(.2,.7,.2,1)",
            fill: "backwards",
          }
        );
      });
    }

    const restEls: HTMLElement[] = [
      metaElRef.current,
      descElRef.current,
      stackElRef.current,
      ctaElRef.current,
    ].filter((el): el is HTMLParagraphElement | HTMLDivElement => el !== null);

    restEls.forEach((el, i) => {
      el.getAnimations().forEach((a) => a.cancel());
      el.animate(
        [
          { opacity: 0, transform: "translateY(10px)", filter: "blur(8px)" },
          { opacity: 1, transform: "none", filter: "blur(0px)" },
        ],
        {
          duration: 900,
          delay: 260 + i * 110,
          easing: "cubic-bezier(.2,.7,.2,1)",
          fill: "both",
        }
      );
    });
  }, [animInKey]);

  const handleWebGLUnavailable = useCallback(() => {
    setWebglFailed(true);
  }, []);

  const jumpToSlide = (index: number) => {
    const track = trackRef.current;
    if (!track || !useInteractiveStage) {
      setActiveIdx(index);
      setDisplayedIdx(index);
      return;
    }
    const trackTopDoc = track.getBoundingClientRect().top + window.scrollY;
    const targetY = getScrollYForProject(
      trackTopDoc,
      window.innerHeight,
      index,
      primaryProjects.length
    );
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  // Initial SSR/client height estimate before resize() refines exact pixels
  const initialTrackHeight =
    typeof window !== "undefined"
      ? `${getStageTrackHeight(window.innerHeight, primaryProjects.length)}px`
      : `${Math.round((1.9 + (primaryProjects.length - 1) * 2.0 + 1.2 + 0.5) * 100)}vh`;

  return (
    <section id="work" className="relative w-full">
      {useInteractiveStage ? (
        <div
          ref={trackRef}
          className="relative"
          style={{ height: initialTrackHeight }}
        >
          <div className="sticky top-0 flex h-svh w-full flex-col justify-between overflow-hidden px-6 py-6 xl:px-10">
            {/* Full-viewport WebGL 3D stage so organic ink & champagne glitter spill past card edges */}
            <ProjectsStageCanvas
              ref={stageRef}
              projects={primaryProjects}
              theme={theme}
              trackRef={trackRef}
              frameRef={frameRef}
              chromeRef={chromeRef}
              railRef={railRef}
              copyRef={copyRef}
              onActiveChange={handleActiveChange}
              onWebGLUnavailable={handleWebGLUnavailable}
            />

            {/* Top Bar: Selected Work + Index Counter (fades in with --in) */}
            <div
              ref={chromeRef}
              className="relative z-20 flex items-center gap-5"
              style={{ opacity: 0 }}
            >
              <span className="h-px w-8 bg-foreground/60" aria-hidden="true" />
              <h2 className="font-mono text-xs font-medium tracking-[0.18em] text-foreground uppercase">
                Selected Work
              </h2>
              <span
                data-testid="selected-work-counter"
                className="font-mono text-xs tracking-[0.14em] text-muted-foreground tabular-nums"
              >
                {String(activeIdx + 1).padStart(2, "0")} /{" "}
                {String(primaryProjects.length).padStart(2, "0")}
              </span>
            </div>

            {/* Center Split Stage */}
            <div className="relative z-20 mx-auto grid w-full max-w-[1760px] grid-cols-[minmax(300px,0.34fr)_minmax(0,1fr)] items-center gap-8 xl:gap-12">
              {/* Left Editorial Column (fades in after ink entry develops) */}
              <div
                ref={copyRef}
                className="flex min-w-0 flex-col gap-5"
                style={{ opacity: 0, pointerEvents: "none" }}
              >
                <div className="flex flex-col gap-3">
                  <h3
                    ref={titleElRef}
                    key={`title-${displayedProject.id}-${animInKey}`}
                    aria-label={displayedProject.title}
                    className="text-[clamp(3.2rem,5.4vw,6.2rem)] leading-[0.94] font-light tracking-[-0.035em] text-foreground uppercase"
                  >
                    {titleWords.map((word, wi) => (
                      <span
                        key={`${word}-${wi}`}
                        aria-hidden="true"
                        className="w-wd inline-block whitespace-nowrap"
                      >
                        {word.split("").map((ch, ci) => (
                          <span
                            key={ci}
                            className="w-ch inline-block will-change-[transform,opacity,filter]"
                          >
                            {ch}
                          </span>
                        ))}
                        {wi < titleWords.length - 1 ? <span>&nbsp;</span> : null}
                      </span>
                    ))}
                  </h3>

                  <p
                    ref={metaElRef}
                    className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase"
                  >
                    {displayedProject.subtitle}
                    {displayedProject.badge
                      ? ` · ${displayedProject.badge}`
                      : ""}
                  </p>
                </div>

                <p
                  ref={descElRef}
                  className="max-w-[38ch] text-[16px] leading-[1.65] text-secondary-foreground"
                >
                  {displayedProject.description}
                </p>

                <div ref={stackElRef} className="flex flex-wrap gap-1.5">
                  {displayedProject.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-border px-2.5 py-1 font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div
                  ref={ctaElRef}
                  className="flex flex-wrap items-center gap-6 pt-2"
                >
                  {displayedHasShots ? (
                    <button
                      type="button"
                      onClick={(e) =>
                        handleOpenGallery(displayedProject, e.currentTarget)
                      }
                      className="inline-flex cursor-pointer items-center gap-2 border-b border-foreground pb-1.5 font-mono text-xs font-medium tracking-[0.14em] text-foreground uppercase transition-opacity hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
                    >
                      <RollText
                        text={`VIEW GALLERY (${displayedProject.screenshots.length})`}
                      />
                      <ArrowRightIcon className="size-3.5" aria-hidden="true" />
                    </button>
                  ) : null}

                  {displayedProject.liveUrl ? (
                    <a
                      href={displayedProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 border-b border-border pb-1.5 font-mono text-xs font-medium tracking-[0.14em] text-secondary-foreground uppercase transition-colors hover:border-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
                    >
                      <RollText text="VISIT LIVE" />
                      <ArrowUpRightIcon
                        className="size-3.5"
                        aria-hidden="true"
                      />
                    </a>
                  ) : null}
                </div>
              </div>

              {/* Right 3D Card Interactive Slot (WebGL renders 3D plane + spill aligned here) */}
              <div className="flex min-w-0 w-full items-center justify-end">
                <div
                  ref={frameRef}
                  className="relative aspect-[16/10]"
                  style={{ width: "min(100%, calc(75svh * 1.6))" }}
                >
                  {displayedHasShots ? (
                    <button
                      type="button"
                      onClick={(e) =>
                        handleOpenGallery(displayedProject, e.currentTarget)
                      }
                      onPointerEnter={(e) => {
                        if (e.pointerType !== "touch") {
                          stageRef.current?.handlePointerEnter();
                        }
                      }}
                      onPointerMove={(e) =>
                        stageRef.current?.handlePointerMove(
                          e.clientX,
                          e.clientY
                        )
                      }
                      onPointerLeave={() =>
                        stageRef.current?.handlePointerLeave()
                      }
                      aria-label={`Open ${displayedProject.title} screenshot gallery (${displayedProject.screenshots.length} screenshots)`}
                      className="group relative block size-full cursor-pointer rounded-[10px] bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
                    >
                      <span className="pointer-events-none absolute right-3.5 bottom-3.5 rounded-full border border-white/20 bg-black/70 px-3 py-1 font-mono text-[11px] tracking-[0.12em] text-white uppercase opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                        {displayedProject.screenshots.length} Screens
                      </span>
                    </button>
                  ) : (
                    <div
                      data-testid="architecture-stage-slot"
                      onPointerEnter={(e) => {
                        if (e.pointerType !== "touch") {
                          stageRef.current?.handlePointerEnter();
                        }
                      }}
                      onPointerMove={(e) =>
                        stageRef.current?.handlePointerMove(
                          e.clientX,
                          e.clientY
                        )
                      }
                      onPointerLeave={() =>
                        stageRef.current?.handlePointerLeave()
                      }
                      className="size-full rounded-[10px]"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Bottom 7-Segment Clickable Progress Rail (fill driven at 60fps via --f) */}
            <div
              ref={railRef}
              role="tablist"
              aria-label="Selected projects progress rail"
              className="relative z-20 grid w-full grid-cols-7 gap-4"
              style={{ opacity: 0 }}
            >
              {primaryProjects.map((proj, idx) => {
                const isActive = idx === activeIdx;

                return (
                  <button
                    key={proj.id}
                    type="button"
                    role="tab"
                    data-seg-index={idx}
                    aria-selected={isActive}
                    onClick={() => jumpToSlide(idx)}
                    className="group flex cursor-pointer flex-col gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
                  >
                    <span className="relative block h-[1.5px] w-full overflow-hidden bg-border">
                      <span
                        className="absolute inset-y-0 left-0 w-full origin-left bg-foreground"
                        style={{
                          transform: "scaleX(var(--f, 0))",
                        }}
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
      ) : (
        /* STATIC FALLBACK: Mobile / Short Viewports / Motion OFF / Reduced Motion / No WebGL */
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-5 py-16 sm:px-10 sm:py-20">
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
                  ? getScreenshotUrl(
                      project.screenshotFolder,
                      project.screenshots[0]
                    )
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
                      {project.badge ? ` · ${project.badge}` : ""}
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
                          className="inline-flex cursor-pointer items-center gap-2 border-b border-foreground pb-1 font-mono text-xs tracking-[0.14em] text-foreground uppercase"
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
                          <ArrowUpRightIcon
                            className="size-3.5"
                            aria-hidden="true"
                          />
                        </a>
                      ) : null}
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    {hasShots && cover ? (
                      <StaticScreenshotCard
                        src={cover}
                        alt={`${project.title} interface preview`}
                        onClick={(e) =>
                          handleOpenGallery(project, e.currentTarget)
                        }
                        ariaLabel={`Open ${project.title} screenshot gallery (${project.screenshots.length} screenshots)`}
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
      )}

      {/* AGENCY & CONCEPT ARCHIVE INDEX (Remaining Portfolio Projects) */}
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
                        <ArrowUpRightIcon
                          className="size-3.5"
                          aria-hidden="true"
                        />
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
