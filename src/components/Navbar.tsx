"use client";

import { useEffect, useState } from "react";
import { ArrowUpRightIcon } from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";
import { SITE_IDENTITY } from "@/data/portfolio";

const NAV_LINKS = [
  { num: "01", label: "Work", href: "#work" },
  { num: "02", label: "About", href: "#about" },
  { num: "03", label: "Skills", href: "#skills" },
  { num: "04", label: "Contact", href: "#contact" },
] as const;

export function RollText({ text }: { text: string }) {
  return (
    <span className="roll-link">
      <span className="roll-link-inner" data-text={text}>
        {text}
      </span>
    </span>
  );
}

export function BrandMark() {
  const { motionEnabled } = useExperience();
  const [showMobx, setShowMobx] = useState(false);

  useEffect(() => {
    if (!motionEnabled) return;

    let timer = 0;
    let active = false;

    const schedule = () => {
      // Hold "IBRAHEEM SHAHEEN" for 4.2s, then morph to "MOBX" for 2.8s, and repeat
      const delay = active ? 2800 : 4200;
      timer = window.setTimeout(() => {
        active = !active;
        setShowMobx(active);
        schedule();
      }, delay);
    };

    schedule();
    return () => window.clearTimeout(timer);
  }, [motionEnabled]);

  const isMobx = motionEnabled && showMobx;

  return (
    <a
      href="#top"
      aria-label="Ibraheem Shaheen (MOBX)"
      className="pointer-events-auto relative grid grid-cols-1 grid-rows-1 items-center text-[clamp(22px,2.3vw,32px)] leading-[1.1] font-normal tracking-[0.005em] uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-4"
    >
      {/* State 1: IBRAHEEM / SHAHEEN */}
      <span
        aria-hidden={isMobx}
        className="col-start-1 row-start-1 flex flex-col transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,opacity,filter]"
        style={{
          opacity: isMobx ? 0 : 1,
          transform: isMobx
            ? "translateY(-10px) scale(0.95)"
            : "translateY(0) scale(1)",
          filter: isMobx ? "blur(10px)" : "blur(0px)",
        }}
      >
        <RollText text="IBRAHEEM" />
        <RollText text="SHAHEEN" />
      </span>

      {/* State 2: MOBX */}
      <span
        aria-hidden={!isMobx}
        className="col-start-1 row-start-1 flex items-center text-[1.42em] leading-none font-medium tracking-[0.06em] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,opacity,filter]"
        style={{
          opacity: isMobx ? 1 : 0,
          transform: isMobx
            ? "translateY(0) scale(1)"
            : "translateY(10px) scale(0.95)",
          filter: isMobx ? "blur(0px)" : "blur(10px)",
        }}
      >
        <RollText text="MOBX" />
      </span>
    </a>
  );
}

