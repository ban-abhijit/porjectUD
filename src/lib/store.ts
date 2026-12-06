import fs from "node:fs/promises";
import path from "node:path";
import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import type {
  BlogPost,
  BlogReferenceLink,
  BlogTemplateColor,
  ClientMessage,
  PortfolioData,
  PortfolioProfile,
  SocialLink,
  SocialPlatform,
  WebsiteLink,
} from "./types";
import { getDomainLabel, normalizeUrl, slugifyTitle } from "./utils";

const DATA_FILE = path.join(process.cwd(), "data", "portfolio.json");

const DEFAULT_PFP =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80";

export const DEFAULT_DATA: PortfolioData = {
  profile: {
    name: "Aria Vance",
    roles: [
      "Creative Technologist",
      "3D Product Designer",
      "Full-Stack Builder",
      "Motion Engineer",
    ],
    bio: "Crafting tactile 3D web experiences, expressive neon interfaces, and high-speed Next.js applications that feel alive.",
    pfp: DEFAULT_PFP,
    email: "aria@neonstudio.dev",
    location: "San Francisco, CA",
    availability: "Available for select commissions",
  },
  websites: [
    {
      id: "web-1",
      title: "Magic UI Design System",
      url: "https://magicui.design",
      description:
        "Interactive motion primitives, neon gradient cards, and tactile bento layouts engineered for modern React & Next.js apps.",
      category: "Design System",
      featured: true,
    },
    {
      id: "web-2",
      title: "Vercel Edge Showcase",
      url: "https://vercel.com",
      description:
        "Ultra-fast cloud deployment showcase with edge rendering, instant previews, and global telemetry.",
      category: "Cloud Platform",
      featured: false,
    },
    {
      id: "web-3",
      title: "Stripe Interactive Docs",
      url: "https://stripe.com",
      description:
        "Precision-crafted developer experience featuring fluid 3D cards, real-time code playgrounds, and crisp visual hierarchy.",
      category: "Fintech Craft",
      featured: false,
    },
    {
      id: "web-4",
      title: "Linear Spatial Workspace",
      url: "https://linear.app",
      description:
        "Keyboard-first product workspace celebrated for 60fps micro-interactions and razor-sharp visual clarity.",
      category: "Product SaaS",
      featured: true,
    },
  ],
  socials: [
    {
      id: "soc-1",
      platform: "github",
      label: "GitHub",
      handle: "@ariavance",
      url: "https://github.com",
    },
    {
      id: "soc-2",
      platform: "twitter",
      label: "X / Twitter",
      handle: "@aria_builds",
      url: "https://x.com",
    },
    {
      id: "soc-3",
      platform: "linkedin",
      label: "LinkedIn",
      handle: "in/ariavance",
      url: "https://linkedin.com",
    },
    {
      id: "soc-4",
      platform: "dribbble",
      label: "Dribbble",
      handle: "dribbble.com/aria",
      url: "https://dribbble.com",
    },
  ],
  messages: [
    {
      id: "msg-1",
      clientName: "Elena Rostova",
      clientEmail: "elena@lumina.studio",
      subject: "3D Product Launch Microsite",
      note: "Love the neon pink and white 3D aesthetic! Would you be open to designing an interactive launch site for our hardware drop next month?",
      createdAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
      read: false,
      starred: true,
    },
    {
      id: "msg-2",
      clientName: "Marcus Chen",
      clientEmail: "marcus@kineticlabs.io",
      subject: "Design System Audit & Motion Kit",
      note: "We saw your animated website preview cards and morphing typography. Let's schedule a quick intro call this week.",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 19).toISOString(),
      read: true,
      starred: false,
    },
  ],
  blogs: [],
};

let seedPromise: Promise<void> | null = null;

