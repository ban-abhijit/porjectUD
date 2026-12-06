"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export function ScrollRevealSection({
  children,
  className,
  id,
  initiallyVisible = false,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  initiallyVisible?: boolean;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [revealed, setRevealed] = useState(initiallyVisible);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const checkPosition = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.9) {
        setRevealed(true);
      }
    };

    checkPosition();

    if (typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (
            entry.isIntersecting ||
            entry.boundingClientRect.top < window.innerHeight * 0.85
          ) {
            setRevealed(true);
          } else if (entry.boundingClientRect.top >= window.innerHeight * 0.92) {
            // Keep sections below the viewport (yet to be scrolled) gently blurred
            setRevealed(false);
          }
        }
      },
      {
        threshold: [0, 0.06, 0.15],
        rootMargin: "0px 0px -48px 0px",
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id={id}
      className={cn(
        "transition-[filter,opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[filter,opacity,transform]",
        revealed
          ? "translate-y-0 opacity-100 blur-0"
          : "translate-y-3 opacity-80 blur-[4px]",
        className
      )}
    >
      {children}
    </section>
  );
}
