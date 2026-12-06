"use client";

import React, { useState } from "react";
import { Send, CheckCircle2, Mail, User, MessageSquare, Sparkles } from "lucide-react";
import { NeonGradientCard } from "@/components/magicui/neon-gradient-card";
import { useTheme } from "@/components/ThemeProvider";
import { cn } from "@/lib/utils";

export function DropNoteForm({
  recipientName = "the Creator",
  onSuccess,
}: {
  recipientName?: string;
  onSuccess?: () => void;
}) {
  const { isNight } = useTheme();
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName,
          clientEmail,
          subject,
          note,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to send note. Please check your inputs.");
        return;
      }

      setSent(true);
      setClientName("");
      setClientEmail("");
      setSubject("");
      setNote("");
      onSuccess?.();
    } catch {
      setError("Network error while delivering your note.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <NeonGradientCard enable3DTilt={false} className="w-full" contentClassName="p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="theme-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
            Direct Client Inbox
          </span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[var(--ink-primary)]">
            Drop a Note for {recipientName}
          </h2>
          <p className="mt-1 text-sm text-[var(--ink-muted)] opacity-90">
            Leave your email ID and a note — it lands straight in the Client Messaging inbox.
          </p>
        </div>
      </div>

      {sent ? (
        <div className="theme-panel-soft rounded-2xl p-6 text-center shadow-inner">
          <div
            className={cn(
              "mx-auto flex h-12 w-12 items-center justify-center rounded-2xl",
              isNight
                ? "bg-gradient-to-br from-[#00e676] to-[#39ff14] text-[#031208] shadow-[0_12px_24px_-6px_rgba(0,255,136,0.5)]"
                : "bg-gradient-to-br from-[#ff007f] to-[#ff66b2] text-white shadow-[0_12px_24px_-6px_rgba(255,0,127,0.5)]"
            )}
          >
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-lg font-extrabold text-[var(--ink-primary)]">
            Note Submitted!
          </h3>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Your message and email ID are now visible in the Client Messaging section.
          </p>
          <button
            type="button"
            onClick={() => setSent(false)}
            className="btn-3d-white mt-4 rounded-xl px-4 py-2 text-xs font-bold"
          >
            Send Another Note
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                <User className="h-3.5 w-3.5 text-[var(--accent)]" />
                Your Name
              </span>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Jordan Rivera"
                className="theme-input w-full rounded-xl px-4 py-2.5 text-sm font-medium shadow-inner outline-none transition"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                <Mail className="h-3.5 w-3.5 text-[var(--accent)]" />
                Your Email ID *
              </span>
              <input
                type="email"
                required
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="client@company.com"
                className="theme-input w-full rounded-xl px-4 py-2.5 text-sm font-medium shadow-inner outline-none transition"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              Project / Note Subject
            </span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Website Collaboration / Inquiry"
              className="theme-input w-full rounded-xl px-4 py-2.5 text-sm font-medium shadow-inner outline-none transition"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              <MessageSquare className="h-3.5 w-3.5 text-[var(--accent)]" />
              Your Note *
            </span>
            <textarea
              required
              rows={4}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Share what you're building, timeline, or just say hello..."
              className="theme-input w-full resize-none rounded-xl px-4 py-3 text-sm font-medium shadow-inner outline-none transition"
            />
          </label>

          {error && (
            <p className="rounded-xl border border-rose-400/50 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-500">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-3d-neon inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {submitting ? "Submitting..." : "Submit"}
          </button>
        </form>
      )}
    </NeonGradientCard>
  );
}
