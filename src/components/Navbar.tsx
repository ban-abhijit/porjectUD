"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MessageSquareHeart,
  ShieldCheck,
  Layers,
  BookOpenText,
  Moon,
  Sun,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/ThemeProvider";

export function Navbar({ unreadCount: initialUnread }: { unreadCount?: number }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/cng2282hh");
  const isBlogStudioRoute = pathname === "/blogs";
  const showAdminTools = isAdminRoute || isBlogStudioRoute;
  const [unreadCount, setUnreadCount] = useState<number>(initialUnread ?? 0);
  const { isNight, toggleTheme } = useTheme();

  useEffect(() => {
    if (!showAdminTools) return;
    let active = true;
    fetch("/api/messages", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { messages?: { read: boolean }[] } | null) => {
        if (!active || !data?.messages) return;
        setUnreadCount(data.messages.filter((m) => !m.read).length);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [showAdminTools, pathname]);

  const navItems: {
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { href: "/", label: "Portfolio", icon: Layers },
    { href: "/notes", label: "Drop a Note", icon: MessageSquareHeart },
    ...(showAdminTools
      ? [
          { href: "/blogs", label: "Blogs", icon: BookOpenText },
          {
            href: "/cng2282hh",
            label: "Admin Portal",
            icon: ShieldCheck,
            badge: unreadCount > 0 ? unreadCount : undefined,
          },
        ]
      : []),
  ];

  return (
    <header className="relative z-40 mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6 md:sticky md:top-4 md:pt-0">
      <nav
        aria-label="Primary Navigation"
        className="card-3d-white flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 backdrop-blur-xl sm:px-6"
      >
        <Link href="/" className="group flex items-center gap-2.5">
          <div
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3",
              isNight
                ? "border border-[#00ff88]/60 bg-gradient-to-br from-[#040806] via-[#08170e] to-[#0d2818] shadow-[0_10px_22px_-6px_rgba(0,255,136,0.55)]"
                : "bg-gradient-to-br from-[#ff007f] to-[#ff66b2] shadow-[0_10px_20px_-6px_rgba(255,0,127,0.6)]"
            )}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="h-5 w-5"
            >
              <rect
                x="4.5"
                y="3.5"
                width="15"
                height="17"
                rx="2.5"
                fill={isNight ? "#040a06" : "rgba(255,255,255,0.16)"}
                stroke={isNight ? "#00ff88" : "#ffffff"}
                strokeWidth="1.8"
              />
              <path
                d="M8.5 3.5V20.5"
                stroke={isNight ? "#39ff14" : "#ffffff"}
                strokeWidth="1.8"
              />
              <path
                d="M13 3.5V11L15 9.4L17 11V3.5"
                fill={isNight ? "#39ff14" : "#ffffff"}
              />
              <path
                d="M11 14.5H16.5M11 17.2H15"
                stroke={isNight ? "#86efac" : "#ffe4f2"}
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-base">
              Urjaswi <span className="text-[var(--accent)]">Diaries</span>
            </span>
          </div>
        </Link>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold sm:gap-2 sm:px-4 sm:text-sm",
                  isActive ? "btn-3d-neon" : "btn-3d-white"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={cn(
                      "ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-extrabold",
                      isActive
                        ? isNight
                          ? "bg-[#031208] text-[#00ff88]"
                          : "bg-white text-[#ff007f]"
                        : isNight
                          ? "bg-[#00ff88] text-[#031208] shadow-[0_0_10px_rgba(0,255,136,0.55)]"
                          : "bg-[#ff007f] text-white shadow-[0_0_10px_rgba(255,0,127,0.55)]"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isNight ? "Switch to Day Mode" : "Switch to Night Mode"}
            title={isNight ? "Switch to Day Mode (White & Pink)" : "Switch to Night Mode (Black & Neon Green)"}
            className="btn-3d-white inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold sm:px-3.5 sm:text-sm"
          >
            {isNight ? (
              <>
                <Sun className="h-4 w-4 text-[#39ff14]" />
                <span className="hidden sm:inline">Day</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-[#ff007f]" />
                <span className="hidden sm:inline">Night</span>
              </>
            )}
          </button>
        </div>
      </nav>
    </header>
  );
}
