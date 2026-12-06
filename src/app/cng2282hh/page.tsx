import React from "react";
import { readPortfolioData } from "@/lib/store";
import { AdminPortalView } from "@/components/AdminPortalView";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const data = await readPortfolioData();
  const params = await searchParams;
  const initialTab = params.tab === "messages" ? "messages" : "profile";

  return <AdminPortalView initialData={data} initialTab={initialTab} />;
}
