"use client";

import { useEffect, useState } from "react";
import { useExperience } from "@/components/ExperienceProvider";

export function InkLoader() {
  const { motionEnabled, theme } = useExperience();
  const [phase, setPhase] = useState<"counting" | "flooding" | "done">("counting");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const duration = 700;

    const tick = (now: number) => {
      const reduce =
        document.documentElement.classList.contains("no-motion") ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        setPhase("done");
        return;
      }

      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setPhase("flooding");
        window.setTimeout(() => {
          setPhase("done");
        }, 380);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  if (phase === "done" || !motionEnabled) return null;

  const isDark = theme === "dark";
  const inkColor = isDark ? "#E6C994" : "#111111";
  const bgColor = isDark ? "#0C0C0E" : "#E9E9E6";
  const p = progress / 100;
  // Drops spiral inward from radius 74px -> 0px as progress approaches 100
  const orbitR = (1 - p) * 74;
  const angle = p * Math.PI * 2.4;
  const coreScale = phase === "flooding" ? 36 : 0.45 + p * 0.95;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center transition-opacity duration-500"
      style={{
        backgroundColor: bgColor,
        opacity: phase === "flooding" ? 0 : 1,
        pointerEvents: phase === "flooding" ? "none" : "auto",
      }}
    >
      <svg className="sr-only" aria-hidden="true">
        <defs>
          <filter id="mobx-loader-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <div
        className="relative flex size-64 items-center justify-center"
        style={{ filter: "url(#mobx-loader-goo)" }}
      >
        {/* Central growing ink mass */}
        <span
          className="absolute size-14 rounded-full transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)]"
          style={{
            backgroundColor: inkColor,
            transform: `scale(${coreScale})`,
          }}
        />

        {/* Orbiting droplets merging into the core */}
        {[0, 1, 2, 3].map((i) => {
          const theta = angle + (i * Math.PI) / 2;
          const x = Math.cos(theta) * orbitR;
          const y = Math.sin(theta) * orbitR;
          const size = 26 - i * 2;
          return (
            <span
              key={i}
              className="absolute rounded-full"
              style={{
                width: `${size}px`,
                height: `${size}px`,
                backgroundColor: inkColor,
                transform: `translate3d(${x}px, ${y}px, 0) scale(${1 - p * 0.4})`,
              }}
            />
          );
        })}
      </div>

      <div
        className="mt-6 flex items-center gap-3 font-mono text-xs tracking-[0.22em] uppercase tabular-nums"
        style={{ color: isDark ? "#B2ABA0" : "#585852" }}
      >
        <span>MOBX</span>
        <span className="h-px w-8 bg-current opacity-40" />
        <span>{String(progress).padStart(2, "0")}%</span>
      </div>
    </div>
  );
}
