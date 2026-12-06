"use client";

import React, { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/ThemeProvider";

interface NeonColorsProps {
  firstColor: string;
  secondColor: string;
}

export interface NeonGradientCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  borderSize?: number;
  borderRadius?: number;
  neonColors?: NeonColorsProps;
  enable3DTilt?: boolean;
}

export function NeonGradientCard({
  className,
  contentClassName,
  children,
  borderSize = 3,
  borderRadius = 24,
  neonColors,
  enable3DTilt = true,
  ...props
}: NeonGradientCardProps) {
  const { isNight } = useTheme();
  const resolvedNeonColors = neonColors ?? (
    isNight
      ? { firstColor: "#00ff88", secondColor: "#39ff14" }
      : { firstColor: "#ff007f", secondColor: "#ff8fd0" }
  );
  const effectiveFirst = isNight && resolvedNeonColors.firstColor === "#ff007f"
    ? "#00ff88"
    : resolvedNeonColors.firstColor;
  const effectiveSecond = isNight && (resolvedNeonColors.secondColor === "#ff8fd0" || resolvedNeonColors.secondColor === "#ff66b2")
    ? "#39ff14"
    : resolvedNeonColors.secondColor;

  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const { offsetWidth, offsetHeight } = containerRef.current;
        setDimensions({ width: offsetWidth, height: offsetHeight });
      }
    };
    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enable3DTilt || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: (0.5 - y) * 8,
      rotateY: (x - 0.5) * 9,
      glowX: x * 100,
      glowY: y * 100,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        {
          "--border-size": `${borderSize}px`,
          "--border-radius": `${borderRadius}px`,
          "--neon-first-color": effectiveFirst,
          "--neon-second-color": effectiveSecond,
          "--card-width": `${dimensions.width}px`,
          "--card-height": `${dimensions.height}px`,
          "--card-content-radius": `${Math.max(borderRadius - borderSize, 8)}px`,
          "--pseudo-element-background-image": isNight
            ? `linear-gradient(135deg, ${effectiveFirst} 0%, #07120c 48%, ${effectiveSecond} 100%)`
            : `linear-gradient(135deg, ${effectiveFirst} 0%, #ffffff 48%, ${effectiveSecond} 100%)`,
          "--pseudo-element-width": `${dimensions.width + borderSize * 2}px`,
          "--pseudo-element-height": `${dimensions.height + borderSize * 2}px`,
          "--after-blur": `${Math.max(dimensions.width / 5, 28)}px`,
          transform: enable3DTilt
            ? `perspective(1100px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`
            : undefined,
          transition: "transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)",
        } as CSSProperties
      }
      className={cn(
        "relative z-10 w-full rounded-[var(--border-radius)] will-change-transform",
        isNight
          ? "shadow-[0_24px_52px_-14px_rgba(0,255,136,0.28),0_10px_24px_-8px_rgba(0,0,0,0.85)]"
          : "shadow-[0_24px_48px_-14px_rgba(255,0,127,0.28),0_10px_20px_-8px_rgba(31,6,20,0.12)]",
        className
      )}
      {...props}
    >
      {/* 3D Extruded lower lip */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-2 -bottom-1.5 -z-20 h-6 rounded-[var(--border-radius)] opacity-65 blur-[1px]",
          isNight
            ? "bg-gradient-to-r from-[#00994d] via-[#00ff88] to-[#00994d]"
            : "bg-gradient-to-r from-[#d4006a] via-[#ff4da6] to-[#d4006a]"
        )}
      />

      {/* Animated Neon Gradient Border + Outer Glow */}
      <div
        className={cn(
          "relative h-full w-full rounded-[var(--border-radius)] p-[var(--border-size)]",
          isNight
            ? "bg-[linear-gradient(135deg,var(--neon-first-color)_0%,#07140d_48%,var(--neon-second-color)_100%)]"
            : "bg-[linear-gradient(135deg,var(--neon-first-color)_0%,#ffffff_48%,var(--neon-second-color)_100%)]",
          "bg-[length:200%_200%] animate-background-position-spin"
        )}
      >
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute -inset-1 -z-10 rounded-[var(--border-radius)] opacity-45 blur-xl bg-[length:200%_200%] animate-background-position-spin",
            isNight
              ? "bg-[linear-gradient(135deg,var(--neon-first-color),#040c07,var(--neon-second-color))]"
              : "bg-[linear-gradient(135deg,var(--neon-first-color),#ffffff,var(--neon-second-color))]"
          )}
        />

        {/* Crisp 3D Inner Surface */}
        <div
          style={{
            backgroundImage: isNight
              ? `radial-gradient(circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(13, 24, 18, 0.98) 0%, rgba(7, 13, 9, 0.98) 65%, rgba(4, 8, 6, 0.99) 100%)`
              : `radial-gradient(circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(255, 255, 255, 1) 0%, rgba(255, 245, 251, 0.96) 65%, rgba(255, 232, 244, 0.94) 100%)`,
          }}
          className={cn(
            "relative h-full w-full overflow-hidden rounded-[var(--card-content-radius)]",
            isNight
              ? "shadow-[inset_0_1px_2px_rgba(0,255,136,0.22),inset_0_-3px_12px_rgba(0,255,136,0.08)]"
              : "shadow-[inset_0_2px_4px_rgba(255,255,255,1),inset_0_-3px_10px_rgba(255,0,127,0.08)]",
            contentClassName
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
