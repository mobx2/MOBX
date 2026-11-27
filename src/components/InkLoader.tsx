"use client";

import { useEffect, useRef, useState } from "react";
import { useExperience } from "@/components/ExperienceProvider";

interface DropSeed {
  a: number;
  s: number;
  o: number;
  r: number;
}

const DROP_SEEDS: readonly DropSeed[] = [
  { a: (0 / 7) * Math.PI * 2, s: 0.92, o: 28, r: 9.5 },
  { a: (1 / 7) * Math.PI * 2, s: 1.24, o: 35, r: 11.2 },
  { a: (2 / 7) * Math.PI * 2, s: 0.78, o: 22, r: 8.4 },
  { a: (3 / 7) * Math.PI * 2, s: 1.38, o: 38, r: 12.6 },
  { a: (4 / 7) * Math.PI * 2, s: 0.86, o: 31, r: 10.1 },
  { a: (5 / 7) * Math.PI * 2, s: 1.15, o: 25, r: 9.2 },
  { a: (6 / 7) * Math.PI * 2, s: 1.04, o: 34, r: 11.8 },
];

export function InkLoader() {
  const { motionEnabled, theme } = useExperience();
  const [mounted, setMounted] = useState(true);

  const boxRef = useRef<HTMLDivElement>(null);
  const floodDiscRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const circleRefs = useRef<(SVGCircleElement | null)[]>([]);
  const nameRef = useRef<HTMLParagraphElement>(null);
  const countRef = useRef<HTMLParagraphElement>(null);
  const noteRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const reduce =
      !motionEnabled ||
      document.documentElement.classList.contains("no-motion") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce) {
      const id = window.requestAnimationFrame(() => setMounted(false));
      return () => window.cancelAnimationFrame(id);
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const start = performance.now();
    let lastFrame = start;
    let loaded = document.readyState === "complete";
    let shown = 0;
    let done = false;
    let flood = 0;
    let gone = false;
    let rafId = 0;
    let liftTimer = 0;
    let unmountTimer = 0;

    const markLoaded = () => {
      loaded = true;
    };
    window.addEventListener("load", markLoaded, { once: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(markLoaded).catch(() => {});
    }
    const maxTimer = window.setTimeout(markLoaded, 2400);

    const finish = () => {
      if (nameRef.current) nameRef.current.style.opacity = "0";
      if (countRef.current) countRef.current.style.opacity = "0";
      if (noteRef.current) noteRef.current.style.opacity = "0";

      liftTimer = window.setTimeout(() => {
        if (boxRef.current) {
          boxRef.current.style.transform = "translate3d(0, -100%, 0)";
        }
        document.body.style.overflow = prevOverflow;

        unmountTimer = window.setTimeout(() => {
          gone = true;
          setMounted(false);
        }, 840);
      }, 420);
    };

    const frame = (now: number) => {
      const dt = Math.min(0.1, Math.max(0.001, (now - lastFrame) / 1000)) * 60;
      lastFrame = now;
      const t = (now - start) / 1000;

      // Smoothly creep up while drops swirl & merge, then glide cleanly to 100
      const goal =
        loaded && t > 1.05
          ? 100
          : Math.min(86, 100 * (1 - Math.exp(-t * 0.85)));
      shown += (goal - shown) * (1 - Math.pow(1 - (loaded ? 0.14 : 0.065), dt));
      if (goal === 100 && shown > 98.8) shown = 100;

      if (numRef.current) {
        numRef.current.textContent = String(Math.floor(shown));
      }

      const p = shown / 100;
      if (shown === 100 && !done) {
        done = true;
        finish();
      }
      if (done) {
        flood = Math.min(1, flood + 0.055 * dt);
      }

      // GPU-composited full-viewport flood disc expands seamlessly from the merging drops
      if (floodDiscRef.current && flood > 0) {
        const easedFlood = flood * flood * (3 - 2 * flood);
        floodDiscRef.current.style.opacity = "1";
        floodDiscRef.current.style.transform = `translate3d(-50%, -50%, 0) scale(${(0.03 + easedFlood * 1.15).toFixed(4)})`;
        if (svgRef.current) {
          svgRef.current.style.opacity = String(Math.max(0, 1 - flood * 5).toFixed(3));
        }
      }

      // Direct 60fps SVG attribute updates (zero React re-renders, compact filter bounds!)
      for (let k = 0; k < DROP_SEEDS.length; k++) {
        const el = circleRefs.current[k];
        if (!el) continue;
        const d = DROP_SEEDS[k];
        const ang = d.a + t * d.s * (k % 2 ? -1 : 1);
        const orbit = d.o * (1 - p * 0.78) + Math.sin(t * 2 + k) * 4;
        const radius = d.r * (0.35 + p * 1.65) + flood * flood * 95;
        el.setAttribute("cx", (Math.cos(ang) * orbit).toFixed(2));
        el.setAttribute("cy", (Math.sin(ang) * orbit).toFixed(2));
        el.setAttribute("r", radius.toFixed(2));
      }

      if (!gone) {
        rafId = window.requestAnimationFrame(frame);
      }
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      gone = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(maxTimer);
      window.clearTimeout(liftTimer);
      window.clearTimeout(unmountTimer);
      window.removeEventListener("load", markLoaded);
      document.body.style.overflow = prevOverflow;
    };
  }, [motionEnabled]);

  if (!mounted || !motionEnabled) return null;

  const isDark = theme === "dark";
  const bgColor = isDark ? "#0C0C0E" : "#E9E9E6";
  const inkColor = isDark ? "#EDEDE8" : "#111111";
  const floodColor = isDark ? "#1C1814" : "#111111";

  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      data-testid="ink-splash-loader"
      className="fixed inset-0 z-[2000] overflow-hidden will-change-transform"
      style={{
        backgroundColor: bgColor,
        color: inkColor,
        transform: "translate3d(0, 0, 0)",
        transition: "transform 800ms cubic-bezier(0.7, 0, 0.2, 1)",
      }}
    >
      {/* GPU-accelerated seamless flood curtain disc */}
      <div
        ref={floodDiscRef}
        className="pointer-events-none absolute top-1/2 left-1/2 rounded-full will-change-transform"
        style={{
          width: "160vmax",
          height: "160vmax",
          backgroundColor: floodColor,
          opacity: 0,
          transform: "translate3d(-50%, -50%, 0) scale(0.04)",
        }}
      />

      {/* Top-left stacked brand matching Hero header position */}
      <p
        ref={nameRef}
        className="relative z-10 m-0 flex flex-col px-5 pt-5 text-[clamp(22px,2.3vw,32px)] leading-[1.1] font-normal tracking-[0.005em] uppercase transition-opacity duration-400 sm:px-10 sm:pt-8"
      >
        <span>IBRAHEEM</span>
        <span>SHAHEEN</span>
      </p>

      {/* Center merging 7-drop gooey ink / champagne glitter mass */}
      <svg
        ref={svgRef}
        viewBox="-100 -100 200 200"
        className="pointer-events-none absolute top-1/2 left-1/2 z-10 h-[min(70vmin,520px)] w-[min(70vmin,520px)] -translate-x-1/2 -translate-y-1/2 overflow-visible"
      >
        <defs>
          <filter id="ldGoo" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" />
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
          </filter>

          <filter id="ldGlitF" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" />
            <feColorMatrix
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feFlood floodColor="#221E19" result="base" />
            <feTurbulence
              type="fractalNoise"
              baseFrequency="1.4"
              numOctaves={1}
              seed={2}
              result="n"
            >
              <animate
                attributeName="seed"
                values="2;7;13;19;29;41"
                dur="0.7s"
                calcMode="discrete"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feColorMatrix
              in="n"
              values="0 0 0 0 .98  0 0 0 0 .88  0 0 0 0 .68  9 0 0 0 -5.3"
              result="dots"
            />
            <feComposite in="dots" in2="base" operator="over" />
            <feComposite in2="goo" operator="in" />
          </filter>
        </defs>

        <g filter={isDark ? "url(#ldGlitF)" : "url(#ldGoo)"}>
          {DROP_SEEDS.map((_, idx) => (
            <circle
              key={idx}
              ref={(el) => {
                circleRefs.current[idx] = el;
              }}
              cx={0}
              cy={0}
              r={0}
              fill={inkColor}
            />
          ))}
        </g>
      </svg>

      {/* Bottom-left giant crisp numerical counter */}
      <p
        ref={countRef}
        className="absolute bottom-[calc(clamp(14px,2.4vw,32px)+env(safe-area-inset-bottom))] left-5 z-10 m-0 text-[clamp(56px,11.5vw,210px)] leading-[0.82] font-light tracking-[-0.02em] tabular-nums transition-opacity duration-400 sm:left-10"
      >
        <span ref={numRef}>0</span>
      </p>

      {/* Bottom-right subtle mono caption */}
      <p
        ref={noteRef}
        className="absolute right-5 bottom-[calc(clamp(20px,3vw,40px)+env(safe-area-inset-bottom))] z-10 m-0 font-mono text-[11px] tracking-[0.14em] uppercase opacity-75 transition-opacity duration-400 sm:right-10"
      >
        {isDark ? "Stirring the champagne." : "Stirring the ink."}
      </p>
    </div>
  );
}
