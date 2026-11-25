"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRightIcon, ImagesIcon } from "lucide-react";

import { ProjectGalleryDialog } from "@/components/ProjectGalleryDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  getScreenshotUrl,
  PROJECTS,
  type ProjectItem,
} from "@/data/portfolio";

const PROJECT_CATEGORIES: readonly ProjectItem["category"][] = [
  "Production & Client Platforms",
  "Agency & Concept Archive",
];

export function ProjectsSection() {
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const handleOpenGallery = useCallback(
    (project: ProjectItem, triggerEl?: HTMLButtonElement | null) => {
      lastTriggerRef.current =
        triggerEl ??
        (document.activeElement instanceof HTMLButtonElement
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
    setActiveIndex((current) =>
      current === 0 ? activeProject.screenshots.length - 1 : current - 1
    );
  }, [activeProject]);

  const handleNext = useCallback(() => {
    if (!activeProject || activeProject.screenshots.length === 0) return;
    setActiveIndex((current) =>
      current === activeProject.screenshots.length - 1 ? 0 : current + 1
    );
  }, [activeProject]);

  return (
    <section
      id="work"
      className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24"
    >
      <div className="mb-10 flex flex-col gap-3 md:mb-14">
        <h2 className="font-serif text-[clamp(2rem,3.5vw,3rem)] font-normal leading-[1.08] tracking-[-0.02em] text-foreground">
          Selected Work
        </h2>
        <p className="max-w-[65ch] text-base leading-relaxed text-secondary-foreground">
          Production multi-tenant SaaS platforms, e-commerce suites, custom admin
          dashboards, and agency builds shipped across web and mobile.
        </p>
      </div>

      <div className="flex flex-col gap-14">
        {PROJECT_CATEGORIES.map((category) => {
          const items = PROJECTS.filter((p) => p.category === category);
          return (
            <div key={category} className="flex flex-col">
              <h3 className="mb-4 text-sm font-medium text-muted-foreground">
                {category}
              </h3>
              <Separator />

              <div className="flex flex-col">
                {items.map((project) => {
                  const hasScreenshots =
                    Boolean(project.screenshotFolder) &&
                    project.screenshots.length > 0;
                  const coverUrl =
                    hasScreenshots && project.screenshotFolder
                      ? getScreenshotUrl(
                          project.screenshotFolder,
                          project.screenshots[0]
                        )
                      : null;

                  return (
                    <div key={project.id} className="flex flex-col">
                      {hasScreenshots && coverUrl ? (
                        <article className="grid grid-cols-1 gap-6 py-8 lg:grid-cols-12 lg:items-start lg:gap-10">
                          <div className="flex min-w-0 flex-col gap-4 lg:col-span-7">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h4 className="font-sans text-xl font-medium tracking-tight text-foreground">
                                {project.title}
                              </h4>
                              <span className="text-sm text-muted-foreground">
                                {project.subtitle}
                              </span>
                              {project.badge ? (
                                <Badge variant="outline">{project.badge}</Badge>
                              ) : null}
                            </div>

                            <p className="max-w-[65ch] text-base leading-[1.65] text-secondary-foreground">
                              {project.description}
                            </p>

                            <div className="flex flex-wrap gap-2">
                              {project.stack.map((tech) => (
                                <Badge key={tech} variant="secondary">
                                  {tech}
                                </Badge>
                              ))}
                            </div>

                            <div className="flex flex-wrap items-center gap-3 pt-1">
                              <Button
                                type="button"
                                variant="outline"
                                className="h-11 px-4"
                                onClick={(e) =>
                                  handleOpenGallery(project, e.currentTarget)
                                }
                              >
                                <ImagesIcon data-icon="inline-start" />
                                View screenshots ({project.screenshots.length})
                              </Button>

                              {project.liveUrl ? (
                                <Button
                                  asChild
                                  variant="ghost"
                                  className="h-11 px-4"
                                >
                                  <a
                                    href={project.liveUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    Visit live
                                    <ArrowUpRightIcon data-icon="inline-end" />
                                  </a>
                                </Button>
                              ) : null}
                            </div>
                          </div>

                          <div className="lg:col-span-5">
                            <button
                              type="button"
                              onClick={(e) =>
                                handleOpenGallery(project, e.currentTarget)
                              }
                              aria-label={`Open ${project.title} screenshot gallery (${project.screenshots.length} screenshots)`}
                              className="group block w-full overflow-hidden rounded-lg border border-border bg-card text-left transition-colors hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                            >
                              <span className="relative block aspect-[16/10] w-full overflow-hidden bg-muted">
                                <Image
                                  src={coverUrl}
                                  alt={`${project.title} interface preview`}
                                  width={1280}
                                  height={800}
                                  loading="lazy"
                                  className="size-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.02]"
                                />
                              </span>
                              <span className="flex items-center justify-between gap-2 border-t border-border/80 px-3.5 py-2.5 text-xs text-muted-foreground">
                                <span>Open gallery</span>
                                <span className="font-mono tabular-nums">
                                  {project.screenshots.length} screenshots
                                </span>
                              </span>
                            </button>
                          </div>
                        </article>
                      ) : (
                        <article className="grid grid-cols-1 gap-4 py-8 lg:grid-cols-12 lg:items-baseline lg:gap-10">
                          <div className="flex min-w-0 flex-col gap-2 lg:col-span-4">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h4 className="font-sans text-xl font-medium tracking-tight text-foreground">
                                {project.title}
                              </h4>
                              {project.badge ? (
                                <Badge variant="outline">{project.badge}</Badge>
                              ) : null}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {project.subtitle}
                            </p>
                          </div>

                          <div className="flex min-w-0 flex-col gap-4 lg:col-span-8">
                            <p className="max-w-[65ch] text-base leading-[1.65] text-secondary-foreground">
                              {project.description}
                            </p>

                            <div className="flex flex-wrap gap-2">
                              {project.stack.map((tech) => (
                                <Badge key={tech} variant="secondary">
                                  {tech}
                                </Badge>
                              ))}
                            </div>

                            {project.liveUrl ? (
                              <div className="pt-1">
                                <Button
                                  asChild
                                  variant="outline"
                                  className="h-11 px-4"
                                >
                                  <a
                                    href={project.liveUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    Visit live
                                    <ArrowUpRightIcon data-icon="inline-end" />
                                  </a>
                                </Button>
                              </div>
                            ) : null}
                          </div>
                        </article>
                      )}
                      <Separator />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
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
