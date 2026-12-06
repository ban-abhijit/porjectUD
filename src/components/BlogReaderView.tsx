"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Check, Copy, Link2, User } from "lucide-react";
import type { BlogPost } from "@/lib/types";
import { BLOG_TEMPLATES } from "@/lib/blogTemplates";
import { BlogArticleContent } from "@/components/BlogArticleContent";
import { BlogReferencesSection } from "@/components/BlogReferencesSection";
import { ScrollRevealSection } from "@/components/ScrollRevealSection";
import { cn } from "@/lib/utils";

export function BlogReaderView({ blog }: { blog: BlogPost }) {
  const tpl = BLOG_TEMPLATES[blog.template] ?? BLOG_TEMPLATES["neon-pink"];
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      const url = `${window.location.origin}/blogs/${blog.slug}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const formattedDate = new Date(blog.createdAt).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="mx-auto max-w-4xl space-y-[1.8rem]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className="btn-3d-white inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold"
          >
            <ArrowLeft className="h-4 w-4 text-[var(--accent)]" />
            Back to Portfolio
          </Link>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="btn-3d-neon inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Copied Blog Link
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy Blog Link
            </>
          )}
        </button>
      </div>

      <ScrollRevealSection initiallyVisible>
        <article className={cn("overflow-hidden rounded-3xl", tpl.cardClass)}>
          <div className={cn("space-y-6 p-6 sm:p-10", tpl.innerSurfaceClass)}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider",
                  tpl.badgeClass
                )}
              >
                {tpl.name}
              </span>

              <div className={cn("flex flex-wrap items-center gap-4 text-xs font-semibold", tpl.mutedTextClass)}>
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" />
                  {blog.author}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {formattedDate}
                </span>
              </div>
            </div>

            <header className={cn("space-y-3 border-b pb-6", tpl.dividerClass)}>
              <h1 className={cn("text-3xl font-extrabold tracking-tight sm:text-5xl", tpl.titleClass)}>
                {blog.title}
              </h1>
              {blog.subtitle && (
                <p className={cn("text-base leading-relaxed sm:text-lg", tpl.subtitleClass)}>
                  {blog.subtitle}
                </p>
              )}
              <div className={cn("inline-flex items-center gap-1.5 text-xs font-medium", tpl.mutedTextClass)}>
                <Link2 className="h-3.5 w-3.5" />
                <span>/blogs/{blog.slug}</span>
              </div>
            </header>

            <BlogArticleContent content={blog.content} template={tpl} />

            {blog.references && blog.references.length > 0 && (
              <BlogReferencesSection references={blog.references} template={tpl} />
            )}
          </div>
        </article>
      </ScrollRevealSection>
    </div>
  );
}
