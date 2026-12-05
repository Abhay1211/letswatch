"use client";

import { useEffect, useRef, useState } from "react";

const VERTEX_SHADER_SOURCE = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SOURCE = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_scale;
uniform vec2 u_mouse;
uniform vec3 u_colors[8];
uniform int u_color_count;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 3; i++) {
    value += amp * noise(p);
    p *= 2.02;
    amp *= 0.5;
  }
  return value;
}

void main() {
  float minRes = max(1.0, min(u_resolution.x, u_resolution.y));
  vec2 p = ((gl_FragCoord.xy - 0.5 * u_resolution) / minRes) * u_scale;
  float t = u_time;

  // Global drift + fbm warp
  p += 0.14 * vec2(sin(t * 0.31), cos(t * 0.23));
  vec2 warp = vec2(fbm(p * 1.4 + t * 0.12), fbm(p * 1.4 - t * 0.11 + 4.2));
  p += (warp - 0.5) * 0.24;

  // Subtle cursor push
  vec2 mouseNorm = ((u_mouse - 0.5 * u_resolution) / minRes) * u_scale;
  vec2 toMouse = p - mouseNorm;
  float mouseDist = length(toMouse);
  if (mouseDist > 0.001) {
    p += normalize(toMouse) * exp(-mouseDist * 2.2) * 0.08;
  }

  vec3 sumColor = u_colors[0] * 0.15;
  float sumWeight = 0.15;

  for (int i = 0; i < 8; i++) {
    if (i >= u_color_count) break;
    float fi = float(i);
    float seed = fi * 1.37;
    float intensity = 0.35 + 0.15 * sin(fi * 1.9);
    vec2 c = vec2(
      sin(t * (0.21 + fi * 0.071) + fi * 2.4 + seed),
      cos(t * (0.17 + fi * 0.093) + fi * 1.7)
    ) * (0.45 + intensity * 0.35);

    vec2 d = p - c;
    float w = exp(-dot(d, d) * 6.0);
    sumColor += u_colors[i] * w;
    sumWeight += w;
  }

  vec3 col = sumColor / sumWeight;

  // Subtle vignette + faint grain
  float vig = 1.0 - 0.28 * dot(p * 0.55, p * 0.55);
  col *= clamp(vig, 0.45, 1.0);
  float grain = (hash(gl_FragCoord.xy + fract(t) * 100.0) - 0.5) * 0.018;
  col = clamp(col + grain, 0.0, 1.0);

  gl_FragColor = vec4(col, 1.0);
}
`;

function parseCssColorToRgb(
  colorStr: string,
  parserCtx: CanvasRenderingContext2D | null
): [number, number, number] {
  if (!parserCtx || !colorStr) return [0.04, 0.04, 0.06];
  parserCtx.fillStyle = "#000000";
  parserCtx.fillStyle = colorStr;
  const normalized = parserCtx.fillStyle;

  if (normalized.startsWith("#")) {
    const hex = normalized.slice(1);
    if (hex.length === 6) {
      return [
        parseInt(hex.slice(0, 2), 16) / 255,
        parseInt(hex.slice(2, 4), 16) / 255,
        parseInt(hex.slice(4, 6), 16) / 255,
      ];
    }
  }

  const match = normalized.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (match) {
    return [
      Number(match[1]) / 255,
      Number(match[2]) / 255,
      Number(match[3]) / 255,
    ];
  }

  return [0.05, 0.04, 0.08];
}

function readShaderPalette(
  parserCtx: CanvasRenderingContext2D | null
): number[] {
  const styles = getComputedStyle(document.documentElement);
  const vars = ["--bg", "--bg-elev", "--accent", "--accent-glow", "--border-strong", "--bg-elev"];
  const flat: number[] = [];

  for (const name of vars) {
    const raw = styles.getPropertyValue(name).trim();
    const [r, g, b] = parseCssColorToRgb(raw, parserCtx);
    flat.push(r, g, b);
  }

  // Pad to 8 vec3 entries (24 floats)
  while (flat.length < 24) {
    flat.push(flat[0] ?? 0.04, flat[1] ?? 0.04, flat[2] ?? 0.06);
  }

  return flat;
}

export default function ShaderBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [useWebGL, setUseWebGL] = useState(false);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 769px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      setUseWebGL(desktopQuery.matches && !motionQuery.matches);
    };
    update();

    desktopQuery.addEventListener("change", update);
    motionQuery.addEventListener("change", update);

    return () => {
      desktopQuery.removeEventListener("change", update);
      motionQuery.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!useWebGL) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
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

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "u_resolution");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uScale = gl.getUniformLocation(program, "u_scale");
    const uMouse = gl.getUniformLocation(program, "u_mouse");
    const uColors = gl.getUniformLocation(program, "u_colors");
    const uColorCount = gl.getUniformLocation(program, "u_color_count");

    const parserCanvas = document.createElement("canvas");
    parserCanvas.width = 1;
    parserCanvas.height = 1;
    const parserCtx = parserCanvas.getContext("2d");

    let palette = new Float32Array(readShaderPalette(parserCtx));
    let mouseTarget = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
    const mouseCurrent = { ...mouseTarget };
    let isVisible = true;
    let rafId = 0;
    let lastFrameTime = 0;
    const startTime = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let w = Math.floor(window.innerWidth * dpr);
      let h = Math.floor(window.innerHeight * dpr);
      const maxPixels = 2_000_000;
      if (w * h > maxPixels) {
        const ratio = Math.sqrt(maxPixels / (w * h));
        w = Math.floor(w * ratio);
        h = Math.floor(h * ratio);
      }
      canvas.width = Math.max(1, w);
      canvas.height = Math.max(1, h);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();

    const handlePointerMove = (e: PointerEvent) => {
      const dpr = canvas.width / Math.max(1, window.innerWidth);
      mouseTarget = {
        x: e.clientX * dpr,
        y: (window.innerHeight - e.clientY) * dpr,
      };
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 }
    );
    intersectionObserver.observe(canvas);

    const mutationObserver = new MutationObserver(() => {
      palette = new Float32Array(readShaderPalette(parserCtx));
    });
    mutationObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class", "style"],
    });

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (document.hidden || !isVisible) return;
      if (now - lastFrameTime < 33) return; // ~30fps cap
      lastFrameTime = now;

      mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.06;
      mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.06;

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (now - startTime) * 0.001);
      gl.uniform1f(uScale, 1.15);
      gl.uniform2f(uMouse, mouseCurrent.x, mouseCurrent.y);
      gl.uniform3fv(uColors, palette);
      gl.uniform1i(uColorCount, 6);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      intersectionObserver.disconnect();
      mutationObserver.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
      const loseCtx = gl.getExtension("WEBGL_lose_context");
      loseCtx?.loseContext();
    };
  }, [useWebGL]);

  if (!useWebGL) {
    return <div className="shader-fallback" aria-hidden="true" />;
  }

  return (
    <canvas
      ref={canvasRef}
      className="shader-canvas"
      aria-hidden="true"
    />
  );
}