async function loadInitialSeedData(): Promise<PortfolioData> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    return {
      profile: { ...DEFAULT_DATA.profile, ...(parsed.profile ?? {}) },
      websites: Array.isArray(parsed.websites) ? parsed.websites : DEFAULT_DATA.websites,
      socials: Array.isArray(parsed.socials) ? parsed.socials : DEFAULT_DATA.socials,
      messages: Array.isArray(parsed.messages) ? parsed.messages : DEFAULT_DATA.messages,
      blogs: Array.isArray(parsed.blogs) ? parsed.blogs : DEFAULT_DATA.blogs,
    };
  } catch {
    return DEFAULT_DATA;
  }
}

async function ensureSeeded(): Promise<void> {
  const existingProfile = await prisma.profile.findUnique({ where: { id: 1 } });
  if (existingProfile) return;

  if (!seedPromise) {
    seedPromise = (async () => {
      const again = await prisma.profile.findUnique({ where: { id: 1 } });
      if (again) return;

      const seed = await loadInitialSeedData();

      await prisma.$transaction(async (tx) => {
        await tx.profile.upsert({
          where: { id: 1 },
          update: {},
          create: {
            id: 1,
            name: seed.profile.name,
            roles: seed.profile.roles,
            bio: seed.profile.bio,
            pfp: seed.profile.pfp,
            email: seed.profile.email,
            location: seed.profile.location,
            availability: seed.profile.availability,
          },
        });

        if (seed.websites.length > 0) {
          await tx.websiteLink.createMany({
            data: seed.websites.map((w, idx) => ({
              id: w.id,
              title: w.title,
              url: w.url,
              description: w.description,
              category: w.category,
              featured: Boolean(w.featured),
              sortOrder: idx,
            })),
            skipDuplicates: true,
          });
        }

        if (seed.socials.length > 0) {
          await tx.socialLink.createMany({
            data: seed.socials.map((s, idx) => ({
              id: s.id,
              platform: s.platform,
              label: s.label,
              handle: s.handle,
              url: s.url,
              sortOrder: idx,
            })),
            skipDuplicates: true,
          });
        }

        if (seed.messages.length > 0) {
          await tx.clientMessage.createMany({
            data: seed.messages.map((m) => ({
              id: m.id,
              clientName: m.clientName,
              clientEmail: m.clientEmail,
              subject: m.subject,
              note: m.note,
              createdAt: m.createdAt ? new Date(m.createdAt) : new Date(),
              read: Boolean(m.read),
              starred: Boolean(m.starred),
            })),
            skipDuplicates: true,
          });
        }

        for (const blog of seed.blogs) {
          await tx.blogPost.upsert({
            where: { slug: blog.slug },
            update: {},
            create: {
              id: blog.id,
              slug: blog.slug,
              title: blog.title,
              subtitle: blog.subtitle ?? "",
              content: blog.content,
              template: blog.template ?? "neon-pink",
              author: blog.author,
              createdAt: blog.createdAt ? new Date(blog.createdAt) : new Date(),
              updatedAt: blog.updatedAt ? new Date(blog.updatedAt) : new Date(),
              references: {
                create: (blog.references ?? []).map((r) => ({
                  id: r.id,
                  label: r.label,
                  url: r.url,
                })),
              },
            },
          });
        }
      }, { maxWait: 15000, timeout: 30000 });
    })().finally(() => {
      seedPromise = null;
    });
  }

  await seedPromise;
}

