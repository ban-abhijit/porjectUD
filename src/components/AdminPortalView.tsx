"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Save,
  Plus,
  Trash2,
  Upload,
  Globe,
  Share2,
  User,
  MessageSquareHeart,
  Mail,
  MailOpen,
  Star,
  Search,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  Eye,
  Copy,
  Check,
  Sparkles,
  BookOpenText,
  Link2,
} from "lucide-react";
import type {
  BlogPost,
  ClientMessage,
  PortfolioData,
  PortfolioProfile,
  SocialLink,
  SocialPlatform,
  WebsiteLink,
  WebsitePreviewMetadata,
} from "@/lib/types";
import { BLOG_TEMPLATES } from "@/lib/blogTemplates";
import { NeonGradientCard } from "@/components/magicui/neon-gradient-card";
import { GlyphMatrix } from "@/components/magicui/glyph-matrix";
import { WebsiteAnimatedModal } from "@/components/AnimatedWebsitePreview";
import { SocialIcon } from "@/components/SocialIcon";
import { ScrollRevealSection } from "@/components/ScrollRevealSection";
import { useTheme } from "@/components/ThemeProvider";
import { cn, formatRelativeTime, normalizeUrl } from "@/lib/utils";

const SOCIAL_PLATFORMS: { value: SocialPlatform; label: string }[] = [
  { value: "github", label: "GitHub" },
  { value: "twitter", label: "X / Twitter" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "instagram", label: "Instagram" },
  { value: "dribbble", label: "Dribbble" },
  { value: "youtube", label: "YouTube" },
  { value: "discord", label: "Discord" },
  { value: "globe", label: "Custom Website" },
];

