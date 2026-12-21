"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Calendar, Check, Clock, Copy, Mail, Send } from "lucide-react";
import { PROFILE } from "@/data/profile";
import {
  trackBookCallStarted,
  trackContactSubmit,
  trackCtaClick,
} from "@/lib/analytics";

const CalBookingEmbed = dynamic(
  () => import("@/components/CalBookingEmbed").then((m) => m.CalBookingEmbed),
  {
    ssr: false,
    loading: () => (
      <div className="mt-4 flex h-[440px] items-center justify-center rounded-xl border border-[#d18452]/18 bg-[#0b0a09] font-mono text-xs text-[#8d8378]">
        Loading calendar availability...
      </div>
    ),
  }
);

export type ContactTab = "message" | "booking";

const INTENT_OPTIONS = [
  "Senior / Staff Role",
  "Product Engineering Role",
  "Select Architecture Build",
] as const;

const SLOT_OPTIONS = [
  "This week · EU afternoon / US morning (15:00–18:00 CET)",
  "This week · EU morning (10:00–13:00 CET)",
  "Next week · Flexible (CET / US East overlap)",
] as const;

const CAL_LINK = process.env.NEXT_PUBLIC_CAL_LINK || "";

interface ContactConversionPanelProps {
  initialTab?: ContactTab;
  initialIntent?: string;
  initialMessage?: string;
}

