"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type RefObject,
} from "react";
import type { ThemeMode } from "@/components/ExperienceProvider";
import { getScreenshotUrl, type ProjectItem } from "@/data/portfolio";
import { renderArchitectureCanvas } from "@/lib/architectureTextures";

/**
 * Exact scroll-driven 3D stage proportions matching the reference choreography:
 * - LEAD: rising-from-depth starts while section is still scrolling up into view
 * - IN: blank-paper ink/glitter bloom & 3D rise into Project 01
 * - PER: pinned screens per project-to-project transition
 * - OUT: final dissolve back into ink/glitter & 3D sink on exit
 */
export const STAGE_IN = 1.65;
export const STAGE_PER = 2.0;
export const STAGE_OUT = 1.2;
export const STAGE_LEAD = 0.68;

export interface StageSlide {
  projectIndex: number;
  project: ProjectItem;
  slideInProject: number;
  totalInProject: number;
  src: string | null;
}

export function buildStageSlides(
  projects: readonly ProjectItem[]
): StageSlide[] {
  const slides: StageSlide[] = [];
  projects.forEach((project, projectIndex) => {
    if (project.coverImages && project.coverImages.length > 0) {
      project.coverImages.forEach((src, slideInProject) => {
        slides.push({
          projectIndex,
          project,
          slideInProject,
          totalInProject: project.coverImages!.length,
          src,
        });
      });
    } else {
      const single =
        project.coverImage ??
        (project.screenshotFolder && project.screenshots[0]
          ? getScreenshotUrl(project.screenshotFolder, project.screenshots[0])
          : null);
      slides.push({
        projectIndex,
        project,
        slideInProject: 0,
        totalInProject: 1,
        src: single,
      });
    }
  });
  return slides;
}

export function getStageScrollLength(vh: number, slideCount: number): number {
  return vh * (STAGE_IN + Math.max(0, slideCount - 1) * STAGE_PER + STAGE_OUT);
}

export function getStageTrackHeight(vh: number, slideCount: number): number {
  return Math.round(
    getStageScrollLength(vh, slideCount) + vh - STAGE_LEAD * vh
  );
}

export function getScrollYForProject(
  trackTopDoc: number,
  vh: number,
  projectIndex: number,
  projects: readonly ProjectItem[]
): number {
  const slides = buildStageSlides(projects);
  const firstIdx = slides.findIndex((s) => s.projectIndex === projectIndex);
  const targetSlide = firstIdx >= 0 ? firstIdx : 0;
  const S = slides.length;
  const clamped = Math.max(0, Math.min(S - 1, targetSlide));
  const offset = clamped < S - 1 ? clamped + 0.12 : clamped;
  return trackTopDoc + vh * (STAGE_IN - STAGE_LEAD + STAGE_PER * offset);
}

export interface ProjectsStageHandle {
  handlePointerEnter: () => void;
  handlePointerMove: (clientX: number, clientY: number) => void;
  handlePointerLeave: () => void;
}

interface ProjectsStageCanvasProps {
  projects: readonly ProjectItem[];
  theme: ThemeMode;
  trackRef: RefObject<HTMLDivElement | null>;
  frameRef: RefObject<HTMLDivElement | null>;
  chromeRef: RefObject<HTMLDivElement | null>;
  railRef: RefObject<HTMLDivElement | null>;
  copyRef: RefObject<HTMLDivElement | null>;
  onActiveChange: (index: number) => void;
  onWebGLUnavailable: () => void;
}

const PAD = 0.16;

