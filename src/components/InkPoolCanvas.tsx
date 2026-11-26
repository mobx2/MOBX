"use client";

import { useEffect, useRef } from "react";
import { useExperience } from "@/components/ExperienceProvider";

interface InkPoolCanvasProps {
  id?: string;
  className?: string;
  ambientCount?: number;
}

const BASE_VERT = `
precision highp float;
attribute vec2 aPosition;
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform vec2 texelSize;
void main () {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const SPLAT_FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTarget;
uniform float aspectRatio;
uniform vec3 color;
uniform vec2 point;
uniform float radius;
void main () {
  vec2 p = vUv - point.xy;
  p.x *= aspectRatio;
  vec3 splat = exp(-dot(p, p) / radius) * color;
  vec3 base = texture2D(uTarget, vUv).xyz;
  gl_FragColor = vec4(base + splat, 1.0);
}
`;

const ADVECTION_FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 texelSize;
uniform float dt;
uniform float dissipation;
void main () {
  vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
  vec4 result = dissipation * texture2D(uSource, coord);
  gl_FragColor = result;
}
`;

const DIVERGENCE_FRAG = `
precision mediump float;
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform sampler2D uVelocity;
void main () {
  float L = texture2D(uVelocity, vL).x;
  float R = texture2D(uVelocity, vR).x;
  float T = texture2D(uVelocity, vT).y;
  float B = texture2D(uVelocity, vB).y;
  vec2 C = texture2D(uVelocity, vUv).xy;
  if (vL.x < 0.0) { L = -C.x; }
  if (vR.x > 1.0) { R = -C.x; }
  if (vT.y > 1.0) { T = -C.y; }
  if (vB.y < 0.0) { B = -C.y; }
  float div = 0.5 * (R - L + T - B);
  gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
}
`;

const CURL_FRAG = `
precision mediump float;
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform sampler2D uVelocity;
void main () {
  float L = texture2D(uVelocity, vL).y;
  float R = texture2D(uVelocity, vR).y;
  float T = texture2D(uVelocity, vT).x;
  float B = texture2D(uVelocity, vB).x;
  float vorticity = R - L - T + B;
  gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
}
`;

const VORTICITY_FRAG = `
precision highp float;
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float curl;
uniform float dt;
void main () {
  float L = texture2D(uCurl, vL).x;
  float R = texture2D(uCurl, vR).x;
  float T = texture2D(uCurl, vT).x;
  float B = texture2D(uCurl, vB).x;
  float C = texture2D(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;
  vec2 vel = texture2D(uVelocity, vUv).xy;
  gl_FragColor = vec4(vel + force * dt, 0.0, 1.0);
}
`;

const PRESSURE_FRAG = `
precision mediump float;
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main () {
  float L = texture2D(uPressure, vL).x;
  float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x;
  float B = texture2D(uPressure, vB).x;
  float div = texture2D(uDivergence, vUv).x;
  float pressure = (L + R + B + T - div) * 0.25;
  gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
}
`;

const GRADIENT_SUBTRACT_FRAG = `
precision mediump float;
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main () {
  float L = texture2D(uPressure, vL).x;
  float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x;
  float B = texture2D(uPressure, vB).x;
  vec2 vel = texture2D(uVelocity, vUv).xy;
  vel.xy -= vec2(R - L, T - B);
  gl_FragColor = vec4(vel, 0.0, 1.0);
}
`;

const CLEAR_FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTexture;
uniform float value;
void main () {
  gl_FragColor = value * texture2D(uTexture, vUv);
}
`;

const DISPLAY_FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uDye;
uniform float uDark;
uniform float uTime;

// Subtle hash for champagne star motes in Dark mode
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main () {
  vec3 d = texture2D(uDye, vUv).rgb;
  float density = clamp(max(d.r, max(d.g, d.b)), 0.0, 1.8);

  // Soft wispy smoke curve with delicate edges + richer core
  float wisp = smoothstep(0.015, 0.85, density);
  float core = smoothstep(0.32, 1.35, density);

  if (uDark > 0.5) {
    // Velvet obsidian canvas with molten champagne gold smoke
    vec3 bg = vec3(0.047, 0.047, 0.055);
    vec3 mist = vec3(0.45, 0.36, 0.23);
    vec3 gold = vec3(0.92, 0.81, 0.58);
    vec3 col = mix(bg, mist, wisp * 0.62);
    col = mix(col, gold, core * 0.55);

    // Subtle twinkling stars
    vec2 grid = floor(vUv * vec2(52.0, 32.0));
    vec2 gv = fract(vUv * vec2(52.0, 32.0)) - 0.5;
    float rnd = hash21(grid);
    if (rnd > 0.965) {
      float tw = 0.35 + 0.65 * sin(uTime * 1.9 + rnd * 90.0);
      float star = smoothstep(0.11, 0.0, length(gv));
      col += vec3(0.96, 0.87, 0.69) * star * tw * 0.72;
    }

    gl_FragColor = vec4(col, 1.0);
  } else {
    // Warm archival paper #E9E9E6 with realistic translucent sumi smoke wisps
    vec3 paper = vec3(0.9137, 0.9137, 0.9020);
    vec3 slateMist = vec3(0.72, 0.73, 0.74);
    vec3 deepInk = vec3(0.075, 0.08, 0.10);
    vec3 col = mix(paper, slateMist, wisp * 0.85);
    col = mix(col, deepInk, core * 0.88);
    gl_FragColor = vec4(col, 1.0);
  }
}
`;

interface FBO {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
  attach: (id: number) => number;
}

interface DoubleFBO {
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  read: FBO;
  write: FBO;
  swap: () => void;
}

export function InkPoolCanvas({
  id,
  className = "",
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

    const params: WebGLContextAttributes = {
      alpha: false,
      depth: false,
      stencil: false,
      antialias: false,
      preserveDrawingBuffer: false,
    };

    const gl2 = canvas.getContext("webgl2", params);
    const isWebGL2 = Boolean(gl2);
    const gl = (gl2 || canvas.getContext("webgl", params)) as
      | WebGL2RenderingContext
      | WebGLRenderingContext
      | null;

    if (!gl) return;

    let halfFloatTexType: number = gl.UNSIGNED_BYTE;
    let rgbaInternalFormat: number = gl.RGBA;
    let rgInternalFormat: number = gl.RGBA;
    let rgFormat: number = gl.RGBA;
    let rInternalFormat: number = gl.RGBA;
    let rFormat: number = gl.RGBA;
    let linearFiltering = true;

    if (isWebGL2) {
      const g2 = gl as WebGL2RenderingContext;
      const extFloat = g2.getExtension("EXT_color_buffer_float");
      linearFiltering = Boolean(g2.getExtension("OES_texture_float_linear"));
      if (extFloat) {
        halfFloatTexType = g2.HALF_FLOAT;
        rgbaInternalFormat = g2.RGBA16F;
        rgInternalFormat = g2.RG16F;
        rgFormat = g2.RG;
        rInternalFormat = g2.R16F;
        rFormat = g2.RED;
      }
    } else {
      const extHalf = gl.getExtension("OES_texture_half_float");
      linearFiltering = Boolean(gl.getExtension("OES_texture_half_float_linear"));
      if (extHalf) {
        halfFloatTexType = extHalf.HALF_FLOAT_OES;
      }
    }

    const filterMode = linearFiltering ? gl.LINEAR : gl.NEAREST;

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const createProgram = (fragSrc: string) => {
      const vs = compileShader(gl.VERTEX_SHADER, BASE_VERT);
      const fs = compileShader(gl.FRAGMENT_SHADER, fragSrc);
      if (!vs || !fs) return null;
      const program = gl.createProgram();
      if (!program) return null;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return null;
      }
      const uniforms: Record<string, WebGLUniformLocation | null> = {};
      const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i++) {
        const info = gl.getActiveUniform(program, i);
        if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name);
      }
      return { program, uniforms, vs, fs };
    };

    const splatProg = createProgram(SPLAT_FRAG);
    const advectProg = createProgram(ADVECTION_FRAG);
    const divProg = createProgram(DIVERGENCE_FRAG);
    const curlProg = createProgram(CURL_FRAG);
    const vortProg = createProgram(VORTICITY_FRAG);
    const pressProg = createProgram(PRESSURE_FRAG);
    const gradProg = createProgram(GRADIENT_SUBTRACT_FRAG);
    const clearProg = createProgram(CLEAR_FRAG);
    const dispProg = createProgram(DISPLAY_FRAG);

    if (
      !splatProg ||
      !advectProg ||
      !divProg ||
      !curlProg ||
      !vortProg ||
      !pressProg ||
      !gradProg ||
      !clearProg ||
      !dispProg
    ) {
      return;
    }

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
      gl.STATIC_DRAW
    );
    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array([0, 1, 2, 0, 2, 3]),
      gl.STATIC_DRAW
    );
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    const blit = (target: FBO | null) => {
      if (target) {
        gl.viewport(0, 0, target.width, target.height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      } else {
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    };

    const createFBO = (
      w: number,
      h: number,
      internalFormat: number,
      format: number,
      type: number,
      param: number
    ): FBO => {
      gl.activeTexture(gl.TEXTURE0);
      const texture = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, param);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, param);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);

      const fbo = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        texture,
        0
      );
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT);

      return {
        texture,
        fbo,
        width: w,
        height: h,
        attach(unit: number) {
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, texture);
          return unit;
        },
      };
    };

    const createDoubleFBO = (
      w: number,
      h: number,
      internalFormat: number,
      format: number,
      type: number,
      param: number
    ): DoubleFBO => {
      let fbo1 = createFBO(w, h, internalFormat, format, type, param);
      let fbo2 = createFBO(w, h, internalFormat, format, type, param);
      return {
        width: w,
        height: h,
        texelSizeX: 1.0 / w,
        texelSizeY: 1.0 / h,
        get read() {
          return fbo1;
        },
        get write() {
          return fbo2;
        },
        swap() {
          const tmp = fbo1;
          fbo1 = fbo2;
          fbo2 = tmp;
        },
      };
    };

    const SIM_RES = 128;
    const DYE_RES = 512;

    const getRes = (base: number) => {
      const aspect = Math.max(1, canvas.clientWidth) / Math.max(1, canvas.clientHeight);
      if (aspect > 1) {
        return { width: Math.round(base * aspect), height: base };
      }
      return { width: base, height: Math.round(base / aspect) };
    };

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(2, Math.round(rect.width * dpr));
      canvas.height = Math.max(2, Math.round(rect.height * dpr));
    };

    resizeCanvas();
    const simDim = getRes(SIM_RES);
    const dyeDim = getRes(DYE_RES);

    const velocity = createDoubleFBO(
      simDim.width,
      simDim.height,
      rgInternalFormat,
      rgFormat,
      halfFloatTexType,
      filterMode
    );
    const dye = createDoubleFBO(
      dyeDim.width,
      dyeDim.height,
      rgbaInternalFormat,
      gl.RGBA,
      halfFloatTexType,
      filterMode
    );
    const divergence = createFBO(
      simDim.width,
      simDim.height,
      rInternalFormat,
      rFormat,
      halfFloatTexType,
      gl.NEAREST
    );
    const curl = createFBO(
      simDim.width,
      simDim.height,
      rInternalFormat,
      rFormat,
      halfFloatTexType,
      gl.NEAREST
    );
    const pressure = createDoubleFBO(
      simDim.width,
      simDim.height,
      rInternalFormat,
      rFormat,
      halfFloatTexType,
      gl.NEAREST
    );

    const splat = (
      x: number,
      y: number,
      dx: number,
      dy: number,
      dyeAmount: number,
      radius = 0.0028
    ) => {
      const aspect = canvas.width / Math.max(1, canvas.height);

      // Velocity splat
      gl.useProgram(splatProg.program);
      gl.uniform1i(splatProg.uniforms.uTarget, velocity.read.attach(0));
      gl.uniform1f(splatProg.uniforms.aspectRatio, aspect);
      gl.uniform2f(splatProg.uniforms.point, x, y);
      gl.uniform3f(splatProg.uniforms.color, dx, dy, 0.0);
      gl.uniform1f(splatProg.uniforms.radius, radius);
      blit(velocity.write);
      velocity.swap();

      // Dye splat
      gl.uniform1i(splatProg.uniforms.uTarget, dye.read.attach(0));
      gl.uniform3f(splatProg.uniforms.color, dyeAmount, dyeAmount, dyeAmount);
      gl.uniform1f(splatProg.uniforms.radius, radius * 1.45);
      blit(dye.write);
      dye.swap();
    };

    // Seed initial graceful ink-in-water ribbons immediately on mount
    const seedInitialSwirls = () => {
      const seeds = [
        [0.24, 0.78, 340, -240, 0.38, 0.0024],
        [0.48, 0.62, -390, 210, 0.44, 0.0026],
        [0.74, 0.46, -280, -320, 0.42, 0.0024],
        [0.36, 0.34, 310, 260, 0.36, 0.0022],
        [0.64, 0.74, 240, -340, 0.34, 0.0022],
      ] as const;
      for (const [sx, sy, sdx, sdy, amt, rad] of seeds) {
        splat(sx, sy, sdx, sdy, amt, rad);
      }
    };
    seedInitialSwirls();

    const ro = new ResizeObserver(resizeCanvas);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const parentEl = canvas.parentElement;
    const pointer = { x: 0.5, y: 0.5, active: false };

    const handlePointerMove = (e: PointerEvent) => {
      if (!motionRef.current || !parentEl) return;
      const rect = parentEl.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
      const ny = 1.0 - (e.clientY - rect.top) / Math.max(1, rect.height);
      if (nx < 0 || nx > 1 || ny < 0 || ny > 1) {
        pointer.active = false;
        return;
      }
      if (pointer.active) {
        const dx = (nx - pointer.x) * 4200;
        const dy = (ny - pointer.y) * 4200;
        const speed = Math.hypot(dx, dy);
        if (speed > 2) {
          splat(
            nx,
            ny,
            Math.max(-900, Math.min(900, dx)),
            Math.max(-900, Math.min(900, dy)),
            Math.min(0.62, 0.14 + speed * 0.0005),
            0.0022
          );
        }
      }
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = true;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!motionRef.current || !parentEl) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest("a, button, input, textarea")) return;
      const rect = parentEl.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
      const ny = 1.0 - (e.clientY - rect.top) / Math.max(1, rect.height);
      if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return;

      // Swirling ink burst on click (3 tangential jets)
      for (let i = 0; i < 3; i++) {
        const a = (Math.PI * 2 * i) / 3 + Math.random() * 0.8;
        splat(
          nx + Math.cos(a) * 0.015,
          ny + Math.sin(a) * 0.015,
          Math.cos(a + 0.9) * 380,
          Math.sin(a + 0.9) * 380,
          0.62,
          0.0038
        );
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    parentEl?.addEventListener("pointerdown", handlePointerDown, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();
    let elapsedTotal = 0;
    let prevA = { x: 0.5, y: 0.5 };
    let prevB = { x: 0.5, y: 0.5 };

    const stepFluid = (dt: number) => {
      // 1. Curl
      gl.useProgram(curlProg.program);
      gl.uniform2f(curlProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(curlProg.uniforms.uVelocity, velocity.read.attach(0));
      blit(curl);

      // 2. Vorticity confinement (creates those gorgeous smoke curls & eddies!)
      gl.useProgram(vortProg.program);
      gl.uniform2f(vortProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(vortProg.uniforms.uVelocity, velocity.read.attach(0));
      gl.uniform1i(vortProg.uniforms.uCurl, curl.attach(1));
      gl.uniform1f(vortProg.uniforms.curl, 40.0);
      gl.uniform1f(vortProg.uniforms.dt, dt);
      blit(velocity.write);
      velocity.swap();

      // 3. Divergence
      gl.useProgram(divProg.program);
      gl.uniform2f(divProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(divProg.uniforms.uVelocity, velocity.read.attach(0));
      blit(divergence);

      // 4. Clear pressure
      gl.useProgram(clearProg.program);
      gl.uniform1i(clearProg.uniforms.uTexture, pressure.read.attach(0));
      gl.uniform1f(clearProg.uniforms.value, 0.8);
      blit(pressure.write);
      pressure.swap();

      // 5. Pressure Jacobi iterations
      gl.useProgram(pressProg.program);
      gl.uniform2f(pressProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(pressProg.uniforms.uDivergence, divergence.attach(0));
      for (let i = 0; i < 16; i++) {
        gl.uniform1i(pressProg.uniforms.uPressure, pressure.read.attach(1));
        blit(pressure.write);
        pressure.swap();
      }

      // 6. Gradient subtract
      gl.useProgram(gradProg.program);
      gl.uniform2f(gradProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(gradProg.uniforms.uPressure, pressure.read.attach(0));
      gl.uniform1i(gradProg.uniforms.uVelocity, velocity.read.attach(1));
      blit(velocity.write);
      velocity.swap();

      // 7. Advect velocity
      gl.useProgram(advectProg.program);
      gl.uniform2f(advectProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(advectProg.uniforms.uVelocity, velocity.read.attach(0));
      gl.uniform1i(advectProg.uniforms.uSource, velocity.read.attach(0));
      gl.uniform1f(advectProg.uniforms.dt, dt);
      gl.uniform1f(advectProg.uniforms.dissipation, 0.991);
      blit(velocity.write);
      velocity.swap();

      // 8. Advect dye (silky fading ink-in-water tendrils)
      gl.uniform2f(advectProg.uniforms.texelSize, dye.texelSizeX, dye.texelSizeY);
      gl.uniform1i(advectProg.uniforms.uVelocity, velocity.read.attach(0));
      gl.uniform1i(advectProg.uniforms.uSource, dye.read.attach(1));
      gl.uniform1f(advectProg.uniforms.dissipation, 0.992);
      blit(dye.write);
      dye.swap();
    };

    // Pre-warm 42 frames so the initial frame displays silky, stretched ink-in-water tendrils!
    for (let i = 0; i < 42; i++) {
      stepFluid(0.016);
    }

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (!isVisible) return;

      const dt = Math.min((now - lastTime) / 1000, 0.0166);
      lastTime = now;

      if (motionRef.current) {
        elapsedTotal += dt;
        // 2 continuous, always-flowing underwater ink currents (Lissajous paths)
        // Mouse movement bends and redirects these live currents organically
        const ax = 0.5 + 0.34 * Math.sin(elapsedTotal * 0.42 + 0.4);
        const ay = 0.52 + 0.24 * Math.cos(elapsedTotal * 0.58);
        const adx = (ax - prevA.x) * 1850;
        const ady = (ay - prevA.y) * 1850;
        prevA = { x: ax, y: ay };
        splat(ax, ay, adx, ady, 0.036, 0.0022);

        const bx = 0.5 + 0.30 * Math.cos(elapsedTotal * 0.31 + 2.1);
        const by = 0.48 + 0.28 * Math.sin(elapsedTotal * 0.47 + 1.2);
        const bdx = (bx - prevB.x) * 1650;
        const bdy = (by - prevB.y) * 1650;
        prevB = { x: bx, y: by };
        splat(bx, by, bdx, bdy, 0.030, 0.0020);

        stepFluid(dt);
      }

      // Final display pass
      gl.useProgram(dispProg.program);
      gl.uniform1i(dispProg.uniforms.uDye, dye.read.attach(0));
      gl.uniform1f(dispProg.uniforms.uDark, themeRef.current === "dark" ? 1.0 : 0.0);
      gl.uniform1f(dispProg.uniforms.uTime, now * 0.001);
      blit(null);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      parentEl?.removeEventListener("pointerdown", handlePointerDown);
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
