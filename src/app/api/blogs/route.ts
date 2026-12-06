import { NextResponse } from "next/server";
import { createBlogPost, deleteBlogPost, getBlogBySlug, readPortfolioData } from "@/lib/store";
import type { BlogTemplateColor } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID_TEMPLATES = new Set<BlogTemplateColor>([
  "neon-pink",
  "cyber-emerald",
  "royal-violet",
]);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");
  if (slug) {
    const blog = await getBlogBySlug(slug);
    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }
    return NextResponse.json({ blog });
  }
  const data = await readPortfolioData();
  return NextResponse.json({ blogs: data.blogs });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      title?: string;
      subtitle?: string;
      content?: string;
      template?: BlogTemplateColor;
      author?: string;
      references?: { label?: string; url: string }[];
    };

    const title = (body.title ?? "").trim();
    const content = (body.content ?? "").trim();
    const template = body.template ?? "neon-pink";

    if (!title || title.length < 2) {
      return NextResponse.json(
        { error: "Please enter a blog title." },
        { status: 400 }
      );
    }

    if (!content || content.length < 10) {
      return NextResponse.json(
        { error: "Please write at least a short blog body (10+ characters)." },
        { status: 400 }
      );
    }

    if (!VALID_TEMPLATES.has(template)) {
      return NextResponse.json(
        { error: "Invalid blog template selected." },
        { status: 400 }
      );
    }

    const blog = await createBlogPost({
      title,
      subtitle: body.subtitle,
      content,
      template,
      author: body.author,
      references: Array.isArray(body.references) ? body.references : [],
    });

    return NextResponse.json(
      { blog, url: `/blogs/${blog.slug}` },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/blogs error:", error);
    return NextResponse.json(
      { error: "Failed to save blog post." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing blog id" }, { status: 400 });
  }
  const deleted = await deleteBlogPost(id);
  if (!deleted) {
    return NextResponse.json({ error: "Blog not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
