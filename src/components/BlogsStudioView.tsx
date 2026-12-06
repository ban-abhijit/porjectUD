"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpenText,
  Check,
  Copy,
  ExternalLink,
  Link2,
  Palette,
  Plus,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import type { BlogPost, BlogTemplateColor } from "@/lib/types";
import { BLOG_TEMPLATES, BLOG_TEMPLATE_LIST } from "@/lib/blogTemplates";
import { NeonGradientCard } from "@/components/magicui/neon-gradient-card";
import { GlyphMatrix } from "@/components/magicui/glyph-matrix";
import { ScrollRevealSection } from "@/components/ScrollRevealSection";
import { BlogArticleContent } from "@/components/BlogArticleContent";
import { BlogReferencesSection } from "@/components/BlogReferencesSection";
import { useTheme } from "@/components/ThemeProvider";
import { cn, formatRelativeTime, getDomainLabel, normalizeUrl } from "@/lib/utils";

export function BlogsStudioView({
  initialBlogs,
  defaultAuthor,
}: {
  initialBlogs: BlogPost[];
  defaultAuthor: string;
}) {
  const { isNight } = useTheme();
  const [blogs, setBlogs] = useState<BlogPost[]>(initialBlogs);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [author, setAuthor] = useState(defaultAuthor);
  const [content, setContent] = useState("");
  const [template, setTemplate] = useState<BlogTemplateColor>("neon-pink");
  const [references, setReferences] = useState<{ id: string; label: string; url: string }[]>([]);
  const [refLabelInput, setRefLabelInput] = useState("");
  const [refUrlInput, setRefUrlInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedBlog, setGeneratedBlog] = useState<BlogPost | null>(null);
  const [origin, setOrigin] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const selectedTemplate = BLOG_TEMPLATES[template];

  const getFullBlogUrl = (slug: string) =>
    origin ? `${origin}/blogs/${slug}` : `/blogs/${slug}`;

  const handleCopyLink = async (id: string, slug: string) => {
    try {
      await navigator.clipboard.writeText(getFullBlogUrl(slug));
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {}
  };

  const handleAddReference = () => {
    const normalized = normalizeUrl(refUrlInput);
    if (!normalized) return;
    setReferences((prev) => [
      ...prev,
      {
        id: `draft-ref-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        label: refLabelInput.trim() || getDomainLabel(normalized),
        url: normalized,
      },
    ]);
    setRefLabelInput("");
    setRefUrlInput("");
  };

  const previewReferences = [
    ...references,
    ...(refUrlInput.trim()
      ? [
          {
            id: "pending-ref",
            label: refLabelInput.trim() || getDomainLabel(normalizeUrl(refUrlInput)),
            url: normalizeUrl(refUrlInput),
          },
        ]
      : []),
  ];

  const handleCreateAndGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const finalReferences = previewReferences.map((r) => ({
      label: r.label,
      url: r.url,
    }));

    try {
      const res = await fetch("/api/blogs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subtitle,
          author,
          content,
          template,
          references: finalReferences,
        }),
      });
      const data = (await res.json()) as { blog?: BlogPost; error?: string };
      if (!res.ok || !data.blog) {
        setError(data.error || "Could not create blog post.");
        return;
      }

      setBlogs((prev) => [data.blog!, ...prev]);
      setGeneratedBlog(data.blog);
      setTitle("");
      setSubtitle("");
      setContent("");
      setReferences([]);
      setRefLabelInput("");
      setRefUrlInput("");
    } catch {
      setError("Network error while creating blog post.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBlog = async (id: string) => {
    try {
      const res = await fetch(`/api/blogs?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      setBlogs((prev) => prev.filter((b) => b.id !== id));
      if (generatedBlog?.id === id) {
        setGeneratedBlog(null);
      }
    } catch {}
  };

  return (
    <div className="space-y-12">
      {/* Header Card */}
      <ScrollRevealSection initiallyVisible>
        <NeonGradientCard
          enable3DTilt={false}
          borderRadius={26}
          contentClassName="relative p-6 sm:p-8"
        >
          <div className="pointer-events-none absolute inset-0 opacity-35">
            <GlyphMatrix
              cellSize={26}
              fps={10}
              baseColor={isNight ? "rgba(0, 255, 136, 0.12)" : "rgba(255, 0, 127, 0.12)"}
              activeColor={isNight ? "rgba(57, 255, 20, 0.55)" : "rgba(255, 0, 127, 0.55)"}
            />
          </div>

          <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <span className="theme-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
                <BookOpenText className="h-3.5 w-3.5 text-[var(--accent)]" />
                Urjaswi Diaries Blog Studio
              </span>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-4xl">
                Write &amp; Style Your Blog
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-[var(--ink-muted)]">
                Pick one of 3 signature color templates, write your story, generate a shareable blog link, and attach it to your portfolio from the Admin Portal.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="theme-badge rounded-xl px-3.5 py-2 text-xs font-extrabold">
                {blogs.length} {blogs.length === 1 ? "Blog Published" : "Blogs Published"}
              </span>
            </div>
          </div>
        </NeonGradientCard>
      </ScrollRevealSection>

      {/* 3 Color Templates Picker + Editor + Live Preview */}
      <ScrollRevealSection initiallyVisible>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Form & Template Picker */}
          <form
            onSubmit={handleCreateAndGenerate}
            className="card-3d-white space-y-6 rounded-3xl p-6 sm:p-8 lg:col-span-7"
          >
            {/* 3 Color Templates */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-[var(--accent)]" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--ink-muted)]">
                  Choose Blog Color Template (3 Styles)
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {BLOG_TEMPLATE_LIST.map((tpl) => {
                  const selected = tpl.id === template;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setTemplate(tpl.id)}
                      className={cn(
                        "relative flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all",
                        selected
                          ? "scale-[1.01] border-[var(--accent)] ring-2 ring-[var(--accent)]/35"
                          : "border-[var(--border-subtle)] opacity-85 hover:opacity-100"
                      )}
                      style={{
                        backgroundColor: tpl.swatchBg,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-4 w-4 rounded-full border border-white/40 shadow-sm"
                            style={{ backgroundColor: tpl.swatchPrimary }}
                          />
                          <span
                            className="h-4 w-4 rounded-full border border-white/40 shadow-sm"
                            style={{ backgroundColor: tpl.swatchSecondary }}
                          />
                        </div>
                        {selected && (
                          <span
                            className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold text-black"
                            style={{ backgroundColor: tpl.swatchPrimary }}
                          >
                            <Check className="h-3 w-3 text-white" />
                          </span>
                        )}
                      </div>

                      <div className="mt-3">
                        <p
                          className="text-xs font-extrabold"
                          style={{
                            color: tpl.id === "neon-pink" ? "#1f0614" : "#ffffff",
                          }}
                        >
                          {tpl.name}
                        </p>
                        <p
                          className="mt-0.5 text-[11px]"
                          style={{
                            color: tpl.id === "neon-pink" ? "#6b2848" : "#cbd5e1",
                          }}
                        >
                          {tpl.tagline}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Blog Inputs */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 sm:col-span-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  Blog Title *
                </span>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Designing Spatial Interfaces in 3D"
                  className="theme-input w-full rounded-xl px-4 py-2.5 text-sm font-semibold outline-none transition"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  Subtitle / Summary
                </span>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="A quick summary shown on preview cards"
                  className="theme-input w-full rounded-xl px-4 py-2.5 text-sm font-medium outline-none transition"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  Author
                </span>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Author name"
                  className="theme-input w-full rounded-xl px-4 py-2.5 text-sm font-medium outline-none transition"
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  Blog Content *
                </span>
                <span className="text-[11px] text-[var(--ink-muted)] opacity-80">
                  Supports # Headings, - Lists, &gt; Quotes
                </span>
              </div>
              <textarea
                required
                rows={9}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={"# Welcome to my story\n\nWrite your thoughts here...\n\n> A memorable highlight quote"}
                className="theme-input w-full resize-y rounded-xl px-4 py-3 text-sm leading-relaxed outline-none transition"
              />
            </label>

            {/* Attach Reference Links Box */}
            <div className="theme-panel-soft space-y-3 rounded-2xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--ink-muted)]">
                  <Link2 className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Attach Reference Links (Optional)
                </span>
                <span className="text-[11px] text-[var(--ink-muted)] opacity-80">
                  Shown under &ldquo;For Reference&rdquo; on the generated blog
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                <input
                  type="text"
                  value={refLabelInput}
                  onChange={(e) => setRefLabelInput(e.target.value)}
                  placeholder="Source title (optional)"
                  className="theme-input rounded-xl px-3 py-2 text-xs font-medium outline-none sm:col-span-4"
                />
                <input
                  type="text"
                  value={refUrlInput}
                  onChange={(e) => setRefUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddReference();
                    }
                  }}
                  placeholder="https://original-source.com/article"
                  className="theme-input rounded-xl px-3 py-2 text-xs font-medium outline-none sm:col-span-6"
                />
                <button
                  type="button"
                  onClick={handleAddReference}
                  className="btn-3d-white inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-bold sm:col-span-2"
                >
                  <Plus className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Add
                </button>
              </div>

              {references.length > 0 && (
                <div className="space-y-2 pt-1">
                  {references.map((ref) => (
                    <div
                      key={ref.id}
                      className="card-3d-white flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold text-[var(--ink-primary)]">
                          {ref.label}
                        </p>
                        <p className="truncate text-[11px] text-[var(--ink-muted)]">
                          {ref.url}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setReferences((prev) => prev.filter((item) => item.id !== ref.id))
                        }
                        aria-label={`Remove ${ref.label}`}
                        className="rounded-lg border border-rose-400/40 bg-rose-500/10 p-1.5 text-rose-500 transition hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {error && (
              <p className="rounded-xl border border-rose-400/50 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-500">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="btn-3d-neon inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold disabled:opacity-60"
            >
              <Wand2 className="h-4 w-4" />
              {saving ? "Generating Blog Link..." : "Save Blog & Generate Link"}
            </button>

            {/* Generated Link Result Banner */}
            {generatedBlog && (
              <div className="theme-panel-soft space-y-3 rounded-2xl p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--accent)]">
                    <Link2 className="h-4 w-4" />
                    Generated Blog Link Ready
                  </span>
                  <span className="theme-badge rounded-full px-2.5 py-0.5 text-[11px] font-bold">
                    {BLOG_TEMPLATES[generatedBlog.template].name}
                  </span>
                </div>

                <div className="theme-input flex flex-wrap items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold">
                  <span className="min-w-0 flex-1 truncate">
                    {getFullBlogUrl(generatedBlog.slug)}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyLink("generated", generatedBlog.slug)}
                      className="btn-3d-neon inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold"
                    >
                      {copiedId === "generated" ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Link
                        </>
                      )}
                    </button>
                    <Link
                      href={`/blogs/${generatedBlog.slug}`}
                      className="btn-3d-white inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold"
                    >
                      Open
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                <p className="text-xs text-[var(--ink-muted)]">
                  Attach this link to your Portfolio from the Admin Portal under <strong>Website Links</strong> (or use the one-click blog attacher there).
                </p>
              </div>
            )}
          </form>

          {/* Right: Live Template Preview */}
          <div className="space-y-3 lg:col-span-5">
            <div className="flex items-center justify-between px-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--ink-muted)]">
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                Live Template Preview
              </span>
              <span className="theme-badge rounded-full px-2.5 py-0.5 text-[11px] font-bold">
                {selectedTemplate.name}
              </span>
            </div>

            <div
              className={cn(
                "overflow-hidden rounded-3xl transition-all duration-300",
                selectedTemplate.cardClass
              )}
            >
              <div
                className={cn(
                  "min-h-[420px] space-y-5 p-6 sm:p-7",
                  selectedTemplate.innerSurfaceClass
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider",
                      selectedTemplate.badgeClass
                    )}
                  >
                    {selectedTemplate.name}
                  </span>
                  <span className={cn("text-xs font-semibold", selectedTemplate.mutedTextClass)}>
                    By {author.trim() || defaultAuthor}
                  </span>
                </div>

                <div className={cn("space-y-2 border-b pb-4", selectedTemplate.dividerClass)}>
                  <h2
                    className={cn(
                      "text-2xl font-extrabold tracking-tight sm:text-3xl",
                      selectedTemplate.titleClass
                    )}
                  >
                    {title.trim() || "Your Blog Title Appears Here"}
                  </h2>
                  <p className={cn("text-sm", selectedTemplate.subtitleClass)}>
                    {subtitle.trim() ||
                      "Add a concise subtitle to hook readers and describe your post."}
                  </p>
                </div>

                <BlogArticleContent
                  content={
                    content.trim() ||
                    "# Section Heading\n\nStart writing in the editor to see your words styled live inside the selected color template.\n\n> Tip: Switch between the 3 color templates anytime before generating your link."
                  }
                  template={selectedTemplate}
                />

                {previewReferences.length > 0 && (
                  <BlogReferencesSection
                    references={previewReferences}
                    template={selectedTemplate}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </ScrollRevealSection>

      {/* Published Blogs & Generated Links */}
      <ScrollRevealSection className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="theme-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider">
              <Link2 className="h-3.5 w-3.5 text-[var(--accent)]" />
              Published Blogs &amp; Links
            </span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
              Your Generated Blog Links
            </h2>
          </div>
        </div>

        {blogs.length === 0 ? (
          <div className="card-3d-white rounded-3xl p-8 text-center">
            <BookOpenText className="mx-auto h-10 w-10 text-[var(--accent)] opacity-70" />
            <p className="mt-3 text-base font-extrabold text-[var(--ink-primary)]">
              No blogs written yet
            </p>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              Write your first blog above and click &ldquo;Save Blog &amp; Generate Link&rdquo; to get a shareable URL.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {blogs.map((blog) => {
              const tpl = BLOG_TEMPLATES[blog.template] ?? BLOG_TEMPLATES["neon-pink"];
              return (
                <div
                  key={blog.id}
                  className={cn(
                    "overflow-hidden rounded-3xl transition-transform hover:-translate-y-1",
                    tpl.cardClass
                  )}
                >
                  <div className={cn("flex h-full flex-col justify-between gap-4 p-6", tpl.innerSurfaceClass)}>
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-bold", tpl.badgeClass)}>
                          {tpl.name}
                        </span>
                        <span className={cn("text-xs font-semibold", tpl.mutedTextClass)}>
                          {formatRelativeTime(blog.createdAt)}
                        </span>
                      </div>

                      <h3 className={cn("text-xl font-extrabold tracking-tight", tpl.titleClass)}>
                        {blog.title}
                      </h3>

                      <p className={cn("line-clamp-2 text-sm", tpl.subtitleClass)}>
                        {blog.subtitle || blog.content}
                      </p>
                    </div>

                    <div className={cn("space-y-3 border-t pt-4", tpl.dividerClass)}>
                      <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-black/15 px-3 py-2 text-xs font-semibold backdrop-blur-xs">
                        <Link2 className="h-3.5 w-3.5 flex-shrink-0" style={{ color: tpl.swatchPrimary }} />
                        <span className={cn("min-w-0 flex-1 truncate", tpl.bodyTextClass)}>
                          /blogs/{blog.slug}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyLink(blog.id, blog.slug)}
                          className="btn-3d-neon inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
                        >
                          {copiedId === blog.id ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Link Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copy Link
                            </>
                          )}
                        </button>

                        <Link
                          href={`/blogs/${blog.slug}`}
                          className="btn-3d-white inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Read
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleDeleteBlog(blog.id)}
                          aria-label={`Delete ${blog.title}`}
                          className="rounded-xl border border-rose-400/40 bg-rose-500/10 p-2 text-rose-500 transition hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </ScrollRevealSection>
    </div>
  );
}
