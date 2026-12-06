import React from "react";
import { notFound } from "next/navigation";
import { getBlogBySlug } from "@/lib/store";
import { BlogReaderView } from "@/components/BlogReaderView";

export const dynamic = "force-dynamic";

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);
  if (!blog) {
    notFound();
  }

  return <BlogReaderView blog={blog} />;
}
