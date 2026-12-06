"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ExternalLink,
  Eye,
  Globe,
  Monitor,
  Smartphone,
  Sparkles,
  X,
  Play,
  Layers,
} from "lucide-react";
import type { WebsiteLink, WebsitePreviewMetadata } from "@/lib/types";
import { BLOG_TEMPLATES } from "@/lib/blogTemplates";
import { cn, getDomainLabel, normalizeUrl } from "@/lib/utils";
import { useTheme } from "@/components/ThemeProvider";

function useWebsitePreview(url: string) {
  const [preview, setPreview] = useState<WebsitePreviewMetadata | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const normalized = normalizeUrl(url);
    if (!normalized) {
      setLoading(false);
      return;
    }

    fetch(`/api/preview?url=${encodeURIComponent(normalized)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: WebsitePreviewMetadata | null) => {
        if (active && data) {
          setPreview(data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [url]);

  return { preview, loading };
}

export function WebsiteBentoPreviewCard({
  site,
  spanClass,
  onOpenStage,
}: {
  site: WebsiteLink;
  spanClass?: string;
  onOpenStage: (site: WebsiteLink, preview: WebsitePreviewMetadata | null) => void;
}) {
  const { isNight } = useTheme();
  const { preview, loading } = useWebsitePreview(site.url);
  const [hovered, setHovered] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const normalizedUrl = normalizeUrl(site.url);
  const isInternalLink = normalizedUrl.startsWith("/");
  const domain = preview?.domain || getDomainLabel(normalizedUrl);
  const previewSrc = !imgFailed
    ? preview?.screenshotUrl || preview?.image || null
    : preview?.image || null;
  const blogTpl = preview?.blogTemplate ? BLOG_TEMPLATES[preview.blogTemplate] : null;

  return (
    <motion.div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-3xl p-5",
        blogTpl ? cn(blogTpl.cardClass, blogTpl.innerSurfaceClass) : "card-3d-white",
        spanClass
      )}
    >
      {/* Top 3D Specular Rim */}
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent",
          blogTpl
            ? "via-white/30"
            : isNight
              ? "via-[#00ff88]/40"
              : "via-white"
        )}
      />

      {/* Animated Browser Preview Viewport */}
      <div
        onClick={() => onOpenStage(site, preview)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenStage(site, preview);
          }
        }}
        style={
          blogTpl
            ? {
                borderColor: `${blogTpl.swatchPrimary}66`,
                backgroundColor: blogTpl.swatchBg,
                boxShadow: `0 14px 30px -10px ${blogTpl.swatchPrimary}40`,
              }
            : undefined
        }
        className={cn(
          "relative h-48 w-full cursor-pointer overflow-hidden rounded-2xl border transition-transform duration-500 [transform-style:preserve-3d] group-hover:[transform:perspective(900px)_rotateX(3deg)_scale(1.015)]",
          !blogTpl &&
            (isNight
              ? "border-[#00ff88]/30 bg-[#050a07] shadow-[0_14px_30px_-10px_rgba(0,255,136,0.22),inset_0_1px_0_rgba(0,255,136,0.12)]"
              : "border-pink-200/80 bg-white shadow-[0_14px_30px_-10px_rgba(255,0,127,0.24),inset_0_1px_0_#fff]")
        )}
      >
        {/* Mini Browser Chrome */}
        <div
          style={
            blogTpl
              ? {
                  borderColor: `${blogTpl.swatchPrimary}33`,
                  backgroundColor: blogTpl.swatchBg,
                }
              : undefined
          }
          className={cn(
            "relative z-20 flex items-center justify-between border-b px-3 py-2",
            !blogTpl &&
              (isNight
                ? "border-[#00ff88]/20 bg-gradient-to-r from-[#08100b] via-[#0d1a12] to-[#08100b]"
                : "border-pink-100 bg-gradient-to-r from-white via-[#fff5fa] to-white")
          )}
        >
          <div className="flex items-center gap-1.5">
            <span
              style={
                blogTpl
                  ? {
                      backgroundColor: blogTpl.swatchPrimary,
                      boxShadow: `0 0 8px ${blogTpl.swatchPrimary}`,
                    }
                  : undefined
              }
              className={cn(
                "h-2.5 w-2.5 rounded-full",
                !blogTpl &&
                  (isNight
                    ? "bg-[#39ff14] shadow-[0_0_8px_#39ff14]"
                    : "bg-[#ff007f] shadow-[0_0_8px_#ff007f]")
              )}
            />
            <span
              style={blogTpl ? { backgroundColor: blogTpl.swatchSecondary } : undefined}
              className={cn(
                "h-2.5 w-2.5 rounded-full",
                !blogTpl && (isNight ? "bg-[#00c96b]" : "bg-[#ff70b8]")
              )}
            />
            <span
              style={blogTpl ? { backgroundColor: `${blogTpl.swatchPrimary}55` } : undefined}
              className={cn(
                "h-2.5 w-2.5 rounded-full",
                !blogTpl && (isNight ? "bg-[#064e3b]" : "bg-pink-200")
              )}
            />
          </div>

          <div
            className={cn(
              "flex max-w-[65%] items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold shadow-xs",
              blogTpl
                ? blogTpl.badgeClass
                : isNight
                  ? "border-[#00ff88]/25 bg-[#040906] text-[#a7f3d0]"
                  : "border-pink-200/70 bg-white text-[#6b2848]"
            )}
          >
            {preview?.favicon ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={preview.favicon}
                alt=""
                className="h-3.5 w-3.5 rounded-sm object-contain"
              />
            ) : (
              <Globe
                className="h-3 w-3"
                style={blogTpl ? { color: blogTpl.swatchPrimary } : undefined}
              />
            )}
            <span className="truncate">{domain}</span>
          </div>

          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold",
              blogTpl ? blogTpl.badgeClass : "theme-badge"
            )}
          >
            <span
              className="h-1.5 w-1.5 animate-pulse rounded-full"
              style={{
                backgroundColor: blogTpl ? blogTpl.swatchPrimary : "var(--accent)",
              }}
            />
            LIVE
          </span>
        </div>

        {/* Animated Website Visual Surface */}
        <div
          className={cn(
            "relative h-[calc(100%-34px)] w-full overflow-hidden",
            blogTpl
              ? blogTpl.innerSurfaceClass
              : isNight
                ? "bg-gradient-to-br from-[#07110b] via-[#040805] to-[#0b1b12]"
                : "bg-gradient-to-br from-[#fff5fa] via-white to-[#ffe6f3]"
          )}
        >
          {loading && !previewSrc ? (
            <div className="flex h-full flex-col justify-center gap-2.5 p-5">
              <div
                className={cn(
                  "h-3 w-1/3 animate-pulse rounded-full",
                  isNight ? "bg-[#00ff88]/25" : "bg-pink-200/80"
                )}
              />
              <div
                className={cn(
                  "h-6 w-3/4 animate-pulse rounded-xl",
                  isNight ? "bg-[#00ff88]/15" : "bg-pink-100"
                )}
              />
              <div
                className={cn(
                  "h-16 w-full animate-pulse rounded-xl",
                  isNight ? "bg-[#00ff88]/10" : "bg-pink-50"
                )}
              />
            </div>
          ) : previewSrc ? (
            <motion.div
              className="relative h-full w-full"
              animate={
                hovered
                  ? { scale: 1.07, y: -12 }
                  : { scale: [1, 1.03, 1], y: [0, -6, 0] }
              }
              transition={
                hovered
                  ? { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
                  : { duration: 8, repeat: Infinity, ease: "easeInOut" }
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewSrc}
                alt={`Animated preview of ${site.title}`}
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover object-top"
              />
            </motion.div>
          ) : (
            /* Rich Live Wireframe / Blog Fallback */
            <motion.div
              animate={{ y: hovered ? -10 : [0, -5, 0] }}
              transition={{ duration: 4, repeat: hovered ? 0 : Infinity, ease: "easeInOut" }}
              className="flex h-full flex-col justify-between p-4"
            >
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-[11px] font-bold",
                    blogTpl ? blogTpl.badgeClass : "theme-badge"
                  )}
                >
                  {blogTpl ? blogTpl.name : domain}
                </span>
                <Sparkles
                  className="h-4 w-4"
                  style={{ color: blogTpl ? blogTpl.swatchPrimary : "var(--accent)" }}
                />
              </div>
              <div>
                <p
                  className={cn(
                    "line-clamp-1 text-sm font-extrabold",
                    blogTpl ? blogTpl.titleClass : "text-[var(--ink-primary)]"
                  )}
                >
                  {preview?.title || site.title}
                </p>
                <p
                  className={cn(
                    "mt-1 line-clamp-2 text-xs",
                    blogTpl ? blogTpl.subtitleClass : "text-[var(--ink-muted)] opacity-85"
                  )}
                >
                  {preview?.description || site.description}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div
                  className="h-6 rounded-lg"
                  style={{
                    backgroundColor: blogTpl
                      ? `${blogTpl.swatchPrimary}45`
                      : preview?.themeColor
                        ? `${preview.themeColor}33`
                        : isNight
                          ? "rgba(0,255,136,0.22)"
                          : "rgba(255,0,127,0.2)",
                  }}
                />
                <div
                  className={cn(
                    "h-6 rounded-lg",
                    !blogTpl && (isNight ? "bg-[#00ff88]/15" : "bg-pink-100/80")
                  )}
                  style={blogTpl ? { backgroundColor: `${blogTpl.swatchSecondary}35` } : undefined}
                />
                <div
                  className={cn(
                    "h-6 rounded-lg border",
                    !blogTpl &&
                      (isNight
                        ? "border-[#00ff88]/25 bg-[#06110a]"
                        : "border-pink-200/60 bg-pink-50")
                  )}
                  style={
                    blogTpl
                      ? {
                          borderColor: `${blogTpl.swatchPrimary}55`,
                          backgroundColor: `${blogTpl.swatchPrimary}1a`,
                        }
                      : undefined
                  }
                />
              </div>
            </motion.div>
          )}

          {/* Animated Scanline & Shimmer */}
          <div
            className={cn(
              "pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b to-transparent opacity-60 animate-scanline",
              isNight ? "from-[#00ff88]/18" : "from-[#ff007f]/15"
            )}
          />
          <div
            className={cn(
              "pointer-events-none absolute inset-0 bg-gradient-to-t via-transparent to-transparent transition-opacity duration-300",
              isNight ? "from-[#020604]/70" : "from-[#1f0614]/55",
              hovered ? "opacity-100" : "opacity-0"
            )}
          />

          {/* Floating Animated Preview CTA Badge */}
          <AnimatePresence>
            {hovered && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.94 }}
                transition={{ duration: 0.22 }}
                className={cn(
                  "absolute inset-x-3 bottom-3 z-30 flex items-center justify-between rounded-xl border px-3 py-2 backdrop-blur-md",
                  isNight
                    ? "border-[#00ff88]/40 bg-[#07110b]/95 shadow-[0_12px_24px_-6px_rgba(0,255,136,0.4)]"
                    : "border-white/60 bg-white/95 shadow-[0_12px_24px_-6px_rgba(255,0,127,0.45)]"
                )}
              >
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--ink-primary)]">
                  <Play className="h-3.5 w-3.5 fill-[var(--accent)] text-[var(--accent)]" />
                  <span>Open 3D Animated View</span>
                </div>
                <span
                  className={cn(
                    "rounded-md px-2 py-0.5 text-[10px] font-extrabold",
                    isNight
                      ? "bg-[#00ff88] text-[#031208]"
                      : "bg-[#ff007f] text-white"
                  )}
                >
                  PREVIEW
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Card Text & Actions */}
      <div className="mt-4 flex flex-1 flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider",
                blogTpl ? blogTpl.badgeClass : "theme-badge"
              )}
            >
              {site.category || "Website"}
            </span>
            {site.featured && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-[11px] font-bold",
                  !blogTpl && "text-[var(--accent)]"
                )}
                style={blogTpl ? { color: blogTpl.swatchPrimary } : undefined}
              >
                <Sparkles className="h-3 w-3" /> Featured
              </span>
            )}
          </div>
          <h3
            className={cn(
              "mt-2 text-lg font-extrabold tracking-tight",
              blogTpl ? blogTpl.titleClass : "text-[var(--ink-primary)]"
            )}
          >
            {site.title}
          </h3>
          <p
            className={cn(
              "mt-1 line-clamp-2 text-sm leading-relaxed",
              blogTpl ? blogTpl.subtitleClass : "text-[var(--ink-muted)] opacity-90"
            )}
          >
            {site.description || preview?.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => onOpenStage(site, preview)}
            className="btn-3d-neon inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
          >
            <Eye className="h-3.5 w-3.5" />
            Animated View
          </button>
          <a
            href={normalizedUrl}
            target={isInternalLink ? undefined : "_blank"}
            rel={isInternalLink ? undefined : "noopener noreferrer"}
            className="btn-3d-white inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Visit
          </a>
        </div>
      </div>
    </motion.div>
  );
}

export function WebsiteAnimatedModal({
  site,
  preview,
  onClose,
}: {
  site: WebsiteLink | null;
  preview: WebsitePreviewMetadata | null;
  onClose: () => void;
}) {
  const { isNight } = useTheme();
  const [viewMode, setViewMode] = useState<"animated" | "live">("animated");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");

  useEffect(() => {
    setViewMode("animated");
    setDevice("desktop");
  }, [site?.id]);

  if (!site) return null;

  const normalizedUrl = normalizeUrl(site.url);
  const isInternalLink = normalizedUrl.startsWith("/");
  const domain = preview?.domain || getDomainLabel(normalizedUrl);
  const screenshot = preview?.screenshotUrl || preview?.image;
  const allowIframe = Boolean(preview?.iframeAllowed || isInternalLink);
  const blogTpl = preview?.blogTemplate ? BLOG_TEMPLATES[preview.blogTemplate] : null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-md"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 24, rotateX: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border-2",
            isNight
              ? "border-[#00ff88]/50 bg-[#060c08] shadow-[0_32px_90px_-12px_rgba(0,255,136,0.45)]"
              : "border-[#ff4da6]/50 bg-white shadow-[0_32px_90px_-12px_rgba(255,0,127,0.55)]"
          )}
        >
          {/* Modal Top Toolbar */}
          <div
            className={cn(
              "flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4",
              isNight
                ? "border-[#00ff88]/20 bg-gradient-to-r from-[#070f0a] via-[#0c1811] to-[#070f0a]"
                : "border-pink-100 bg-gradient-to-r from-white via-[#fff3f9] to-white"
            )}
          >
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-2xl",
                  isNight
                    ? "bg-gradient-to-br from-[#00e676] to-[#39ff14] text-[#031208] shadow-[0_8px_20px_-4px_rgba(0,255,136,0.5)]"
                    : "bg-gradient-to-br from-[#ff007f] to-[#ff66b2] text-white shadow-[0_8px_20px_-4px_rgba(255,0,127,0.55)]"
                )}
              >
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[var(--ink-primary)]">
                  {site.title}
                </h3>
                <p className="text-xs font-medium text-[var(--accent-deep)]">{domain}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode("animated")}
                className={cn(
                  "rounded-xl px-3 py-1.5 text-xs font-bold",
                  viewMode === "animated" ? "btn-3d-neon" : "btn-3d-white"
                )}
              >
                Animated Stage
              </button>
              <button
                type="button"
                onClick={() => setViewMode("live")}
                className={cn(
                  "rounded-xl px-3 py-1.5 text-xs font-bold",
                  viewMode === "live" ? "btn-3d-neon" : "btn-3d-white"
                )}
              >
                Live Frame
              </button>

              <div
                className={cn(
                  "mx-1 hidden h-6 w-px sm:block",
                  isNight ? "bg-[#00ff88]/25" : "bg-pink-200"
                )}
              />

              <button
                type="button"
                onClick={() => setDevice("desktop")}
                title="Desktop 3D Viewport"
                className={cn(
                  "rounded-xl p-2",
                  device === "desktop" ? "btn-3d-neon" : "btn-3d-white"
                )}
              >
                <Monitor className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setDevice("mobile")}
                title="Mobile 3D Viewport"
                className={cn(
                  "rounded-xl p-2",
                  device === "mobile" ? "btn-3d-neon" : "btn-3d-white"
                )}
              >
                <Smartphone className="h-4 w-4" />
              </button>

              <a
                href={normalizedUrl}
                target={isInternalLink ? undefined : "_blank"}
                rel={isInternalLink ? undefined : "noopener noreferrer"}
                className="btn-3d-white inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open Site
              </a>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close website preview"
                className="btn-3d-white rounded-xl p-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* 3D Animated Stage Area */}
          <div
            className={cn(
              "relative flex flex-1 items-center justify-center overflow-auto p-4 sm:p-8",
              isNight
                ? "bg-[radial-gradient(circle_at_top,rgba(0,255,136,0.12),transparent_60%),#040806]"
                : "bg-[radial-gradient(circle_at_top,rgba(255,0,127,0.12),transparent_60%),#fff7fb]"
            )}
          >
            <motion.div
              animate={{
                width: device === "mobile" ? 380 : "100%",
              }}
              transition={{ type: "spring", stiffness: 240, damping: 26 }}
              className={cn(
                "relative mx-auto max-w-full overflow-hidden rounded-2xl border-2",
                isNight
                  ? "border-[#00ff88]/45 bg-[#070f0a] shadow-[0_28px_70px_-14px_rgba(0,255,136,0.32)]"
                  : "border-pink-300/70 bg-white shadow-[0_28px_70px_-14px_rgba(255,0,127,0.38)]"
              )}
            >
              {/* Browser address bar */}
              <div
                className={cn(
                  "flex items-center justify-between border-b px-4 py-2.5",
                  isNight ? "border-[#00ff88]/20 bg-[#09140e]" : "border-pink-100 bg-[#fff8fc]"
                )}
              >
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-[var(--accent)]" />
                  <span className="h-3 w-3 rounded-full bg-[var(--accent-soft)]" />
                  <span
                    className={cn(
                      "h-3 w-3 rounded-full",
                      isNight ? "bg-[#064e3b]" : "bg-pink-200"
                    )}
                  />
                </div>
                <div className="theme-input mx-3 flex-1 truncate rounded-full px-3 py-1 text-center text-xs font-semibold">
                  {normalizedUrl}
                </div>
                <span className="text-[11px] font-extrabold text-[var(--accent)]">
                  {viewMode === "animated" ? "3D MOTION" : "IFRAME"}
                </span>
              </div>

              <div
                className={cn(
                  "relative h-[52vh] min-h-[340px] w-full overflow-hidden",
                  isNight ? "bg-[#050a07]" : "bg-white"
                )}
              >
                {viewMode === "animated" ? (
                  <div className="relative h-full w-full overflow-hidden">
                    {screenshot ? (
                      <motion.div
                        className="h-full w-full"
                        animate={{
                          scale: [1, 1.06, 1.02, 1],
                          y: ["0%", "-6%", "-2%", "0%"],
                        }}
                        transition={{
                          duration: 12,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={screenshot}
                          alt={site.title}
                          className="h-full w-full object-cover object-top"
                        />
                      </motion.div>
                    ) : blogTpl ? (
                      <div
                        className={cn(
                          "flex h-full flex-col justify-between p-6 sm:p-8",
                          blogTpl.innerSurfaceClass
                        )}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className={cn("rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider", blogTpl.badgeClass)}>
                            {blogTpl.name}
                          </span>
                          {preview?.blogAuthor && (
                            <span className={cn("text-xs font-semibold", blogTpl.mutedTextClass)}>
                              By {preview.blogAuthor}
                            </span>
                          )}
                        </div>
                        <motion.div
                          animate={{ y: [0, -6, 0] }}
                          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                          className="my-auto space-y-3 py-4"
                        >
                          <h4 className={cn("text-2xl font-extrabold tracking-tight sm:text-3xl", blogTpl.titleClass)}>
                            {preview?.title || site.title}
                          </h4>
                          <p className={cn("max-w-xl text-sm leading-relaxed sm:text-base", blogTpl.subtitleClass)}>
                            {preview?.description || site.description}
                          </p>
                        </motion.div>
                        <div className="h-12" />
                      </div>
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                        <Globe className="h-12 w-12 text-[var(--accent)]" />
                        <p className="mt-3 text-lg font-extrabold text-[var(--ink-primary)]">
                          {preview?.title || site.title}
                        </p>
                        <p className="mt-1 max-w-md text-sm text-[var(--ink-muted)]">
                          {preview?.description || site.description}
                        </p>
                      </div>
                    )}

                    {/* Floating Animated Info Overlay */}
                    <motion.div
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        "absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 backdrop-blur-md",
                        isNight
                          ? "border-[#00ff88]/35 bg-[#07110b]/92 shadow-[0_14px_30px_-8px_rgba(0,255,136,0.3)]"
                          : "border-pink-200 bg-white/92 shadow-[0_14px_30px_-8px_rgba(255,0,127,0.3)]"
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-extrabold text-[var(--ink-primary)]">
                          {preview?.title || site.title}
                        </p>
                        <p className="line-clamp-1 text-xs text-[var(--ink-muted)]">
                          {preview?.description || site.description}
                        </p>
                      </div>
                      <a
                        href={normalizedUrl}
                        target={isInternalLink ? undefined : "_blank"}
                        rel={isInternalLink ? undefined : "noopener noreferrer"}
                        className="btn-3d-neon inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
                      >
                        Visit Live Site
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </motion.div>
                  </div>
                ) : allowIframe ? (
                  <iframe
                    src={normalizedUrl}
                    title={site.title}
                    className="h-full w-full border-0"
                    sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                  />
                ) : (
                  <div
                    className={cn(
                      "flex h-full flex-col items-center justify-center gap-4 p-8 text-center",
                      isNight
                        ? "bg-gradient-to-br from-[#060d09] via-[#08120c] to-[#0b1b12]"
                        : "bg-gradient-to-br from-white via-[#fff5fa] to-[#ffeaf5]"
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-14 w-14 items-center justify-center rounded-2xl",
                        isNight
                          ? "bg-gradient-to-br from-[#00e676] to-[#39ff14] text-[#031208] shadow-[0_12px_24px_-6px_rgba(0,255,136,0.5)]"
                          : "bg-gradient-to-br from-[#ff007f] to-[#ff66b2] text-white shadow-[0_12px_24px_-6px_rgba(255,0,127,0.5)]"
                      )}
                    >
                      <Globe className="h-7 w-7" />
                    </div>
                    <div className="max-w-md space-y-1.5">
                      <h4 className="text-lg font-extrabold text-[var(--ink-primary)]">
                        {domain} blocks embedded iframes
                      </h4>
                      <p className="text-sm text-[var(--ink-muted)]">
                        This website sets security headers (`X-Frame-Options` / CSP) that prevent direct iframe embedding. Switch to <strong>Animated Stage</strong> for the live motion preview or launch it directly!
                      </p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => setViewMode("animated")}
                        className="btn-3d-neon rounded-xl px-4 py-2 text-xs font-bold"
                      >
                        Back to Animated Stage
                      </button>
                      <a
                        href={normalizedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-3d-white inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                      >
                        Open {domain}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
