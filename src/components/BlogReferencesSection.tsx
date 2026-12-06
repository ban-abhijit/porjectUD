"use client";

import React from "react";
import { ExternalLink, Link2 } from "lucide-react";
import type { BlogTemplateConfig } from "@/lib/blogTemplates";
import { cn, getDomainLabel, normalizeUrl } from "@/lib/utils";

export function BlogReferencesSection({
  references,
  template,
}: {
  references: { id?: string; label?: string; url: string }[];
  template: BlogTemplateConfig;
}) {
  const validRefs = references
    .map((ref) => {
      const normalized = normalizeUrl(ref.url);
      if (!normalized) return null;
      return {
        id: ref.id,
        label: ref.label?.trim() || getDomainLabel(normalized),
        url: normalized,
      };
    })
    .filter((r): r is { id: string | undefined; label: string; url: string } => r !== null);

  if (validRefs.length === 0) return null;

  return (
    <section
      aria-label="For Reference"
      className={cn("mt-6 space-y-3 border-t pt-5", template.dividerClass)}
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Link2 className="h-4 w-4" style={{ color: template.swatchPrimary }} />
          <h3 className={cn("text-sm font-extrabold uppercase tracking-wider sm:text-base", template.titleClass)}>
            For Reference
          </h3>
        </div>
        <p className={cn("text-xs", template.mutedTextClass)}>
          Original sources — click any link below to visit the original source.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {validRefs.map((ref, idx) => {
          const isInternal = ref.url.startsWith("/");
          return (
            <a
              key={ref.id ?? `${ref.url}-${idx}`}
              href={ref.url}
              target={isInternal ? undefined : "_blank"}
              rel={isInternal ? undefined : "noopener noreferrer"}
              className={cn(
                "group flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition-all hover:-translate-y-0.5",
                template.id === "neon-pink"
                  ? "border-pink-200 bg-white/85 hover:border-[#ff007f]"
                  : "border-white/15 bg-black/25 hover:border-white/35"
              )}
            >
              <div className="min-w-0 flex-1">
                <p className={cn("truncate text-xs font-extrabold sm:text-sm", template.bodyTextClass)}>
                  {ref.label}
                </p>
                <p className={cn("truncate text-[11px]", template.mutedTextClass)}>
                  {ref.url}
                </p>
              </div>
              <ExternalLink
                className="h-4 w-4 flex-shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                style={{ color: template.swatchPrimary }}
              />
            </a>
          );
        })}
      </div>
    </section>
  );
}
