"use client";

import React, { useCallback, useEffect, useId, useRef } from "react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/ThemeProvider";

export interface MorphingTextProps {
  texts: string[];
  className?: string;
  morphTime?: number;
  cooldownTime?: number;
}

export function MorphingText({
  texts,
  className,
  morphTime = 1.4,
  cooldownTime = 1.6,
}: MorphingTextProps) {
  const { isNight } = useTheme();
  const safeTexts = texts.length > 0 ? texts : ["Creative Technologist"];
  const filterId = useId().replace(/:/g, "");
  const text1Ref = useRef<HTMLSpanElement>(null);
  const text2Ref = useRef<HTMLSpanElement>(null);

  const textIndexRef = useRef(0);
  const morphRef = useRef(0);
  const cooldownRef = useRef(cooldownTime);
  const timeRef = useRef(Date.now());

  const setStyles = useCallback(
    (fraction: number) => {
      const current1 = text1Ref.current;
      const current2 = text2Ref.current;
      if (!current1 || !current2) return;

      const clamped = Math.max(0.001, Math.min(1, fraction));
      current2.style.filter = `blur(${Math.min(8 / clamped - 8, 100)}px)`;
      current2.style.opacity = `${Math.pow(clamped, 0.4) * 100}%`;

      const inverted = Math.max(0.001, 1 - clamped);
      current1.style.filter = `blur(${Math.min(8 / inverted - 8, 100)}px)`;
      current1.style.opacity = `${Math.pow(inverted, 0.4) * 100}%`;

      current1.textContent = safeTexts[textIndexRef.current % safeTexts.length];
      current2.textContent = safeTexts[(textIndexRef.current + 1) % safeTexts.length];
    },
    [safeTexts]
  );

  useEffect(() => {
    textIndexRef.current = 0;
    morphRef.current = 0;
    cooldownRef.current = cooldownTime;
    timeRef.current = Date.now();

    if (safeTexts.length === 1) {
      if (text1Ref.current) {
        text1Ref.current.textContent = safeTexts[0];
        text1Ref.current.style.opacity = "100%";
        text1Ref.current.style.filter = "none";
      }
      if (text2Ref.current) {
        text2Ref.current.style.opacity = "0%";
      }
      return;
    }

    let animationFrameId = 0;

    const doCooldown = () => {
      morphRef.current = 0;
      const current1 = text1Ref.current;
      const current2 = text2Ref.current;
      if (current1 && current2) {
        current2.style.filter = "none";
        current2.style.opacity = "100%";
        current1.style.filter = "none";
        current1.style.opacity = "0%";
      }
    };

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const newTime = Date.now();
      const dt = (newTime - timeRef.current) / 1000;
      timeRef.current = newTime;

      cooldownRef.current -= dt;
      if (cooldownRef.current <= 0) {
        if (morphRef.current === 0 && cooldownRef.current + dt > 0) {
          textIndexRef.current = (textIndexRef.current + 1) % safeTexts.length;
        }
        morphRef.current += dt;
        const fraction = morphRef.current / morphTime;
        if (fraction > 1) {
          cooldownRef.current = cooldownTime;
          doCooldown();
        } else {
          setStyles(fraction);
        }
      } else {
        doCooldown();
      }
    };

    setStyles(1);
    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [safeTexts, morphTime, cooldownTime, setStyles]);

  return (
    <div
      className={cn(
        "relative mx-auto h-14 w-full select-none text-center font-extrabold leading-none tracking-tight sm:h-16",
        className
      )}
      style={{ filter: `url(#${filterId}) blur(0.35px)` }}
    >
      <span
        ref={text1Ref}
        className={cn(
          "absolute inset-x-0 top-0 m-auto inline-block w-full bg-clip-text text-transparent",
          isNight
            ? "bg-gradient-to-r from-[#00ff88] via-[#39ff14] to-[#6ee7b7] drop-shadow-[0_4px_16px_rgba(0,255,136,0.35)]"
            : "bg-gradient-to-r from-[#ff007f] via-[#ff3ea5] to-[#b8005b] drop-shadow-[0_4px_14px_rgba(255,0,127,0.28)]"
        )}
      />
      <span
        ref={text2Ref}
        className={cn(
          "absolute inset-x-0 top-0 m-auto inline-block w-full bg-clip-text text-transparent",
          isNight
            ? "bg-gradient-to-r from-[#00ff88] via-[#39ff14] to-[#6ee7b7] drop-shadow-[0_4px_16px_rgba(0,255,136,0.35)]"
            : "bg-gradient-to-r from-[#ff007f] via-[#ff3ea5] to-[#b8005b] drop-shadow-[0_4px_14px_rgba(255,0,127,0.28)]"
        )}
      />

      <svg className="hidden" aria-hidden>
        <defs>
          <filter id={filterId}>
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 255 -140"
            />
          </filter>
        </defs>
      </svg>
    </div>
  );
}
