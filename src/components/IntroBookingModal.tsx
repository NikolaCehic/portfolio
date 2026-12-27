"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Calendar, Check, Copy, Download, Mail, Send, X } from "lucide-react";
import { PROFILE } from "@/data/profile";
import {
  buildBookingEmailBody,
  buildGmailComposeUrl,
  buildGoogleCalendarUrl,
  buildMailtoUrl,
  downloadIcsInvite,
  generateSlotsForDay,
  generateUpcomingBusinessDays,
  getVisitorTimeZoneLabel,
  type BookingSlotOption,
} from "@/lib/calendar";
import {
  trackBookCallCompleted,
  trackBookCallStarted,
  trackContactSubmit,
  trackCtaClick,
  trackEmailCopy,
} from "@/lib/analytics";

interface IntroBookingModalProps {
  open: boolean;
  initialContext?: string;
  onClose: () => void;
}

const INTENTS = [
  "Senior Fullstack / AI Product Role",
  "Founding / Staff Engineer Role",
  "Staff / Principal Systems Role",
  "Web3 / Protocol Product Role",
] as const;

export function IntroBookingModal({
  open,
  initialContext = "",
  onClose,
}: IntroBookingModalProps) {
  if (!open) return null;
  return (
    <IntroBookingModalContent
      key={initialContext}
      initialContext={initialContext}
      onClose={onClose}
    />
  );
}