const VERT_SRC = `
precision highp float;
attribute vec2 aPos;
attribute vec2 aUv;

uniform vec2 uSize;
uniform float uT;
uniform float uTime;
uniform float uPadPx;
uniform mat4 uMvp;

varying vec2 vUv;

void main() {
  vUv = aUv;
  vec2 full = uSize + 2.0 * uPadPx;
  vec2 pu = ((aUv - 0.5) * full) / uSize + 0.5;
  vec3 p = vec3(aPos.x * full.x, aPos.y * full.y, 0.0);

  // Mid-change the sheet bows away and drifts, like paper floating in a tray of water
  float b = sin(clamp(pu.x, 0.0, 1.0) * 3.14159265) * sin(clamp(pu.y, 0.0, 1.0) * 3.14159265);
  p.z -= b * uT * uSize.y * 0.12;
  p.z += sin(pu.x * 5.0 + uTime * 0.9) * sin(pu.y * 4.0 - uTime * 0.7) * uT * uSize.y * 0.035;

  gl_Position = uMvp * vec4(p, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

uniform sampler2D tA;
uniform sampler2D tB;
uniform vec2 aA;
uniform vec2 aB;
uniform vec2 uSize;
uniform vec2 uMouse;
uniform float uMix;
uniform float uEA;
uniform float uEB;
uniform float uTime;
uniform float uHover;
uniform float uNight;
uniform float uSeed;
uniform float uPadPx;
uniform vec3 uPaper;
uniform vec3 uInk;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

vec2 curl(vec2 p) {
  float e = 0.05;
  float a = vnoise(p + vec2(0.0, e));
  float b = vnoise(p - vec2(0.0, e));
  float c = vnoise(p + vec2(e, 0.0));
  float d = vnoise(p - vec2(e, 0.0));
  return vec2(a - b, d - c) / (2.0 * e);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v;
}

float rbox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec2 cover(vec2 uv, vec2 a) {
  float fa = uSize.x / max(uSize.y, 1.0);
  float r = a.x / max(a.y, 1.0);
  if (r > fa) {
    float sx = fa / r;
    return vec2((uv.x - 0.5) * sx + 0.5, uv.y);
  } else {
    // Top-aligned cover so website screenshots keep their hero/header visible
    float sy = r / fa;
    return vec2(uv.x, 1.0 - (1.0 - uv.y) * sy);
  }
}

vec3 pic(sampler2D t, vec2 a, vec2 uv, float e) {
  if (e > 0.5) return uPaper;
  return texture2D(t, cover(clamp(uv, 0.0, 1.0), a)).rgb;
}

const vec3 LW = vec3(0.299, 0.587, 0.114);
const vec3 LH = vec3(-0.247, 0.329, 0.911);

float h1(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

// Dark mode champagne glitter: fine cell grid of individual flakes that only appear where
// the ink cloud is dense, twinkle independently, and flash when the curl normal catches light.
float glit(vec2 fc, float seed, float dens, vec3 n) {
  vec2 gp = fc / 2.4;
  vec2 c = floor(gp) + seed;
  vec2 f = fract(gp) - 0.5;
  float r1 = h1(c);
  float r2 = h1(c + 17.31);
  float r3 = h1(c + 43.7);
  if (r1 > dens) return 0.0;
  vec2 o = (vec2(r2, r3) - 0.5) * 0.4;
  float dm = 1.0 - smoothstep(0.1, 0.42, length(f - o));
  float tw = pow(0.5 + 0.5 * sin(uTime * (1.1 + r3 * 4.0) + r1 * 90.0), 12.0);
  vec3 fN = normalize(n + vec3((r2 - 0.5) * 2.2, (r3 - 0.5) * 2.2, 0.0));
  float hit = pow(max(dot(fN, LH), 0.0), 140.0);
  return dm * (0.3 + 0.55 * r2 + tw * 1.5 + hit * 2.6);
}

void main() {
  vec2 full = uSize + 2.0 * uPadPx;
  vec2 px = (vUv - 0.5) * full;
  vec2 uv = px / uSize + 0.5;
  float sd = rbox(px, uSize * 0.5, 10.0);
  float inside = 1.0 - smoothstep(-1.0, 0.5, sd);

  // Water ripple under cursor on hover
  vec2 dm = (uv - uMouse) * uSize;
  float d = length(dm);
  float rr = uSize.y * 0.22;
  float rip = sin(d * 0.075 - uTime * 3.2) * exp(-d * d / (2.0 * rr * rr)) * uHover;
  vec2 uvr = uv + dm / max(d, 1.0) * rip * 0.009;

  // Three seeded ink drops bloom outward through a warped watery field
  float ar = uSize.x / max(uSize.y, 1.0);
  vec2 q = uv * vec2(ar, 1.0);
  vec2 w = vec2(fbm(q * 1.5 + uSeed), fbm(q * 1.5 + uSeed + 5.2));
  vec2 qw = q + (w - 0.5) * 1.1 + vec2(uMix * 0.18, -uMix * 0.12);

  float dd = 1e3;
  for (int i = 0; i < 3; i++) {
    vec2 c = vec2(
      hash(vec2(uSeed, float(i) * 1.7)),
      hash(vec2(float(i) * 2.3, uSeed + 3.0))
    );
    c = (c * 0.7 + 0.15) * vec2(ar, 1.0);
    dd = min(dd, length(qw - c) / ar * 1.4);
  }

  float W = 1.1;
  float s = clamp(uMix * (1.0 + W) - clamp(dd, 0.0, 1.0) * W, 0.0, 1.0);
  float bell = sin(s * 3.14159265);
  float f1 = fbm(qw * 2.6 + vec2(uMix * 1.1, uTime * 0.02));
  float ridge = 1.0 - abs(fbm(qw * 4.5 - uMix * 0.7) * 2.0 - 1.0);

  // Translucent wash, denser heart clouds, and dark folded watercolor threads
  float wash = smoothstep(0.28, 0.62, f1 + bell * 0.18) * 0.42;
  float core = smoothstep(0.55, 0.82, f1 + bell * 0.12) * 0.38;
  float thread = pow(ridge, 6.0) * 0.32;
  float ink = clamp(bell * (wash + core + thread), 0.0, 0.9);

  // Outgoing soaks up the ink; incoming develops underneath like a darkroom print
  vec3 a = pic(tA, aA, uvr, uEA);
  vec3 b = pic(tB, aB, uvr, uEB);
  float soak = smoothstep(0.0, 0.5, s) * (1.0 - uEA);
  vec3 ca = mix(a, mix(vec3(dot(a, LW)), uPaper, 0.2), soak * 0.6);
  float dev = smoothstep(0.45, 1.0, s);
  vec3 cb = mix(mix(uPaper, vec3(dot(b, LW)), 0.5), b, dev * dev * (3.0 - 2.0 * dev));

  // Hand-over happens under the peak of the ink cloud so no hard seam ever shows
  float hand = smoothstep(0.38, 0.62, s);
  vec3 col = mix(ca, cb, hand);

  // Light mode: dark charcoal ink; Dark mode: dark water tinted warm champagne
  vec3 tint = vec3(0.96, 0.85, 0.64);
  vec3 inkC = uNight > 0.5 ? uPaper + tint * 0.09 : uInk;

  // Blank paper (before first project, after last) is see-through so only ink/glitter shows
  float picA = inside * mix(1.0 - uEA, 1.0 - uEB, hand);

  // Only the stronger organic tendrils reach past the card edge and fade out smoothly
  float sdp = max(sd, 0.0);
  float tend = smoothstep(0.5, 0.8, f1 + ridge * 0.2);
  float spill = ink
    * (1.0 - smoothstep(0.0, uPadPx * 0.85, sdp))
    * mix(1.0, tend * 0.75, smoothstep(0.0, uPadPx * 0.35, sdp));
  float inkA = mix(spill, ink, inside);

  float outA = inkA + picA * (1.0 - inkA);
  vec3 rgb = (inkC * inkA + col * picA * (1.0 - inkA)) / max(outA, 1e-4);

  if (uNight > 0.5) {
    // Dual-phase curl advection: two flake layers cross-fade while drifting so they travel cleanly without smearing
    vec3 n = normalize(vec3(curl(qw * 3.0 + uTime * 0.05) * 0.35, 0.4));
    vec2 vel = curl(qw * 1.6) * 14.0;
    float T = 0.7;
    float ph = uTime / T;
    float pa = fract(ph);
    float pb = fract(ph + 0.5);
    float wa = 1.0 - abs(2.0 * pa - 1.0);
    float wb = 1.0 - wa;
    float sa = mod(floor(ph), 61.0) * 7.13;
    float sb = mod(floor(ph + 0.5), 61.0) * 7.13 + 311.7;
    float dens = clamp(inkA * 1.15, 0.0, 0.85);
    float g = glit(gl_FragCoord.xy - vel * pa * T, sa, dens, n) * wa
            + glit(gl_FragCoord.xy - vel * pb * T, sb, dens, n) * wb;
    vec3 E = tint * g;
    float a2 = clamp(outA + dot(E, LW), 0.0, 1.0);
    rgb = (rgb * outA + E) / max(a2, 1e-4);
    outA = a2;
  }

  gl_FragColor = vec4(rgb, outA);
}
`;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function sm(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / Math.max(1e-6, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function outCubic(x: number): number {
  const k = 1 - clamp(x, 0, 1);
  return 1 - k * k * k;
}

/**
 * Column-major 4x4 matrix multiplication: out = a * b
 */
function mulMat4(a: Float32Array, b: Float32Array, out: Float32Array) {
  for (let col = 0; col < 4; col++) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    out[col * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
}

function setPerspective(
  out: Float32Array,
  fovDeg: number,
  aspect: number,
  near: number,
  far: number
) {
  const f = 1 / Math.tan(((fovDeg * Math.PI) / 180) * 0.5);
  const nf = 1 / (near - far);
  out.fill(0);
  out[0] = f / Math.max(aspect, 0.001);
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
}

/**
 * Builds model-view matrix matching Three.js camera at (0, 0, D) + group.position + Euler XYZ rotation.
 */
function setModelView(
  out: Float32Array,
  tx: number,
  ty: number,
  tz: number,
  rx: number,
  ry: number,
  rz: number,
  cameraD: number
) {
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);

  // R = Rx * Ry * Rz (column-major)
  const ae = cy * cz;
  const af = cy * -sz;
  const ag = sy;

  const be = sx * sy * cz + cx * sz;
  const bf = sx * sy * -sz + cx * cz;
  const bg = -sx * cy;

  const ce = -cx * sy * cz + sx * sz;
  const cf = -cx * sy * -sz + sx * cz;
  const cg = cx * cy;

  // Column 0
  out[0] = ae;
  out[1] = be;
  out[2] = ce;
  out[3] = 0;

  // Column 1
  out[4] = af;
  out[5] = bf;
  out[6] = cf;
  out[7] = 0;

  // Column 2
  out[8] = ag;
  out[9] = bg;
  out[10] = cg;
  out[11] = 0;

  // Column 3 (camera is at +D on Z, so view shifts Z by -D)
  out[12] = tx;
  out[13] = ty;
  out[14] = tz - cameraD;
  out[15] = 1;
}

function buildPlaneMesh(segX: number, segY: number) {
  const vertCount = (segX + 1) * (segY + 1);
  const data = new Float32Array(vertCount * 4); // x, y, u, v
  let ptr = 0;
  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY; // 0 (bottom) .. 1 (top)
    const y = v - 0.5;
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const x = u - 0.5;
      data[ptr++] = x;
      data[ptr++] = y;
      data[ptr++] = u;
      data[ptr++] = v;
    }
  }

  const indices = new Uint16Array(segX * segY * 6);
  let iPtr = 0;
  const stride = segX + 1;
  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices[iPtr++] = a;
      indices[iPtr++] = b;
      indices[iPtr++] = c;
      indices[iPtr++] = b;
      indices[iPtr++] = d;
      indices[iPtr++] = c;
    }
  }
  return { data, indices };
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGLRenderingContext,
  vsSrc: string,
  fsSrc: string
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const prog = gl.createProgram();
  if (!prog) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

