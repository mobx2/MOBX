"use client";

import { useEffect, useRef, useState } from "react";
import { useExperience } from "@/components/ExperienceProvider";

const NOISE_GLSL = `
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 x){
  vec2 i=floor(x),f=fract(x);
  f=f*f*(3.0-2.0*f);
  return mix(
    mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),
    mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),f.x),
    f.y
  );
}
`;

const VS_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const ADVECT_SRC = `
precision highp float;
uniform sampler2D uPrev;
uniform vec2 uRes;
uniform float uTime;
uniform float uAspect;
uniform float uDecay;
uniform vec4 uMouse;
uniform vec2 uMouseVel;
uniform vec4 uDrops[4];
uniform vec4 uDropVel[4];
uniform float uPull;
uniform float uFlow;
${NOISE_GLSL}
float field(vec2 p){return noise(p*1.7+vec2(0.0,uTime*0.06))+0.5*noise(p*3.4-vec2(uTime*0.05,0.0));}
vec2 curl(vec2 p){
  float e=0.02;
  float a=field(p+vec2(0.0,e)),b=field(p-vec2(0.0,e));
  float c=field(p+vec2(e,0.0)),d=field(p-vec2(e,0.0));
  return vec2(a-b,-(c-d))/(2.0*e);
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec2 p=vec2(uv.x*uAspect,uv.y);
  vec2 vel=(curl(p*1.6)*0.0017+curl(p*4.2+7.0)*0.0005)*uFlow;
  float add=0.0;
  vec2 d=(uv-uMouse.xy)*vec2(uAspect,1.0);
  float f=exp(-dot(d,d)/(uMouse.w*uMouse.w));
  vel+=uMouseVel*f;
  add+=uMouse.z*f;
  for(int i=0;i<4;i++){
    vec4 dr=uDrops[i];
    if(dr.z<=0.0) continue;
    vec2 dd=(uv-dr.xy)*vec2(uAspect,1.0);
    float ff=exp(-dot(dd,dd)/(dr.w*dr.w));
    vel+=uDropVel[i].xy*ff;
    add+=dr.z*ff;
  }
  vec2 src=uv-vel;
  vec2 px=1.0/uRes;
  float c0=texture2D(uPrev,src).r;
  float blur=(
    texture2D(uPrev,src+vec2(px.x,0.0)).r+
    texture2D(uPrev,src-vec2(px.x,0.0)).r+
    texture2D(uPrev,src+vec2(0.0,px.y)).r+
    texture2D(uPrev,src-vec2(0.0,px.y)).r
  )*0.25;
  float ink=mix(c0,blur,0.012*uFlow);
  ink=ink*uDecay+add;
  if(uPull>0.0){
    float fall=smoothstep(0.54,0.16,length((uv-vec2(0.5,0.52))*vec2(1.0,1.08))+(noise(uv*2.4+uTime*0.04)-0.5)*0.3);
    ink=mix(ink,fall*1.2,uPull*(0.08+4.0*blur));
  }
  gl_FragColor=vec4(clamp(ink,0.0,2.0),0.0,0.0,1.0);
}
`;

