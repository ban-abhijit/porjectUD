"use client";

import React from "react";
import { GlyphMatrix } from "@/components/magicui/glyph-matrix";
import { useTheme } from "@/components/ThemeProvider";

export function AmbientBackground() {
  const { isNight } = useTheme();

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="perspective-grid absolute inset-0 opacity-55 [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)]" />
      <div className="absolute inset-0 opacity-45">
        <GlyphMatrix
          cellSize={36}
          fps={10}
          baseColor={isNight ? "rgba(0, 255, 136, 0.1)" : "rgba(255, 0, 127, 0.11)"}
          activeColor={isNight ? "rgba(57, 255, 20, 0.48)" : "rgba(255, 0, 127, 0.45)"}
        />
      </div>
      <div
        className={
          isNight
            ? "absolute -left-24 top-10 h-96 w-96 rounded-full bg-[#00ff88]/10 blur-3xl"
            : "absolute -left-24 top-10 h-96 w-96 rounded-full bg-[#ff007f]/10 blur-3xl"
        }
      />
      <div
        className={
          isNight
            ? "absolute -right-24 top-40 h-96 w-96 rounded-full bg-[#39ff14]/10 blur-3xl"
            : "absolute -right-24 top-40 h-96 w-96 rounded-full bg-[#ff70b8]/18 blur-3xl"
        }
      />
    </div>
  );
}
