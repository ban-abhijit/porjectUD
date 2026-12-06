"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Mail,
  MapPin,
  ArrowUpRight,
  MessageSquareHeart,
  Copy,
  Check,
  Globe,
  Share2,
} from "lucide-react";
import type { PortfolioData, WebsiteLink, WebsitePreviewMetadata } from "@/lib/types";
import { NeonGradientCard } from "@/components/magicui/neon-gradient-card";
import { BentoGrid } from "@/components/magicui/bento-grid";
import { GlyphMatrix } from "@/components/magicui/glyph-matrix";
import { MorphingText } from "@/components/magicui/morphing-text";
import { SocialIcon } from "@/components/SocialIcon";
import {
  WebsiteAnimatedModal,
  WebsiteBentoPreviewCard,
} from "@/components/AnimatedWebsitePreview";
import { DropNoteForm } from "@/components/DropNoteForm";
import { ScrollRevealSection } from "@/components/ScrollRevealSection";
import { useTheme } from "@/components/ThemeProvider";
import { cn, normalizeUrl } from "@/lib/utils";

export function PortfolioView({ initialData }: { initialData: PortfolioData }) {
  const { profile, websites, socials } = initialData;
  const { isNight } = useTheme();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeStage, setActiveStage] = useState<{
    site: WebsiteLink;
    preview: WebsitePreviewMetadata | null;
  } | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {}
  };

  return (
    <div className="space-y-[4.2rem]">
      {/* 3D Hero Neon Gradient Card */}
      <ScrollRevealSection initiallyVisible>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <NeonGradientCard
            borderSize={3}
            borderRadius={28}
            contentClassName="relative p-6 sm:p-10"
          >
            {/* Ambient Glyph Matrix inside Hero Card */}
            <div className="pointer-events-none absolute inset-0 opacity-35">
              <GlyphMatrix
                cellSize={28}
                fps={12}
                baseColor={isNight ? "rgba(0, 255, 136, 0.12)" : "rgba(255, 0, 127, 0.12)"}
                activeColor={isNight ? "rgba(57, 255, 20, 0.6)" : "rgba(255, 0, 127, 0.55)"}
              />
            </div>

            <div className="relative z-10 flex flex-col items-center gap-8 md:flex-row md:items-center md:justify-between">
              {/* Left: 3D Floating PFP */}
              <div className="relative flex-shrink-0">
                <div className="animate-float-3d relative">
                  <div
                    className={cn(
                      "absolute -inset-2 rounded-[2rem] opacity-75 blur-lg",
                      isNight
                        ? "bg-gradient-to-tr from-[#00ff88] via-[#0a1c12] to-[#39ff14]"
                        : "bg-gradient-to-tr from-[#ff007f] via-white to-[#ff66b2]"
                    )}
                  />
                  <div
                    className={cn(
                      "relative h-40 w-40 overflow-hidden rounded-[1.8rem] border-4 sm:h-48 sm:w-48",
                      isNight
                        ? "border-[#00ff88]/60 bg-[#07110b] shadow-[0_22px_45px_-10px_rgba(0,255,136,0.4)]"
                        : "border-white bg-white shadow-[0_22px_45px_-10px_rgba(255,0,127,0.45)]"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={profile.pfp}
                      alt={profile.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                {profile.availability && (
                  <div className="card-3d-white absolute -bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1 text-[11px] font-extrabold text-[var(--accent-deep)]">
                    <span
                      className={cn(
                        "h-2 w-2 animate-pulse rounded-full",
                        isNight
                          ? "bg-[#39ff14] shadow-[0_0_8px_#39ff14]"
                          : "bg-[#ff007f] shadow-[0_0_8px_#ff007f]"
                      )}
                    />
                    {profile.availability}
                  </div>
                )}
              </div>

              {/* Right: Name, Morphing Text, Bio, Contact Pills */}
              <div className="flex-1 text-center md:text-left">
                {profile.location && (
                  <div className="theme-badge inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold shadow-xs">
                    <span className="inline-flex items-center gap-1 text-[var(--ink-muted)]">
                      <MapPin className="h-3 w-3 text-[var(--accent)]" />
                      {profile.location}
                    </span>
                  </div>
                )}

                <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-5xl lg:text-6xl">
                  {profile.name}
                </h1>

                {/* Magic UI MorphingText */}
                <div className="mt-2 max-w-xl md:mx-0">
                  <MorphingText
                    texts={profile.roles}
                    className="min-h-14 text-2xl sm:min-h-16 sm:text-3xl md:text-left [&>span]:md:text-left"
                  />
                </div>

                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
                  {profile.bio}
                </p>

                {/* Email + CTA */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                  <a
                    href="#drop-note"
                    className="btn-3d-neon inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold"
                  >
                    <MessageSquareHeart className="h-4 w-4" />
                    Drop a Note
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="btn-3d-white inline-flex max-w-full items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-4 w-4 flex-shrink-0 text-[var(--accent)]" />
                        <span className="truncate">Copied {profile.email}</span>
                      </>
                    ) : (
                      <>
                        <Mail className="h-4 w-4 flex-shrink-0 text-[var(--accent)]" />
                        <span className="truncate">{profile.email}</span>
                        <Copy className="h-3.5 w-3.5 flex-shrink-0 opacity-60" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </NeonGradientCard>
        </motion.div>
      </ScrollRevealSection>

      {/* Bento Grid: Animated Website Links + Social Matrix */}
      <ScrollRevealSection className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="theme-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider shadow-xs">
              <Globe className="h-3.5 w-3.5 text-[var(--accent)]" />
              Interactive Bento Showcase
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--ink-primary)]">
              My Blogs
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              Hover or open any attached website link for its live 3D animated website preview stage.
            </p>
          </div>
        </div>

        <BentoGrid className="auto-rows-auto">
          {websites.map((site, idx) => (
            <WebsiteBentoPreviewCard
              key={site.id}
              site={site}
              spanClass={
                site.featured || idx === 0
                  ? "md:col-span-2"
                  : "md:col-span-1"
              }
              onOpenStage={(selectedSite, preview) =>
                setActiveStage({ site: selectedSite, preview })
              }
            />
          ))}
        </BentoGrid>
      </ScrollRevealSection>

      {/* 3D Social Media Bento Card with GlyphMatrix */}
      <ScrollRevealSection>
        <NeonGradientCard
          enable3DTilt
          borderSize={2}
          borderRadius={24}
          contentClassName="relative p-6 sm:p-8"
        >
          <div className="pointer-events-none absolute inset-0 opacity-45">
            <GlyphMatrix
              cellSize={22}
              fps={14}
              baseColor={isNight ? "rgba(0, 255, 136, 0.14)" : "rgba(255, 0, 127, 0.14)"}
              activeColor={isNight ? "rgba(57, 255, 20, 0.72)" : "rgba(255, 0, 127, 0.72)"}
            />
          </div>

          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-md">
              <span className="theme-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
                <Share2 className="h-3.5 w-3.5 text-[var(--accent)]" />
                Social Channels
              </span>
              <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-[var(--ink-primary)]">
                Connect Across Platforms
              </h3>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {socials.map((social) => (
                <a
                  key={social.id}
                  href={normalizeUrl(social.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="card-3d-white group flex items-center justify-between gap-3 rounded-2xl p-4 transition-all duration-200 hover:-translate-y-1"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={cn(
                        "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 group-hover:rotate-3",
                        isNight
                          ? "bg-gradient-to-br from-[#00e676] to-[#39ff14] text-[#031208] shadow-[0_8px_16px_-4px_rgba(0,255,136,0.45)]"
                          : "bg-gradient-to-br from-[#ff007f] to-[#ff66b2] text-white shadow-[0_8px_16px_-4px_rgba(255,0,127,0.5)]"
                      )}
                    >
                      <SocialIcon platform={social.platform} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-[var(--ink-primary)]">
                        {social.label}
                      </p>
                      <p className="truncate text-xs font-medium text-[var(--accent-deep)]">
                        {social.handle || social.platform}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 flex-shrink-0 text-[var(--accent)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              ))}
            </div>
          </div>
        </NeonGradientCard>
      </ScrollRevealSection>

      {/* Client Note Drop Section */}
      <ScrollRevealSection id="drop-note" className="scroll-mt-24">
        <DropNoteForm recipientName={profile.name} />
      </ScrollRevealSection>

      {/* Fullscreen Animated Website Stage Modal */}
      <WebsiteAnimatedModal
        site={activeStage?.site ?? null}
        preview={activeStage?.preview ?? null}
        onClose={() => setActiveStage(null)}
      />
    </div>
  );
}