export function Navbar() {
  const { motionEnabled, toggleMotion, theme, toggleTheme } = useExperience();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showFloatingPill, setShowFloatingPill] = useState(false);

  useEffect(() => {
    const sync = () => {
      setShowFloatingPill(window.scrollY > window.innerHeight * 0.65);
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync, { passive: true });
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <>
      {/* 1. Hero Top Header (blends with liquid ink in Paper mode) */}
      <header className="ink-blend pointer-events-none absolute top-0 right-0 left-0 z-30 flex items-start justify-between px-5 pt-5 sm:px-10 sm:pt-8">
        <BrandMark />

        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="py-1 text-xs font-medium tracking-[0.14em] uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-4"
            >
              <RollText text={item.label} />
            </a>
          ))}

          {/* Motion Switch */}
          <button
            type="button"
            onClick={toggleMotion}
            role="switch"
            aria-checked={motionEnabled}
            aria-label="Toggle site animations and motion"
            className="inline-flex cursor-pointer items-center gap-2.5 py-1 text-xs font-medium tracking-[0.14em] uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-4"
          >
            <RollText text="Motion" />
            <span
              className="relative inline-flex h-[18px] w-8 items-center rounded-full border border-current p-0.5 transition-colors"
              aria-hidden="true"
            >
              <span
                className="size-2.5 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: motionEnabled
                    ? "translateX(13px)"
                    : "translateX(0px)",
                }}
              />
            </span>
          </button>
        </nav>

        {/* Mobile menu icon in hero */}
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open navigation menu"
          className="pointer-events-auto inline-flex size-11 flex-col items-end justify-center gap-2 md:hidden"
        >
          <span className="h-[1.5px] w-7 bg-current" />
          <span className="h-[1.5px] w-7 bg-current" />
        </button>
      </header>

      {/* 2. Floating MENU Pill (appears once scrolled past Hero) */}
      <div
        className={`fixed top-5 right-5 z-[600] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:top-7 sm:right-10 ${
          showFloatingPill || menuOpen
            ? "translate-y-0 opacity-100 pointer-events-auto"
            : "-translate-y-4 opacity-0 pointer-events-none"
        }`}
      >
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-controls="mobx-index-menu"
          className="inline-flex h-12 cursor-pointer items-center gap-4 rounded-full border border-border bg-card/90 px-5 text-xs font-medium tracking-[0.16em] text-foreground uppercase shadow-[0_12px_32px_-12px_rgba(0,0,0,0.22)] backdrop-blur-md transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span>{menuOpen ? "Close" : "Menu"}</span>
          <span
            aria-hidden="true"
            className="relative flex h-3 w-5 flex-col items-center justify-center"
          >
            <span
              className="absolute h-[1.5px] w-5 bg-current transition-transform duration-300"
              style={{
                transform: menuOpen
                  ? "translateY(0) rotate(45deg)"
                  : "translateY(-3.5px) rotate(0deg)",
              }}
            />
            <span
              className="absolute h-[1.5px] w-5 bg-current transition-transform duration-300"
              style={{
                transform: menuOpen
                  ? "translateY(0) rotate(-45deg)"
                  : "translateY(3.5px) rotate(0deg)",
              }}
            />
          </span>
        </button>
      </div>

      {/* 3. Full-Screen Archival Index Overlay Menu */}
      <div
        id="mobx-index-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-[550] flex flex-col justify-between bg-background/98 px-6 py-8 backdrop-blur-xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-12 sm:py-10 ${
          menuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        <div className="flex items-center justify-between">
          <a
            href="#top"
            onClick={() => setMenuOpen(false)}
            className="flex flex-col text-[clamp(22px,2.3vw,32px)] leading-[1.1] font-normal tracking-[0.005em] text-foreground uppercase"
          >
            <span>IBRAHEEM</span>
            <span>SHAHEEN</span>
          </a>
        </div>

        <nav
          aria-label="Overlay index navigation"
          className="mx-auto flex w-full max-w-4xl flex-col"
        >
          {NAV_LINKS.map((item, idx) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="group flex items-baseline justify-between border-b border-border py-5 text-foreground transition-colors hover:text-muted-foreground sm:py-7"
              style={{
                transitionDelay: menuOpen ? `${idx * 45}ms` : "0ms",
                transform: menuOpen ? "translateY(0)" : "translateY(16px)",
                opacity: menuOpen ? 1 : 0,
                transitionProperty: "transform, opacity, color",
                transitionDuration: "450ms",
              }}
            >
              <span className="flex items-baseline gap-5 sm:gap-8">
                <span className="font-mono text-xs tracking-[0.16em] text-muted-foreground">
                  {item.num}
                </span>
                <span className="text-4xl font-light tracking-[-0.03em] uppercase sm:text-6xl">
                  <RollText text={item.label} />
                </span>
              </span>
              <ArrowUpRightIcon className="size-6 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-foreground" />
            </a>
          ))}
        </nav>

        <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={toggleMotion}
              className="inline-flex cursor-pointer items-center gap-3 font-mono text-xs tracking-[0.14em] text-foreground uppercase"
            >
              <span>Animations</span>
              <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px]">
                {motionEnabled ? "ON" : "OFF"}
              </span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
              }}
              className="inline-flex cursor-pointer items-center gap-3 font-mono text-xs tracking-[0.14em] text-foreground uppercase"
            >
              <span>Mode</span>
              <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px]">
                {theme === "dark" ? "DARK GOLD" : "PAPER"}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-mono text-xs tracking-[0.08em] text-muted-foreground">
            <a
              href={SITE_IDENTITY.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              GITHUB ↗
            </a>
            <a
              href={SITE_IDENTITY.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              LINKEDIN ↗
            </a>
            <a
              href={`mailto:${SITE_IDENTITY.email}`}
              className="hover:text-foreground"
            >
              {SITE_IDENTITY.email}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
