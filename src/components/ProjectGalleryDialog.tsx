"use client";

import { useEffect, type RefObject } from "react";
import Image from "next/image";
import {
  ArrowUpRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  XIcon,
} from "lucide-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getScreenshotUrl, type ProjectItem } from "@/data/portfolio";

interface ProjectGalleryDialogProps {
  project: ProjectItem | null;
  open: boolean;
  activeIndex: number;
  returnFocusRef?: RefObject<HTMLButtonElement | null>;
  onOpenChange: (open: boolean) => void;
  onSelectIndex: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function ProjectGalleryDialog({
  project,
  open,
  activeIndex,
  returnFocusRef,
  onOpenChange,
  onSelectIndex,
  onPrev,
  onNext,
}: ProjectGalleryDialogProps) {
  const screenshots = project?.screenshots ?? [];
  const folder = project?.screenshotFolder;
  const total = screenshots.length;
  const safeIndex = total > 0 ? Math.min(activeIndex, total - 1) : 0;

  useEffect(() => {
    if (!open || total <= 1) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        onPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        onNext();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, total, onPrev, onNext]);

  const activeFilename = screenshots[safeIndex];
  const activeUrl =
    folder && activeFilename ? getScreenshotUrl(folder, activeFilename) : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        onCloseAutoFocus={(event) => {
          if (returnFocusRef?.current) {
            event.preventDefault();
            returnFocusRef.current.focus();
          }
        }}
        className="max-h-[92dvh] w-[calc(100%-2rem)] max-w-5xl overflow-y-auto border-border bg-card p-4 sm:max-w-5xl sm:p-6"
      >
        {project ? (
          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex items-start justify-between gap-4">
              <DialogHeader className="min-w-0 flex-1 text-left">
                <DialogTitle className="font-serif text-2xl font-normal tracking-tight text-foreground sm:text-3xl">
                  {project.title}
                </DialogTitle>
                <DialogDescription className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-secondary-foreground">
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {String(safeIndex + 1).padStart(2, "0")} /{" "}
                    {String(total).padStart(2, "0")}
                  </span>
                  <span>{project.subtitle}</span>
                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1 text-primary underline-offset-4 hover:underline"
                    >
                      <span>Visit live</span>
                      <ArrowUpRightIcon
                        className="size-3.5"
                        aria-hidden="true"
                      />
                    </a>
                  ) : null}
                </DialogDescription>
              </DialogHeader>

              <DialogClose asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-11 shrink-0"
                  aria-label="Close gallery"
                >
                  <XIcon />
                  <span className="sr-only">Close gallery</span>
                </Button>
              </DialogClose>
            </div>

            {activeUrl ? (
              <div className="relative flex min-h-[240px] items-center justify-center overflow-hidden rounded-lg border border-border bg-background p-2 sm:min-h-[380px]">
                <Image
                  key={activeUrl}
                  src={activeUrl}
                  alt={`${project.title} screenshot ${safeIndex + 1} of ${total}`}
                  width={1600}
                  height={1000}
                  loading="eager"
                  className="h-auto max-h-[58dvh] w-auto max-w-full rounded object-contain"
                />
              </div>
            ) : null}

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-11"
                  onClick={onPrev}
                  disabled={total <= 1}
                  aria-label="Previous screenshot"
                >
                  <ChevronLeftIcon />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-11"
                  onClick={onNext}
                  disabled={total <= 1}
                  aria-label="Next screenshot"
                >
                  <ChevronRightIcon />
                </Button>
              </div>

              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {String(safeIndex + 1).padStart(2, "0")} /{" "}
                {String(total).padStart(2, "0")}
              </span>
            </div>

            {folder && total > 1 ? (
              <div
                aria-label="Screenshot thumbnails"
                className="flex gap-2 overflow-x-auto pb-1"
              >
                {screenshots.map((filename, index) => {
                  const thumbUrl = getScreenshotUrl(folder, filename);
                  const isActive = index === safeIndex;
                  return (
                    <button
                      key={filename}
                      type="button"
                      onClick={() => onSelectIndex(index)}
                      aria-label={`View screenshot ${index + 1}`}
                      aria-current={isActive ? "true" : undefined}
                      className={cn(
                        "relative h-14 w-20 shrink-0 overflow-hidden rounded-md border bg-background transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        isActive
                          ? "border-primary opacity-100 ring-2 ring-ring"
                          : "border-border opacity-65 hover:opacity-100"
                      )}
                    >
                      <Image
                        src={thumbUrl}
                        alt=""
                        width={160}
                        height={112}
                        loading="lazy"
                        className="size-full object-cover object-top"
                      />
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : (
          <DialogHeader>
            <DialogTitle className="sr-only">Project gallery</DialogTitle>
            <DialogDescription className="sr-only">
              Project screenshots viewer
            </DialogDescription>
          </DialogHeader>
        )}
      </DialogContent>
    </Dialog>
  );
}
