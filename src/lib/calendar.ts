import { PROFILE } from "@/data/profile";

export interface BookingDayOption {
  id: string;
  label: string;
  shortLabel: string;
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

export interface BookingSlotOption {
  id: string;
  belgradeLabel: string;
  localLabel: string;
  isSameOffsetAsVisitor: boolean;
  dayShiftLabel: string | null;
  startUtc: Date;
  endUtc: Date;
}

// Covers EU/UK morning + afternoon AND US-East / US-Central overlap in Belgrade wall time
const BELGRADE_SLOTS: { hour: number; minute: number }[] = [
  { hour: 11, minute: 0 },
  { hour: 14, minute: 0 },
  { hour: 16, minute: 0 },
  { hour: 18, minute: 30 },
];

/**
 * Returns the UTC offset in minutes for Europe/Belgrade on a given date
 * (handles CET +60 and CEST +120 accurately across daylight-saving transitions).
 */
function getBelgradeOffsetMinutes(date: Date): number {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Europe/Belgrade",
      timeZoneName: "shortOffset",
    }).formatToParts(date);
    const tzPart = parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT+1";
    const match = tzPart.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
    if (!match) return 60;
    const sign = match[1] === "-" ? -1 : 1;
    const hours = Number.parseInt(match[2], 10);
    const mins = match[3] ? Number.parseInt(match[3], 10) : 0;
    return sign * (hours * 60 + mins);
  } catch {
    return 60;
  }
}

function getBelgradeTzAbbr(date: Date): "CET" | "CEST" {
  return getBelgradeOffsetMinutes(date) === 120 ? "CEST" : "CET";
}

function belgradeWallTimeToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
): Date {
  const approxUtc = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
  const offsetMin = getBelgradeOffsetMinutes(approxUtc);
  return new Date(approxUtc.getTime() - offsetMin * 60_000);
}

function getTodayYmdInBelgrade(): { year: number; month: number; day: number } {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Belgrade",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());
    const year = Number(parts.find((p) => p.type === "year")?.value);
    const month = Number(parts.find((p) => p.type === "month")?.value);
    const day = Number(parts.find((p) => p.type === "day")?.value);
    if (year && month && day) return { year, month, day };
  } catch {
    // Fallback to local clock if Intl timeZone is unavailable
  }
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

export function getVisitorTimeZoneLabel(): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZoneName: "short",
    }).formatToParts(new Date());
    return parts.find((p) => p.type === "timeZoneName")?.value || "Local";
  } catch {
    return "Local";
  }
}

/**
 * Generates the next `count` upcoming business days (Mon–Fri) anchored strictly to Europe/Belgrade,
 * so US-West and APAC visitors never see skewed weekday pills.
 * Client-only to prevent SSR/visitor timezone hydration mismatch.
 */
export function generateUpcomingBusinessDays(count = 4): BookingDayOption[] {
  const days: BookingDayOption[] = [];
  const today = getTodayYmdInBelgrade();
  // Step pure UTC noon dates starting from Belgrade tomorrow
  const cursor = new Date(Date.UTC(today.year, today.month - 1, today.day + 1, 12, 0, 0));

  const dayFmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const shortFmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
  });

  let guard = 0;
  while (days.length < count && guard < 14) {
    guard += 1;
    const dow = cursor.getUTCDay();
    if (dow !== 0 && dow !== 6) {
      const year = cursor.getUTCFullYear();
      const month = cursor.getUTCMonth() + 1;
      const day = cursor.getUTCDate();
      days.push({
        id: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
        label: dayFmt.format(cursor),
        shortLabel: shortFmt.format(cursor),
        year,
        month,
        day,
      });
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return days;
}

export function generateSlotsForDay(day: BookingDayOption): BookingSlotOption[] {
  const localFmt = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });

  const belgradeDayEpoch = Date.UTC(day.year, day.month - 1, day.day);

  return BELGRADE_SLOTS.map((slot) => {
    const startUtc = belgradeWallTimeToUtc(
      day.year,
      day.month,
      day.day,
      slot.hour,
      slot.minute,
    );
    const endUtc = new Date(startUtc.getTime() + 15 * 60_000);
    const belgradeOffsetMin = getBelgradeOffsetMinutes(startUtc);
    const visitorOffsetMin = -startUtc.getTimezoneOffset();
    const isSameOffsetAsVisitor = visitorOffsetMin === belgradeOffsetMin;
    const tzAbbr = getBelgradeTzAbbr(startUtc);
    const pad = (n: number) => String(n).padStart(2, "0");

    // Detect local date rollover for APAC / NZ / Hawaii visitors
    const localDayEpoch = Date.UTC(
      startUtc.getFullYear(),
      startUtc.getMonth(),
      startUtc.getDate(),
    );
    const dayDiff = Math.round((localDayEpoch - belgradeDayEpoch) / 86_400_000);
    const dayShiftLabel =
      dayDiff > 0 ? `+${dayDiff}d` : dayDiff < 0 ? `${dayDiff}d` : null;

    return {
      id: `${day.id}-${slot.hour}-${slot.minute}`,
      belgradeLabel: `${pad(slot.hour)}:${pad(slot.minute)} ${tzAbbr}`,
      localLabel: localFmt.format(startUtc),
      isSameOffsetAsVisitor,
      dayShiftLabel,
      startUtc,
      endUtc,
    };
  });
}

function formatUtcStamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}` +
    `${pad(date.getUTCSeconds())}Z`
  );
}

export function buildGoogleCalendarUrl(params: {
  intent: string;
  context?: string;
  slot: BookingSlotOption;
}): string {
  const cleanContext = (params.context || "").trim();
  const title = cleanContext
    ? `[15m Intro] ${params.intent} — Nikola Ćehić (${cleanContext.slice(0, 48)})`
    : `[15m Intro] ${params.intent} — Nikola Ćehić`;

  const details = [
    `Topic: ${params.intent}`,
    cleanContext
      ? `Context: ${cleanContext}`
      : "Context: 15-minute technical intro on role/scope, fit, and next steps.",
    "",
    "Agenda (15 min):",
    "- Team stage, role or technical scope, and timeline",
    "- Architecture fit & relevant systems",
    "- Next steps",
    "",
    "Video: Click 'Add Google Meet' in this invite (or paste your Zoom link).",
    "Technical Brief: https://www.nikolacehic.xyz/#brief",
    "Resume PDF: https://www.nikolacehic.xyz/Nikola_Cehic_CV.pdf",
  ].join("\n");

  const query = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${formatUtcStamp(params.slot.startUtc)}/${formatUtcStamp(params.slot.endUtc)}`,
    details,
    add: PROFILE.email,
  });

  return `https://calendar.google.com/calendar/render?${query.toString()}`;
}

export function buildBookingEmailBody(params: {
  intent: string;
  context?: string;
  day?: BookingDayOption | null;
  slot?: BookingSlotOption | null;
  visitorTz: string;
}): string {
  const slotLine =
    params.day && params.slot
      ? params.slot.isSameOffsetAsVisitor
        ? `Proposed 15-min slot: ${params.day.label} at ${params.slot.belgradeLabel}`
        : `Proposed 15-min slot: ${params.day.label} at ${params.slot.localLabel}${params.slot.dayShiftLabel ? ` (${params.slot.dayShiftLabel})` : ""} ${params.visitorTz} (${params.slot.belgradeLabel})`
      : null;

  return [
    "Hi Nikola,",
    "",
    slotLine
      ? `${slotLine}\nTopic: ${params.intent}`
      : `Reaching out regarding "${params.intent}" for a quick 15-minute intro.`,
    "",
    params.context?.trim()
      ? `Context: ${params.context.trim()}`
      : "Let me know if this slot works (or share an alternate time) and I will send a calendar invite.",
    "",
    "Best,",
  ].join("\n");
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

/**
 * Folds RFC 5545 content lines strictly at <= 75 UTF-8 octets without splitting
 * multi-byte Unicode code points or surrogate pairs.
 */
function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  const chunks: string[] = [];
  let current = "";
  let currentBytes = 0;
  let limit = 75;

  for (const ch of line) {
    const chBytes = encoder.encode(ch).length;
    if (currentBytes + chBytes > limit && current.length > 0) {
      chunks.push(current);
      current = ` ${ch}`;
      currentBytes = 1 + chBytes;
      limit = 75;
    } else {
      current += ch;
      currentBytes += chBytes;
    }
  }
  if (current.length > 0) chunks.push(current);
  return chunks.join("\r\n");
}

