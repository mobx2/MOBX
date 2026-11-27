"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useExperience } from "@/components/ExperienceProvider";

const DROP_COUNT = 7;
const CLICK_SELECTOR = "a, button, [role='button'], label, summary, select";
const TEXT_SELECTOR = "input, textarea, [contenteditable='true']";

function subscribeFinePointer(cb: () => void) {
  const mql = window.matchMedia("(hover: hover) and (pointer: fine)");
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
}

function getFinePointerSnapshot() {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export function InkCursor() {
  const { motionEnabled } = useExperience();
  const finePointer = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    () => false
  );
  const svgRef = useRef<SVGSVGElement>(null);
  const circlesRef = useRef<(SVGCircleElement | null)[]>([]);
  const motionRef = useRef(motionEnabled);

  useEffect(() => {
    motionRef.current = motionEnabled;
  }, [motionEnabled]);

  useEffect(() => {
    if (!finePointer) return;
    const svg = svgRef.current;
    if (!svg) return;

    const root = document.documentElement;
    root.classList.add("ink-cur");

    const drops = Array.from({ length: DROP_COUNT }, (_, i) => ({
      x: -100,
      y: -100,
      base: 9 - i * 1.05,
    }));

    let mx = -100;
    let my = -100;
    let big = 0;
    let bigT = 0;
    let press = 0;
    let rafId = 0;
    let seen = false;

    const tick = () => {
      rafId = 0;
      const calm = !motionRef.current;
      let moving = false;

      big += (bigT - big) * 0.18;
      press *= 0.86;
      if (Math.abs(bigT - big) > 0.005 || press > 0.01) {
        moving = true;
      }

      for (let i = 0; i < DROP_COUNT; i++) {
        const d = drops[i];
        const tx = i === 0 ? mx : drops[i - 1].x;
        const ty = i === 0 ? my : drops[i - 1].y;
        const k = calm ? 1 : i === 0 ? 0.5 : 0.42;

        d.x += (tx - d.x) * k;
        d.y += (ty - d.y) * k;

        if (Math.hypot(tx - d.x, ty - d.y) > 0.25) {
          moving = true;
        }

        const el = circlesRef.current[i];
        if (!el) continue;

        // Swell smoothly over clickable targets & splash softly on mouse press
        const scale =
          1 +
          big * (i === 0 ? 1.15 : 0.45) +
          press * (i === 0 ? 0.7 : 0.35 - i * 0.03);
        const radius = Math.max(0, d.base * scale);

        el.setAttribute("cx", d.x.toFixed(1));
        el.setAttribute("cy", d.y.toFixed(1));
        el.setAttribute("r", radius.toFixed(2));
      }

      if (moving) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const kick = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      mx = e.clientX;
      my = e.clientY;
      if (!seen) {
        seen = true;
        for (const d of drops) {
          d.x = mx;
          d.y = my;
        }
      }

      const target = e.target as HTMLElement | null;
      if (target?.closest) {
        if (target.closest(TEXT_SELECTOR)) {
          svg.style.opacity = "0";
          return;
        }
        bigT = target.closest(CLICK_SELECTOR) ? 1 : 0;
      }
      svg.style.opacity = "1";
      kick();
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      press = 1;
      kick();
    };

    const onLeave = () => {
      svg.style.opacity = "0";
    };

    const onEnter = () => {
      if (seen) svg.style.opacity = "1";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);
    window.addEventListener("blur", onLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      root.classList.remove("ink-cur");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
      window.removeEventListener("blur", onLeave);
    };
  }, [finePointer]);

  if (!finePointer) return null;

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[10000] h-screen w-screen opacity-0 transition-opacity duration-300"
      style={{ mixBlendMode: "difference" }}
    >
      <defs>
        <filter id="mobx-ink-goo" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8"
          />
        </filter>
      </defs>
      <g filter="url(#mobx-ink-goo)" fill="#ffffff">
        {Array.from({ length: DROP_COUNT }).map((_, i) => (
          <circle
            key={i}
            ref={(el) => {
              circlesRef.current[i] = el;
            }}
            cx="-100"
            cy="-100"
            r="0"
          />
        ))}
      </g>
    </svg>
  );
}
