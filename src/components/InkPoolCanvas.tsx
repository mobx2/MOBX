"use client";

import { useEffect, useRef } from "react";
import { useExperience } from "@/components/ExperienceProvider";

interface InkPoolCanvasProps {
  id?: string;
  className?: string;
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
uniform vec2 uDyeTexel;
uniform float uDark;
uniform float uTime;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main () {
  float d  = texture2D(uDye, vUv).r;
  float dL = texture2D(uDye, vUv - vec2(uDyeTexel.x, 0.0)).r;
  float dR = texture2D(uDye, vUv + vec2(uDyeTexel.x, 0.0)).r;
  float dT = texture2D(uDye, vUv + vec2(0.0, uDyeTexel.y)).r;
  float dB = texture2D(uDye, vUv - vec2(0.0, uDyeTexel.y)).r;

  // Gradient edge highlights give marbled ink ribbons silky dimensional depth
  float grad = length(vec2(dR - dL, dT - dB));
  float density = clamp(d, 0.0, 2.5);

  // Airy, refined marbled watercolor & smoke balance (clean paper + silky dark veins)
  float veil = smoothstep(0.02, 0.36, density) * 0.56;
  float midBand = smoothstep(0.12, 0.56, density);
  float vein = smoothstep(0.42, 1.12, density);
  float edgeSheen = clamp(grad * 3.4, 0.0, 0.48);

  if (uDark > 0.5) {
    vec3 bg = vec3(0.047, 0.047, 0.055);
    vec3 warmMist = vec3(0.32, 0.25, 0.16);
    vec3 antiqueGold = vec3(0.66, 0.52, 0.32);
    vec3 champagne = vec3(0.95, 0.85, 0.62);
    vec3 col = mix(bg, warmMist, veil * 0.78);
    col = mix(col, antiqueGold, midBand * 0.52);
    col = mix(col, champagne, clamp(vein * 0.72 + edgeSheen * 0.42, 0.0, 0.92));

    // Fine champagne sparkles
    vec2 grid = floor(vUv * vec2(56.0, 34.0));
    vec2 gv = fract(vUv * vec2(56.0, 34.0)) - 0.5;
    float rnd = hash21(grid);
    if (rnd > 0.968) {
      float tw = 0.3 + 0.7 * sin(uTime * 1.8 + rnd * 90.0);
      float star = smoothstep(0.10, 0.0, length(gv));
      col += vec3(0.97, 0.88, 0.70) * star * tw * 0.75;
    }

    gl_FragColor = vec4(col, 1.0);
  } else {
    // Archival warm paper #E9E9E6 with airy cool-slate marbled halo & refined sumi ink veins
    vec3 paper = vec3(0.9137, 0.9137, 0.9020);
    vec3 coolMist = vec3(0.75, 0.765, 0.79);
    vec3 slateEdge = vec3(0.40, 0.435, 0.50);
    vec3 sumiInk = vec3(0.06, 0.068, 0.09);

    vec3 col = mix(paper, coolMist, veil);
    col = mix(col, slateEdge, clamp(edgeSheen * 0.75 + midBand * 0.48, 0.0, 0.76));
    col = mix(col, sumiInk, vein * 0.90);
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
      if (extHalf) halfFloatTexType = extHalf.HALF_FLOAT_OES;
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
      return { program, uniforms };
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

    // Crisp 512 dye + 128 velocity grid: ultra-fast 60fps on every device with silky marbled curls
    const SIM_RES = 128;
    const DYE_RES = 512;

    const getRes = (base: number) => {
      const aspect = Math.max(1, canvas.clientWidth) / Math.max(1, canvas.clientHeight);
      if (aspect > 1) return { width: Math.round(base * aspect), height: base };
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

    const splatVelocity = (
      x: number,
      y: number,
      dx: number,
      dy: number,
      radius = 0.004
    ) => {
      const aspect = canvas.width / Math.max(1, canvas.height);
      gl.useProgram(splatProg.program);
      gl.uniform1i(splatProg.uniforms.uTarget, velocity.read.attach(0));
      gl.uniform1f(splatProg.uniforms.aspectRatio, aspect);
      gl.uniform2f(splatProg.uniforms.point, x, y);
      gl.uniform3f(splatProg.uniforms.color, dx, dy, 0.0);
      gl.uniform1f(splatProg.uniforms.radius, radius);
      blit(velocity.write);
      velocity.swap();
    };

    const splatDye = (x: number, y: number, amount: number, radius = 0.0022) => {
      const aspect = canvas.width / Math.max(1, canvas.height);
      gl.useProgram(splatProg.program);
      gl.uniform1i(splatProg.uniforms.uTarget, dye.read.attach(0));
      gl.uniform1f(splatProg.uniforms.aspectRatio, aspect);
      gl.uniform2f(splatProg.uniforms.point, x, y);
      gl.uniform3f(splatProg.uniforms.color, amount, amount, amount);
      gl.uniform1f(splatProg.uniforms.radius, radius);
      blit(dye.write);
      dye.swap();
    };

    const splat = (
      x: number,
      y: number,
      dx: number,
      dy: number,
      dyeAmount: number,
      velRadius = 0.0038,
      dyeRadius = 0.0018
    ) => {
      splatVelocity(x, y, dx, dy, velRadius);
      if (dyeAmount > 0) {
        splatDye(x, y, dyeAmount, dyeRadius);
      }
    };

    const stepFluid = (dt: number) => {
      // 1. Curl
      gl.useProgram(curlProg.program);
      gl.uniform2f(curlProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(curlProg.uniforms.uVelocity, velocity.read.attach(0));
      blit(curl);

      // 2. Vorticity confinement (calm, silky curls — slow & hypnotic like ink in still water)
      gl.useProgram(vortProg.program);
      gl.uniform2f(vortProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(vortProg.uniforms.uVelocity, velocity.read.attach(0));
      gl.uniform1i(vortProg.uniforms.uCurl, curl.attach(1));
      gl.uniform1f(vortProg.uniforms.curl, 22.0);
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
      for (let i = 0; i < 20; i++) {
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

      // 7. Advect velocity (viscous water damping so currents glide slowly & smoothly)
      gl.useProgram(advectProg.program);
      gl.uniform2f(advectProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(advectProg.uniforms.uVelocity, velocity.read.attach(0));
      gl.uniform1i(advectProg.uniforms.uSource, velocity.read.attach(0));
      gl.uniform1f(advectProg.uniforms.dt, dt);
      gl.uniform1f(advectProg.uniforms.dissipation, 0.968);
      blit(velocity.write);
      velocity.swap();

      // 8. Advect dye — drifts gently and fades out cleanly over ~6-8 seconds
      gl.uniform2f(advectProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(advectProg.uniforms.uVelocity, velocity.read.attach(0));
      gl.uniform1i(advectProg.uniforms.uSource, dye.read.attach(1));
      gl.uniform1f(advectProg.uniforms.dt, dt);
      gl.uniform1f(advectProg.uniforms.dissipation, 0.9942);
      blit(dye.write);
      dye.swap();
    };

    // Pre-seed airy, balanced marbled ink smoke ribbons across the canvas
    const prewarmMarbledInk = () => {
      const strokes = [
        { x0: 0.18, y0: 0.14, x1: 0.56, y1: 0.86, amt: 0.72, curve: 0.08 },
        { x0: 0.80, y0: 0.80, x1: 0.36, y1: 0.18, amt: 0.64, curve: -0.09 },
        { x0: 0.66, y0: 0.22, x1: 0.28, y1: 0.70, amt: 0.56, curve: 0.07 },
      ];
      for (const st of strokes) {
        const steps = 8;
        for (let i = 0; i < steps; i++) {
          const t = i / (steps - 1);
          const x = st.x0 + (st.x1 - st.x0) * t + Math.sin(t * Math.PI * 2) * st.curve;
          const y = st.y0 + (st.y1 - st.y0) * t + Math.cos(t * Math.PI * 2) * st.curve * 0.7;
          const vx = (st.x1 - st.x0) * 60 + Math.cos(t * 5.0) * 38;
          const vy = (st.y1 - st.y0) * 60 - Math.sin(t * 5.0) * 38;
          splat(x, y, vx, vy, st.amt * 0.45, 0.0085, 0.0032);
          stepFluid(0.015);
        }
      }
      for (let i = 0; i < 20; i++) {
        stepFluid(0.015);
      }
    };
    prewarmMarbledInk();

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
        const dx = (nx - pointer.x) * 950;
        const dy = (ny - pointer.y) * 950;
        const speed = Math.hypot(dx, dy);
        if (speed > 1.5) {
          // Smooth, viscous mouse stir that bends & curls the live water waves
          splat(
            nx,
            ny,
            Math.max(-160, Math.min(160, dx)),
            Math.max(-160, Math.min(160, dy)),
            Math.min(0.42, 0.07 + speed * 0.0018),
            0.0055,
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

      // Slow, silky ink drop burst on click
      for (let i = 0; i < 4; i++) {
        const a = (Math.PI * 2 * i) / 4 + Math.random() * 0.6;
        splat(
          nx + Math.cos(a) * 0.015,
          ny + Math.sin(a) * 0.015,
          Math.cos(a + 1.0) * 95,
          Math.sin(a + 1.0) * 95,
          0.72,
          0.0065,
          0.0032
        );
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    parentEl?.addEventListener("pointerdown", handlePointerDown, { passive: true });

    interface DriftWave {
      x: number;
      y: number;
      angle: number;
      turnRate: number;
      speed: number;
      age: number;
      duration: number;
      strength: number;
    }

    const createDriftWave = (initialProgress = 0): DriftWave => {
      // Pick a random edge/quadrant so waves NEVER return to one fixed spot
      const edge = Math.floor(Math.random() * 4);
      let x = 0.2 + Math.random() * 0.6;
      let y = 0.2 + Math.random() * 0.6;
      let angle = Math.random() * Math.PI * 2;

      if (edge === 0) {
        // From left gliding right
        x = 0.08 + Math.random() * 0.14;
        y = 0.18 + Math.random() * 0.64;
        angle = (Math.random() - 0.5) * 0.9;
      } else if (edge === 1) {
        // From right gliding left
        x = 0.78 + Math.random() * 0.14;
        y = 0.18 + Math.random() * 0.64;
        angle = Math.PI + (Math.random() - 0.5) * 0.9;
      } else if (edge === 2) {
        // From bottom gliding upward
        x = 0.18 + Math.random() * 0.64;
        y = 0.08 + Math.random() * 0.14;
        angle = Math.PI * 0.5 + (Math.random() - 0.5) * 0.9;
      } else {
        // From top gliding downward
        x = 0.18 + Math.random() * 0.64;
        y = 0.78 + Math.random() * 0.14;
        angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 0.9;
      }

      const duration = 7.5 + Math.random() * 4.0;
      return {
        x,
        y,
        angle,
        turnRate: (Math.random() - 0.5) * 0.28,
        speed: 0.042 + Math.random() * 0.022,
        age: initialProgress * duration,
        duration,
        strength: 0.85 + Math.random() * 0.35,
      };
    };

    // 2 staggered drifting waves: each fades in, glides forward across the screen, fades out, then spawns fresh elsewhere!
    const waves: DriftWave[] = [createDriftWave(0.15), createDriftWave(0.62)];

    let rafId = 0;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (!isVisible) return;

      if (motionRef.current) {
        const stepDt = 1 / 60;

        for (let i = 0; i < waves.length; i++) {
          const w = waves[i];
          w.age += stepDt;

          if (w.age >= w.duration) {
            // Previous wave has completely faded out — spawn a brand-new wave fading in from a new direction!
            waves[i] = createDriftWave(0);
            continue;
          }

          const p = w.age / w.duration;
          // Smooth Fade-In (0 -> 0.28), steady glide (0.28 -> 0.68), smooth Fade-Out (0.68 -> 1.0)
          const fadeIn = Math.min(1, p / 0.28);
          const fadeOut = p > 0.68 ? Math.max(0, 1 - (p - 0.68) / 0.32) : 1;
          const env = fadeIn * fadeIn * (3 - 2 * fadeIn) * fadeOut * fadeOut * (3 - 2 * fadeOut);

          // Gentle forward curve (never loops back to a center point)
          w.angle += w.turnRate * stepDt;
          const vxNorm = Math.cos(w.angle) * w.speed;
          const vyNorm = Math.sin(w.angle) * w.speed;
          w.x += vxNorm * stepDt;
          w.y += vyNorm * stepDt;

          if (w.x > 0.02 && w.x < 0.98 && w.y > 0.02 && w.y < 0.98 && env > 0.005) {
            const velForce = 28 * w.strength * (0.4 + 0.6 * env);
            splatVelocity(
              w.x,
              w.y,
              Math.cos(w.angle) * velForce,
              Math.sin(w.angle) * velForce,
              0.016
            );
            // Smooth, gradual dye fade-in & fade-out along the drifting ribbon
            splatDye(w.x, w.y, 0.032 * env * w.strength, 0.0038);
          }
        }

        // Fixed silky step per frame — zero stutter or jump
        stepFluid(0.0115);
      }

      // Final marbled ink display pass
      gl.useProgram(dispProg.program);
      gl.uniform1i(dispProg.uniforms.uDye, dye.read.attach(0));
      gl.uniform2f(dispProg.uniforms.uDyeTexel, dye.texelSizeX, dye.texelSizeY);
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
