"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownIcon } from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";
import { InkPoolCanvas } from "@/components/InkPoolCanvas";
import { Navbar, RollText } from "@/components/Navbar";
import { SITE_IDENTITY } from "@/data/portfolio";

const HERO_ROLES = [
  { top: "WE THINK", bottom: "BEFORE WE BUILD" },
  { top: "WE DESIGN", bottom: "FOR PEOPLE" },
  { top: "WE BUILD", bottom: "WEBSITES + APPS" },
  { top: "WE SHIP", bottom: "DIGITAL PRODUCTS" },
  { top: "WE SCALE", bottom: "WITH YOUR BUSINESS" },
] as const;

type TransitionStyle = "matrix" | "slot-up" | "side-sweep" | "tilt-wave";

const TRANSITION_ORDER: readonly TransitionStyle[] = [
  "matrix",
  "slot-up",
  "side-sweep",
  "tilt-wave",
];

const MATRIX_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·+";

interface KineticLineProps {
  text: string;
  prevText: string;
  transitionStyle: TransitionStyle;
  transitionKey: number;
  align: "left" | "right";
  motionEnabled: boolean;
}

function KineticLine({
  text,
  prevText,
  transitionStyle,
  transitionKey,
  align,
  motionEnabled,
}: KineticLineProps) {
  const [matrixChars, setMatrixChars] = useState<string[]>(() => text.split(""));
  const [phase, setPhase] = useState<"idle" | "animating">("idle");
  const containerRef = useRef<HTMLDivElement>(null);
  const [pointerShift, setPointerShift] = useState<{ x: number; y: number } | null>(
    null
  );

  // Matrix scramble animation when transitionStyle === "matrix"
  useEffect(() => {
    if (!motionEnabled || transitionKey === 0) return;

    let rafId = 0;
    const start = performance.now();

    if (transitionStyle === "matrix") {
      const target = text.split("");
      const duration = 760;

      const tick = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / duration);
        const lockedCount = Math.floor(progress * (target.length + 1));

        const next = target.map((ch, idx) => {
          if (ch === " " || ch === "-" || ch === "." || ch === "&") return ch;
          if (idx < lockedCount) return ch;
          const randIdx = Math.floor(
            (elapsed * 0.045 + idx * 7.3) % MATRIX_GLYPHS.length
          );
          return MATRIX_GLYPHS[randIdx];
        });

        setMatrixChars(next);
        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          setMatrixChars(target);
        }
      };

      rafId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(rafId);
    }

    // Trigger CSS transition kick for slot-up / side-sweep / tilt-wave
    const rafStart = requestAnimationFrame(() => setPhase("animating"));
    const timer = window.setTimeout(() => setPhase("idle"), 920);
    return () => {
      cancelAnimationFrame(rafStart);
      window.clearTimeout(timer);
    };
  }, [text, transitionStyle, transitionKey, motionEnabled]);

  // Subtle organic fluid tilt when mouse sweeps near characters
  useEffect(() => {
    if (!motionEnabled) return;
    const onMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (
        e.clientY < rect.top - 120 ||
        e.clientY > rect.bottom + 120
      ) {
        setPointerShift(null);
        return;
      }
      setPointerShift({
        x: (e.clientX - rect.left) / Math.max(1, rect.width),
        y: (e.clientY - rect.top) / Math.max(1, rect.height),
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [motionEnabled]);

  const chars =
    motionEnabled && transitionStyle === "matrix" && transitionKey > 0
      ? matrixChars
      : text.split("");
  const prevChars = prevText.split("");
  const alignCls = align === "left" ? "justify-start" : "justify-end";

  return (
    <div
      ref={containerRef}
      className={`hero-kinetic-line flex flex-nowrap items-baseline ${alignCls} text-[clamp(1.8rem,9.1vw,9.5rem)] leading-[0.88] font-normal tracking-[-0.025em] uppercase`}
    >
      {chars.map((char, idx) => {
        const displayChar = char === " " ? "\u00A0" : char;
        const charNorm = chars.length > 1 ? idx / (chars.length - 1) : 0.5;

        // Fluid proximity micro-tilt (like floating letters in smoke)
        let proxY = 0;
        let proxRot = 0;
        if (motionEnabled && pointerShift) {
          const dist = Math.abs(charNorm - pointerShift.x);
          if (dist < 0.24) {
            const strength = 1 - dist / 0.24;
            proxY = (pointerShift.y - 0.5) * -14 * strength;
            proxRot = (charNorm - pointerShift.x) * 28 * strength;
          }
        }

        const delayMs = idx * 34;

        // 1. Vertical Slot Roll (old char exits UP, new char rises from BELOW)
        if (motionEnabled && transitionStyle === "slot-up" && transitionKey > 0) {
          const oldCh = prevChars[idx] ?? " ";
          return (
            <span
              key={`${transitionKey}-slot-${idx}`}
              className="relative inline-block overflow-hidden py-[0.04em]"
              style={{
                transform: `translate3d(0, ${proxY.toFixed(1)}px, 0) rotate(${proxRot.toFixed(1)}deg)`,
                transition: "transform 280ms cubic-bezier(0.22,1,0.36,1)",
              }}
            >
              <span
                className="inline-block"
                style={{
                  animation: `mobx-slot-in 680ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both`,
                }}
              >
                {displayChar}
              </span>
              {phase === "animating" && oldCh !== " " ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-[0.04em] inline-block"
                  style={{
                    animation: `mobx-slot-out 520ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms forwards`,
                  }}
                >
                  {oldCh}
                </span>
              ) : null}
            </span>
          );
        }

        // 2. Lateral Side Sweep (enters cleanly from the side with tracking)
        if (motionEnabled && transitionStyle === "side-sweep" && transitionKey > 0) {
          const fromRight = align === "right";
          return (
            <span
              key={`${transitionKey}-side-${idx}`}
              className="inline-block"
              style={{
                animation: `${fromRight ? "mobx-side-in-r" : "mobx-side-in-l"} 640ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both`,
                transform: `translate3d(0, ${proxY.toFixed(1)}px, 0) rotate(${proxRot.toFixed(1)}deg)`,
              }}
            >
              {displayChar}
            </span>
          );
        }

        // 3. Organic Tilt Wave (letters gently float/rock into place like in fluid)
        if (motionEnabled && transitionStyle === "tilt-wave" && transitionKey > 0) {
          return (
            <span
              key={`${transitionKey}-wave-${idx}`}
              className="inline-block"
              style={{
                animation: `mobx-tilt-wave 760ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both`,
              }}
            >
              {displayChar}
            </span>
          );
        }

        // 4. Matrix Scramble (or initial settled state with live proximity tilt)
        return (
          <span
            key={`base-${idx}`}
            className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: `translate3d(0, ${proxY.toFixed(1)}px, 0) rotate(${proxRot.toFixed(1)}deg)`,
            }}
          >
            {displayChar}
          </span>
        );
      })}
    </div>
  );
}

