import { NextResponse } from "next/server";
import { Resend } from "resend";
import { PROFILE } from "@/data/profile";

interface ContactPayload {
  email?: string;
  name?: string;
  intent?: string;
  channel?: "message" | "booking";
  preferredSlot?: string;
  message?: string;
  companyWebsite?: string;
  startedAt?: number;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NOREPLY_RE = /^(no-?reply|mailer-daemon|postmaster|bounce|notifications?)@/i;

// Lightweight per-instance IP rate limiter (5 requests / 10 minutes).
// Pair with a Vercel Firewall WAF rule on POST /api/contact in production.
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

function sanitizeSingleLine(value: string, maxLen: number): string {
  return value.replace(/[\r\n]+/g, " ").trim().slice(0, maxLen);
}

export async function GET() {
  return NextResponse.json({
    emailDelivery: process.env.RESEND_API_KEY ? "resend" : "mailto_fallback",
    bookingUrlConfigured: Boolean((process.env.NEXT_PUBLIC_BOOKING_URL || "").trim()),
  });
}

export async function POST(request: Request) {
  let body: ContactPayload;
  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  // Layer 1 & 2 Anti-Spam (zero CAPTCHA): honeypot + sub-2.5s bot submission guard.
  // Silently return 200 so bots do not detect rejection and retry.
  const honeypot = (body.companyWebsite ?? "").trim();
  const startedAt = typeof body.startedAt === "number" ? body.startedAt : 0;
  if (honeypot.length > 0 || (startedAt > 0 && Date.now() - startedAt < 2500)) {
    return NextResponse.json({ ok: true, mode: "delivered" });
  }

  // Layer 3: IP rate limiting
  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      { error: "Too many messages sent recently. Please email nikola95cehic@gmail.com directly." },
      { status: 429 }
    );
  }

  const email = sanitizeSingleLine(body.email ?? "", 254);
  const name = sanitizeSingleLine(body.name ?? "", 120);
  const intent = sanitizeSingleLine(body.intent ?? "Senior Engineering Role", 80);
  const channel = body.channel === "booking" ? "booking" : "message";
  const preferredSlot = sanitizeSingleLine(body.preferredSlot ?? "", 140);
  const message = (body.message ?? "").trim().slice(0, 4000);

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  if (channel === "message" && message.length < 8) {
    return NextResponse.json(
      { error: "Please add a short note (at least a few words)." },
      { status: 400 }
    );
  }

  const subject = sanitizeSingleLine(
    channel === "booking"
      ? `[Portfolio · 15-min Intro] ${intent} — ${name || email}`
      : `[Portfolio · Inquiry] ${intent} — ${name || email}`,
    160
  );

  const textBody = [
    `Channel: ${channel}`,
    `Intent: ${intent}`,
    `From: ${name ? `${name} <${email}>` : email}`,
    preferredSlot ? `Preferred Window: ${preferredSlot}` : null,
    "",
    message || "(No additional note provided)",
  ]
    .filter((line) => line !== null)
    .join("\n");

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const resend = new Resend(resendKey);
      const fromAddress =
        process.env.CONTACT_FROM_EMAIL || "Nikola Ćehić Portfolio <onboarding@resend.dev>";
      const toAddress = process.env.CONTACT_TO_EMAIL || PROFILE.email;

      const { error: sendError } = await resend.emails.send({
        from: fromAddress,
        to: [toAddress],
        replyTo: email,
        subject,
        text: textBody,
      });

      if (sendError) {
        console.error("[portfolio/contact] Resend error:", sendError);
        return NextResponse.json(
          { error: "Delivery failed. Please email nikola95cehic@gmail.com directly." },
          { status: 502 }
        );
      }

      // Optional sender auto-reply (enable once nikolacehic.xyz DNS is verified in Resend)
      if (
        process.env.CONTACT_AUTOREPLY_ENABLED === "true" &&
        !NOREPLY_RE.test(email)
      ) {
        await resend.emails
          .send({
            from: fromAddress,
            to: [email],
            replyTo: PROFILE.email,
            subject: "Got your note — Nikola Ćehić",
            text: [
              `Hi${name ? ` ${name}` : ""},`,
              "",
              "Thanks for reaching out via nikolacehic.xyz. I received your note and will reply within 24 hours (CET).",
              "",
              "Best,",
              "Nikola Ćehić",
              "https://www.nikolacehic.xyz",
            ].join("\n"),
          })
          .catch((err) => {
            console.warn("[portfolio/contact] Non-fatal auto-reply error:", err);
          });
      }

      return NextResponse.json({ ok: true, mode: "delivered" });
    } catch (err) {
      console.error("[portfolio/contact] Unexpected error:", err);
      return NextResponse.json(
        { error: "Delivery failed. Please email nikola95cehic@gmail.com directly." },
        { status: 502 }
      );
    }
  }

  console.info("[portfolio/contact] Received inquiry (no RESEND_API_KEY configured — returning mailto_fallback):\n" + textBody);
  return NextResponse.json({ ok: true, mode: "mailto_fallback" });
}
