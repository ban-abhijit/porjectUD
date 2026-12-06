import { NextResponse } from "next/server";
import { readPortfolioData, updatePortfolioContent } from "@/lib/store";
import type { PortfolioProfile, SocialLink, WebsiteLink } from "@/lib/types";
import { normalizeUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await readPortfolioData();
  return NextResponse.json(data);
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as {
      profile?: PortfolioProfile;
      websites?: WebsiteLink[];
      socials?: SocialLink[];
    };

    const sanitizedWebsites = body.websites?.map((site, idx) => ({
      ...site,
      id: site.id || `web-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      title: site.title.trim() || "Untitled Project",
      url: normalizeUrl(site.url),
      description: site.description.trim(),
      category: site.category.trim() || "Showcase",
    }));

    const sanitizedSocials = body.socials?.map((social, idx) => ({
      ...social,
      id: social.id || `soc-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      label: social.label.trim() || social.platform,
      handle: social.handle.trim(),
      url: normalizeUrl(social.url),
    }));

    const updated = await updatePortfolioContent({
      profile: body.profile,
      websites: sanitizedWebsites,
      socials: sanitizedSocials,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/portfolio error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to save portfolio settings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