function mapBlogRow(row: {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  content: string;
  template: string;
  author: string;
  createdAt: Date;
  updatedAt: Date;
  references: { id: string; label: string; url: string }[];
}): BlogPost {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    content: row.content,
    template: (row.template as BlogTemplateColor) || "neon-pink",
    author: row.author,
    references: row.references.map((r) => ({
      id: r.id,
      label: r.label,
      url: r.url,
    })),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function readPortfolioData(): Promise<PortfolioData> {
  try {
    await ensureSeeded();

    const [profileRow, websiteRows, socialRows, messageRows, blogRows] =
      await Promise.all([
        prisma.profile.findUnique({ where: { id: 1 } }),
        prisma.websiteLink.findMany({ orderBy: { sortOrder: "asc" } }),
        prisma.socialLink.findMany({ orderBy: { sortOrder: "asc" } }),
        prisma.clientMessage.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.blogPost.findMany({
          orderBy: { createdAt: "desc" },
          include: { references: true },
        }),
      ]);

    const profile: PortfolioProfile = profileRow
      ? {
          name: profileRow.name,
          roles: profileRow.roles,
          bio: profileRow.bio,
          pfp: profileRow.pfp,
          email: profileRow.email,
          location: profileRow.location,
          availability: profileRow.availability,
        }
      : DEFAULT_DATA.profile;

    const websites: WebsiteLink[] = websiteRows.map((w) => ({
      id: w.id,
      title: w.title,
      url: w.url,
      description: w.description,
      category: w.category,
      featured: w.featured,
    }));

    const socials: SocialLink[] = socialRows.map((s) => ({
      id: s.id,
      platform: s.platform as SocialPlatform,
      label: s.label,
      handle: s.handle,
      url: s.url,
    }));

    const messages: ClientMessage[] = messageRows.map((m) => ({
      id: m.id,
      clientName: m.clientName,
      clientEmail: m.clientEmail,
      subject: m.subject,
      note: m.note,
      createdAt: m.createdAt.toISOString(),
      read: m.read,
      starred: m.starred,
    }));

    const blogs: BlogPost[] = blogRows.map(mapBlogRow);

    return { profile, websites, socials, messages, blogs };
  } catch (error) {
    console.error("readPortfolioData database error:", error);
    return loadInitialSeedData();
  }
}

export async function updatePortfolioContent(payload: {
  profile?: PortfolioProfile;
  websites?: WebsiteLink[];
  socials?: SocialLink[];
}): Promise<PortfolioData> {
  await ensureSeeded();

  if (payload.profile) {
    const p = payload.profile;
    const cleanRoles = Array.isArray(p.roles)
      ? p.roles.map((r) => String(r).trim()).filter(Boolean)
      : DEFAULT_DATA.profile.roles;

    await prisma.profile.upsert({
      where: { id: 1 },
      update: {
        name: String(p.name ?? "").trim() || DEFAULT_DATA.profile.name,
        roles: cleanRoles,
        bio: String(p.bio ?? "").trim(),
        pfp: String(p.pfp ?? "").trim() || DEFAULT_PFP,
        email: String(p.email ?? "").trim(),
        location: String(p.location ?? "").trim(),
        availability: String(p.availability ?? "").trim(),
      },
      create: {
        id: 1,
        name: String(p.name ?? "").trim() || DEFAULT_DATA.profile.name,
        roles: cleanRoles,
        bio: String(p.bio ?? "").trim(),
        pfp: String(p.pfp ?? "").trim() || DEFAULT_PFP,
        email: String(p.email ?? "").trim(),
        location: String(p.location ?? "").trim(),
        availability: String(p.availability ?? "").trim(),
      },
    });
  }

  if (payload.websites) {
    await prisma.$transaction([
      prisma.websiteLink.deleteMany(),
      ...(payload.websites.length > 0
        ? [
            prisma.websiteLink.createMany({
              data: payload.websites.map((site, idx) => ({
                id: site.id,
                title: site.title,
                url: site.url,
                description: site.description,
                category: site.category,
                featured: Boolean(site.featured),
                sortOrder: idx,
              })),
            }),
          ]
        : []),
    ]);
  }

  if (payload.socials) {
    await prisma.$transaction([
      prisma.socialLink.deleteMany(),
      ...(payload.socials.length > 0
        ? [
            prisma.socialLink.createMany({
              data: payload.socials.map((social, idx) => ({
                id: social.id,
                platform: social.platform,
                label: social.label,
                handle: social.handle,
                url: social.url,
                sortOrder: idx,
              })),
            }),
          ]
        : []),
    ]);
  }

  return readPortfolioData();
}

export async function addClientMessage(input: {
  clientName: string;
  clientEmail: string;
  subject: string;
  note: string;
}): Promise<ClientMessage> {
  await ensureSeeded();

  const created = await prisma.clientMessage.create({
    data: {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      clientName: input.clientName.trim() || "Anonymous Client",
      clientEmail: input.clientEmail.trim(),
      subject: input.subject.trim() || "New Client Note",
      note: input.note.trim(),
      read: false,
      starred: false,
    },
  });

  return {
    id: created.id,
    clientName: created.clientName,
    clientEmail: created.clientEmail,
    subject: created.subject,
    note: created.note,
    createdAt: created.createdAt.toISOString(),
    read: created.read,
    starred: created.starred,
  };
}

export async function updateClientMessage(
  id: string,
  patch: Partial<Pick<ClientMessage, "read" | "starred">>
): Promise<ClientMessage | null> {
  await ensureSeeded();

  try {
    const updated = await prisma.clientMessage.update({
      where: { id },
      data: {
        ...(patch.read !== undefined ? { read: Boolean(patch.read) } : {}),
        ...(patch.starred !== undefined ? { starred: Boolean(patch.starred) } : {}),
      },
    });

    return {
      id: updated.id,
      clientName: updated.clientName,
      clientEmail: updated.clientEmail,
      subject: updated.subject,
      note: updated.note,
      createdAt: updated.createdAt.toISOString(),
      read: updated.read,
      starred: updated.starred,
    };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return null;
    }
    throw error;
  }
}

