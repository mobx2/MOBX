"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useExperience } from "@/components/ExperienceProvider";

const TRAIL_COUNT = 5;

function subscribeFinePointer(cb: () => void) {
  const mql = window.matchMedia("(hover: hover) and (pointer: fine)");
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
}

function getFinePointerSnapshot() {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export function InkCursor() {
  const { motionEnabled, theme } = useExperience();
  const finePointer = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    () => false
  );
  const enabled = finePointer && motionEnabled;
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);
  const dotsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const posRef = useRef(
    Array.from({ length: TRAIL_COUNT }, () => ({ x: -100, y: -100 }))
  );
  const targetRef = useRef({ x: -100, y: -100 });

  useEffect(() => {
    if (!enabled) return;

    let rafId = 0;

    const handleMove = (e: PointerEvent) => {
      targetRef.current.x = e.clientX;
      targetRef.current.y = e.clientY;
      setVisible(true);

      const el = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        el?.closest("a, button, input, textarea, [role='button']")
      );
      setHovering(isInteractive);
    };

    const handleLeave = () => setVisible(false);

    const tick = () => {
      const pts = posRef.current;
      pts[0].x += (targetRef.current.x - pts[0].x) * 0.34;
      pts[0].y += (targetRef.current.y - pts[0].y) * 0.34;

      for (let i = 1; i < TRAIL_COUNT; i++) {
        const ease = 0.28 - i * 0.03;
        pts[i].x += (pts[i - 1].x - pts[i].x) * ease;
        pts[i].y += (pts[i - 1].y - pts[i].y) * ease;
      }

      for (let i = 0; i < TRAIL_COUNT; i++) {
        const el = dotsRef.current[i];
        if (!el) continue;
        el.style.transform = `translate3d(${pts[i].x}px, ${pts[i].y}px, 0) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("pointerleave", handleLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("pointerleave", handleLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isDark = theme === "dark";
  const color = isDark ? "#E6C994" : "#111111";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9990] hidden md:block transition-opacity duration-300"
      style={{ opacity: visible ? 1 : 0 }}
    >
      <svg className="sr-only" aria-hidden="true">
        <defs>
          <filter id="mobx-cursor-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
          </filter>
        </defs>
      </svg>

      <div
        className="size-full"
        style={{
          filter: "url(#mobx-cursor-goo)",
          opacity: hovering ? 0.5 : 0.82,
          transition: "opacity 220ms ease",
        }}
      >
        {Array.from({ length: TRAIL_COUNT }).map((_, i) => {
          const base = i === 0 ? (hovering ? 24 : 13) : Math.max(5, 11 - i * 1.6);
          return (
            <span
              key={i}
              ref={(el) => {
                dotsRef.current[i] = el;
              }}
              className="fixed top-0 left-0 rounded-full transition-[width,height] duration-200"
              style={{
                width: `${base}px`,
                height: `${base}px`,
                backgroundColor: color,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
