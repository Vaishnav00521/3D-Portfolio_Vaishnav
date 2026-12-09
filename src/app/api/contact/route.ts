import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  // No control characters in the name: it ends up in the notification email subject on the backend.
  name: z.string().trim().min(1).max(100).regex(/^[^\p{Cc}]*$/u),
  email: z.string().trim().email().max(200),
  message: z.string().trim().min(5).max(3000),
  website: z.string().optional(), // honeypot: real users never fill this
});

// Small in-memory limiter (per server instance). The Spring Boot backend enforces its own limit too.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < 10 * 60_000)) hits.delete(k); // keep the map bounded
  return recent.length > 5;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ ok: true }); // bots get a silent success

  const backend = process.env.API_URL; // server-only: URL of the Spring Boot service
  if (!backend) {
    console.log("Contact message received (no backend configured)", { name: parsed.data.name });
    return NextResponse.json({ ok: true });
  }

  try {
    const { name, email, message } = parsed.data;
    const res = await fetch(`${backend}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, message }),
    });
    return res.ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Upstream error" }, { status: 502 });
  } catch {
    return NextResponse.json({ error: "Upstream unreachable" }, { status: 502 });
  }
}