export function ContactConversionPanel({
  initialTab = "message",
  initialIntent,
  initialMessage,
}: ContactConversionPanelProps) {
  const mountedAtRef = useRef<number>(0);

  useEffect(() => {
    mountedAtRef.current = Date.now();
  }, []);
  const [tab, setTab] = useState<ContactTab>(initialTab);
  const [intent, setIntent] = useState<string>(initialIntent || INTENT_OPTIONS[0]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [preferredSlot, setPreferredSlot] = useState<string>(SLOT_OPTIONS[0]);
  const [message, setMessage] = useState(initialMessage || "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [submitted, setSubmitted] = useState<{ mode: string; channel: ContactTab } | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialIntent) setIntent(initialIntent);
  }, [initialIntent]);

  useEffect(() => {
    if (initialMessage) setMessage(initialMessage);
  }, [initialMessage]);

  const switchTab = (next: ContactTab) => {
    setTab(next);
    if (next === "booking") {
      trackBookCallStarted(CAL_LINK ? "cal_com" : "fallback");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          intent,
          channel: tab,
          preferredSlot: tab === "booking" ? preferredSlot : undefined,
          message,
          companyWebsite,
          startedAt: mountedAtRef.current,
        }),
      });

      const data = (await res.json()) as { ok?: boolean; mode?: string; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Something went wrong. Try emailing directly.");
        return;
      }

      trackContactSubmit(intent, tab);
      setSubmitted({ mode: data.mode || "delivered", channel: tab });
    } catch {
      setError("Network error. You can email nikola95cehic@gmail.com directly.");
    } finally {
      setSubmitting(false);
    }
  };

  const buildMailtoHref = () => {
    const subj = encodeURIComponent(`[${intent}] Intro from ${name || email}`);
    const body = encodeURIComponent(
      [
        tab === "booking" ? `Preferred window: ${preferredSlot}` : null,
        message || "Hi Nikola, would love to connect regarding a role.",
      ]
        .filter(Boolean)
        .join("\n\n")
    );
    return `mailto:${PROFILE.email}?subject=${subj}&body=${body}`;
  };

  const buildSummaryText = () =>
    [
      `To: ${PROFILE.email}`,
      `Topic: ${intent}`,
      tab === "booking" ? `Preferred window: ${preferredSlot}` : null,
      name ? `From: ${name} (${email})` : `From: ${email}`,
      "",
      message || "Hi Nikola, would love to connect regarding a role.",
    ]
      .filter((line) => line !== null)
      .join("\n");

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildSummaryText());
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      // Clipboard blocked in restricted browser contexts.
    }
  };

  if (submitted) {
    const isDirectFallback = submitted.mode === "preview";
    return (
      <div className="rounded-2xl border border-[#d18452]/35 bg-[#120f0d]/95 p-6 lg:p-8">
        <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.14em] text-[#e8a87c]">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#d18452]/20 text-[#e8a87c]">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span>
            {isDirectFallback
              ? "Ready to Send Directly"
              : submitted.channel === "booking"
                ? "Intro Call Requested"
                : "Message Received"}
          </span>
        </div>
        <h3 className="font-display mt-4 text-2xl font-bold uppercase tracking-[-0.02em] text-[#f3efe9]">
          {isDirectFallback
            ? "One click to launch your pre-filled email."
            : "Thanks — I’ll reply within 24 hours."}
        </h3>
        <p className="mt-2.5 text-sm leading-[1.65] text-[#a59b90]">
          {isDirectFallback
            ? `Your ${submitted.channel === "booking" ? "15-min intro request" : "note"} for "${intent}" is formatted and ready. Click below to send straight to ${PROFILE.email} (replies within 24h).`
            : submitted.channel === "booking"
              ? `I'll send a Google Meet invite for "${preferredSlot}" to ${email}.`
              : `Your note about "${intent}" is recorded. Expect a direct response at ${email}.`}
        </p>

        {isDirectFallback && (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href={buildMailtoHref()}
              onClick={() => trackCtaClick("contact_fallback", "open_prefilled_email")}
              className="inline-flex items-center gap-2 rounded-lg bg-[#d18452] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09] transition-colors hover:bg-[#e8a87c]"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Send Pre-Filled Email</span>
            </a>
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d18452]/35 px-3.5 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-[#e8a87c] transition-colors hover:border-[#f3efe9] hover:text-white"
            >
              {copiedSummary ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copied Note</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Note</span>
                </>
              )}
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            setSubmitted(null);
            setMessage("");
          }}
          className="action-link mt-5 inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[#e8a87c] hover:text-white"
        >
          Send another note
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#d18452]/26 bg-[#120f0d]/95 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.55)] lg:p-8">
      {/* Mode Switcher Tabs */}
      <div className="flex items-center justify-between gap-2 border-b border-[#d18452]/18 pb-4">
        <div className="inline-flex rounded-lg border border-[#d18452]/20 bg-[#0b0a09] p-1">
          <button
            type="button"
            onClick={() => switchTab("message")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
              tab === "message"
                ? "bg-[#d18452]/20 text-[#f3efe9]"
                : "text-[#8b8075] hover:text-[#d4c8ba]"
            }`}
          >
            <Send className="h-3 w-3 text-[#d18452]" aria-hidden="true" />
            <span>Quick Message</span>
          </button>
          <button
            type="button"
            onClick={() => switchTab("booking")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
              tab === "booking"
                ? "bg-[#d18452]/20 text-[#f3efe9]"
                : "text-[#8b8075] hover:text-[#d4c8ba]"
            }`}
          >
            <Calendar className="h-3 w-3 text-[#d18452]" aria-hidden="true" />
            <span>15-Min Intro</span>
          </button>
        </div>

        <span className="hidden items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#8d8378] sm:inline-flex">
          <Clock className="h-3 w-3 text-[#d18452]" aria-hidden="true" />
          <span>Replies &lt; 24h</span>
        </span>
      </div>

      {/* Live Dark-Themed Cal.com Inline Embed when NEXT_PUBLIC_CAL_LINK is configured */}
      {tab === "booking" && CAL_LINK ? (
        <CalBookingEmbed calLink={CAL_LINK} />
      ) : (
        <>
          {tab === "booking" && PROFILE.bookingUrl && (
            <div className="mt-4 flex items-center justify-between rounded-xl border border-[#d18452]/30 bg-[#191410] px-4 py-3">
              <span className="text-xs text-[#d6cdc2]">
                Prefer picking an exact calendar slot?
              </span>
              <a
                href={PROFILE.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackCtaClick("contact_booking", "open_external_calendar")}
                className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-[0.12em] text-[#e8a87c] hover:text-white"
              >
                <span>Open Calendar</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Off-screen honeypot field (invisible to humans, traps bots without CAPTCHA) */}
            <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
              <label htmlFor="contact-company-website">Company Website</label>
              <input
                id="contact-company-website"
                name="companyWebsite"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={companyWebsite}
                onChange={(e) => setCompanyWebsite(e.target.value)}
              />
            </div>

            {/* Intent Pills */}
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#9b9186]">
                What are we discussing?
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {INTENT_OPTIONS.map((option) => {
                  const selected = intent === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setIntent(option)}
                      className={`rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors ${
                        selected
                          ? "border-[#e8a87c]/75 bg-[#d18452]/20 text-[#f3efe9]"
                          : "border-[#d18452]/20 bg-[#0b0a09]/80 text-[#9b9186] hover:border-[#d18452]/45 hover:text-[#e2d9ce]"
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Name + Email Row */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#9b9186]"
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="mt-1.5 w-full rounded-lg border border-[#d18452]/22 bg-[#0b0a09] px-3.5 py-2.5 text-sm text-[#f3efe9] placeholder:text-[#5c534a] focus:border-[#e8a87c] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-email"
                  className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#9b9186]"
                >
                  Work Email *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="mt-1.5 w-full rounded-lg border border-[#d18452]/22 bg-[#0b0a09] px-3.5 py-2.5 text-sm text-[#f3efe9] placeholder:text-[#5c534a] focus:border-[#e8a87c] focus:outline-none"
                />
              </div>
            </div>

            {tab === "booking" ? (
              <div>
                <label
                  htmlFor="contact-slot"
                  className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#9b9186]"
                >
                  Preferred 15-Min Window (CET / US Overlap)
                </label>
                <select
                  id="contact-slot"
                  value={preferredSlot}
                  onChange={(e) => setPreferredSlot(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#d18452]/22 bg-[#0b0a09] px-3.5 py-2.5 text-sm text-[#f3efe9] focus:border-[#e8a87c] focus:outline-none"
                >
                  {SLOT_OPTIONS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            <div>
              <label
                htmlFor="contact-message"
                className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#9b9186]"
              >
                {tab === "booking" ? "Role Link / Agenda (optional)" : "Role or Team Context *"}
              </label>
              <textarea
                id="contact-message"
                rows={tab === "booking" ? 2 : 3}
                required={tab === "message"}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  tab === "booking"
                    ? "Link to the role, team, or technical scope you'd like to cover..."
                    : "Share the team, role link, or engineering challenge..."
                }
                className="mt-1.5 w-full resize-none rounded-lg border border-[#d18452]/22 bg-[#0b0a09] px-3.5 py-2.5 text-sm leading-relaxed text-[#f3efe9] placeholder:text-[#5c534a] focus:border-[#e8a87c] focus:outline-none"
              />
            </div>

            {error && (
              <p className="font-mono text-xs text-[#e88b7c]" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#e8a87c]/65 bg-[#d18452] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#0b0a09] transition-colors hover:bg-[#e8a87c] disabled:opacity-60"
            >
              {submitting ? (
                <span>Sending...</span>
              ) : tab === "booking" ? (
                <>
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Request 15-Min Intro Call</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Send Message Directly</span>
                </>
              )}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
