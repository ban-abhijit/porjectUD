"use client";

import React from "react";
import type { BlogTemplateConfig } from "@/lib/blogTemplates";
import { cn } from "@/lib/utils";

export function BlogArticleContent({
  content,
  template,
}: {
  content: string;
  template: BlogTemplateConfig;
}) {
  const blocks = content.split(/\n{2,}/).filter((b) => b.trim().length > 0);

  return (
    <div className={cn("space-y-4 text-sm leading-relaxed sm:text-base", template.bodyTextClass)}>
      {blocks.map((block, idx) => {
        const trimmed = block.trim();

        if (trimmed.startsWith("## ")) {
          return (
            <h3
              key={idx}
              className={cn("pt-2 text-lg font-extrabold sm:text-xl", template.titleClass)}
            >
              {trimmed.slice(3)}
            </h3>
          );
        }

        if (trimmed.startsWith("# ")) {
          return (
            <h2
              key={idx}
              className={cn("pt-2 text-xl font-extrabold sm:text-2xl", template.titleClass)}
            >
              {trimmed.slice(2)}
            </h2>
          );
        }

        if (trimmed.startsWith("> ")) {
          return (
            <blockquote
              key={idx}
              className={cn("rounded-r-xl px-4 py-3 italic", template.quoteClass)}
            >
              {trimmed
                .split("\n")
                .map((line) => line.replace(/^>\s?/, ""))
                .join(" ")}
            </blockquote>
          );
        }

        const lines = trimmed.split("\n");
        if (lines.every((l) => /^[-*]\s+/.test(l.trim()))) {
          return (
            <ul key={idx} className="list-disc space-y-1.5 pl-5">
              {lines.map((line, lIdx) => (
                <li key={lIdx}>{line.trim().replace(/^[-*]\s+/, "")}</li>
              ))}
            </ul>
          );
        }

        return (
          <p key={idx} className="whitespace-pre-line">
            {trimmed}
          </p>
        );
      })}
    </div>
  );
}
