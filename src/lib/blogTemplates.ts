import type { BlogTemplateColor } from "./types";

export interface BlogTemplateConfig {
  id: BlogTemplateColor;
  name: string;
  tagline: string;
  swatchPrimary: string;
  swatchSecondary: string;
  swatchBg: string;
  cardClass: string;
  innerSurfaceClass: string;
  badgeClass: string;
  titleClass: string;
  subtitleClass: string;
  bodyTextClass: string;
  mutedTextClass: string;
  quoteClass: string;
  dividerClass: string;
  accentHex: string;
}

export const BLOG_TEMPLATES: Record<BlogTemplateColor, BlogTemplateConfig> = {
  "neon-pink": {
    id: "neon-pink",
    name: "Neon Rose",
    tagline: "Pearl white & electric magenta",
    swatchPrimary: "#ff007f",
    swatchSecondary: "#ff70b8",
    swatchBg: "#fff0f7",
    cardClass:
      "border-2 border-[#ff4da6]/45 shadow-[0_24px_60px_-14px_rgba(255,0,127,0.35)]",
    innerSurfaceClass:
      "bg-[radial-gradient(circle_at_top_right,rgba(255,0,127,0.12),transparent_55%),linear-gradient(180deg,#ffffff_0%,#fff4fa_100%)]",
    badgeClass:
      "border border-pink-300 bg-pink-50 text-[#d4006a]",
    titleClass:
      "bg-gradient-to-r from-[#1f0614] via-[#b8005b] to-[#ff007f] bg-clip-text text-transparent",
    subtitleClass: "text-[#7a294f]",
    bodyTextClass: "text-[#2a0a1b]",
    mutedTextClass: "text-[#9c426e]",
    quoteClass:
      "border-l-4 border-[#ff007f] bg-pink-50/80 text-[#591638]",
    dividerClass: "border-pink-200/80",
    accentHex: "#ff007f",
  },
  "cyber-emerald": {
    id: "cyber-emerald",
    name: "Cyber Emerald",
    tagline: "Pitch black & neon matrix green",
    swatchPrimary: "#00ff88",
    swatchSecondary: "#39ff14",
    swatchBg: "#06100a",
    cardClass:
      "border-2 border-[#00ff88]/45 shadow-[0_24px_60px_-14px_rgba(0,255,136,0.32)]",
    innerSurfaceClass:
      "bg-[radial-gradient(circle_at_top_right,rgba(0,255,136,0.16),transparent_55%),linear-gradient(180deg,#060c08_0%,#0b1710_100%)]",
    badgeClass:
      "border border-[#00ff88]/40 bg-[#00ff88]/10 text-[#39ff14]",
    titleClass:
      "bg-gradient-to-r from-[#ecfdf5] via-[#6ee7b7] to-[#00ff88] bg-clip-text text-transparent",
    subtitleClass: "text-[#a7f3d0]",
    bodyTextClass: "text-[#e2fbe9]",
    mutedTextClass: "text-[#6ee7b7]/80",
    quoteClass:
      "border-l-4 border-[#00ff88] bg-[#00ff88]/10 text-[#d1fae5]",
    dividerClass: "border-[#00ff88]/25",
    accentHex: "#00ff88",
  },
  "royal-violet": {
    id: "royal-violet",
    name: "Aurora Violet",
    tagline: "Cosmic indigo & ultraviolet glow",
    swatchPrimary: "#a855f7",
    swatchSecondary: "#e879f9",
    swatchBg: "#120924",
    cardClass:
      "border-2 border-[#c084fc]/45 shadow-[0_24px_60px_-14px_rgba(168,85,247,0.38)]",
    innerSurfaceClass:
      "bg-[radial-gradient(circle_at_top_right,rgba(232,121,249,0.18),transparent_55%),linear-gradient(180deg,#100820_0%,#1b0f33_100%)]",
    badgeClass:
      "border border-purple-400/40 bg-purple-500/15 text-[#e879f9]",
    titleClass:
      "bg-gradient-to-r from-[#faf5ff] via-[#e9d5ff] to-[#e879f9] bg-clip-text text-transparent",
    subtitleClass: "text-[#d8b4fe]",
    bodyTextClass: "text-[#f3e8ff]",
    mutedTextClass: "text-[#c084fc]/85",
    quoteClass:
      "border-l-4 border-[#e879f9] bg-purple-500/15 text-[#f5d0fe]",
    dividerClass: "border-purple-400/25",
    accentHex: "#a855f7",
  },
};

export const BLOG_TEMPLATE_LIST: BlogTemplateConfig[] = [
  BLOG_TEMPLATES["neon-pink"],
  BLOG_TEMPLATES["cyber-emerald"],
  BLOG_TEMPLATES["royal-violet"],
];
