"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { RotateCcwIcon, SparklesIcon } from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";

export function DarkroomPortrait() {
  const { theme, motionEnabled } = useExperience();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [developed, setDeveloped] = useState(false);

  const resetTray = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);

    // Fill veil matching current paper / dark theme
    ctx.fillStyle = theme === "dark" ? "#111115" : "#E4E4E0";
    ctx.fillRect(0, 0, w, h);

    // Punch 3 organic darkroom peepholes so portrait peeks through like vandanar.design
    ctx.globalCompositeOperation = "destination-out";
    const peeks = [
      { x: w * 0.5, y: h * 0.28, r: w * 0.16 },
      { x: w * 0.44, y: h * 0.52, r: w * 0.14 },
      { x: w * 0.56, y: h * 0.64, r: w * 0.13 },
    ];
    for (const p of peeks) {
      const grad = ctx.createRadialGradient(p.x, p.y, p.r * 0.15, p.x, p.y, p.r);
      grad.addColorStop(0, "rgba(0,0,0,0.96)");
      grad.addColorStop(0.65, "rgba(0,0,0,0.55)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    setDeveloped(false);
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(320, Math.round(rect.width * 1.5));
    canvas.height = Math.max(380, Math.round(rect.height * 1.5));
    resetTray();
  }, [resetTray]);

  const stirAt = (clientX: number, clientY: number, radiusScale = 1) => {
    if (!motionEnabled || developed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const r = canvas.width * 0.16 * radiusScale;

    ctx.globalCompositeOperation = "destination-out";
    const grad = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
    grad.addColorStop(0, "rgba(0,0,0,0.95)");
    grad.addColorStop(0.55, "rgba(0,0,0,0.45)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };

  return (
    <figure className="flex w-full max-w-[440px] flex-col gap-3">
      <div
        onPointerMove={(e) => stirAt(e.clientX, e.clientY, 1)}
        onPointerDown={(e) => stirAt(e.clientX, e.clientY, 1.45)}
        className="relative aspect-[4/4.6] w-full overflow-hidden rounded-2xl border border-border bg-card shadow-[0_24px_60px_-28px_rgba(0,0,0,0.28)] select-none"
        style={{
          background:
            theme === "dark"
              ? "radial-gradient(ellipse at 50% 32%, #24211D 0%, #111115 76%)"
              : "radial-gradient(ellipse at 50% 32%, #F5F4F0 0%, #DFDFDA 78%)",
        }}
      >
        <Image
          src="/ibraheem.png"
          alt="Illustrated portrait of Ibraheem Shaheen (MOBX)"
          width={1152}
          height={928}
          loading="lazy"
          className="absolute inset-0 size-full object-contain object-bottom px-4 pt-6"
        />

        {/* Interactive darkroom developing veil */}
        {motionEnabled ? (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 size-full cursor-crosshair transition-opacity duration-700"
            style={{ opacity: developed ? 0 : 1, pointerEvents: developed ? "none" : "auto" }}
          />
        ) : null}
      </div>

      <figcaption className="flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="font-mono text-[11px] tracking-[0.1em] text-muted-foreground">
          {motionEnabled && !developed
            ? "Stir the tray to develop. Tap to drop ink."
            : "MOBX · Ibraheem Shaheen"}
        </span>

        {motionEnabled ? (
          <div className="flex items-center gap-2">
            {!developed ? (
              <button
                type="button"
                onClick={() => setDeveloped(true)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-foreground uppercase transition-colors hover:bg-muted"
              >
                <SparklesIcon className="size-3" aria-hidden="true" />
                <span>Develop all</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={resetTray}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase transition-colors hover:bg-muted hover:text-foreground"
              >
                <RotateCcwIcon className="size-3" aria-hidden="true" />
                <span>Reset tray</span>
              </button>
            )}
          </div>
        ) : null}
      </figcaption>
    </figure>
  );
}