const DISPLAY_SRC = `
precision highp float;
uniform sampler2D uInk;
uniform sampler2D uPhoto;
uniform vec2 uRes;
uniform float uPortrait;
uniform float uAsp;
uniform float uPAsp;
uniform float uDark;
uniform float uTime;
uniform float uPx;
uniform float uFlow;
${NOISE_GLSL}
float den(vec2 t){return texture2D(uInk,t).r;}
float h1(vec2 p){
  vec3 q=fract(vec3(p.xyx)*0.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float field(vec2 p){return noise(p*1.7+vec2(0.0,uTime*0.06))+0.5*noise(p*3.4-vec2(uTime*0.05,0.0));}
vec2 curl(vec2 p){
  float e=0.02;
  float a=field(p+vec2(0.0,e)),b=field(p-vec2(0.0,e));
  float c=field(p+vec2(e,0.0)),d=field(p-vec2(e,0.0));
  return vec2(a-b,-(c-d))/(2.0*e);
}
const vec3 LH=vec3(-0.247,0.329,0.911);
float glit(vec2 q,float seed,float dens,vec3 n){
  vec2 gp=q*uRes/max(uPx*1.7,2.2);
  vec2 c=floor(gp)+seed;
  vec2 f=fract(gp)-0.5;
  float r1=h1(c),r2=h1(c+17.31),r3=h1(c+43.7);
  if(r1>dens) return 0.0;
  vec2 o=(vec2(r2,r3)-0.5)*0.4;
  float dm=1.0-smoothstep(0.1,0.42,length(f-o));
  float tw=pow(0.5+0.5*sin(uTime*(1.1+r3*4.0)+r1*90.0),12.0);
  vec3 fN=normalize(n+vec3((r2-0.5)*2.2,(r3-0.5)*2.2,0.0));
  float hit=pow(max(dot(fN,LH),0.0),140.0);
  return dm*(0.3+0.55*r2+tw*1.5+hit*2.6);
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  float d=den(uv);
  vec2 e=1.5/uRes;
  float gx=den(uv+vec2(e.x,0.0))-den(uv-vec2(e.x,0.0));
  float gy=den(uv+vec2(0.0,e.y))-den(uv-vec2(0.0,e.y));
  float edge=clamp(length(vec2(gx,gy))*6.0,0.0,1.0);
  float asp=uRes.x/uRes.y;

  // Aspect-fit sampling of the cropped 4:5 upper-body bust texture
  float s=uAsp/max(uPAsp,0.001);
  vec2 t=uv;
  if(s<1.0) t.x=0.5+(t.x-0.5)*s;
  else t.y=0.5+(t.y-0.5)/s;

  vec4 photoSample=texture2D(uPhoto,clamp(t,0.0,1.0));
  float rawL=dot(photoSample.rgb,vec3(0.299,0.587,0.114));
  float alpha=photoSample.a;

  if(uDark>0.5){
    // Exact obsidian page background (#0C0C0E) so portrait melts borderlessly
    vec3 night=vec3(0.047,0.047,0.055);
    vec2 p=vec2(uv.x*asp,uv.y);
    vec2 vel=(curl(p*1.6)*0.0017+curl(p*4.2+7.0)*0.0005)*uFlow*36.0;
    vec3 n=normalize(vec3(-gx*3.0,-gy*3.0,0.4));
    float T=0.7;
    float ph=uTime/T;
    float pa=fract(ph),pb=fract(ph+0.5);
    float wa=1.0-abs(2.0*pa-1.0),wb=1.0-wa;
    float sa=mod(floor(ph),61.0)*7.13;
    float sb=mod(floor(ph+0.5),61.0)*7.13+311.7;
    vec2 qa=uv-vel*pa*T,qb=uv-vel*pb*T;
    vec3 tint=vec3(0.96,0.85,0.64);
    float dev=smoothstep(0.08,0.85,d);

    if(uPortrait>0.5){
      // Lift character tonal range so hat/face/jacket shimmer in champagne glitter while sunglasses stay obsidian
      float charL=smoothstep(0.05,0.62,rawL);
      float l=mix(0.16,1.0,charL)*alpha;
      float pd=dev*(0.045+0.88*l);
      float g2=glit(qa,sa,pd,n)*wa+glit(qb,sb,pd,n)*wb;
      vec3 col=night+tint*l*dev*0.36+tint*g2*0.88;
      gl_FragColor=vec4(col,1.0);
      return;
    }

    float cover=1.0-exp(-d*2.0);
    float g=glit(qa,sa,cover*0.78,n)*wa+glit(qb,sb,cover*0.78,n)*wb;
    gl_FragColor=vec4(night+tint*cover*0.075+tint*g,1.0);
    return;
  }

  // Exact paper page background (#E9E9E6) so portrait melts borderlessly
  vec3 milk=vec3(0.914,0.914,0.902);
  vec3 thin=vec3(0.36,0.40,0.50);
  vec3 thick=vec3(0.05,0.05,0.07);
  float cover=1.0-exp(-d*2.3);
  vec3 ink=mix(thin,thick,smoothstep(0.15,0.9,d));
  vec3 col=mix(milk,ink,cover);
  col-=edge*0.08*(1.0-cover*0.6);

  if(uPortrait>0.5){
    // High-contrast monochrome darkroom print over transparent-to-paper bust
    float inkL=smoothstep(0.04,0.72,rawL);
    float l=mix(1.0,inkL,alpha);
    vec3 printCol=mix(vec3(0.06,0.065,0.085),milk,l);
    float dev=smoothstep(0.08,0.85,d);
    col=mix(milk,printCol,dev);
    col-=vec3(0.16,0.15,0.12)*edge*(1.0-dev*0.7);
  }

  gl_FragColor=vec4(col,1.0);
}
`;