export function AdminPortalView({
  initialData,
  initialTab = "profile",
}: {
  initialData: PortfolioData;
  initialTab?: "profile" | "messages";
}) {
  const { isNight } = useTheme();
  const [activeTab, setActiveTab] = useState<"profile" | "messages">(initialTab);
  const [profile, setProfile] = useState<PortfolioProfile>(initialData.profile);
  const [rolesInput, setRolesInput] = useState(
    initialData.profile.roles.join(", ")
  );
  const [websites, setWebsites] = useState<WebsiteLink[]>(initialData.websites);
  const [socials, setSocials] = useState<SocialLink[]>(initialData.socials);
  const [messages, setMessages] = useState<ClientMessage[]>(initialData.messages);
  const [blogs, setBlogs] = useState<BlogPost[]>(initialData.blogs ?? []);

  const [saving, setSaving] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  // Client Messaging Filters
  const [msgFilter, setMsgFilter] = useState<"all" | "unread" | "starred">("all");
  const [msgQuery, setMsgQuery] = useState("");
  const [refreshingMsgs, setRefreshingMsgs] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Preview Modal for testing website links right from Admin
  const [previewSite, setPreviewSite] = useState<{
    site: WebsiteLink;
    preview: WebsitePreviewMetadata | null;
  } | null>(null);

  const unreadCount = useMemo(
    () => messages.filter((m) => !m.read).length,
    [messages]
  );

  const filteredMessages = useMemo(() => {
    return messages.filter((m) => {
      if (msgFilter === "unread" && m.read) return false;
      if (msgFilter === "starred" && !m.starred) return false;
      if (msgQuery.trim()) {
        const q = msgQuery.toLowerCase();
        return (
          m.clientEmail.toLowerCase().includes(q) ||
          m.clientName.toLowerCase().includes(q) ||
          m.subject.toLowerCase().includes(q) ||
          m.note.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [messages, msgFilter, msgQuery]);

  const showToast = (msg: string) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(null), 3200);
  };

  const handlePfpUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      setErrorToast("Please choose an image smaller than 2.5MB.");
      setTimeout(() => setErrorToast(null), 3500);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setProfile((prev) => ({ ...prev, pfp: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveAll = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSaving(true);
    setErrorToast(null);

    const parsedRoles = rolesInput
      .split(",")
      .map((r) => r.trim())
      .filter(Boolean);

    const nextProfile: PortfolioProfile = {
      ...profile,
      roles: parsedRoles.length > 0 ? parsedRoles : ["Creative Technologist"],
    };

    try {
      const res = await fetch("/api/portfolio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: nextProfile,
          websites,
          socials,
        }),
      });
      const updated = (await res.json()) as PortfolioData & { error?: string };
      if (!res.ok) {
        setErrorToast(updated.error || "Failed to save portfolio changes.");
        return;
      }
      setProfile(updated.profile);
      setWebsites(updated.websites);
      setSocials(updated.socials);
      showToast("Saved & synced live to Portfolio!");
    } catch {
      setErrorToast("Network error while saving changes.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddWebsite = () => {
    setWebsites((prev) => [
      ...prev,
      {
        id: `web-${Date.now()}`,
        title: "New Project Website",
        url: "https://example.com",
        description: "Interactive web product built with modern animations.",
        category: "Web App",
        featured: false,
      },
    ]);
  };

  const handleAttachBlog = (blog: BlogPost) => {
    const blogPath = `/blogs/${blog.slug}`;
    const alreadyAttached = websites.some(
      (w) => normalizeUrl(w.url) === blogPath || w.url.endsWith(blogPath)
    );
    if (alreadyAttached) return;

    setWebsites((prev) => [
      {
        id: `web-blog-${Date.now()}`,
        title: blog.title,
        url: blogPath,
        description:
          blog.subtitle ||
          blog.content.replace(/[#>*_-]/g, "").trim().slice(0, 140),
        category: "Blog",
        featured: false,
      },
      ...prev,
    ]);
    showToast(`Attached "${blog.title}" to Website Links — click Save to publish!`);
  };

  const handleRefreshBlogs = async () => {
    try {
      const res = await fetch("/api/blogs", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { blogs?: BlogPost[] };
        if (data.blogs) setBlogs(data.blogs);
      }
    } catch {}
  };

  const handleAddSocial = () => {
    setSocials((prev) => [
      ...prev,
      {
        id: `soc-${Date.now()}`,
        platform: "instagram",
        label: "Instagram",
        handle: "@handle",
        url: "https://instagram.com",
      },
    ]);
  };

  const handleRefreshMessages = async () => {
    setRefreshingMsgs(true);
    try {
      const res = await fetch("/api/messages", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { messages: ClientMessage[] };
        setMessages(data.messages);
      }
    } finally {
      setRefreshingMsgs(false);
    }
  };

  const handleToggleMessage = async (
    id: string,
    patch: Partial<Pick<ClientMessage, "read" | "starred">>
  ) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...patch } : m))
    );
    await fetch("/api/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
  };

  const handleDeleteMessage = async (id: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
    await fetch(`/api/messages?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  };

  const handleTestSitePreview = async (site: WebsiteLink) => {
    const normalized = normalizeUrl(site.url);
    let preview: WebsitePreviewMetadata | null = null;
    try {
      const res = await fetch(`/api/preview?url=${encodeURIComponent(normalized)}`);
      if (res.ok) preview = (await res.json()) as WebsitePreviewMetadata;
    } catch {}
    setPreviewSite({ site, preview });
  };

  const handleCopyClientEmail = async (id: string, email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {}
  };

  return (
    <div className="space-y-[2.4rem]">
      {/* Header Banner */}
      <ScrollRevealSection initiallyVisible>
        <NeonGradientCard
          enable3DTilt={false}
          borderRadius={26}
          contentClassName="relative p-6 sm:p-8"
        >
          <div className="pointer-events-none absolute inset-0 opacity-30">
            <GlyphMatrix
              cellSize={28}
              fps={10}
              baseColor={isNight ? "rgba(0, 255, 136, 0.12)" : "rgba(255, 0, 127, 0.12)"}
              activeColor={isNight ? "rgba(57, 255, 20, 0.55)" : "rgba(255, 0, 127, 0.5)"}
            />
          </div>

          <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <span className="theme-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                Control Center
              </span>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-4xl">
                Admin Portal
              </h1>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                Configure your portfolio identity, animated website &amp; blog links, social handles, and manage incoming client notes.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold",
                  activeTab === "profile" ? "btn-3d-neon" : "btn-3d-white"
                )}
              >
                <User className="h-4 w-4" />
                Portfolio Studio
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("messages")}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold",
                  activeTab === "messages" ? "btn-3d-neon" : "btn-3d-white"
                )}
              >
                <MessageSquareHeart className="h-4 w-4" />
                Clients Messaging
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs font-extrabold",
                    activeTab === "messages"
                      ? isNight
                        ? "bg-[#031208] text-[#00ff88]"
                        : "bg-white text-[#ff007f]"
                      : isNight
                        ? "bg-[#00ff88] text-[#031208]"
                        : "bg-[#ff007f] text-white"
                  )}
                >
                  {unreadCount > 0 ? `${unreadCount} new` : messages.length}
                </span>
              </button>

              <Link
                href="/"
                className="btn-3d-white inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold"
              >
                <ExternalLink className="h-4 w-4 text-[var(--accent)]" />
                View Portfolio
              </Link>
            </div>
          </div>
        </NeonGradientCard>
      </ScrollRevealSection>

      {/* Status Toasts */}
      {saveToast && (
        <div className="card-3d-white flex flex-wrap items-center justify-between gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold text-[var(--accent-deep)]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-[var(--accent)]" />
            {saveToast}
          </span>
          <Link href="/" className="text-xs underline hover:text-[var(--accent)]">
            Open Portfolio →
          </Link>
        </div>
      )}

      {errorToast && (
        <div className="rounded-2xl border border-rose-400/50 bg-rose-500/10 px-5 py-3 text-sm font-bold text-rose-500">
          {errorToast}
        </div>
      )}

      {activeTab === "profile" ? (
        <form onSubmit={handleSaveAll} className="space-y-[2.4rem]">
          {/* 1. Identity & PFP */}
          <ScrollRevealSection initiallyVisible className="card-3d-white rounded-3xl p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-2xl",
                    isNight
                      ? "bg-gradient-to-br from-[#00e676] to-[#39ff14] text-[#031208] shadow-[0_8px_18px_-4px_rgba(0,255,136,0.45)]"
                      : "bg-gradient-to-br from-[#ff007f] to-[#ff66b2] text-white shadow-[0_8px_18px_-4px_rgba(255,0,127,0.5)]"
                  )}
                >
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-[var(--ink-primary)]">
                    Creator Identity &amp; PFP
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Displayed in the 3D Hero card on the Portfolio page.
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="btn-3d-neon inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Portfolio"}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* PFP Upload & Live 3D Preview */}
              <div className="theme-panel-soft flex flex-col items-center justify-center gap-4 rounded-2xl p-6 lg:col-span-4">
                <div
                  className={cn(
                    "relative h-36 w-36 overflow-hidden rounded-3xl border-4",
                    isNight
                      ? "border-[#00ff88]/60 shadow-[0_20px_40px_-10px_rgba(0,255,136,0.4)]"
                      : "border-white shadow-[0_20px_40px_-10px_rgba(255,0,127,0.42)]"
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={profile.pfp}
                    alt="Profile preview"
                    className="h-full w-full object-cover"
                  />
                </div>

                <label className="btn-3d-white inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold">
                  <Upload className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Upload PFP Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePfpUpload}
                    className="hidden"
                  />
                </label>

                <div className="w-full space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                    Or Paste PFP Image URL
                  </span>
                  <input
                    type="text"
                    value={profile.pfp}
                    onChange={(e) =>
                      setProfile((prev) => ({ ...prev, pfp: e.target.value }))
                    }
                    placeholder="https://..."
                    className="theme-input w-full rounded-xl px-3 py-2 text-xs font-medium outline-none"
                  />
                </div>
              </div>

              {/* Fields */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                    Display Name
                  </span>
                  <input
                    type="text"
                    required
                    value={profile.name}
                    onChange={(e) =>
                      setProfile((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="theme-input w-full rounded-xl px-4 py-2.5 text-sm font-semibold outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                    Contact Email
                  </span>
                  <input
                    type="email"
                    required
                    value={profile.email}
                    onChange={(e) =>
                      setProfile((prev) => ({ ...prev, email: e.target.value }))
                    }
                    className="theme-input w-full rounded-xl px-4 py-2.5 text-sm font-semibold outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                    Location
                  </span>
                  <input
                    type="text"
                    value={profile.location}
                    onChange={(e) =>
                      setProfile((prev) => ({
                        ...prev,
                        location: e.target.value,
                      }))
                    }
                    className="theme-input w-full rounded-xl px-4 py-2.5 text-sm font-medium outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                    Status Badge
                  </span>
                  <input
                    type="text"
                    value={profile.availability}
                    onChange={(e) =>
                      setProfile((prev) => ({
                        ...prev,
                        availability: e.target.value,
                      }))
                    }
                    className="theme-input w-full rounded-xl px-4 py-2.5 text-sm font-medium outline-none"
                  />
                </label>

                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                    Morphing Text Roles (comma-separated)
                  </span>
                  <input
                    type="text"
                    value={rolesInput}
                    onChange={(e) => setRolesInput(e.target.value)}
                    placeholder="Creative Technologist, 3D Product Designer, Full-Stack Builder"
                    className="theme-input w-full rounded-xl px-4 py-2.5 text-sm font-medium outline-none"
                  />
                </label>

                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                    Short Bio
                  </span>
                  <textarea
                    rows={3}
                    value={profile.bio}
                    onChange={(e) =>
                      setProfile((prev) => ({ ...prev, bio: e.target.value }))
                    }
                    className="theme-input w-full resize-none rounded-xl px-4 py-2.5 text-sm font-medium outline-none"
                  />
                </label>
              </div>
            </div>
          </ScrollRevealSection>

          {/* 2. Website Links Manager */}
          <ScrollRevealSection className="card-3d-white rounded-3xl p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-2xl",
                    isNight
                      ? "bg-gradient-to-br from-[#00e676] to-[#39ff14] text-[#031208] shadow-[0_8px_18px_-4px_rgba(0,255,136,0.45)]"
                      : "bg-gradient-to-br from-[#ff007f] to-[#ff66b2] text-white shadow-[0_8px_18px_-4px_rgba(255,0,127,0.5)]"
                  )}
                >
                  <Globe className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-[var(--ink-primary)]">
                    Website &amp; Blog Links (Animated Preview Cards)
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Paste any website or generated blog URL, or attach written blogs with one click below.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddWebsite}
                className="btn-3d-white inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
              >
                <Plus className="h-4 w-4 text-[var(--accent)]" />
                Add Website Link
              </button>
            </div>

            {/* Quick Blog Link Attacher */}
            <div className="theme-panel-soft mb-6 rounded-2xl p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BookOpenText className="h-4 w-4 text-[var(--accent)]" />
                  <h3 className="text-sm font-extrabold text-[var(--ink-primary)]">
                    Attach Generated Blog Links
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRefreshBlogs}
                    className="btn-3d-white inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold"
                  >
                    <RefreshCw className="h-3 w-3 text-[var(--accent)]" />
                    Refresh Blogs
                  </button>
                  <Link
                    href="/blogs"
                    className="btn-3d-neon inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold"
                  >
                    <Plus className="h-3 w-3" />
                    Write New Blog
                  </Link>
                </div>
              </div>

              {blogs.length === 0 ? (
                <p className="text-xs text-[var(--ink-muted)]">
                  No blogs generated yet. Create one on the{" "}
                  <Link href="/blogs" className="font-bold text-[var(--accent)] underline">
                    Blogs
                  </Link>{" "}
                  page and attach its generated link here.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {blogs.map((blog) => {
                    const tpl = BLOG_TEMPLATES[blog.template] ?? BLOG_TEMPLATES["neon-pink"];
                    const blogPath = `/blogs/${blog.slug}`;
                    const isAttached = websites.some(
                      (w) => normalizeUrl(w.url) === blogPath || w.url.endsWith(blogPath)
                    );
                    return (
                      <div
                        key={blog.id}
                        className="card-3d-white flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                              style={{ backgroundColor: tpl.swatchPrimary }}
                            />
                            <p className="truncate text-xs font-extrabold text-[var(--ink-primary)]">
                              {blog.title}
                            </p>
                          </div>
                          <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-[var(--ink-muted)]">
                            <Link2 className="h-3 w-3 flex-shrink-0 text-[var(--accent)]" />
                            <span className="truncate">{blogPath}</span>
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={isAttached}
                          onClick={() => handleAttachBlog(blog)}
                          className={cn(
                            "rounded-lg px-3 py-1.5 text-[11px] font-extrabold transition",
                            isAttached
                              ? "theme-badge cursor-default opacity-80"
                              : "btn-3d-neon"
                          )}
                        >
                          {isAttached ? "Attached" : "Attach"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-4">
              {websites.map((site, index) => (
                <div
                  key={site.id}
                  className="theme-panel-soft rounded-2xl p-4 shadow-xs"
                >
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                    <div className="md:col-span-4">
                      <label className="block space-y-1">
                        <span className="text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                          Project Title
                        </span>
                        <input
                          type="text"
                          value={site.title}
                          onChange={(e) => {
                            const val = e.target.value;
                            setWebsites((prev) =>
                              prev.map((item, i) =>
                                i === index ? { ...item, title: val } : item
                              )
                            );
                          }}
                          className="theme-input w-full rounded-xl px-3 py-2 text-sm font-semibold outline-none"
                        />
                      </label>
                    </div>

                    <div className="md:col-span-5">
                      <label className="block space-y-1">
                        <span className="text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                          Website or Blog URL
                        </span>
                        <input
                          type="text"
                          value={site.url}
                          onChange={(e) => {
                            const val = e.target.value;
                            setWebsites((prev) =>
                              prev.map((item, i) =>
                                i === index ? { ...item, url: val } : item
                              )
                            );
                          }}
                          placeholder="https://... or /blogs/..."
                          className="theme-input w-full rounded-xl px-3 py-2 text-sm font-medium outline-none"
                        />
                      </label>
                    </div>

                    <div className="md:col-span-3">
                      <label className="block space-y-1">
                        <span className="text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                          Category Tag
                        </span>
                        <input
                          type="text"
                          value={site.category}
                          onChange={(e) => {
                            const val = e.target.value;
                            setWebsites((prev) =>
                              prev.map((item, i) =>
                                i === index ? { ...item, category: val } : item
                              )
                            );
                          }}
                          className="theme-input w-full rounded-xl px-3 py-2 text-sm font-medium outline-none"
                        />
                      </label>
                    </div>

                    <div className="md:col-span-8">
                      <label className="block space-y-1">
                        <span className="text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                          Description
                        </span>
                        <input
                          type="text"
                          value={site.description}
                          onChange={(e) => {
                            const val = e.target.value;
                            setWebsites((prev) =>
                              prev.map((item, i) =>
                                i === index ? { ...item, description: val } : item
                              )
                            );
                          }}
                          className="theme-input w-full rounded-xl px-3 py-2 text-sm outline-none"
                        />
                      </label>
                    </div>

                    <div className="flex flex-wrap items-end justify-end gap-2 md:col-span-4">
                      <label className="theme-input inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-[var(--ink-muted)]">
                        <input
                          type="checkbox"
                          checked={Boolean(site.featured)}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setWebsites((prev) =>
                              prev.map((item, i) =>
                                i === index ? { ...item, featured: checked } : item
                              )
                            );
                          }}
                          className="accent-[var(--accent)]"
                        />
                        Wide Bento
                      </label>

                      <button
                        type="button"
                        onClick={() => handleTestSitePreview(site)}
                        className="btn-3d-white inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold"
                      >
                        <Eye className="h-3.5 w-3.5 text-[var(--accent)]" />
                        Test View
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setWebsites((prev) => prev.filter((_, i) => i !== index))
                        }
                        aria-label="Remove website"
                        className="rounded-xl border border-rose-400/40 bg-rose-500/10 p-2 text-rose-500 transition hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollRevealSection>

          {/* 3. Social Media Links Manager */}
          <ScrollRevealSection className="card-3d-white rounded-3xl p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-2xl",
                    isNight
                      ? "bg-gradient-to-br from-[#00e676] to-[#39ff14] text-[#031208] shadow-[0_8px_18px_-4px_rgba(0,255,136,0.45)]"
                      : "bg-gradient-to-br from-[#ff007f] to-[#ff66b2] text-white shadow-[0_8px_18px_-4px_rgba(255,0,127,0.5)]"
                  )}
                >
                  <Share2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-[var(--ink-primary)]">
                    Social Media Links
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Add or update your social handles and profile URLs.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddSocial}
                className="btn-3d-white inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
              >
                <Plus className="h-4 w-4 text-[var(--accent)]" />
                Add Social Link
              </button>
            </div>

            <div className="space-y-3">
              {socials.map((social, index) => (
                <div
                  key={social.id}
                  className="theme-panel-soft grid grid-cols-1 items-end gap-3 rounded-2xl p-4 md:grid-cols-12"
                >
                  <div className="md:col-span-3">
                    <label className="block space-y-1">
                      <span className="text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                        Platform
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="theme-input flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl text-[var(--accent)]">
                          <SocialIcon platform={social.platform} className="h-4 w-4" />
                        </span>
                        <select
                          value={social.platform}
                          onChange={(e) => {
                            const platform = e.target.value as SocialPlatform;
                            const found = SOCIAL_PLATFORMS.find(
                              (p) => p.value === platform
                            );
                            setSocials((prev) =>
                              prev.map((item, i) =>
                                i === index
                                  ? {
                                      ...item,
                                      platform,
                                      label: found?.label ?? item.label,
                                    }
                                  : item
                              )
                            );
                          }}
                          className="theme-input w-full rounded-xl px-3 py-2 text-sm font-semibold outline-none"
                        >
                          {SOCIAL_PLATFORMS.map((p) => (
                            <option key={p.value} value={p.value}>
                              {p.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </label>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block space-y-1">
                      <span className="text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                        Label
                      </span>
                      <input
                        type="text"
                        value={social.label}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSocials((prev) =>
                            prev.map((item, i) =>
                              i === index ? { ...item, label: val } : item
                            )
                          );
                        }}
                        className="theme-input w-full rounded-xl px-3 py-2 text-sm font-medium outline-none"
                      />
                    </label>
                  </div>

                  <div className="md:col-span-3">
                    <label className="block space-y-1">
                      <span className="text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                        Handle
                      </span>
                      <input
                        type="text"
                        value={social.handle}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSocials((prev) =>
                            prev.map((item, i) =>
                              i === index ? { ...item, handle: val } : item
                            )
                          );
                        }}
                        className="theme-input w-full rounded-xl px-3 py-2 text-sm font-medium outline-none"
                      />
                    </label>
                  </div>

                  <div className="md:col-span-3">
                    <label className="block space-y-1">
                      <span className="text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                        Profile URL
                      </span>
                      <input
                        type="text"
                        value={social.url}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSocials((prev) =>
                            prev.map((item, i) =>
                              i === index ? { ...item, url: val } : item
                            )
                          );
                        }}
                        className="theme-input w-full rounded-xl px-3 py-2 text-sm font-medium outline-none"
                      />
                    </label>
                  </div>

                  <div className="flex justify-end md:col-span-1">
                    <button
                      type="button"
                      onClick={() =>
                        setSocials((prev) => prev.filter((_, i) => i !== index))
                      }
                      aria-label="Remove social link"
                      className="rounded-xl border border-rose-400/40 bg-rose-500/10 p-2.5 text-rose-500 transition hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="btn-3d-neon inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-extrabold disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving Changes..." : "Save All & Publish to Portfolio"}
              </button>
            </div>
          </ScrollRevealSection>
        </form>
      ) : (
        /* Clients Messaging Section */
        <ScrollRevealSection initiallyVisible className="card-3d-white rounded-3xl p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-2xl",
                  isNight
                    ? "bg-gradient-to-br from-[#00e676] to-[#39ff14] text-[#031208] shadow-[0_8px_18px_-4px_rgba(0,255,136,0.45)]"
                    : "bg-gradient-to-br from-[#ff007f] to-[#ff66b2] text-white shadow-[0_8px_18px_-4px_rgba(255,0,127,0.5)]"
                )}
              >
                <MessageSquareHeart className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-[var(--ink-primary)]">
                  Client Messaging Inbox
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Notes &amp; email IDs submitted by clients from your Portfolio and Drop-a-Note page.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRefreshMessages}
                className="btn-3d-white inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
              >
                <RefreshCw
                  className={cn(
                    "h-3.5 w-3.5 text-[var(--accent)]",
                    refreshingMsgs && "animate-spin"
                  )}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* Search + Filter Controls */}
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              {(["all", "unread", "starred"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setMsgFilter(tab)}
                  className={cn(
                    "rounded-xl px-3.5 py-1.5 text-xs font-bold capitalize",
                    msgFilter === tab ? "btn-3d-neon" : "btn-3d-white"
                  )}
                >
                  {tab}{" "}
                  {tab === "all"
                    ? `(${messages.length})`
                    : tab === "unread"
                      ? `(${unreadCount})`
                      : `(${messages.filter((m) => m.starred).length})`}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--accent)]" />
              <input
                type="text"
                value={msgQuery}
                onChange={(e) => setMsgQuery(e.target.value)}
                placeholder="Search client email or note..."
                className="theme-input w-full rounded-xl py-2 pl-9 pr-3 text-xs font-medium outline-none"
              />
            </div>
          </div>

          {filteredMessages.length === 0 ? (
            <div className="theme-panel-soft rounded-2xl border-dashed p-10 text-center">
              <Mail className="mx-auto h-10 w-10 text-[var(--accent)] opacity-60" />
              <p className="mt-3 text-base font-extrabold text-[var(--ink-primary)]">
                No client notes match this view
              </p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Clients can send notes with their email ID from the Portfolio or Drop-a-Note page.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "rounded-2xl border p-5 transition-all",
                    msg.read
                      ? "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                      : isNight
                        ? "border-[#00ff88]/50 bg-gradient-to-r from-[#09180f] via-[#070f0a] to-[#09180f] shadow-[0_14px_30px_-12px_rgba(0,255,136,0.28)]"
                        : "border-[#ff007f]/45 bg-gradient-to-r from-[#fff5fa] via-white to-[#fff5fa] shadow-[0_14px_30px_-12px_rgba(255,0,127,0.28)]"
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {!msg.read && (
                          <span
                            className={cn(
                              "h-2.5 w-2.5 rounded-full",
                              isNight
                                ? "bg-[#39ff14] shadow-[0_0_8px_#39ff14]"
                                : "bg-[#ff007f] shadow-[0_0_8px_#ff007f]"
                            )}
                          />
                        )}
                        <h3 className="text-base font-extrabold text-[var(--ink-primary)]">
                          {msg.subject}
                        </h3>
                        <span className="theme-badge rounded-full px-2.5 py-0.5 text-[11px] font-bold">
                          {formatRelativeTime(msg.createdAt)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--ink-muted)]">
                        <span>{msg.clientName}</span>
                        <span className="opacity-40">•</span>
                        <span className="theme-badge inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-bold">
                          <Mail className="h-3 w-3" />
                          {msg.clientEmail}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyClientEmail(msg.id, msg.clientEmail)
                          }
                          className="theme-input inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold text-[var(--ink-muted)] hover:border-[var(--accent)]"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="h-3 w-3 text-[var(--accent)]" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              Copy Email
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleMessage(msg.id, { starred: !msg.starred })
                        }
                        title={msg.starred ? "Unstar" : "Star"}
                        className="btn-3d-white rounded-xl p-2"
                      >
                        <Star
                          className={cn(
                            "h-4 w-4",
                            msg.starred
                              ? "fill-[var(--accent)] text-[var(--accent)]"
                              : "text-[var(--ink-muted)]"
                          )}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleToggleMessage(msg.id, { read: !msg.read })
                        }
                        className="btn-3d-white inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold"
                      >
                        {msg.read ? (
                          <>
                            <Mail className="h-3.5 w-3.5 text-[var(--accent)]" />
                            Mark Unread
                          </>
                        ) : (
                          <>
                            <MailOpen className="h-3.5 w-3.5 text-[var(--accent)]" />
                            Mark Read
                          </>
                        )}
                      </button>

                      <a
                        href={`mailto:${encodeURIComponent(
                          msg.clientEmail
                        )}?subject=${encodeURIComponent(`Re: ${msg.subject}`)}`}
                        className="btn-3d-neon inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Reply
                      </a>

                      <button
                        type="button"
                        onClick={() => handleDeleteMessage(msg.id)}
                        aria-label="Delete message"
                        className="rounded-xl border border-rose-400/40 bg-rose-500/10 p-2 text-rose-500 transition hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <p className="theme-panel-soft mt-3 whitespace-pre-wrap rounded-xl p-4 text-sm leading-relaxed text-[var(--ink-primary)]">
                    {msg.note}
                  </p>
                </div>
              ))}
            </div>
          )}
        </ScrollRevealSection>
      )}

      {/* Test Website Animated Stage Modal */}
      <WebsiteAnimatedModal
        site={previewSite?.site ?? null}
        preview={previewSite?.preview ?? null}
        onClose={() => setPreviewSite(null)}
      />
    </div>
  );
}