export function HeroSection() {
  const { motionEnabled } = useExperience();
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  const [roleIndex, setRoleIndex] = useState(0);
  const [transitionKey, setTransitionKey] = useState(0);
  const effectiveMotion = motionEnabled && !systemReducedMotion;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setSystemReducedMotion(preference.matches);
    syncPreference();
    preference.addEventListener("change", syncPreference);
    return () => preference.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    if (!effectiveMotion) return;

    let intervalId: number | undefined;
    const syncInterval = () => {
      if (intervalId !== undefined) window.clearInterval(intervalId);
      intervalId = undefined;
      if (document.hidden) return;

      intervalId = window.setInterval(() => {
        setRoleIndex((current) => (current + 1) % HERO_ROLES.length);
        setTransitionKey((current) => current + 1);
      }, 3600);
    };

    syncInterval();
    document.addEventListener("visibilitychange", syncInterval);
    return () => {
      if (intervalId !== undefined) window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", syncInterval);
    };
  }, [effectiveMotion]);

  const activeIndex = effectiveMotion ? roleIndex : 0;
  const role = HERO_ROLES[activeIndex];
  const prevRole = HERO_ROLES[(roleIndex + HERO_ROLES.length - 1) % HERO_ROLES.length];
  const transitionStyle =
    TRANSITION_ORDER[(Math.max(0, transitionKey - 1)) % TRANSITION_ORDER.length];

  return (
    <section
      id="top"
      className="relative flex min-h-svh w-full flex-col justify-between overflow-hidden bg-background select-none"
    >
      {/* Real GPU Navier-Stokes Fluid Smoke & Ink Simulation */}
      <InkPoolCanvas id="inkTop" />

      {/* Top Hero Header */}
      <Navbar />

      {/* Accessible semantic h1 */}
      <h1 className="sr-only">
        {SITE_IDENTITY.brand} — we think before we build, design for people,
        and create websites, mobile apps, digital products, and brand systems.
      </h1>

      {/* Kinetic studio message, alternating between matrix, slot, side, and wave transitions */}
      <div
        aria-hidden="true"
        className="ink-blend pointer-events-none relative z-10 my-auto flex w-full flex-col justify-center px-5 py-24 sm:px-10"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-2 sm:gap-4">
          <KineticLine
            text={role.top}
            prevText={prevRole.top}
            transitionStyle={transitionStyle}
            transitionKey={transitionKey}
            align="left"
            motionEnabled={effectiveMotion}
          />
          <KineticLine
            text={role.bottom}
            prevText={prevRole.bottom}
            transitionStyle={transitionStyle}
            transitionKey={transitionKey}
            align="right"
            motionEnabled={effectiveMotion}
          />
        </div>
      </div>

      {/* Bottom Architectural Metadata Bar */}
      <div className="ink-blend pointer-events-none relative z-20 flex flex-col gap-3 px-5 pb-6 sm:flex-row sm:items-end sm:justify-between sm:px-10 sm:pb-8">
        <div className="flex flex-col text-[11px] leading-[1.45] font-medium tracking-[0.12em] uppercase sm:text-xs">
          <span>WEBSITES · MOBILE APPS · DIGITAL PRODUCTS · BRAND SYSTEMS</span>
          <span className="opacity-75">
            {SITE_IDENTITY.location.toUpperCase()} · {SITE_IDENTITY.domain.toUpperCase()}
          </span>
        </div>

        <p className="text-left text-xs tracking-[0.02em] opacity-80 sm:text-center sm:text-[13px]">
          Strategy, design, and engineering in one studio.
        </p>

        <a
          href="#intro"
          className="pointer-events-auto inline-flex items-center gap-2 self-start text-[11px] font-medium tracking-[0.16em] uppercase sm:self-end sm:text-xs"
        >
          <RollText text="SCROLL" />
          <ArrowDownIcon className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