function createBlankTexture(gl: WebGLRenderingContext): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array([128, 128, 128, 255])
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

function uploadSourceTexture(
  gl: WebGLRenderingContext,
  source: HTMLImageElement | HTMLCanvasElement,
  isWebGL2: boolean,
  anisoExt: EXT_texture_filter_anisotropic | null,
  maxAniso: number
): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const w = source instanceof HTMLImageElement ? source.naturalWidth : source.width;
  const h = source instanceof HTMLImageElement ? source.naturalHeight : source.height;
  const isPow2 = (w & (w - 1)) === 0 && (h & (h - 1)) === 0;

  if (isWebGL2 || isPow2) {
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR
    );
  } else {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  }

  if (anisoExt && maxAniso > 1) {
    gl.texParameterf(
      gl.TEXTURE_2D,
      anisoExt.TEXTURE_MAX_ANISOTROPY_EXT,
      maxAniso
    );
  }
  return tex;
}

export const ProjectsStageCanvas = forwardRef<
  ProjectsStageHandle,
  ProjectsStageCanvasProps
>(function ProjectsStageCanvas(
  {
    projects,
    theme,
    trackRef,
    frameRef,
    chromeRef,
    railRef,
    copyRef,
    onActiveChange,
    onWebGLUnavailable,
  },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef<ThemeMode>(theme);
  const onActiveChangeRef = useRef(onActiveChange);
  const onUnavailableRef = useRef(onWebGLUnavailable);

  // Interactive hover state updated from frame slot pointer listeners
  const pointerRef = useRef({
    hovT: 0,
    hov: 0,
    mx: 0.5,
    my: 0.5,
    rx: 0,
    ry: 0,
  });

  // Texture registry updated whenever theme switches for procedural architecture cards
  const archRebuildRef = useRef<((nextTheme: ThemeMode) => void) | null>(null);

  useEffect(() => {
    themeRef.current = theme;
    archRebuildRef.current?.(theme);
  }, [theme]);

  useEffect(() => {
    onActiveChangeRef.current = onActiveChange;
  }, [onActiveChange]);

  useEffect(() => {
    onUnavailableRef.current = onWebGLUnavailable;
  }, [onWebGLUnavailable]);

  useImperativeHandle(
    ref,
    () => ({
      handlePointerEnter() {
        pointerRef.current.hovT = 1;
      },
      handlePointerMove(clientX: number, clientY: number) {
        const frame = frameRef.current;
        if (!frame) return;
        const b = frame.getBoundingClientRect();
        if (b.width <= 0 || b.height <= 0) return;
        pointerRef.current.hovT = 1;
        pointerRef.current.mx = clamp((clientX - b.left) / b.width, 0, 1);
        pointerRef.current.my = clamp((clientY - b.top) / b.height, 0, 1);
      },
      handlePointerLeave() {
        pointerRef.current.hovT = 0;
      },
    }),
    [frameRef]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const contextAttrs: WebGLContextAttributes = {
      alpha: true,
      antialias: true,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    };

    const gl2 = canvas.getContext("webgl2", contextAttrs);
    const gl: WebGLRenderingContext | null =
      gl2 ?? canvas.getContext("webgl", contextAttrs);
    if (!gl) {
      onUnavailableRef.current();
      return;
    }
    const isWebGL2 = Boolean(gl2);

    const program = createProgram(gl, VERT_SRC, FRAG_SRC);
    if (!program) {
      onUnavailableRef.current();
      return;
    }

    const anisoExt =
      gl.getExtension("EXT_texture_filter_anisotropic") ||
      gl.getExtension("MOZ_EXT_texture_filter_anisotropic") ||
      gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
    const maxAniso = anisoExt
      ? Math.min(8, gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1)
      : 1;

    // 96 x 60 subdivided plane geometry matching reference mesh resolution
    const { data: vertData, indices } = buildPlaneMesh(96, 60);
    const vbo = gl.createBuffer();
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, vertData, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    const aPosLoc = gl.getAttribLocation(program, "aPos");
    const aUvLoc = gl.getAttribLocation(program, "aUv");

    const uLoc = {
      tA: gl.getUniformLocation(program, "tA"),
      tB: gl.getUniformLocation(program, "tB"),
      aA: gl.getUniformLocation(program, "aA"),
      aB: gl.getUniformLocation(program, "aB"),
      uSize: gl.getUniformLocation(program, "uSize"),
      uMouse: gl.getUniformLocation(program, "uMouse"),
      uMix: gl.getUniformLocation(program, "uMix"),
      uEA: gl.getUniformLocation(program, "uEA"),
      uEB: gl.getUniformLocation(program, "uEB"),
      uT: gl.getUniformLocation(program, "uT"),
      uTime: gl.getUniformLocation(program, "uTime"),
      uHover: gl.getUniformLocation(program, "uHover"),
      uNight: gl.getUniformLocation(program, "uNight"),
      uSeed: gl.getUniformLocation(program, "uSeed"),
      uPadPx: gl.getUniformLocation(program, "uPadPx"),
      uPaper: gl.getUniformLocation(program, "uPaper"),
      uInk: gl.getUniformLocation(program, "uInk"),
      uMvp: gl.getUniformLocation(program, "uMvp"),
    };

    const blankTex = createBlankTexture(gl);
    const slides = buildStageSlides(projects);
    const N = slides.length;
    const projectRanges = projects.map((_, pIdx) => {
      const start = slides.findIndex((s) => s.projectIndex === pIdx);
      const count = slides.filter((s) => s.projectIndex === pIdx).length;
      return { start: start >= 0 ? start : 0, count: Math.max(1, count) };
    });

    const textures: (WebGLTexture | null)[] = new Array(N).fill(null);
    const aspects: [number, number][] = slides.map(() => [16, 10]);
    const isProcedural: boolean[] = slides.map((s) => !s.src);

    let disposed = false;

    const buildProceduralTextures = (mode: ThemeMode) => {
      if (disposed) return;
      slides.forEach((slide, idx) => {
        if (!isProcedural[idx]) return;
        const indexLabel = `${String(slide.projectIndex + 1).padStart(2, "0")} / ${String(projects.length).padStart(2, "0")}`;
        const off = renderArchitectureCanvas(slide.project, mode, indexLabel);
        const nextTex = uploadSourceTexture(
          gl,
          off,
          isWebGL2,
          anisoExt,
          maxAniso
        );
        if (nextTex) {
          if (textures[idx]) gl.deleteTexture(textures[idx]);
          textures[idx] = nextTex;
          aspects[idx] = [off.width, off.height];
        }
      });
    };

    archRebuildRef.current = buildProceduralTextures;
    buildProceduralTextures(themeRef.current);

    // Load cover or screenshot textures asynchronously for every slide
    const imgs: HTMLImageElement[] = [];
    slides.forEach((slide, idx) => {
      if (!slide.src) return;
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (disposed) return;
        const tex = uploadSourceTexture(gl, img, isWebGL2, anisoExt, maxAniso);
        if (tex) {
          if (textures[idx]) gl.deleteTexture(textures[idx]);
          textures[idx] = tex;
          aspects[idx] = [
            Math.max(1, img.naturalWidth),
            Math.max(1, img.naturalHeight),
          ];
        }
      };
      img.src = slide.src;
      imgs.push(img);
    });

    // Reusable 4x4 matrices (zero per-frame allocations)
    const projMat = new Float32Array(16);
    const mvMat = new Float32Array(16);
    const mvpMat = new Float32Array(16);

    let W = 1;
    let H = 1;
    let L = 1;
    let D = 1000;
    let sizedKey = "";

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const key = `${W}x${H}@${dpr}:${N}`;
      if (key === sizedKey) return;
      sizedKey = key;

      L = getStageScrollLength(H, N);
      const track = trackRef.current;
      if (track) {
        track.style.height = `${getStageTrackHeight(H, N)}px`;
      }

      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);

      D = (H * 0.5) / Math.tan(((30 * Math.PI) / 180) * 0.5);
      setPerspective(projMat, 30, W / Math.max(H, 1), 10, 10000);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    let tS = 0;
    let lastNow = performance.now();
    let firstFrame = true;
    let lastReportedAct = -1;
    let rafId = 0;

    // Context loss safety
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      onUnavailableRef.current();
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);

    const tick = (now: number) => {
      if (disposed) return;
      rafId = window.requestAnimationFrame(tick);

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      const track = trackRef.current;
      const frame = frameRef.current;
      if (!track || !frame) return;

      const r = track.getBoundingClientRect();
      if (r.bottom < -40 || r.top > H + 40) {
        firstFrame = true;
        return;
      }

      // Weighted scroll progression with smooth exponential glide
      const t = clamp(STAGE_LEAD * H - r.top, 0, L);
      if (firstFrame || Math.abs(t - tS) > H * 1.5) {
        tS = t;
      } else {
        tS += (t - tS) * (1 - Math.exp(-dt * 3.5));
      }
      firstFrame = false;

      const enter = clamp(tS / (STAGE_IN * H), 0, 1);
      const leave = clamp(
        (tS - (STAGE_IN + Math.max(0, N - 1) * STAGE_PER) * H) /
          (STAGE_OUT * H),
        0,
        1
      );
      const posS = clamp(
        (tS - STAGE_IN * H) / (STAGE_PER * H),
        0,
        Math.max(0, N - 1)
      );

      const k = Math.min(N - 1, Math.floor(posS + 1e-4));
      const f = posS - k;
      let A = k;
      let B = Math.min(N - 1, k + 1);
      let eA = 0;
      let eB = 0;
      let mix = k >= N - 1 ? 0 : sm(0.25, 1, f);
      let act: number;

      if (enter < 1) {
        // Coming in: ink / glitter blooms on blank canvas and Project 01 develops
        A = 0;
        B = 0;
        eA = 1;
        mix = sm(0.12, 0.92, enter);
        act = 0;
      } else if (leave > 0) {
        // Leaving: last project dissolves back into ink / glitter
        A = N - 1;
        B = N - 1;
        eB = 1;
        mix = sm(0.05, 0.9, leave);
        act = N - 1;
      } else {
        act = mix > 0.5 ? B : A;
      }

      // Notify editorial copy only when active project index actually changes
      const activeProjectIdx = slides[act]?.projectIndex ?? 0;
      if (activeProjectIdx !== lastReportedAct) {
        lastReportedAct = activeProjectIdx;
        onActiveChangeRef.current(activeProjectIdx);
      }

      // Direct 60fps DOM updates for chrome & copy fade + segmented progress fill
      const chromeOp = sm(0.15, 0.6, enter) * (1 - sm(0.6, 1, leave));
      const copyOp = sm(0.7, 1, enter) * (1 - sm(0.05, 0.5, leave));

      if (chromeRef.current) {
        chromeRef.current.style.opacity = chromeOp.toFixed(3);
      }
      if (copyRef.current) {
        copyRef.current.style.opacity = copyOp.toFixed(3);
        copyRef.current.style.pointerEvents = copyOp > 0.15 ? "auto" : "none";
      }
      if (railRef.current) {
        railRef.current.style.opacity = chromeOp.toFixed(3);
        const buttons = railRef.current.querySelectorAll<HTMLElement>(
          "[data-seg-index]"
        );
        buttons.forEach((btn, idx) => {
          const range = projectRanges[idx];
          const segFill = range
            ? clamp((posS - (range.start - 0.5)) / range.count, 0, 1)
            : clamp(posS - idx + 0.5, 0, 1);
          btn.style.setProperty("--f", segFill.toFixed(3));
        });
      }

      // Measure frame slot & compute 3D transform matching reference
      const b = frame.getBoundingClientRect();
      if (b.width < 2 || b.height < 2) return;

      const pad = Math.round(b.height * PAD);
      const midv = Math.sin(Math.PI * mix);
      const dir = (A + B) % 2 ? -1 : 1;

      const ptr = pointerRef.current;
      ptr.hov += (ptr.hovT - ptr.hov) * (1 - Math.exp(-dt * 8));
      ptr.rx +=
        ((ptr.hovT ? (ptr.my - 0.5) * 0.05 : 0) - ptr.rx) *
        (1 - Math.exp(-dt * 4));
      ptr.ry +=
        ((ptr.hovT ? (ptr.mx - 0.5) * 0.07 : 0) - ptr.ry) *
        (1 - Math.exp(-dt * 4));

      // On entry the picture rises out of depth toward its slot; on exit it sinks back
      const far = 1 - outCubic(sm(0, 0.95, enter));
      const sink = sm(0, 1, leave);
      const depth = far * 1900 + sink * sink * 900;

      const posX = b.left + b.width * 0.5 - W * 0.5 - far * W * 0.06;
      const posY =
        H * 0.5 - (b.top + b.height * 0.5) - far * H * 0.1 + sink * H * 0.05;
      const posZ = -midv * 120 - depth;

      const rotX = ptr.rx + midv * 0.05 + far * 0.55 - sink * 0.25;
      const rotY = ptr.ry + midv * 0.14 * dir - far * 0.35 + sink * 0.2;
      const rotZ = far * 0.06;

      setModelView(mvMat, posX, posY, posZ, rotX, rotY, rotZ, D);
      mulMat4(projMat, mvMat, mvpMat);

      const isNight = themeRef.current === "dark";
      const seed = 1.3 + A * 4.7 + B * 2.9 + eA * 11.0 + eB * 17.0;

      const texA = eA ? blankTex : (textures[A] ?? blankTex);
      const texB = eB ? blankTex : (textures[B] ?? blankTex);
      const emptyA = eA || !textures[A] ? 1.0 : 0.0;
      const emptyB = eB || !textures[B] ? 1.0 : 0.0;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(
        gl.SRC_ALPHA,
        gl.ONE_MINUS_SRC_ALPHA,
        gl.ONE,
        gl.ONE_MINUS_SRC_ALPHA
      );

      gl.useProgram(program);

      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.enableVertexAttribArray(aPosLoc);
      gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(aUvLoc);
      gl.vertexAttribPointer(aUvLoc, 2, gl.FLOAT, false, 16, 8);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texA);
      gl.uniform1i(uLoc.tA, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, texB);
      gl.uniform1i(uLoc.tB, 1);

      gl.uniform2f(uLoc.aA, aspects[A][0], aspects[A][1]);
      gl.uniform2f(uLoc.aB, aspects[B][0], aspects[B][1]);
      gl.uniform2f(uLoc.uSize, b.width, b.height);
      gl.uniform2f(uLoc.uMouse, ptr.mx, 1 - ptr.my);
      gl.uniform1f(uLoc.uMix, mix);
      gl.uniform1f(uLoc.uEA, emptyA);
      gl.uniform1f(uLoc.uEB, emptyB);
      gl.uniform1f(uLoc.uT, midv);
      gl.uniform1f(uLoc.uTime, now * 0.001);
      gl.uniform1f(uLoc.uHover, ptr.hov);
      gl.uniform1f(uLoc.uNight, isNight ? 1.0 : 0.0);
      gl.uniform1f(uLoc.uSeed, seed);
      gl.uniform1f(uLoc.uPadPx, pad);

      if (isNight) {
        // Obsidian #0C0C0E paper & warm ivory ink
        gl.uniform3f(uLoc.uPaper, 0.047, 0.047, 0.055);
        gl.uniform3f(uLoc.uInk, 0.929, 0.929, 0.91);
      } else {
        // Warm paper #E9E9E6 & deep charcoal ink #111111
        gl.uniform3f(uLoc.uPaper, 0.914, 0.914, 0.902);
        gl.uniform3f(uLoc.uInk, 0.067, 0.067, 0.067);
      }

      gl.uniformMatrix4fv(uLoc.uMvp, false, mvpMat);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      archRebuildRef.current = null;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      imgs.forEach((im) => {
        im.onload = null;
      });
      textures.forEach((t) => {
        if (t) gl.deleteTexture(t);
      });
      if (blankTex) gl.deleteTexture(blankTex);
      if (vbo) gl.deleteBuffer(vbo);
      if (ibo) gl.deleteBuffer(ibo);
      gl.deleteProgram(program);
    };
  }, [projects, trackRef, frameRef, chromeRef, railRef, copyRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="selected-work-webgl"
      className="pointer-events-none absolute inset-0 z-10 size-full"
    />
  );
});
