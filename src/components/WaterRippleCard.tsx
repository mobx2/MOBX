"use client";

import { useEffect, useRef, useState } from "react";
import { useExperience } from "@/components/ExperienceProvider";

interface WaterRippleCardProps {
  src: string;
  alt: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  ariaLabel: string;
  badgeText?: string;
}

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  v_uv.y = 1.0 - v_uv.y;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision mediump float;
uniform sampler2D u_tex;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_hover;
uniform vec2 u_ripples[6];
uniform float u_rippleTimes[6];
varying vec2 v_uv;

void main() {
  vec2 uv = v_uv;
  vec2 disp = vec2(0.0);

  // Continuous, always-alive subtle water current waves (even before hover)
  float flowA = sin(uv.x * 11.0 + u_time * 1.45 + cos(uv.y * 7.0 - u_time * 0.9));
  float flowB = cos(uv.y * 10.0 - u_time * 1.25 + sin(uv.x * 8.0 + u_time * 0.8));
  disp += vec2(flowA, flowB) * 0.0026;

  // Mouse steers and redirects the live water waves
  if (u_hover > 0.001) {
    vec2 dMouse = uv - u_mouse;
    float distM = length(dMouse);
    float ring = sin(distM * 36.0 - u_time * 6.5) * exp(-distM * 4.8);
    disp += normalize(dMouse + 0.0001) * ring * 0.012 * u_hover;
  }

  // Interactive cursor trail ripples
  for (int i = 0; i < 6; i++) {
    float age = u_time - u_rippleTimes[i];
    if (age > 0.0 && age < 2.2) {
      vec2 d = uv - u_ripples[i];
      float dist = length(d);
      float radius = age * 0.42;
      float wave = sin((dist - radius) * 44.0) * exp(-abs(dist - radius) * 14.0) * (1.0 - age / 2.2);
      disp += normalize(d + 0.0001) * wave * 0.014;
    }
  }

  vec2 sampleUv = clamp(uv + disp, 0.002, 0.998);
  // Very subtle chromatic split on strong displacement
  float split = length(disp) * 0.55;
  float r = texture2D(u_tex, clamp(sampleUv + vec2(split, 0.0), 0.002, 0.998)).r;
  float g = texture2D(u_tex, sampleUv).g;
  float b = texture2D(u_tex, clamp(sampleUv - vec2(split, 0.0), 0.002, 0.998)).b;

  gl_FragColor = vec4(r, g, b, 1.0);
}
`;

export function WaterRippleCard({
  src,
  alt,
  onClick,
  ariaLabel,
  badgeText,
}: WaterRippleCardProps) {
  const { motionEnabled } = useExperience();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [glReadySrc, setGlReadySrc] = useState<string | null>(null);
  const glReady = motionEnabled && glReadySrc === src;

  const mouseRef = useRef({ x: 0.5, y: 0.5, hover: 0, targetHover: 0 });
  const ripplesRef = useRef<{ pts: number[]; times: number[]; cursor: number; lastSpawn: number }>({
    pts: new Array(12).fill(-10),
    times: new Array(6).fill(-10),
    cursor: 0,
    lastSpawn: 0,
  });
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!motionEnabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: true,
      premultipliedAlpha: false,
    });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const locPos = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, "u_time");
    const uMouse = gl.getUniformLocation(prog, "u_mouse");
    const uHover = gl.getUniformLocation(prog, "u_hover");
    const uRipples = gl.getUniformLocation(prog, "u_ripples");
    const uRippleTimes = gl.getUniformLocation(prog, "u_rippleTimes");

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let cancelled = false;
    let rafId = 0;
    let texLoaded = false;

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      texLoaded = true;
      setGlReadySrc(src);
    };
    img.src = src;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    startTimeRef.current = performance.now();

    const render = () => {
      rafId = requestAnimationFrame(render);
      if (!texLoaded) return;
      const t = (performance.now() - startTimeRef.current) / 1000;
      const m = mouseRef.current;
      m.hover += (m.targetHover - m.hover) * 0.08;

      gl.uniform1f(uTime, t);
      gl.uniform2f(uMouse, m.x, m.y);
      gl.uniform1f(uHover, m.hover);
      gl.uniform2fv(uRipples, ripplesRef.current.pts);
      gl.uniform1fv(uRippleTimes, ripplesRef.current.times);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [src, motionEnabled]);

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseRef.current.x = x;
    mouseRef.current.y = y;
    mouseRef.current.targetHover = 1;

    const nowSec = (performance.now() - startTimeRef.current) / 1000;
    const r = ripplesRef.current;
    if (nowSec - r.lastSpawn > 0.14) {
      r.lastSpawn = nowSec;
      const idx = r.cursor % 6;
      r.pts[idx * 2] = x;
      r.pts[idx * 2 + 1] = y;
      r.times[idx] = nowSec;
      r.cursor++;
    }
  };

  const handlePointerLeave = () => {
    mouseRef.current.targetHover = 0;
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <button
        type="button"
        onClick={onClick}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        aria-label={ariaLabel}
        className="group relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-2xl border border-border bg-card shadow-[0_26px_65px_-28px_rgba(0,0,0,0.28)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      >
        {/* Crisp HTML img fallback / base layer */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="size-full object-cover object-top"
        />

        {/* Interactive WebGL water-ripple overlay */}
        {motionEnabled ? (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full transition-opacity duration-300"
            style={{ opacity: glReady ? 1 : 0 }}
          />
        ) : null}

        {badgeText ? (
          <span className="pointer-events-none absolute right-3.5 bottom-3.5 rounded-full border border-white/20 bg-black/70 px-3 py-1 font-mono text-[11px] tracking-[0.12em] text-white uppercase backdrop-blur-md">
            {badgeText}
          </span>
        ) : null}
      </button>

      <p className="text-right font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
        {motionEnabled
          ? "Move over the picture to stir the water · click to inspect"
          : "Click picture to open full gallery"}
      </p>
    </div>
  );
}