/**
 * Generates an RFC 5545 CRLF-compliant .ics calendar hold for Apple Calendar and Outlook.
 */
export function buildIcsContent(params: {
  intent: string;
  context?: string;
  slot: BookingSlotOption;
}): string {
  const cleanContext = (params.context || "").trim();
  const summary = cleanContext
    ? `[15m Intro] ${params.intent} - Nikola Cehic (${cleanContext.slice(0, 42)})`
    : `[15m Intro] ${params.intent} - Nikola Cehic`;
  const description = [
    `Topic: ${params.intent}`,
    cleanContext
      ? `Context: ${cleanContext}`
      : "15-minute technical intro on role/scope, fit, and next steps.",
    "",
    "Please add your preferred Google Meet / Zoom link and invite nikola95cehic@gmail.com.",
    "Technical Brief: https://www.nikolacehic.xyz/#brief",
    "Resume PDF: https://www.nikolacehic.xyz/Nikola_Cehic_CV.pdf",
  ].join("\n");

  const uid = `intro-${formatUtcStamp(params.slot.startUtc)}@nikolacehic.xyz`;
  const nowStamp = formatUtcStamp(new Date());

  const rawLines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Nikola Cehic Portfolio//15-Min Intro//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${formatUtcStamp(params.slot.startUtc)}`,
    `DTEND:${formatUtcStamp(params.slot.endUtc)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `ATTENDEE;CN=Nikola Cehic;RSVP=TRUE:mailto:${PROFILE.email}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];

  return rawLines.map(foldIcsLine).join("\r\n");
}

export function downloadIcsInvite(params: {
  intent: string;
  context?: string;
  slot: BookingSlotOption;
}) {
  const ics = buildIcsContent(params);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "nikola-cehic-15min-intro.ics";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildGmailComposeUrl(params: {
  subject: string;
  body: string;
}): string {
  const query = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: PROFILE.email,
    su: params.subject,
    body: params.body,
  });
  return `https://mail.google.com/mail/?${query.toString()}`;
}

export function buildMailtoUrl(params: {
  subject: string;
  body: string;
}): string {
  return `mailto:${PROFILE.email}?subject=${encodeURIComponent(params.subject)}&body=${encodeURIComponent(params.body)}`;
}

/**
 * Neutral, plain-text Slack / ATS / Co-Founder forward snippet designed to paste cleanly
 * without broken markdown or promotional hype.
 */
export function buildRecruiterForwardSummary(): string {
  return [
    "Nikola Ćehić — Senior Fullstack & Product Engineer (8+ yrs)",
    "• Availability: Immediate start · Belgrade (CET/CEST) · EU, UK, US (EST–PST) & APAC overlap · Remote worldwide",
    "• Target Roles: Full-time remote Senior / Staff / Founding Fullstack, AI Product, or Web3 Systems Engineer (EOR or direct B2B)",
    "• Core Stack: TypeScript, Go, Python, React 19, Next.js, TanStack Start, PostgreSQL 18 (Forced RLS), Temporal, AWS, AI Agents & Guardrails",
    "• Production Proof:",
    "  - SEDA (Senior Fullstack): Owned mainnet explorer (https://explorer.seda.xyz) end-to-end (Go/Protobuf/SQS → Postgres → React) + $30M+ Cosmos multisig treasury",
    "  - Terraform Labs: Co-led Enterprise DAO & DAOv2 (300+ DAOs, $10M+ peak TVL) + Apache Pulsar / NestJS streaming",
    "  - Docket (Founder & Principal Architect): 6 surface agents across 15 verticals (17 domain packages), Dual-Plane Voice Pulse (Nova 2 Sonic + Polly), Temporal Cloud, 3-stage deterministic guardrails, 35-op Executor with 24h Undo, Postgres 18 forced RLS (110 migrations) & WebAuthn passkeys",
    "  - Daon / VeriFLY & TX Services (JobCloud): Embedded iOS/Android biometric WebViews for Tier-1 banks/airlines + NestJS/GraphQL & Nx monorepo",
    "• Technical Brief: https://www.nikolacehic.xyz/#brief",
    "• Resume PDF: https://www.nikolacehic.xyz/Nikola_Cehic_CV.pdf",
    `• Direct: ${PROFILE.email} | LinkedIn: ${PROFILE.linkedin} | GitHub: ${PROFILE.github}`,
  ].join("\n");
}
