import React from "react";
import { readPortfolioData } from "@/lib/store";
import { NotesView } from "@/components/NotesView";

export const dynamic = "force-dynamic";

export default async function NotesPage() {
  const data = await readPortfolioData();
  return <NotesView profile={data.profile} />;
}
