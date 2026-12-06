"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Mail, MapPin, Sparkles } from "lucide-react";
import type { PortfolioProfile } from "@/lib/types";
import { NeonGradientCard } from "@/components/magicui/neon-gradient-card";
import { GlyphMatrix } from "@/components/magicui/glyph-matrix";
import { MorphingText } from "@/components/magicui/morphing-text";
import { DropNoteForm } from "@/components/DropNoteForm";
import { ScrollRevealSection } from "@/components/ScrollRevealSection";
import { useTheme } from "@/components/ThemeProvider";
import { cn } from "@/lib/utils";

export function NotesView({ profile }: { profile: PortfolioProfile }) {
  const { isNight } = useTheme();

  return (
    <div className="space-y-[2.4rem]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="btn-3d-white inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold"
        >
          <ArrowLeft className="h-4 w-4 text-[var(--accent)]" />
          Back to Portfolio
        </Link>
      </div>

      <ScrollRevealSection initiallyVisible>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Creator Info Card */}
          <div className="lg:col-span-5">
            <NeonGradientCard
              enable3DTilt
              borderRadius={26}
              contentClassName="relative p-6 sm:p-8"
            >
              <div className="pointer-events-none absolute inset-0 opacity-35">
                <GlyphMatrix
                  cellSize={26}
                  fps={12}
                  baseColor={isNight ? "rgba(0, 255, 136, 0.12)" : "rgba(255, 0, 127, 0.12)"}
                  activeColor={isNight ? "rgba(57, 255, 20, 0.6)" : "rgba(255, 0, 127, 0.6)"}
                />
              </div>

              <div className="relative z-10 flex flex-col items-center text-center">
                <div
                  className={cn(
                    "relative h-28 w-28 overflow-hidden rounded-3xl border-4",
                    isNight
                      ? "border-[#00ff88]/60 shadow-[0_18px_38px_-10px_rgba(0,255,136,0.4)]"
                      : "border-white shadow-[0_18px_38px_-10px_rgba(255,0,127,0.45)]"
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={profile.pfp}
                    alt={profile.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <span className="theme-badge mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                  {profile.availability || "Open for Inquiries"}
                </span>

                <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--ink-primary)]">
                  {profile.name}
                </h1>

                <MorphingText
                  texts={profile.roles}
                  className="mt-1 min-h-10 text-lg sm:min-h-12 sm:text-xl"
                />

                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {profile.bio}
                </p>

                <div className="mt-6 w-full space-y-2.5 text-left">
                  <div className="card-3d-white flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-[var(--ink-primary)]">
                    <Mail className="h-4 w-4 flex-shrink-0 text-[var(--accent)]" />
                    <span className="truncate">{profile.email}</span>
                  </div>
                  {profile.location && (
                    <div className="card-3d-white flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-[var(--ink-primary)]">
                      <MapPin className="h-4 w-4 flex-shrink-0 text-[var(--accent)]" />
                      <span>{profile.location}</span>
                    </div>
                  )}
                </div>
              </div>
            </NeonGradientCard>
          </div>

          {/* Right Client Drop Note Form */}
          <div className="lg:col-span-7">
            <DropNoteForm recipientName={profile.name} />
          </div>
        </div>
      </ScrollRevealSection>
    </div>
  );
}
