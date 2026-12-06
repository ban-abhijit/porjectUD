import React from "react";
import { readPortfolioData } from "@/lib/store";
import { BlogsStudioView } from "@/components/BlogsStudioView";

export const dynamic = "force-dynamic";

export default async function BlogsPage() {
  const data = await readPortfolioData();
  return (
    <BlogsStudioView
      initialBlogs={data.blogs}
      defaultAuthor={data.profile.name}
    />
  );
}
