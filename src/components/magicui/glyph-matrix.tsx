"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface GlyphMatrixProps {
  className?: string;
  glyphs?: string;
  cellSize?: number;
  baseColor?: string;
  activeColor?: string;
  fps?: number;
}

const DEFAULT_GLYPHS = "01✦◆◈❖✧•+×#%@░▒";

export function GlyphMatrix({
  className,
  glyphs = DEFAULT_GLYPHS,
  cellSize = 24,
  baseColor = "rgba(255, 0, 127, 0.14)",
  activeColor = "rgba(255, 0, 127, 0.72)",
  fps = 14,
}: GlyphMatrixProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId = 0;
    let lastTick = 0;
    let grid: { char: string; phase: number; speed: number }[] = [];
    let cols = 0;
    let rows = 0;

    const rebuildGrid = () => {
      const parent = canvas.parentElement;
      const width = parent ? parent.clientWidth : window.innerWidth;
      const height = parent ? parent.clientHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / cellSize);
      rows = Math.ceil(height / cellSize);
      grid = Array.from({ length: cols * rows }, () => ({
        char: glyphs[Math.floor(Math.random() * glyphs.length)],
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 1.4,
      }));
    };

    rebuildGrid();

    const resizeObserver = new ResizeObserver(rebuildGrid);
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const onPointerMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    const parentEl = canvas.parentElement ?? canvas;
    parentEl.addEventListener("mousemove", onPointerMove);
    parentEl.addEventListener("mouseleave", onPointerLeave);

    const frameInterval = 1000 / fps;

    const render = (now: number) => {
      animationId = requestAnimationFrame(render);
      if (now - lastTick < frameInterval) return;
      lastTick = now;

      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      ctx.clearRect(0, 0, width, height);
      ctx.font = `600 ${Math.max(10, Math.floor(cellSize * 0.5))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const time = now * 0.0018;
      const { x: px, y: py, active } = pointerRef.current;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const cell = grid[idx];
          if (!cell) continue;

          if (Math.random() < 0.035) {
            cell.char = glyphs[Math.floor(Math.random() * glyphs.length)];
          }

          const cx = c * cellSize + cellSize / 2;
          const cy = r * cellSize + cellSize / 2;
          const wave = (Math.sin(time * cell.speed + cell.phase + c * 0.25 + r * 0.2) + 1) * 0.5;

          let distBoost = 0;
          if (active) {
            const dist = Math.hypot(cx - px, cy - py);
            if (dist < 140) {
              distBoost = 1 - dist / 140;
            }
          }

          const highlight = distBoost > 0.25 || wave > 0.88;
          ctx.fillStyle = highlight ? activeColor : baseColor;
          ctx.globalAlpha = highlight ? 0.35 + distBoost * 0.65 : 0.28 + wave * 0.45;
          ctx.fillText(cell.char, cx, cy);
        }
      }
      ctx.globalAlpha = 1;
    };

    animationId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      parentEl.removeEventListener("mousemove", onPointerMove);
      parentEl.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [glyphs, cellSize, baseColor, activeColor, fps]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={cn("pointer-events-none h-full w-full", className)}
    />
  );
}
