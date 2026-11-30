"use client";

import { useEffect, useRef } from "react";
import type { ThemeMode } from "@/components/ExperienceProvider";
import { PLASMA_FRAGMENT_SHADER } from "@/lib/plasmaShader";

const VERTEX_SHADER = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

function toRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  return [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16) / 255) as [number, number, number];
}

function makePalette(colors: readonly string[]): Float32Array {
  const palette = new Float32Array(8 * 3);
  for (let index = 0; index < 8; index += 1) {
    palette.set(toRgb(colors[Math.min(index, colors.length - 1)]), index * 3);
  }
  return palette;
}

const THEME_PALETTES: Record<ThemeMode, Float32Array> = {
  paper: makePalette(["#E9E9E6", "#E4E2DE", "#D6D2CB", "#AAA69F"]),
  dark: makePalette(["#09090A", "#18181A", "#303034", "#69696E"]),
};

interface StudioPlasmaCanvasProps {
  theme: ThemeMode;
  motionEnabled: boolean;
}

export function StudioPlasmaCanvas({
  theme,
  motionEnabled,
}: StudioPlasmaCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef(theme);
  const motionRef = useRef(motionEnabled);
  const drawRef = useRef<() => void>(() => {});
  const startStopRef = useRef<() => void>(() => {});

  useEffect(() => {
    themeRef.current = theme;
    motionRef.current = motionEnabled;
  }, [theme, motionEnabled]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (!gl) return;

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

    const vertexShader = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragmentShader = compileShader(gl.FRAGMENT_SHADER, PLASMA_FRAGMENT_SHADER);
    if (!vertexShader || !fragmentShader) {
      if (vertexShader) gl.deleteShader(vertexShader);
      if (fragmentShader) gl.deleteShader(fragmentShader);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      return;
    }
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    const buffer = gl.createBuffer();
    if (!buffer) {
      gl.deleteProgram(program);
      return;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    gl.useProgram(program);

    const positionLocation = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      colors: gl.getUniformLocation(program, "u_colors[0]"),
      scene: gl.getUniformLocation(program, "u_scene"),
      shape: gl.getUniformLocation(program, "u_shape"),
      surface: gl.getUniformLocation(program, "u_surface"),
      finish: gl.getUniformLocation(program, "u_finish"),
      transform: gl.getUniformLocation(program, "u_transform"),
      space: gl.getUniformLocation(program, "u_space"),
      cursor: gl.getUniformLocation(program, "u_cursor"),
    };

    let activePalette: ThemeMode | null = null;
    let active = false;
    let inView = true;
    let frameId = 0;
    let startTime = 0;
    let elapsedSeconds = 0;

    const draw = (time: number) => {
      if (activePalette !== themeRef.current) {
        gl.uniform3fv(uniforms.colors, THEME_PALETTES[themeRef.current]);
        activePalette = themeRef.current;
      }

      gl.uniform4f(uniforms.scene, canvas.width, canvas.height, time, 4.0);
      gl.uniform4f(uniforms.shape, 1.5, 0.48, 0.5, 0.0);
      gl.uniform4f(uniforms.surface, 2.4, 0.92, 0.0, 1.0);
      // Hue stays neutral so the shader keeps the current theme palette.
      gl.uniform4f(uniforms.finish, 0.0, 0.61, 0.016, 0.35);
      gl.uniform4f(uniforms.transform, 7.0, 0.0, 0.16, 0.0);
      gl.uniform4f(uniforms.space, 0.0, 0.0, 0.0, 0.0);
      gl.uniform4f(uniforms.cursor, 0.0, 4.0, 0.65, 0.3);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    drawRef.current = () => draw(elapsedSeconds * 0.86);

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(rect.width * pixelRatio));
      const height = Math.max(1, Math.round(rect.height * pixelRatio));
      if (canvas.width === width && canvas.height === height) return;
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      if (!active) draw(elapsedSeconds * 0.86);
    };

    const stop = () => {
      if (active) elapsedSeconds = (performance.now() - startTime) / 1000;
      active = false;
      if (frameId) window.cancelAnimationFrame(frameId);
      frameId = 0;
    };

    const renderFrame = (now: number) => {
      if (!active) return;
      elapsedSeconds = (now - startTime) / 1000;
      draw(elapsedSeconds * 0.86);
      frameId = window.requestAnimationFrame(renderFrame);
    };

    const start = () => {
      if (!motionRef.current) {
        draw(elapsedSeconds * 0.86);
        return;
      }
      if (active || !inView || document.visibilityState !== "visible") return;
      startTime = performance.now() - elapsedSeconds * 1000;
      active = true;
      frameId = window.requestAnimationFrame(renderFrame);
    };
    startStopRef.current = () => {
      if (motionRef.current) start();
      else {
        stop();
        draw(elapsedSeconds * 0.86);
      }
    };

    resizeCanvas();
    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = Boolean(entry?.isIntersecting);
      if (inView) start();
      else stop();
    }, { rootMargin: "120px" });
    intersectionObserver.observe(canvas);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") start();
      else stop();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    start();

    return () => {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      drawRef.current = () => {};
      startStopRef.current = () => {};
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, []);

  useEffect(() => {
    if (!motionEnabled) drawRef.current();
  }, [theme, motionEnabled]);

  useEffect(() => {
    startStopRef.current();
  }, [motionEnabled]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="studio-plasma-canvas absolute inset-0 block h-full w-full"
    />
  );
}
