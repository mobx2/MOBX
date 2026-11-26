"use client";

import { useEffect, useRef } from "react";
import { useExperience } from "@/components/ExperienceProvider";

interface InkDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  targetRadius: number;
  alpha: number;
  decay: number;
  wobblePhase: number;
  wobbleSpeed: number;
  ambient: boolean;
}

interface SparkleMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
}

interface InkPoolCanvasProps {
  id?: string;
  className?: string;
  ambientCount?: number;
}

export function InkPoolCanvas({
  id,
  className = "",
  ambientCount = 5,
}: InkPoolCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme, motionEnabled } = useExperience();
  const themeRef = useRef(theme);
  const motionRef = useRef(motionEnabled);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    motionRef.current = motionEnabled;
  }, [motionEnabled]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let isVisible = true;
    const drops: InkDrop[] = [];
    const sparkles: SparkleMote[] = [];

    const pointer = {
      x: -9999,
      y: -9999,
      px: -9999,
      py: -9999,
      vx: 0,
      vy: 0,
      active: false,
    };

    const seedAmbient = () => {
      drops.length = 0;
      const centers = [
        [0.24, 0.56, 68],
        [0.44, 0.43, 82],
        [0.64, 0.52, 74],
        [0.52, 0.64, 56],
        [0.74, 0.42, 52],
      ];
      for (let i = 0; i < ambientCount; i++) {
        const [cx, cy, r] = centers[i % centers.length];
        drops.push({
          x: width * cx + (Math.random() - 0.5) * 60,
          y: height * cy + (Math.random() - 0.5) * 50,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          radius: r * (width < 640 ? 0.65 : 1),
          targetRadius: r * (width < 640 ? 0.65 : 1),
          alpha: 0.92,
          decay: 0,
          wobblePhase: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.008 + Math.random() * 0.01,
          ambient: true,
        });
      }

      sparkles.length = 0;
      for (let i = 0; i < 36; i++) {
        sparkles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -0.1 - Math.random() * 0.2,
          size: 1.5 + Math.random() * 3,
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (drops.length === 0) {
        seedAmbient();
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const spawnDrop = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      targetRadius: number
    ) => {
      if (drops.length > 56) {
        const idx = drops.findIndex((d) => !d.ambient);
        if (idx !== -1) drops.splice(idx, 1);
      }
      drops.push({
        x,
        y,
        vx,
        vy,
        radius: targetRadius * 0.25,
        targetRadius,
        alpha: 0.9,
        decay: 0.0042 + Math.random() * 0.0025,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.02 + Math.random() * 0.02,
        ambient: false,
      });
    };

    const parentEl = canvas.parentElement;

    const handlePointerMove = (e: PointerEvent) => {
      if (!motionRef.current || !parentEl) return;
      const rect = parentEl.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        pointer.active = false;
        return;
      }
      pointer.vx = pointer.active ? x - pointer.x : 0;
      pointer.vy = pointer.active ? y - pointer.y : 0;
      pointer.px = pointer.x;
      pointer.py = pointer.y;
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;

      const speed = Math.hypot(pointer.vx, pointer.vy);
      if (speed > 4) {
        spawnDrop(
          x + (Math.random() - 0.5) * 10,
          y + (Math.random() - 0.5) * 10,
          pointer.vx * 0.14,
          pointer.vy * 0.14,
          Math.min(54, 18 + speed * 0.7)
        );
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!motionRef.current || !parentEl) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest("a, button, input, textarea")) return;
      const rect = parentEl.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

      // Drop a cluster of 3 organic ink droplets on click
      spawnDrop(x, y, 0, 0, 58 + Math.random() * 28);
      for (let i = 0; i < 3; i++) {
        const a = (Math.PI * 2 * i) / 3 + Math.random();
        spawnDrop(
          x + Math.cos(a) * 18,
          y + Math.sin(a) * 18,
          Math.cos(a) * 1.4,
          Math.sin(a) * 1.4,
          26 + Math.random() * 18
        );
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    parentEl?.addEventListener("pointerdown", handlePointerDown, { passive: true });

    let time = 0;

    const drawStaticFrame = () => {
      const dark = themeRef.current === "dark";
      ctx.clearRect(0, 0, width, height);

      for (const d of drops) {
        if (!d.ambient) continue;
        const grad = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.radius * 1.75);
        if (dark) {
          grad.addColorStop(0, "rgba(230, 201, 148, 0.24)");
          grad.addColorStop(0.55, "rgba(207, 168, 118, 0.10)");
          grad.addColorStop(1, "rgba(207, 168, 118, 0)");
        } else {
          grad.addColorStop(0, "rgba(14, 14, 16, 0.78)");
          grad.addColorStop(0.52, "rgba(28, 30, 38, 0.34)");
          grad.addColorStop(1, "rgba(28, 30, 38, 0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.radius * 1.75, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const render = () => {
      rafId = requestAnimationFrame(render);
      if (!isVisible) return;

      if (!motionRef.current) {
        drawStaticFrame();
        return;
      }

      time += 0.016;
      const dark = themeRef.current === "dark";
      ctx.clearRect(0, 0, width, height);

      // Update & draw ink drops with soft watercolor edge + dense core
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.wobblePhase += d.wobbleSpeed;

        // Subtle organic drift for ambient blobs
        if (d.ambient) {
          d.vx += Math.cos(time * 0.65 + i * 1.9) * 0.015;
          d.vy += Math.sin(time * 0.55 + i * 2.3) * 0.015;

          // Keep ambient blobs gently inside central composition
          const cx = width * 0.5;
          const cy = height * 0.52;
          d.vx += (cx - d.x) * 0.00018;
          d.vy += (cy - d.y) * 0.00024;
        } else {
          d.radius += (d.targetRadius - d.radius) * 0.08;
          d.alpha -= d.decay;
          if (d.alpha <= 0.01) {
            drops.splice(i, 1);
            continue;
          }
        }

        // Pointer stir physics
        if (pointer.active) {
          const dx = d.x - pointer.x;
          const dy = d.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          const influence = d.radius * 2.4 + 90;
          if (dist < influence && dist > 1) {
            const force = (1 - dist / influence) * 0.45;
            d.vx += pointer.vx * force * 0.18 + (dx / dist) * force * 0.55;
            d.vy += pointer.vy * force * 0.18 + (dy / dist) * force * 0.55;
          }
        }

        d.x += d.vx;
        d.y += d.vy;
        d.vx *= 0.945;
        d.vy *= 0.945;

        // Draw organic calligraphic curved ink wisp (not a plain sphere)
        const speed = Math.hypot(d.vx, d.vy);
        const angle = d.ambient
          ? Math.atan2(d.vy, d.vx) + Math.sin(d.wobblePhase) * 0.45
          : Math.atan2(d.vy, d.vx);
        const stretch = d.ambient
          ? 1.65 + Math.sin(d.wobblePhase * 0.8) * 0.35
          : 1.35 + Math.min(1.1, speed * 0.14);
        const squash = 1 / Math.sqrt(stretch) * 0.72;
        const rOuter = d.radius * (1.45 + Math.sin(d.wobblePhase) * 0.14);

        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(angle);
        ctx.scale(stretch, squash);

        // Soft diffused sumi watercolor edge + dense obsidian/gold heart
        const halo = ctx.createRadialGradient(
          rOuter * 0.14,
          -rOuter * 0.08,
          d.radius * 0.08,
          0,
          0,
          rOuter
        );
        if (dark) {
          halo.addColorStop(0, `rgba(246, 224, 178, ${0.42 * d.alpha})`);
          halo.addColorStop(0.38, `rgba(207, 168, 118, ${0.19 * d.alpha})`);
          halo.addColorStop(0.72, `rgba(166, 128, 78, ${0.06 * d.alpha})`);
          halo.addColorStop(1, "rgba(166, 128, 78, 0)");
        } else {
          halo.addColorStop(0, `rgba(10, 10, 14, ${0.95 * d.alpha})`);
          halo.addColorStop(0.36, `rgba(22, 26, 38, ${0.58 * d.alpha})`);
          halo.addColorStop(0.68, `rgba(48, 56, 74, ${0.16 * d.alpha})`);
          halo.addColorStop(1, "rgba(48, 56, 74, 0)");
        }

        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.ellipse(0, 0, rOuter, rOuter * 0.78, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Champagne gold sparkles in Dark mode
      if (dark) {
        for (const s of sparkles) {
          s.phase += 0.03;
          s.x += s.vx;
          s.y += s.vy;
          if (s.y < -10) {
            s.y = height + 10;
            s.x = Math.random() * width;
          }
          if (s.x < -10) s.x = width + 10;
          if (s.x > width + 10) s.x = -10;

          const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(s.phase));
          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.fillStyle = `rgba(245, 223, 178, ${twinkle * 0.75})`;
          ctx.beginPath();
          // 4-point sparkle diamond
          const r = s.size;
          ctx.moveTo(0, -r * 1.4);
          ctx.quadraticCurveTo(0, 0, r * 1.4, 0);
          ctx.quadraticCurveTo(0, 0, 0, r * 1.4);
          ctx.quadraticCurveTo(0, 0, -r * 1.4, 0);
          ctx.quadraticCurveTo(0, 0, 0, -r * 1.4);
          ctx.fill();
          ctx.restore();
        }
      }

      pointer.vx *= 0.8;
      pointer.vy *= 0.8;
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      parentEl?.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [ambientCount]);

  return (
    <canvas
      id={id}
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 size-full ${className}`}
    />
  );
}
