import React from "react";
import { readPortfolioData } from "@/lib/store";
import { PortfolioView } from "@/components/PortfolioView";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await readPortfolioData();
  return <PortfolioView initialData={data} />;
}
