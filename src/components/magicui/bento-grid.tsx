"use client";

import React, { type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function BentoGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid w-full auto-rows-[20rem] grid-cols-1 gap-5 md:grid-cols-3",
        className
      )}
    >
      {children}
    </div>
  );
}

export interface BentoCardProps {
  name: string;
  className?: string;
  background?: ReactNode;
  Icon?: React.ComponentType<{ className?: string }>;
  description?: string;
  href?: string;
  cta?: string;
  onAction?: () => void;
  children?: ReactNode;
  badge?: string;
}

export function BentoCard({
  name,
  className,
  background,
  Icon,
  description,
  href,
  cta = "Explore",
  onAction,
  children,
  badge,
}: BentoCardProps) {
  return (
    <div
      className={cn(
        "group relative col-span-1 flex flex-col justify-between overflow-hidden rounded-3xl",
        "card-3d-white transition-all duration-300 ease-out",
        "hover:-translate-y-1.5 hover:shadow-[0_28px_60px_-14px_rgba(255,0,127,0.34),0_8px_20px_-6px_rgba(255,0,127,0.16)]",
        className
      )}
    >
      {/* Top specular 3D rim */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-white to-transparent" />

      {/* Background Layer */}
      <div className="absolute inset-0 overflow-hidden">{background}</div>

      {/* Custom content slot */}
      {children && <div className="relative z-10 h-full">{children}</div>}

      {/* Default Footer Info + Hover CTA when children not overriding */}
      {!children && (
        <>
          <div className="pointer-events-none relative z-10 flex transform-gpu flex-col gap-1.5 p-6 mt-auto bg-gradient-to-t from-white via-white/95 to-transparent pt-14 transition-all duration-300 group-hover:-translate-y-8">
            <div className="flex items-center justify-between gap-2">
              {Icon && (
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ff007f] to-[#ff66b2] text-white shadow-[0_8px_18px_-4px_rgba(255,0,127,0.5)] transition-transform duration-300 group-hover:scale-90">
                  <Icon className="h-5 w-5" />
                </div>
              )}
              {badge && (
                <span className="rounded-full border border-pink-200 bg-pink-50 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#d4006a]">
                  {badge}
                </span>
              )}
            </div>
            <h3 className="mt-1 text-xl font-bold tracking-tight text-[#1f0614]">
              {name}
            </h3>
            {description && (
              <p className="line-clamp-2 text-sm text-[#6b2848]/85">{description}</p>
            )}
          </div>

          <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 flex w-full translate-y-8 transform-gpu flex-row items-center p-5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="pointer-events-auto inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold btn-3d-neon"
              >
                {cta}
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            ) : onAction ? (
              <button
                type="button"
                onClick={onAction}
                className="pointer-events-auto inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold btn-3d-neon"
              >
                {cta}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}
