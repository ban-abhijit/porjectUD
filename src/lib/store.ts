import fs from "node:fs/promises";
import path from "node:path";
import type {
  BlogPost,
  BlogReferenceLink,
  BlogTemplateColor,
  ClientMessage,
  PortfolioData,
  PortfolioProfile,
  SocialLink,
  WebsiteLink,
} from "./types";
import { getDomainLabel, normalizeUrl, slugifyTitle } from "./utils";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "portfolio.json");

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

let writeLock: Promise<void> = Promise.resolve();

async function ensureDataFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, JSON.stringify(DEFAULT_DATA, null, 2), "utf8");
  }
}

export async function readPortfolioData(): Promise<PortfolioData> {
  await ensureDataFile();
  const raw = await fs.readFile(DATA_FILE, "utf8");
  try {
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

async function writePortfolioData(data: PortfolioData): Promise<PortfolioData> {
  await ensureDataFile();
  const nextWrite = writeLock.then(() =>
    fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf8")
  );
  writeLock = nextWrite.catch(() => {});
  await nextWrite;
  return data;
}

export async function updatePortfolioContent(payload: {
  profile?: PortfolioProfile;
  websites?: WebsiteLink[];
  socials?: SocialLink[];
}): Promise<PortfolioData> {
  const current = await readPortfolioData();
  const updated: PortfolioData = {
    ...current,
    profile: payload.profile ?? current.profile,
    websites: payload.websites ?? current.websites,
    socials: payload.socials ?? current.socials,
  };
  return writePortfolioData(updated);
}

export async function addClientMessage(input: {
  clientName: string;
  clientEmail: string;
  subject: string;
  note: string;
}): Promise<ClientMessage> {
  const current = await readPortfolioData();
  const newMessage: ClientMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    clientName: input.clientName.trim() || "Anonymous Client",
    clientEmail: input.clientEmail.trim(),
    subject: input.subject.trim() || "New Client Note",
    note: input.note.trim(),
    createdAt: new Date().toISOString(),
    read: false,
    starred: false,
  };
  await writePortfolioData({
    ...current,
    messages: [newMessage, ...current.messages],
  });
  return newMessage;
}

export async function updateClientMessage(
  id: string,
  patch: Partial<Pick<ClientMessage, "read" | "starred">>
): Promise<ClientMessage | null> {
  const current = await readPortfolioData();
  let updatedItem: ClientMessage | null = null;
  const messages = current.messages.map((msg) => {
    if (msg.id !== id) return msg;
    updatedItem = { ...msg, ...patch };
    return updatedItem;
  });
  if (!updatedItem) return null;
  await writePortfolioData({ ...current, messages });
  return updatedItem;
}

export async function deleteClientMessage(id: string): Promise<boolean> {
  const current = await readPortfolioData();
  const filtered = current.messages.filter((msg) => msg.id !== id);
  if (filtered.length === current.messages.length) return false;
  await writePortfolioData({ ...current, messages: filtered });
  return true;
}

export async function createBlogPost(input: {
  title: string;
  subtitle?: string;
  content: string;
  template: BlogTemplateColor;
  author?: string;
  references?: { label?: string; url: string }[];
}): Promise<BlogPost> {
  const current = await readPortfolioData();
  const baseSlug = slugifyTitle(input.title);
  const existingSlugs = new Set(current.blogs.map((b) => b.slug));
  let slug = baseSlug;
  if (existingSlugs.has(slug)) {
    slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;
  }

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

  const now = new Date().toISOString();
  const newBlog: BlogPost = {
    id: `blog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    slug,
    title: input.title.trim(),
    subtitle: (input.subtitle ?? "").trim(),
    content: input.content.trim(),
    template: input.template,
    author: (input.author ?? "").trim() || current.profile.name,
    references: sanitizedReferences,
    createdAt: now,
    updatedAt: now,
  };

  await writePortfolioData({
    ...current,
    blogs: [newBlog, ...current.blogs],
  });
  return newBlog;
}

export async function getBlogBySlug(slug: string): Promise<BlogPost | null> {
  const current = await readPortfolioData();
  return current.blogs.find((b) => b.slug === slug) ?? null;
}

export async function deleteBlogPost(id: string): Promise<boolean> {
  const current = await readPortfolioData();
  const filtered = current.blogs.filter((b) => b.id !== id);
  if (filtered.length === current.blogs.length) return false;
  await writePortfolioData({ ...current, blogs: filtered });
  return true;
}