/**
 * Crops the upper half of /ibraheem.png (straw hat, face, sunglasses, scarf & upper jacket —
 * excluding trousers) onto an 800x1000 4:5 canvas with a soft bottom alpha feather so it
 * dissolves cleanly into the darkroom tray.
 */
function buildCroppedBustCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const outW = 800;
  const outH = 1000;
  const off = document.createElement("canvas");
  off.width = outW;
  off.height = outH;
  const ctx = off.getContext("2d");
  if (!ctx) return off;

  // Pixel-verified upper-body bounds of public/ibraheem.png (1152x928)
  const sx = 388;
  const sy = 68;
  const sw = 400;
  const sh = 500;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);

  // Soft vertical alpha fade at the bottom waist edge so there is never a hard horizontal cut
  ctx.globalCompositeOperation = "destination-in";
  const mask = ctx.createLinearGradient(0, outH * 0.78, 0, outH * 0.99);
  mask.addColorStop(0, "rgba(0,0,0,1)");
  mask.addColorStop(0.6, "rgba(0,0,0,0.55)");
  mask.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, outW, outH);

  // Also keep full alpha above the fade zone
  ctx.globalCompositeOperation = "source-over";
  return off;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function rand(a: number, b: number): number {
  return a + Math.random() * (b - a);
}

interface Drop {
  x: number;
  y: number;
  amt: number;
  vx: number;
  vy: number;
  life: number;
}

interface FboTarget {
  tex: WebGLTexture;
  fb: WebGLFramebuffer;
  ok: boolean;
}

interface TexFormat {
  internal: number;
  format: number;
  type: number;
  decay: number;
}

