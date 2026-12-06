import { NextResponse } from "next/server";
import type { WebsitePreviewMetadata } from "@/lib/types";
import { getDomainLabel, normalizeUrl } from "@/lib/utils";
import { getBlogBySlug } from "@/lib/store";
import { BLOG_TEMPLATES } from "@/lib/blogTemplates";

export const dynamic = "force-dynamic";

function isBlockedHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return true;
  }
  if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(host)) {
    return true;
  }
  return false;
}

function extractMeta(html: string, keys: string[]): string | null {
  for (const key of keys) {
    const patterns = [
      new RegExp(
        `<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']`,
        "i"
      ),
      new RegExp(
        `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`,
        "i"
      ),
    ];
    for (const pattern of patterns) {
      const match = html.match(pattern);
      if (match?.[1]) return match[1].trim();
    }
  }
  return null;
}

function resolveRelativeUrl(baseUrl: string, maybeRelative: string | null): string | null {
  if (!maybeRelative) return null;
  try {
    return new URL(maybeRelative, baseUrl).toString();
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawUrl = searchParams.get("url");

  if (!rawUrl) {
    return NextResponse.json({ error: "Missing url parameter" }, { status: 400 });
  }

  const normalized = normalizeUrl(rawUrl);

  // Support internal /blogs/<slug> links (relative or full localhost/host URLs)
  const blogSlugMatch = normalized.match(/\/blogs\/([a-zA-Z0-9-]+)\/?$/);
  if (blogSlugMatch?.[1]) {
    const blog = await getBlogBySlug(blogSlugMatch[1]);
    if (blog) {
      const tpl = BLOG_TEMPLATES[blog.template];
      return NextResponse.json({
        url: `/blogs/${blog.slug}`,
        domain: `/blogs/${blog.slug}`,
        title: blog.title,
        description: blog.subtitle || blog.content.slice(0, 140),
        image: null,
        screenshotUrl: "",
        favicon: null,
        iframeAllowed: true,
        themeColor: tpl.accentHex,
        blogTemplate: blog.template,
        blogAuthor: blog.author,
      } satisfies WebsitePreviewMetadata);
    }
  }

  let parsed: URL;
  try {
    parsed = new URL(normalized);
  } catch {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
  }

  if (!["http:", "https:"].includes(parsed.protocol) || isBlockedHost(parsed.hostname)) {
    return NextResponse.json({ error: "URL protocol or host not supported" }, { status: 400 });
  }

  const domain = getDomainLabel(normalized);
  const screenshotUrl = `https://s0.wp.com/mshots/v1/${encodeURIComponent(normalized)}?w=1200`;

  const fallback: WebsitePreviewMetadata = {
    url: normalized,
    domain,
    title: domain,
    description: `Live animated preview for ${domain}`,
    image: null,
    screenshotUrl,
    favicon: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`,
    iframeAllowed: false,
    themeColor: "#ff007f",
  };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(normalized, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; NeonPortfolioBot/1.0; +https://localhost)",
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
    });
    clearTimeout(timeout);

    const xFrame = res.headers.get("x-frame-options")?.toLowerCase() ?? "";
    const csp = res.headers.get("content-security-policy")?.toLowerCase() ?? "";
    const blocksIframe =
      xFrame.includes("deny") ||
      xFrame.includes("sameorigin") ||
      (csp.includes("frame-ancestors") && !csp.includes("frame-ancestors *"));

    const html = (await res.text()).slice(0, 120000);
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const ogTitle = extractMeta(html, ["og:title", "twitter:title"]);
    const description = extractMeta(html, [
      "og:description",
      "twitter:description",
      "description",
    ]);
    const ogImage = resolveRelativeUrl(
      normalized,
      extractMeta(html, ["og:image", "twitter:image", "twitter:image:src"])
    );
    const themeColor = extractMeta(html, ["theme-color"]);

    const iconMatch = html.match(
      /<link[^>]+rel=["'][^"']*icon[^"']*["'][^>]+href=["']([^"']+)["']/i
    );
    const favicon =
      resolveRelativeUrl(normalized, iconMatch?.[1] ?? null) ?? fallback.favicon;

    return NextResponse.json({
      ...fallback,
      title: ogTitle || titleMatch?.[1]?.trim() || domain,
      description: description || fallback.description,
      image: ogImage,
      favicon,
      iframeAllowed: !blocksIframe && res.ok,
      themeColor: themeColor || fallback.themeColor,
    } satisfies WebsitePreviewMetadata);
  } catch {
    return NextResponse.json(fallback satisfies WebsitePreviewMetadata);
  }
}
