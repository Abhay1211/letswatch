"use client";

import { useEffect, useRef } from "react";
import { createNoise3D } from "simplex-noise";

type WavyBackgroundProps = {
  colors?: string[];
  waveWidth?: number;
  blur?: number;
  speed?: "fast" | "slow";
  waveOpacity?: number;
  backgroundFill?: string;
  className?: string;
};

function readThemeWavePalette(): string[] {
  const styles = getComputedStyle(document.documentElement);
  const vars = [
    "--accent",
    "--accent-glow",
    "--border-strong",
    "--accent",
    "--fg",
  ];
  const resolved = vars
    .map((v) => styles.getPropertyValue(v).trim())
    .filter(Boolean);
  return resolved.length > 0
    ? resolved
    : ["#8b5cf6", "rgba(139,92,246,0.4)", "rgba(139,92,246,0.45)", "#f5f5f7"];
}

export default function WavyBackground({
  colors,
  waveWidth = 50,
  blur = 10,
  speed = "fast",
  waveOpacity = 0.5,
  backgroundFill,
  className = "",
}: WavyBackgroundProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const noise = createNoise3D();
    const isSafari =
      typeof navigator !== "undefined" &&
      navigator.userAgent.includes("Safari") &&
      !navigator.userAgent.includes("Chrome");

    if (isSafari) {
      canvas.style.filter = `blur(${blur}px)`;
    } else {
      canvas.style.filter = "";
    }

    let palette = colors && colors.length > 0 ? colors : readThemeWavePalette();
    let width = wrapper.clientWidth || 800;
    let height = wrapper.clientHeight || 300;
    let nt = 0;
    let rafId = 0;

    const resize = () => {
      width = wrapper.clientWidth || 800;
      height = wrapper.clientHeight || 300;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const drawFrame = () => {
      if (backgroundFill) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = backgroundFill;
        ctx.fillRect(0, 0, width, height);
      } else {
        ctx.clearRect(0, 0, width, height);
      }

      if (!isSafari) {
        ctx.filter = `blur(${blur}px)`;
      }

      ctx.globalAlpha = waveOpacity;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.lineWidth = waveWidth;
        ctx.strokeStyle = palette[i % palette.length];
        for (let x = 0; x <= width; x += 5) {
          const y = noise(x / 800, 0.3 * i, nt) * 100;
          if (x === 0) {
            ctx.moveTo(x, y + height * 0.5);
          } else {
            ctx.lineTo(x, y + height * 0.5);
          }
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const render = () => {
      nt += speed === "slow" ? 0.001 : 0.002;
      drawFrame();
      if (!reducedMotion.matches) {
        rafId = requestAnimationFrame(render);
      }
    };

    if (reducedMotion.matches) {
      drawFrame();
    } else {
      rafId = requestAnimationFrame(render);
    }

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reducedMotion.matches) {
        drawFrame();
      }
    });
    resizeObserver.observe(wrapper);

    const mutationObserver = new MutationObserver(() => {
      if (!colors || colors.length === 0) {
        palette = readThemeWavePalette();
        if (reducedMotion.matches) {
          drawFrame();
        }
      }
    });
    mutationObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class", "style"],
    });

    const handleMotionChange = () => {
      cancelAnimationFrame(rafId);
      if (reducedMotion.matches) {
        drawFrame();
      } else {
        rafId = requestAnimationFrame(render);
      }
    };
    reducedMotion.addEventListener("change", handleMotionChange);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      reducedMotion.removeEventListener("change", handleMotionChange);
    };
  }, [colors, waveWidth, blur, speed, waveOpacity, backgroundFill]);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className={`wavy-canvas-wrap ${className}`}
    >
      <canvas ref={canvasRef} className="wavy-canvas" />
    </div>
  );
}
