export interface WebsiteLink {
  id: string;
  title: string;
  url: string;
  description: string;
  category: string;
  featured?: boolean;
}

export type SocialPlatform =
  | "github"
  | "twitter"
  | "linkedin"
  | "instagram"
  | "dribbble"
  | "youtube"
  | "discord"
  | "globe";

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  label: string;
  handle: string;
  url: string;
}

export interface PortfolioProfile {
  name: string;
  roles: string[];
  bio: string;
  pfp: string;
  email: string;
  location: string;
  availability: string;
}

export interface ClientMessage {
  id: string;
  clientName: string;
  clientEmail: string;
  subject: string;
  note: string;
  createdAt: string;
  read: boolean;
  starred: boolean;
}

export type BlogTemplateColor = "neon-pink" | "cyber-emerald" | "royal-violet";

export interface BlogReferenceLink {
  id: string;
  label: string;
  url: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  content: string;
  template: BlogTemplateColor;
  author: string;
  references?: BlogReferenceLink[];
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioData {
  profile: PortfolioProfile;
  websites: WebsiteLink[];
  socials: SocialLink[];
  messages: ClientMessage[];
  blogs: BlogPost[];
}

export interface WebsitePreviewMetadata {
  url: string;
  domain: string;
  title: string;
  description: string;
  image: string | null;
  screenshotUrl: string;
  favicon: string | null;
  iframeAllowed: boolean;
  themeColor: string | null;
  blogTemplate?: BlogTemplateColor;
  blogAuthor?: string;
}