function IntroBookingModalContent({
  initialContext,
  onClose,
}: {
  initialContext: string;
  onClose: () => void;
}) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const openedAtRef = useRef<number>(0);

  const [days] = useState(() => generateUpcomingBusinessDays(4));
  const [visitorTz] = useState(() => getVisitorTimeZoneLabel());
  const [selectedDayId, setSelectedDayId] = useState(() => days[0]?.id ?? "");
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [intent, setIntent] = useState<string>(INTENTS[0]);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [context, setContext] = useState(initialContext);
  const [honeypot, setHoneypot] = useState("");
  const [mode, setMode] = useState<"calendar" | "message">("calendar");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [emailReady, setEmailReady] = useState<boolean | null>(null);

  useEffect(() => {
    openedAtRef.current = Date.now();
    trackBookCallStarted(PROFILE.bookingUrl ? "cal_com" : "fallback");
    sheetRef.current?.focus({ preventScroll: true });

    fetch("/api/contact")
      .then((r) => r.json())
      .then((d: { emailDelivery?: string }) => setEmailReady(d.emailDelivery === "resend"))
      .catch(() => setEmailReady(false));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const activeDay = useMemo(
    () => days.find((d) => d.id === selectedDayId) ?? days[0] ?? null,
    [days, selectedDayId]
  );

  const slots = useMemo(
    () => (activeDay ? generateSlotsForDay(activeDay) : []),
    [activeDay]
  );

  const activeSlot: BookingSlotOption | null = useMemo(
    () => slots.find((s) => s.id === selectedSlotId) ?? slots[0] ?? null,
    [slots, selectedSlotId]
  );

  const handleGoogleCalendar = () => {
    if (!activeSlot) return;
    trackCtaClick("booking_modal", "google_calendar_hold");
    trackBookCallCompleted({
      provider: "google_calendar_hold",
      event_title: intent,
    });
    const url = buildGoogleCalendarUrl({ intent, context, slot: activeSlot });
    window.open(url, "_blank", "noopener,noreferrer");
    setStatusMsg(
      "Opened Google Calendar pre-filled with your 15-min slot and Nikola's email."
    );
  };

  const handleDownloadIcs = () => {
    if (!activeSlot) return;
    trackCtaClick("booking_modal", "ics_download");
    trackBookCallCompleted({
      provider: "ics_download",
      event_title: intent,
    });
    downloadIcsInvite({ intent, context, slot: activeSlot });
    setStatusMsg("Downloaded .ics invite (Apple Calendar / Outlook ready).");
  };

  const handleGmailCompose = () => {
    trackCtaClick("booking_modal", "gmail_compose");
    const body = buildBookingEmailBody({
      intent,
      context,
      day: activeDay,
      slot: activeSlot,
      visitorTz,
    });
    const url = buildGmailComposeUrl({
      subject: `[15m Intro] ${intent}`,
      body,
    });
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleDirectMailto = () => {
    trackCtaClick("booking_modal", "mailto_booking");
    const body = buildBookingEmailBody({
      intent,
      context,
      day: activeDay,
      slot: activeSlot,
      visitorTz,
    });
    window.location.href = buildMailtoUrl({
      subject: `[15m Intro] ${intent}`,
      body,
    });
  };

  const handleCopyEmail = async () => {
    trackEmailCopy("booking_modal");
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handleSubmitNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    setSubmitting(true);
    try {
      const slotLabel =
        activeDay && activeSlot
          ? `${activeDay.label} at ${activeSlot.belgradeLabel} (${activeSlot.localLabel} ${visitorTz})`
          : "";
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name,
          intent,
          channel: mode === "calendar" ? "booking" : "message",
          preferredSlot: slotLabel,
          message: context,
          companyWebsite: honeypot,
          startedAt: openedAtRef.current,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; mode?: string; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Could not send note. Please email nikola95cehic@gmail.com.");
        return;
      }
      trackContactSubmit(intent, mode === "calendar" ? "booking" : "message");
      if (data.mode === "preview" || data.mode === "mailto_fallback") {
        const body = buildBookingEmailBody({
          intent,
          context,
          day: activeDay,
          slot: activeSlot,
          visitorTz,
        });
        window.location.href = buildMailtoUrl({
          subject: `[Portfolio · ${intent}] ${name || email}`,
          body,
        });
        setStatusMsg("Opened your email client with the pre-filled intro note (direct Resend delivery activates once RESEND_API_KEY is set).");
      } else {
        setStatusMsg("Delivered directly to Nikola — replies within 24 hours (CET).");
        setEmail("");
        setName("");
      }
    } catch {
      setErrorMsg("Network error. Please email nikola95cehic@gmail.com directly.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      data-lenis-prevent=""
      data-overlay-scroll="true"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bookingModalTitle"
      onClick={onClose}
      className="fixed inset-0 z-[135] flex items-center justify-center bg-[#0b0a09]/92 p-4 sm:p-6"
    >
      <div
        ref={sheetRef}
        tabIndex={-1}
        data-lenis-prevent=""
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#d18452]/28 bg-[#0f0d0b] shadow-[0_32px_100px_rgba(0,0,0,0.92)] focus:outline-none"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#d18452]/16 px-6 py-5 sm:px-8">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#d18452]">
              Direct Intro · Replies &lt; 24h
            </p>
            <h2
              id="bookingModalTitle"
              className="font-display mt-1 text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#f3efe9]"
            >
              Book a 15-Min Intro
            </h2>
            <p className="mt-1 font-mono text-[11px] text-[#9b9186]">
              {PROFILE.timezoneOverlap}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#d18452]/28 text-[#cdc4ba] transition-colors hover:border-[#e8a87c] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="stage-scroll min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5 sm:px-8">
          {PROFILE.bookingUrl && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d18452]/38 bg-[#d18452]/12 px-4 py-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#e8a87c]">
                  Instant Live Availability
                </p>
                <p className="mt-0.5 text-xs text-[#f3efe9]">
                  Pick a confirmed 15-min slot directly on Nikola&apos;s live calendar.
                </p>
              </div>
              <a
                href={PROFILE.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackCtaClick("booking_modal", "instant_booking_url");
                  trackBookCallCompleted({ provider: "cal_com", event_title: intent });
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#d18452] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0b0a09] transition-colors hover:bg-[#e8a87c]"
              >
                <span>Open Live Calendar</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          )}

          <div className="flex gap-2 border-b border-[#d18452]/14 pb-3">
            <button
              type="button"
              onClick={() => setMode("calendar")}
              className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                mode === "calendar"
                  ? "bg-[#d18452] font-semibold text-[#0b0a09]"
                  : "border border-[#d18452]/24 text-[#cdc4ba] hover:border-[#e8a87c]"
              }`}
            >
              1-Click Calendar Hold
            </button>
            <button
              type="button"
              onClick={() => setMode("message")}
              className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                mode === "message"
                  ? "bg-[#d18452] font-semibold text-[#0b0a09]"
                  : "border border-[#d18452]/24 text-[#cdc4ba] hover:border-[#e8a87c]"
              }`}
            >
              Send Quick Note
            </button>
          </div>

          <div>
            <span className="block font-mono text-[10px] uppercase tracking-[0.15em] text-[#9b9186]">
              Role or Scope
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {INTENTS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setIntent(item)}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-[11px] transition-colors ${
                    intent === item
                      ? "border-[#e8a87c] bg-[#d18452]/18 text-[#f3efe9]"
                      : "border-[#d18452]/18 bg-[#14110e] text-[#9b9186] hover:text-[#f3efe9]"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {mode === "calendar" && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#9b9186]">
                    Pick Day (Belgrade Business Days)
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#d18452]">
                    Your TZ: {visitorTz}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {days.map((day) => (
                    <button
                      key={day.id}
                      type="button"
                      onClick={() => setSelectedDayId(day.id)}
                      className={`rounded-lg border px-3 py-2 text-left font-mono text-xs transition-colors ${
                        activeDay?.id === day.id
                          ? "border-[#e8a87c] bg-[#d18452]/16 text-[#f3efe9]"
                          : "border-[#d18452]/18 bg-[#14110e] text-[#9b9186] hover:text-[#f3efe9]"
                      }`}
                    >
                      {day.shortLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block font-mono text-[10px] uppercase tracking-[0.15em] text-[#9b9186]">
                  15-Min Window
                </span>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {slots.map((slot) => (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setSelectedSlotId(slot.id)}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2.5 font-mono text-xs transition-colors ${
                        activeSlot?.id === slot.id
                          ? "border-[#e8a87c] bg-[#d18452]/16 text-[#f3efe9]"
                          : "border-[#d18452]/18 bg-[#14110e] text-[#cdc4ba] hover:border-[#d18452]/40"
                      }`}
                    >
                      <span>
                        {slot.localLabel}
                        {slot.dayShiftLabel ? ` (${slot.dayShiftLabel})` : ""} {visitorTz}
                      </span>
                      <span className="text-[10px] text-[#9b9186]">
                        {slot.belgradeLabel}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-context"
                  className="block font-mono text-[10px] uppercase tracking-[0.15em] text-[#9b9186]"
                >
                  Optional Context (Role link, stack, or comp range)
                </label>
                <input
                  id="booking-context"
                  type="text"
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="e.g. Founding AI Engineer · Remote · Series A"
                  className="mt-2 w-full rounded-lg border border-[#d18452]/22 bg-[#14110e] px-3.5 py-2.5 text-sm text-[#f3efe9] placeholder:text-[#6f665d] focus:border-[#e8a87c] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleGoogleCalendar}
                  className="inline-flex items-center gap-2 rounded-full bg-[#d18452] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0b0a09] transition-colors hover:bg-[#e8a87c]"
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Google Calendar Hold</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadIcs}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#d18452]/32 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#e8d9c8] hover:border-[#e8a87c] hover:text-white"
                >
                  <Download className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
                  <span>.ICS Invite</span>
                </button>
                <button
                  type="button"
                  onClick={handleGmailCompose}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#d18452]/22 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#cdc4ba] hover:border-[#e8a87c] hover:text-white"
                >
                  <Mail className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
                  <span>Gmail</span>
                </button>
                <button
                  type="button"
                  onClick={handleDirectMailto}
                  className="px-2 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#9b9186] hover:text-[#e8a87c]"
                >
                  Mail App
                </button>
              </div>
            </div>
          )}

          {mode === "message" && (
            <form onSubmit={handleSubmitNote} className="space-y-3.5">
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-label="Company website"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                aria-hidden="true"
                className="hidden"
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="note-name"
                    className="block font-mono text-[10px] uppercase tracking-[0.15em] text-[#9b9186]"
                  >
                    Name
                  </label>
                  <input
                    id="note-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex / Hiring Team"
                    className="mt-1.5 w-full rounded-lg border border-[#d18452]/22 bg-[#14110e] px-3.5 py-2 text-sm text-[#f3efe9] placeholder:text-[#6f665d] focus:border-[#e8a87c] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="note-email"
                    className="block font-mono text-[10px] uppercase tracking-[0.15em] text-[#9b9186]"
                  >
                    Work Email *
                  </label>
                  <input
                    id="note-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="mt-1.5 w-full rounded-lg border border-[#d18452]/22 bg-[#14110e] px-3.5 py-2 text-sm text-[#f3efe9] placeholder:text-[#6f665d] focus:border-[#e8a87c] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="note-message"
                  className="block font-mono text-[10px] uppercase tracking-[0.15em] text-[#9b9186]"
                >
                  Role / Scope Note *
                </label>
                <textarea
                  id="note-message"
                  rows={3}
                  required
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="Share role link, stack, timeline, or preferred call times..."
                  className="mt-1.5 w-full rounded-lg border border-[#d18452]/22 bg-[#14110e] px-3.5 py-2 text-sm text-[#f3efe9] placeholder:text-[#6f665d] focus:border-[#e8a87c] focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-[#d18452] px-5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0b0a09] hover:bg-[#e8a87c] disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {submitting
                      ? "Sending..."
                      : emailReady === false
                        ? "Compose Pre-Filled Email"
                        : "Send Note"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#e8a87c] hover:text-white"
                >
                  {copiedEmail ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
                  )}
                  <span>{copiedEmail ? "Copied" : PROFILE.email}</span>
                </button>
              </div>
            </form>
          )}

          {statusMsg && (
            <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 font-mono text-xs text-emerald-300">
              {statusMsg}
            </p>
          )}
          {errorMsg && (
            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 font-mono text-xs text-rose-300">
              {errorMsg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
