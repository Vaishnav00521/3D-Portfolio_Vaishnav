import { NextResponse, type NextRequest } from "next/server";
import { projects } from "@/data/projects";

// Unknown /projects/<slug> addresses get a real HTTP 404 before any streaming starts. With Cache Components a
// notFound() inside the page runs after the response has begun, so the status would stay 200 (a "soft 404").
const slugs = new Set(projects.map((p) => p.slug));

export function proxy(request: NextRequest) {
  const raw = request.nextUrl.pathname.split("/")[2];
  // /projects/ also holds static files (cover images, the ATM video). Only extension-less segments are project pages.
  if (!raw || raw.includes(".")) return NextResponse.next();
  let slug = raw;
  try {
    slug = decodeURIComponent(raw);
  } catch {
    // malformed escape sequence: treat the raw text as the slug, which will not match
  }
  if (slug && !slugs.has(slug)) {
    return NextResponse.rewrite(new URL("/_not-found", request.url), { status: 404 });
  }
  return NextResponse.next();
}

export const config = { matcher: "/projects/:slug+" };
