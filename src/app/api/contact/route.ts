import { NextResponse } from "next/server";
import { z } from "zod";
import { clientIp } from "@/lib/clientIp";
import { siteUrl } from "@/lib/site";

const schema = z.object({
  // No control characters in the name: it ends up in the notification email subject on the backend.
  name: z.string().trim().min(1).max(100).regex(/^[^\p{Cc}]*$/u),
  email: z.string().trim().email().max(200),
  message: z.string().trim().min(5).max(3000),
  website: z.string().optional(), // honeypot: real users never fill this
});

// Small in-memory limiter (per server instance): 5 messages per visitor per 10 minutes, plus a site-wide cap so that
// no number of visitor addresses can flood the inbox. The visitor address comes from clientIp(), which only trusts the
// entry our own proxy added to X-Forwarded-For. The Spring Boot backend enforces its own limits too.
const WINDOW_MS = 10 * 60_000;
const hits = new Map<string, number[]>();
let globalHits: number[] = [];
const GLOBAL_MAX = 60;      // messages per hour for the whole site
const GLOBAL_WINDOW_MS = 60 * 60_000;
function limited(ip: string) {
  const now = Date.now();
  globalHits = globalHits.filter((t) => now - t < GLOBAL_WINDOW_MS);
  if (globalHits.length >= GLOBAL_MAX) return true;
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW_MS)) hits.delete(k); // keep the map bounded
  if (recent.length > 5) return true;
  globalHits.push(now);
  return false;
}

const MAX_BODY_BYTES = 10_000; // a valid message is at most ~3.5 KB of JSON

/** Reads the body as JSON without ever buffering more than MAX_BODY_BYTES. */
async function readJson(req: Request): Promise<{ tooLarge: boolean; value: unknown }> {
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) return { tooLarge: true, value: null };
  if (!req.body) return { tooLarge: false, value: null };
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel().catch(() => {});
      return { tooLarge: true, value: null };
    }
    chunks.push(value);
  }
  try {
    return { tooLarge: false, value: JSON.parse(Buffer.concat(chunks).toString("utf8")) };
  } catch {
    return { tooLarge: false, value: null };
  }
}

/** Browsers always send Origin on a cross-site POST. Refuse it unless it is this site. Tools like curl send none. */
function foreignOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    const host = new URL(origin).host;
    return host !== req.headers.get("host") && host !== new URL(siteUrl).host;
  } catch {
    return true;
  }
}

// Delivery. Two independent channels; the visitor sees success if at least one of them accepted the message.
//  1. Email straight to the owner through the Resend HTTP API (no SMTP password, no extra package).
//  2. Optional copy in the Spring Boot backend's database (API_URL).
//  3. Optional row in a Google Sheet through an Apps Script web app (SHEET_WEBHOOK_URL + SHEET_WEBHOOK_SECRET).
// All secrets and the recipient address come from server-only environment variables (see .env.example).
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const TO = process.env.CONTACT_TO_EMAIL;
const FROM = process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>";
const BACKEND = process.env.API_URL;
const BACKEND_KEY = process.env.API_SHARED_SECRET; // proves to the backend that the request comes from this server
const SHEET_URL = process.env.SHEET_WEBHOOK_URL;       // Google Apps Script web app that appends a row to a Google Sheet
const SHEET_SECRET = process.env.SHEET_WEBHOOK_SECRET; // shared secret the script checks
const TIMEOUT_MS = 8000;

type Msg = { name: string; email: string; message: string };

async function sendOnce({ name, email, message }: Msg): Promise<{ ok: boolean; retry: boolean }> {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: email, // hitting "Reply" in your inbox answers the visitor
        subject: `Portfolio message from ${name}`,
        text: `Name: ${name}
Email: ${email}
Received: ${new Date().toISOString()}

${message}`,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.ok) return { ok: true, retry: false };
    // Log the status and Resend's error name only (never the message, the key or addresses), so a misconfiguration is diagnosable.
    const detail = await res.json().catch(() => null);
    console.error("Contact email rejected by provider", { status: res.status, error: detail?.name });
    return { ok: false, retry: res.status >= 500 || res.status === 429 };
  } catch {
    console.error("Contact email could not reach the provider (network or timeout)");
    return { ok: false, retry: true };
  }
}

/** One retry for temporary failures (network, timeout, 429, 5xx). Configuration errors (401/403/422) are not retried. */
async function sendEmail(m: Msg): Promise<boolean> {
  const first = await sendOnce(m);
  if (first.ok || !first.retry) return first.ok;
  await new Promise((r) => setTimeout(r, 800));
  return (await sendOnce(m)).ok;
}

async function saveToBackend({ name, email, message }: Msg, ip: string): Promise<boolean> {
  try {
    const res = await fetch(`${BACKEND}/api/contact`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // The backend sees only this server's address. With the shared key it also trusts the visitor address we forward,
        // so each visitor gets their own rate limit there instead of all of them sharing one.
        ...(BACKEND_KEY ? { "X-Portfolio-Key": BACKEND_KEY, "X-Client-IP": ip } : {}),
      },
      body: JSON.stringify({ name, email, message }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Appends a row to the owner's Google Sheet. Only ever posts to script.google.com. */
async function saveToSheet({ name, email, message }: Msg): Promise<boolean> {
  try {
    const res = await fetch(SHEET_URL as string, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" }, // avoids a CORS-style preflight; the script parses the JSON itself
      body: JSON.stringify({ secret: SHEET_SECRET, name, email, message }),
      redirect: "follow", // Apps Script answers through a redirect
      signal: AbortSignal.timeout(10000),
    });
    const out = await res.json().catch(() => null);
    if (!res.ok || !out?.ok) console.error("Contact sheet rejected the row", { status: res.status, error: out?.error });
    return res.ok && out?.ok === true;
  } catch {
    console.error("Contact sheet could not be reached (network or timeout)");
    return false;
  }
}

export async function POST(req: Request) {
  if (foreignOrigin(req)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!req.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ error: "Unsupported media type" }, { status: 415 });
  }

  const ip = clientIp(req.headers);
  if (limited(ip)) return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: { "Retry-After": "600" } });

  const body = await readJson(req);
  if (body.tooLarge) return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  const parsed = schema.safeParse(body.value);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ ok: true }); // bots get a silent success

  const { name, email, message } = parsed.data;
  const jobs: Promise<boolean>[] = [];
  if (RESEND_API_KEY && TO) jobs.push(sendEmail({ name, email, message }));
  if (BACKEND) jobs.push(saveToBackend({ name, email, message }, ip));
  if (SHEET_URL?.startsWith("https://script.google.com/") && SHEET_SECRET) jobs.push(saveToSheet({ name, email, message }));

  if (jobs.length === 0) {
    // Nothing is configured. Never pretend a message was delivered in production.
    if (process.env.NODE_ENV === "production") {
      console.error("Contact form: no delivery channel configured (set RESEND_API_KEY + CONTACT_TO_EMAIL, and/or SHEET_WEBHOOK_URL + SHEET_WEBHOOK_SECRET, and/or API_URL)");
      return NextResponse.json({ error: "Not configured" }, { status: 503 });
    }
    console.log("Contact message received (no delivery configured, dev only)", { name });
    return NextResponse.json({ ok: true });
  }

  const results = await Promise.all(jobs);
  if (results.some(Boolean)) return NextResponse.json({ ok: true });
  return NextResponse.json({ error: "Delivery failed" }, { status: 502 });
}
