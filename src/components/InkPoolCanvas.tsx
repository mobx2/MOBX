"use client";

import { useEffect, useRef } from "react";
import { useExperience } from "@/components/ExperienceProvider";

interface InkPoolCanvasProps {
  id?: string;
  className?: string;
}

const TRI_VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Pass 1: Smooth, laminar curl-noise ink-in-water advection + soft diffusion + mouse stir
const ADVECT_FRAG = `
precision highp float;
varying vec2 vUv;

uniform sampler2D uPrev;
uniform vec2 uRes;
uniform float uTime;
uniform float uAspect;
uniform float uDecay;
uniform vec4 uMouse;       // xy = pos (0..1), z = ink amount, w = radius
uniform vec2 uMouseVel;    // normalized mouse velocity
uniform vec4 uDrops[4];    // xy = pos, z = amount, w = radius
uniform vec4 uDropVel[4];  // xy = velocity

// Smooth 2D value noise for laminar water currents (no jagged turbulence)
vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
        dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
    mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
        dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
    u.y
  );
}

// Single smooth harmonic curl field -> silky, ultra-fast divergence-free S-curves
float potential(vec2 p, float t) {
  return gnoise(p * 1.55 + vec2(t * 0.06, -t * 0.045))
       + 0.35 * sin(p.x * 2.1 + t * 0.14) * cos(p.y * 1.9 - t * 0.11);
}

vec2 curlFlow(vec2 uv, float t) {
  vec2 p = vec2(uv.x * uAspect, uv.y);
  float e = 0.025;
  float pL = potential(p - vec2(e, 0.0), t);
  float pR = potential(p + vec2(e, 0.0), t);
  float pB = potential(p - vec2(0.0, e), t);
  float pT = potential(p + vec2(0.0, e), t);
  vec2 curl = vec2(pT - pB, -(pR - pL)) / (2.0 * e);
  // Smooth laminar water drift that stretches drops into sweeping S-curve ribbons
  return vec2(curl.x / uAspect, curl.y) * 0.0036;
}

void main() {
  vec2 uv = vUv;
  vec2 flow = curlFlow(uv, uTime);

  // Mouse bends & pushes the live water field smoothly
  vec2 md = uv - uMouse.xy;
  vec2 mdA = vec2(md.x * uAspect, md.y);
  float mDist = length(mdA);
  float mInfluence = exp(-mDist * mDist / max(0.0004, uMouse.w * uMouse.w * 12.0));
  flow += uMouseVel * mInfluence * 0.72;

  // Slight swirl around pointer while moving
  float mSpeed = length(uMouseVel);
  if (mSpeed > 0.0002) {
    vec2 tangent = vec2(-mdA.y, mdA.x) / (mDist + 0.03);
    flow += vec2(tangent.x / uAspect, tangent.y) * mInfluence * mSpeed * 0.25;
  }

  // Drop momentum
  for (int i = 0; i < 4; i++) {
    vec4 d = uDrops[i];
    if (d.z > 0.0005) {
      vec2 dd = uv - d.xy;
      vec2 ddA = vec2(dd.x * uAspect, dd.y);
      float w = exp(-dot(ddA, ddA) / max(0.0004, d.w * d.w * 8.0));
      flow += uDropVel[i].xy * w * 0.45;
    }
  }

  // Backtrace sample with gentle watercolor diffusion
  vec2 prevUv = uv - flow;
  vec2 px = 1.0 / uRes;
  float c  = texture2D(uPrev, prevUv).r;
  float cL = texture2D(uPrev, prevUv - vec2(px.x, 0.0)).r;
  float cR = texture2D(uPrev, prevUv + vec2(px.x, 0.0)).r;
  float cT = texture2D(uPrev, prevUv + vec2(0.0, px.y)).r;
  float cB = texture2D(uPrev, prevUv - vec2(0.0, px.y)).r;

  // Ultra-minimal diffusion keeps ribbons crisp and marbled like sumi ink in water
  float ink = (c * 0.96 + (cL + cR + cT + cB) * 0.01) * uDecay;

  // Soft edge fade so ink glides peacefully off screen edges instead of piling up
  float edgeMask = smoothstep(0.0, 0.04, uv.x) * smoothstep(1.0, 0.96, uv.x)
                 * smoothstep(0.0, 0.04, uv.y) * smoothstep(1.0, 0.96, uv.y);
  ink *= mix(0.94, 1.0, edgeMask);

  // Subtle ink injection from pointer stir
  if (uMouse.z > 0.0001) {
    float addM = exp(-dot(mdA, mdA) / max(0.00015, uMouse.w * uMouse.w)) * uMouse.z;
    ink += addM;
  }

  // Delicate ink drops
  for (int i = 0; i < 4; i++) {
    vec4 d = uDrops[i];
    if (d.z > 0.0001) {
      vec2 dd = uv - d.xy;
      vec2 ddA = vec2(dd.x * uAspect, dd.y);
      float addD = exp(-dot(ddA, ddA) / max(0.0002, d.w * d.w)) * d.z;
      ink += addD;
    }
  }

  ink = clamp(ink, 0.0, 1.4);
  gl_FragColor = vec4(ink, ink, ink, 1.0);
}
`;