export async function deleteClientMessage(id: string): Promise<boolean> {
  await ensureSeeded();

  try {
    await prisma.clientMessage.delete({ where: { id } });
    return true;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return false;
    }
    throw error;
  }
}

export async function createBlogPost(input: {
  title: string;
  subtitle?: string;
  content: string;
  template: BlogTemplateColor;
  author?: string;
  references?: { label?: string; url: string }[];
}): Promise<BlogPost> {
  await ensureSeeded();

  const baseSlug = slugifyTitle(input.title);
  const existing = await prisma.blogPost.findUnique({
    where: { slug: baseSlug },
    select: { id: true },
  });
  const slug = existing
    ? `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`
    : baseSlug;

  const sanitizedReferences: BlogReferenceLink[] = (input.references ?? [])
    .map((ref, idx): BlogReferenceLink | null => {
      const normalized = normalizeUrl(ref.url ?? "");
      if (!normalized) return null;
      const cleanLabel = (ref.label ?? "").trim() || getDomainLabel(normalized);
      return {
        id: `ref-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        label: cleanLabel,
        url: normalized,
      };
    })
    .filter((item): item is BlogReferenceLink => item !== null);

  const profileRow = await prisma.profile.findUnique({
    where: { id: 1 },
    select: { name: true },
  });

  const created = await prisma.blogPost.create({
    data: {
      id: `blog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      slug,
      title: input.title.trim(),
      subtitle: (input.subtitle ?? "").trim(),
      content: input.content.trim(),
      template: input.template,
      author: (input.author ?? "").trim() || profileRow?.name || DEFAULT_DATA.profile.name,
      references: {
        create: sanitizedReferences.map((r) => ({
          id: r.id,
          label: r.label,
          url: r.url,
        })),
      },
    },
    include: { references: true },
  });

  return mapBlogRow(created);
}

export async function getBlogBySlug(slug: string): Promise<BlogPost | null> {
  await ensureSeeded();

  const row = await prisma.blogPost.findUnique({
    where: { slug },
    include: { references: true },
  });

  return row ? mapBlogRow(row) : null;
}

export async function deleteBlogPost(id: string): Promise<boolean> {
  await ensureSeeded();

  try {
    await prisma.blogPost.delete({ where: { id } });
    return true;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return false;
    }
    throw error;
  }
}
