import React from "react";
import {
  Github,
  Twitter,
  Linkedin,
  Instagram,
  Dribbble,
  Youtube,
  MessageCircle,
  Globe,
} from "lucide-react";
import type { SocialPlatform } from "@/lib/types";

export function SocialIcon({
  platform,
  className = "h-5 w-5",
}: {
  platform: SocialPlatform;
  className?: string;
}) {
  switch (platform) {
    case "github":
      return <Github className={className} />;
    case "twitter":
      return <Twitter className={className} />;
    case "linkedin":
      return <Linkedin className={className} />;
    case "instagram":
      return <Instagram className={className} />;
    case "dribbble":
      return <Dribbble className={className} />;
    case "youtube":
      return <Youtube className={className} />;
    case "discord":
      return <MessageCircle className={className} />;
    default:
      return <Globe className={className} />;
  }
}