// Pass 2: Airy, delicate sumi-ink & paper (or obsidian & champagne gold) display shader
const DISPLAY_FRAG = `
precision highp float;
varying vec2 vUv;

uniform sampler2D uInk;
uniform vec2 uRes;
uniform float uDark;
uniform float uTime;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 px = 1.0 / uRes;
  float ink = texture2D(uInk, vUv).r;

  // Subtle ink-edge refraction gradient for silky marbled ribbon edges
  float gx = texture2D(uInk, vUv + vec2(px.x * 2.0, 0.0)).r - texture2D(uInk, vUv - vec2(px.x * 2.0, 0.0)).r;
  float gy = texture2D(uInk, vUv + vec2(0.0, px.y * 2.0)).r - texture2D(uInk, vUv - vec2(0.0, px.y * 2.0)).r;
  float edge = clamp(length(vec2(gx, gy)) * 3.2, 0.0, 0.55);

  // Goldilocks marbled curve: ~80% clean warm paper, ~20% crisp silky ink ribbons!
  float mist = smoothstep(0.02, 0.25, ink) * 0.48;
  float ribbon = smoothstep(0.11, 0.48, ink) * 0.78;
  float core = smoothstep(0.36, 0.82, ink);

  if (uDark > 0.5) {
    vec3 bg = vec3(0.047, 0.047, 0.055);
    vec3 softAmber = vec3(0.30, 0.24, 0.15);
    vec3 gold = vec3(0.92, 0.80, 0.56);

    vec3 col = mix(bg, softAmber, mist * 0.9);
    col = mix(col, gold, clamp(ribbon * 0.55 + edge * 0.35 + core * 0.45, 0.0, 0.88));

    // Delicate twinkling champagne stars
    vec2 grid = floor(vUv * vec2(58.0, 34.0));
    vec2 gv = fract(vUv * vec2(58.0, 34.0)) - 0.5;
    float rnd = hash21(grid);
    if (rnd > 0.968) {
      float tw = 0.25 + 0.75 * sin(uTime * 1.7 + rnd * 90.0);
      float star = smoothstep(0.09, 0.0, length(gv));
      col += vec3(0.97, 0.88, 0.70) * star * tw * 0.72;
    }

    gl_FragColor = vec4(col, 1.0);
  } else {
    // Clean warm archival paper #E9E9E6 with airy cool-slate wisps & thin sumi veins
    vec3 paper = vec3(0.9137, 0.9137, 0.9020);
    vec3 watercolor = vec3(0.76, 0.775, 0.80);
    vec3 slateRibbon = vec3(0.42, 0.45, 0.52);
    vec3 sumiCore = vec3(0.06, 0.065, 0.085);

    vec3 col = mix(paper, watercolor, mist);
    col = mix(col, slateRibbon, clamp(ribbon * 0.65 + edge * 0.55, 0.0, 0.78));
    col = mix(col, sumiCore, core * 0.92);

    gl_FragColor = vec4(col, 1.0);
  }
}
`;

interface Target {
  tex: WebGLTexture;
  fb: WebGLFramebuffer;
}

interface Drop {
  x: number;
  y: number;
  amt: number;
  vx: number;
  vy: number;
  life: number;
}