export function DarkroomPortrait() {
  const { theme, motionEnabled } = useExperience();
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const themeRef = useRef(theme);
  const motionRef = useRef(motionEnabled);
  const drawNowRef = useRef<(() => void) | null>(null);
  const motionSyncRef = useRef<((on: boolean) => void) | null>(null);

  const [glActive, setGlActive] = useState(true);
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);

  useEffect(() => {
    themeRef.current = theme;
    drawNowRef.current?.();
  }, [theme]);

  useEffect(() => {
    motionRef.current = motionEnabled;
    motionSyncRef.current?.(motionEnabled);
  }, [motionEnabled]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const opts: WebGLContextAttributes = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
    };

    const gl2 = canvas.getContext("webgl2", opts);
    const gl: WebGLRenderingContext | null =
      gl2 ?? canvas.getContext("webgl", opts);

    // Pre-crop upper half for both WebGL texture and static fallback
    const img = new Image();
    img.decoding = "async";

    if (!gl) {
      img.onload = () => {
        const cropped = buildCroppedBustCanvas(img);
        setFallbackUrl(cropped.toDataURL("image/png"));
        setGlActive(false);
      };
      img.src = "/ibraheem.png";
      return;
    }

    const isGL2 = Boolean(gl2);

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

    const buildProg = (fsSrc: string) => {
      const vs = compile(gl.VERTEX_SHADER, VS_SRC);
      const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) {
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
        return null;
      }
      const p = gl.createProgram();
      if (!p) {
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        return null;
      }
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.bindAttribLocation(p, 0, "aPos");
      gl.linkProgram(p);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        gl.deleteProgram(p);
        return null;
      }
      const u: Record<string, WebGLUniformLocation | null> = {};
      const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i++) {
        const info = gl.getActiveUniform(p, i);
        if (info) {
          u[info.name.replace(/\[0\]$/, "")] = gl.getUniformLocation(
            p,
            info.name
          );
        }
      }
      return { p, u };
    };

    const advect = buildProg(ADVECT_SRC);
    const display = buildProg(DISPLAY_SRC);
    if (!advect || !display) {
      img.onload = () => {
        setFallbackUrl(buildCroppedBustCanvas(img).toDataURL("image/png"));
        setGlActive(false);
      };
      img.src = "/ibraheem.png";
      return;
    }

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const makeTarget = (w: number, h: number, f: TexFormat): FboTarget | null => {
      const tex = gl.createTexture();
      const fb = gl.createFramebuffer();
      if (!tex || !fb) return null;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, f.internal, w, h, 0, f.format, f.type, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        tex,
        0
      );
      const ok =
        gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { tex, fb, ok };
    };

    const formats: TexFormat[] = [];
    if (isGL2 && gl2) {
      if (
        gl2.getExtension("EXT_color_buffer_float") ||
        gl2.getExtension("EXT_color_buffer_half_float")
      ) {
        formats.push({
          internal: gl2.RGBA16F,
          format: gl2.RGBA,
          type: gl2.HALF_FLOAT,
          decay: 0.9978,
        });
      }
      formats.push({
        internal: gl2.RGBA8,
        format: gl2.RGBA,
        type: gl2.UNSIGNED_BYTE,
        decay: 0.975,
      });
    } else {
      const hf = gl.getExtension("OES_texture_half_float");
      gl.getExtension("OES_texture_half_float_linear");
      if (hf) {
        formats.push({
          internal: gl.RGBA,
          format: gl.RGBA,
          type: hf.HALF_FLOAT_OES,
          decay: 0.9978,
        });
      }
      formats.push({
        internal: gl.RGBA,
        format: gl.RGBA,
        type: gl.UNSIGNED_BYTE,
        decay: 0.975,
      });
    }

    let fmt: TexFormat | null = null;
    for (const candidate of formats) {
      const test = makeTarget(4, 4, candidate);
      if (test) {
        gl.deleteTexture(test.tex);
        gl.deleteFramebuffer(test.fb);
        if (test.ok) {
          fmt = candidate;
          break;
        }
      }
    }

    if (!fmt) {
      img.onload = () => {
        setFallbackUrl(buildCroppedBustCanvas(img).toDataURL("image/png"));
        setGlActive(false);
      };
      img.src = "/ibraheem.png";
      return;
    }

    const activeFmt = fmt;

    const dummyTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, dummyTex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 0])
    );

    let targetTex: WebGLTexture | null = null;
    let tAsp = 0.8; // 4:5 bust
    let disposed = false;

    const SIM = 0.6;
    const PULL = 0.012;
    const FLOW = 0.45;
    const STIR = -1.4;
    const DECAY = 1.0;
    const RADIUS = 3.2;
    const PUSH = 2.6;

    let A: FboTarget | null = null;
    let B: FboTarget | null = null;
    let W = 1;
    let H = 1;
    let simW = 1;
    let simH = 1;
    let dpr = 1;

    const buildFbos = () => {
      const r = host.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      simW = Math.max(32, Math.round(W * SIM));
      simH = Math.max(32, Math.round(H * SIM));
      if (A) {
        gl.deleteTexture(A.tex);
        gl.deleteFramebuffer(A.fb);
      }
      if (B) {
        gl.deleteTexture(B.tex);
        gl.deleteFramebuffer(B.fb);
      }
      A = makeTarget(simW, simH, activeFmt);
      B = makeTarget(simW, simH, activeFmt);
    };

    buildFbos();

    let drops: Drop[] = [];
    const mouse = {
      x: -1,
      y: -1,
      px: -1,
      py: -1,
      inside: false,
      down: false,
    };
    let simTime = 0;

    const addDrop = (
      x: number,
      y: number,
      amt: number,
      vx?: number,
      vy?: number
    ) => {
      drops.push({
        x,
        y,
        amt,
        vx: vx ?? rand(-0.004, 0.004),
        vy: vy ?? rand(-0.006, -0.002),
        life: 1,
      });
      if (drops.length > 4) drops.shift();
    };

    const DV = new Float32Array(16);
    const DVEL = new Float32Array(16);

    const step = () => {
      if (!A || !B) return;
      simTime += 1 / 60;
      const t = simTime;

      let mvx = 0;
      let mvy = 0;
      let amount = 0;
      const radius = (mouse.down ? 0.035 : 0.016) * RADIUS;
      if (mouse.inside && mouse.px >= 0) {
        mvx = (mouse.x - mouse.px) / W;
        mvy = -(mouse.y - mouse.py) / H;
        amount =
          (mouse.down
            ? 0.09
            : 0.035 * Math.min(1, Math.hypot(mvx, mvy) * 40)) * STIR;
      }
      mouse.px = mouse.x;
      mouse.py = mouse.y;

      for (let i = 0; i < 4; i++) {
        const dr = drops[i];
        if (dr) {
          dr.life -= 0.02;
          dr.x += dr.vx * 0.4;
          dr.y += dr.vy * 0.4;
          DV.set(
            [
              dr.x,
              dr.y,
              Math.max(0, dr.life) * dr.amt * 0.16,
              0.018 + (1 - dr.life) * 0.022,
            ],
            i * 4
          );
          DVEL.set([dr.vx, dr.vy, 0, 0], i * 4);
        } else {
          DV.set([0, 0, 0, 0.01], i * 4);
          DVEL.set([0, 0, 0, 0], i * 4);
        }
      }
      drops = drops.filter((dr) => dr.life > 0);

      gl.bindFramebuffer(gl.FRAMEBUFFER, B.fb);
      gl.viewport(0, 0, simW, simH);
      gl.useProgram(advect.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, A.tex);
      gl.uniform1i(advect.u.uPrev, 0);
      gl.uniform2f(advect.u.uRes, simW, simH);
      gl.uniform1f(advect.u.uTime, t);
      gl.uniform1f(advect.u.uAspect, W / H);
      gl.uniform1f(advect.u.uDecay, DECAY);
      gl.uniform1f(advect.u.uFlow, FLOW);
      gl.uniform1f(advect.u.uPull, targetTex ? PULL : 0);
      gl.uniform4f(
        advect.u.uMouse,
        mouse.x / W,
        1 - mouse.y / H,
        amount,
        radius
      );
      gl.uniform2f(
        advect.u.uMouseVel,
        clamp(mvx, -0.03, 0.03) * PUSH,
        clamp(mvy, -0.03, 0.03) * PUSH
      );
      gl.uniform4fv(advect.u.uDrops, DV);
      gl.uniform4fv(advect.u.uDropVel, DVEL);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      const tmp = A;
      A = B;
      B = tmp;
    };

    const draw = () => {
      if (!A || disposed) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(display.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, A.tex);
      gl.uniform1i(display.u.uInk, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, targetTex ?? dummyTex);
      gl.uniform1i(display.u.uPhoto, 1);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform2f(display.u.uRes, canvas.width, canvas.height);
      gl.uniform1f(display.u.uPortrait, targetTex ? 1 : 0);
      gl.uniform1f(display.u.uAsp, W / H);
      gl.uniform1f(display.u.uPAsp, tAsp);
      gl.uniform1f(display.u.uDark, themeRef.current === "dark" ? 1 : 0);
      gl.uniform1f(display.u.uTime, simTime);
      gl.uniform1f(display.u.uPx, dpr);
      gl.uniform1f(display.u.uFlow, FLOW);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const settle = (steps: number) => {
      for (let i = 0; i < steps; i++) step();
      draw();
    };

    drawNowRef.current = draw;

    let rafId = 0;
    let lastNow = 0;
    let acc = 0;
    let visible = false;

    const frame = (now: number) => {
      if (disposed) return;
      rafId = window.requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      acc += dt;
      let steps = 0;
      while (acc >= 1 / 60 && steps < 3) {
        step();
        acc -= 1 / 60;
        steps++;
      }
      if (steps > 0) draw();
    };

    const start = () => {
      if (rafId || !motionRef.current || !visible || document.hidden) return;
      lastNow = performance.now();
      acc = 0;
      rafId = window.requestAnimationFrame(frame);
    };

    const stop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    motionSyncRef.current = (on: boolean) => {
      if (on) {
        start();
      } else {
        stop();
        settle(140);
      }
    };

    // Initial 3 organic seed drops matching the reference tray
    const seedDrops = () => {
      addDrop(0.42, 0.62, 1.2, 0.001, -0.001);
      addDrop(0.6, 0.42, 1.0, -0.001, 0.001);
      addDrop(0.48, 0.3, 0.8, 0, 0.001);
    };

    img.onload = () => {
      if (disposed) return;
      const cropped = buildCroppedBustCanvas(img);
      tAsp = cropped.width / cropped.height;
      const tex = gl.createTexture();
      if (tex) {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          cropped
        );
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
        targetTex = tex;
        seedDrops();
        settle(motionRef.current ? 45 : 160);
      }
    };
    img.src = "/ibraheem.png";

    const io = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        if (visible) start();
        else stop();
      },
      { threshold: 0.01 }
    );
    io.observe(host);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    let lastW = W;
    let lastH = H;
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (disposed) return;
        const r = host.getBoundingClientRect();
        if (Math.round(r.width) === lastW && Math.abs(r.height - lastH) < 140) {
          return;
        }
        buildFbos();
        lastW = W;
        lastH = H;
        addDrop(0.5, 0.5, 0.9, 0, 0);
        settle(motionRef.current ? 40 : 140);
      }, 150);
    };
    window.addEventListener("resize", onResize, { passive: true });

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !visible) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      mouse.inside = x > 0 && y > 0 && x < r.width && y < r.height;
      if (mouse.px < 0 || !mouse.inside) {
        mouse.px = x;
        mouse.py = y;
      }
      mouse.x = x;
      mouse.y = y;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.target instanceof Element && e.target.closest("a,button")) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (e.pointerType !== "touch") mouse.down = true;
      addDrop(x / W, 1 - y / H, 1.2, 0, 0);
      if (!motionRef.current) settle(50);
    };

    const onPointerUp = () => {
      mouse.down = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    host.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);

    return () => {
      disposed = true;
      drawNowRef.current = null;
      motionSyncRef.current = null;
      stop();
      io.disconnect();
      window.clearTimeout(resizeTimer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      if (A) {
        gl.deleteTexture(A.tex);
        gl.deleteFramebuffer(A.fb);
      }
      if (B) {
        gl.deleteTexture(B.tex);
        gl.deleteFramebuffer(B.fb);
      }
      if (targetTex) gl.deleteTexture(targetTex);
      if (dummyTex) gl.deleteTexture(dummyTex);
      if (vbo) gl.deleteBuffer(vbo);
      gl.deleteProgram(advect.p);
      gl.deleteProgram(display.p);
    };
  }, []);

  return (
    <figure className="m-0 flex w-[min(100%,clamp(340px,38vw,560px))] flex-col items-center">
      <div
        ref={hostRef}
        className="relative aspect-[4/5] w-full overflow-hidden select-none touch-pan-y"
      >
        {/* Static cropped monochrome fallback if WebGL is unavailable */}
        {!glActive && fallbackUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={fallbackUrl}
            alt="Portrait of the MOBX Studio founder"
            draggable={false}
            className="absolute inset-0 size-full object-cover grayscale contrast-110"
          />
        ) : null}

        <canvas
          ref={canvasRef}
          aria-label="Interactive developing portrait of the MOBX Studio founder"
          data-testid="darkroom-portrait-canvas"
          className="absolute inset-0 block size-full"
          style={{ opacity: glActive ? 1 : 0 }}
        />
      </div>

      <figcaption className="mt-5 text-center font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
        <span className="hidden sm:inline">
          Stir the tray. It develops again.
        </span>
        <span className="inline sm:hidden">
          Tap to drop {theme === "dark" ? "champagne" : "ink"}. Watch it
          develop.
        </span>
      </figcaption>
    </figure>
  );
}