export function InkPoolCanvas({ id, className = "" }: InkPoolCanvasProps) {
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
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    const attrs: WebGLContextAttributes = {
      alpha: false,
      depth: false,
      stencil: false,
      antialias: false,
      preserveDrawingBuffer: false,
    };

    const gl2 = canvas.getContext("webgl2", attrs);
    const isWebGL2 = Boolean(gl2);
    const gl = (gl2 || canvas.getContext("webgl", attrs)) as
      | WebGL2RenderingContext
      | WebGLRenderingContext
      | null;
    if (!gl) return;

    let texType: number = gl.UNSIGNED_BYTE;
    let internalFmt: number = gl.RGBA;
    let linear = true;

    if (isWebGL2) {
      const g2 = gl as WebGL2RenderingContext;
      if (g2.getExtension("EXT_color_buffer_float")) {
        texType = g2.HALF_FLOAT;
        internalFmt = g2.RGBA16F;
        linear = Boolean(g2.getExtension("OES_texture_float_linear"));
      }
    } else {
      const ext = gl.getExtension("OES_texture_half_float");
      if (ext) {
        texType = ext.HALF_FLOAT_OES;
        linear = Boolean(gl.getExtension("OES_texture_half_float_linear"));
      }
    }

    const filter = linear ? gl.LINEAR : gl.NEAREST;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const link = (fragSrc: string) => {
      const vs = compile(gl.VERTEX_SHADER, TRI_VERT);
      const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
      if (!vs || !fs) return null;
      const p = gl.createProgram();
      if (!p) return null;
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        gl.deleteProgram(p);
        return null;
      }
      const u: Record<string, WebGLUniformLocation | null> = {};
      const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i++) {
        const info = gl.getActiveUniform(p, i);
        if (info) {
          const key = info.name.replace(/\[0\]$/, "");
          u[key] = gl.getUniformLocation(p, info.name);
        }
      }
      return { p, u };
    };

    const advect = link(ADVECT_FRAG);
    const display = link(DISPLAY_FRAG);
    if (!advect || !display) return;

    // Single full-screen triangle (fastest possible WebGL geometry)
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const makeTarget = (w: number, h: number): Target => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, internalFmt, w, h, 0, gl.RGBA, texType, null);

      const fb = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { tex, fb };
    };

    let W = 2;
    let H = 2;
    let simW = 2;
    let simH = 2;
    let A: Target | null = null;
    let B: Target | null = null;

    const buildTargets = () => {
      const r = host.getBoundingClientRect();
      W = Math.max(2, Math.round(r.width));
      H = Math.max(2, Math.round(r.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);

      // Crisp 0.35x sim res (max 480x320) with linear upscaling = silky ribbons at <0.2ms/frame
      simW = Math.max(2, Math.min(480, Math.floor(W * 0.35)));
      simH = Math.max(2, Math.min(320, Math.floor(H * 0.35)));

      if (A) {
        gl.deleteTexture(A.tex);
        gl.deleteFramebuffer(A.fb);
      }
      if (B) {
        gl.deleteTexture(B.tex);
        gl.deleteFramebuffer(B.fb);
      }
      A = makeTarget(simW, simH);
      B = makeTarget(simW, simH);
    };

    buildTargets();

    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    let drops: Drop[] = [];
    const mouse = { x: -1, y: -1, px: -1, py: -1, inside: false, down: false };
    let simTime = 0;
    let lastTouch = -10;
    let nextAutoDrop = 4.0;

    const addDrop = (x: number, y: number, amt: number, vx?: number, vy?: number) => {
      drops.push({
        x,
        y,
        amt,
        vx: vx ?? rand(-0.003, 0.003),
        vy: vy ?? rand(-0.004, 0.002),
        life: 1,
      });
      if (drops.length > 4) drops.shift();
    };

    const DV = new Float32Array(16);
    const DVEL = new Float32Array(16);

    const step = (allowAuto: boolean) => {
      if (!A || !B) return;
      simTime += 1 / 60;

      // Only add a gentle organic drift drop if user hasn't touched the pool for >3.5s
      if (allowAuto && simTime > nextAutoDrop) {
        nextAutoDrop = simTime + rand(3.4, 5.2);
        if (simTime - lastTouch > 3.5) {
          addDrop(rand(0.16, 0.84), rand(0.18, 0.82), rand(0.45, 0.72));
        }
      }

      let mvx = 0;
      let mvy = 0;
      let mAmount = 0;
      const mRadius = mouse.down ? 0.032 : 0.016;

      if (mouse.inside && mouse.px >= 0) {
        mvx = (mouse.x - mouse.px) / W;
        mvy = -(mouse.y - mouse.py) / H;
        const speed = Math.hypot(mvx, mvy);
        mAmount = mouse.down ? 0.14 : 0.065 * Math.min(1, speed * 42);
      }
      mouse.px = mouse.x;
      mouse.py = mouse.y;

      for (let i = 0; i < 4; i++) {
        const d = drops[i];
        if (d) {
          d.life -= 0.014;
          d.x += d.vx * 0.5;
          d.y += d.vy * 0.5;
          // Smooth sine bell-curve envelope (0 -> peak -> 0) so drops glide in softly with ZERO jump/pop!
          const env = Math.sin(Math.max(0, Math.min(1, d.life)) * Math.PI);
          DV.set(
            [d.x, d.y, env * d.amt * 0.16, 0.022 + (1 - d.life) * 0.024],
            i * 4
          );
          DVEL.set([d.vx, d.vy, 0, 0], i * 4);
        } else {
          DV.set([0, 0, 0, 0.01], i * 4);
          DVEL.set([0, 0, 0, 0], i * 4);
        }
      }
      drops = drops.filter((d) => d.life > 0);

      gl.bindFramebuffer(gl.FRAMEBUFFER, B.fb);
      gl.viewport(0, 0, simW, simH);
      gl.useProgram(advect.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, A.tex);
      gl.uniform1i(advect.u.uPrev, 0);
      gl.uniform2f(advect.u.uRes, simW, simH);
      gl.uniform1f(advect.u.uTime, simTime);
      gl.uniform1f(advect.u.uAspect, W / H);
      gl.uniform1f(advect.u.uDecay, texType === gl.UNSIGNED_BYTE ? 0.994 : 0.9978);
      gl.uniform4f(
        advect.u.uMouse,
        mouse.inside ? mouse.x / W : -2,
        mouse.inside ? 1 - mouse.y / H : -2,
        mAmount,
        mRadius
      );
      gl.uniform2f(
        advect.u.uMouseVel,
        Math.max(-0.028, Math.min(0.028, mvx)) * 0.95,
        Math.max(-0.028, Math.min(0.028, mvy)) * 0.95
      );
      gl.uniform4fv(advect.u.uDrops, DV);
      gl.uniform4fv(advect.u.uDropVel, DVEL);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      const tmp = A;
      A = B;
      B = tmp;
    };

    const draw = () => {
      if (!A) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(display.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, A.tex);
      gl.uniform1i(display.u.uInk, 0);
      gl.uniform2f(display.u.uRes, canvas.width, canvas.height);
      gl.uniform1f(display.u.uDark, themeRef.current === "dark" ? 1.0 : 0.0);
      gl.uniform1f(display.u.uTime, simTime);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // Seed 3 balanced initial drops & pre-flow smoothly into curling ribbons
    addDrop(0.32, 0.62, 0.90, 0.005, -0.0035);
    addDrop(0.66, 0.42, 0.84, -0.0045, 0.004);
    addDrop(0.48, 0.28, 0.72, 0.0035, 0.004);
    for (let i = 0; i < 52; i++) {
      step(false);
    }
    draw();

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !motionRef.current) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      mouse.inside = x > 0 && y > 0 && x < r.width && y < r.height;
      if (!mouse.inside || mouse.px < 0) {
        mouse.px = x;
        mouse.py = y;
      }
      mouse.x = x;
      mouse.y = y;
      if (mouse.inside) lastTouch = simTime;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!motionRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest("a, button, input, textarea")) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) return;
      lastTouch = simTime;
      if (e.pointerType !== "touch") mouse.down = true;
      addDrop(x / W, 1 - y / H, 0.95, 0, 0);
    };

    const onPointerUp = () => {
      mouse.down = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    host.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(host);

    let lastW = W;
    let lastH = H;
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const r = host.getBoundingClientRect();
        if (Math.round(r.width) === lastW && Math.abs(r.height - lastH) < 140) {
          return;
        }
        buildTargets();
        lastW = W;
        lastH = H;
        addDrop(0.4, 0.55, 0.8, 0.003, -0.002);
        addDrop(0.62, 0.44, 0.65, -0.003, 0.002);
        for (let i = 0; i < 45; i++) step(false);
        draw();
      }, 150);
    };
    window.addEventListener("resize", onResize, { passive: true });

    let rafId = 0;

    const frame = () => {
      rafId = requestAnimationFrame(frame);
      if (!isVisible) return;

      if (!motionRef.current) {
        draw();
        return;
      }

      // 1 smooth step per vsync frame — silky, zero stutter or frame-catchup jumps!
      step(true);
      draw();
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      if (A) {
        gl.deleteTexture(A.tex);
        gl.deleteFramebuffer(A.fb);
      }
      if (B) {
        gl.deleteTexture(B.tex);
        gl.deleteFramebuffer(B.fb);
      }
    };
  }, []);

  return (
    <canvas
      id={id}
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 size-full ${className}`}
    />
  );
}
