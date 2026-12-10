import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Where the browser may call. The visitor counter talks to the Spring Boot API directly (NEXT_PUBLIC_API_URL).
function originOf(value?: string) {
  try {
    return value ? new URL(value).origin : "";
  } catch {
    return "";
  }
}
const apiOrigin = originOf(process.env.NEXT_PUBLIC_API_URL);
const https = (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://");

// Content-Security-Policy. This site is statically prerendered, so a per-request nonce is not possible (Next.js docs:
// nonces force every page to render dynamically). 'unsafe-inline' is required for the inline scripts Next.js emits to
// start React and for React's style attributes. Everything else is locked down: no plugins, no foreign frames, no
// foreign form targets, no <base> tricks, and the page can only load files and call servers it actually needs.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self'",
  "font-src 'self' data:",
  `connect-src 'self'${apiOrigin ? ` ${apiOrigin}` : ""}${isDev ? " ws: wss:" : ""}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(https ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" }, // other sites cannot embed or hotlink our files
  { key: "Cross-Origin-Embedder-Policy", value: "require-corp" }, // everything the page loads is same-origin or CORS
  // Browsers ignore HSTS on plain http (localhost), so it only takes effect on the real https domain.
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Dev only: also accept requests when the site is opened as 127.0.0.1 (localhost is always allowed).
  allowedDevOrigins: ["127.0.0.1"],
  // Pin the project root so a stray package-lock.json in a parent folder cannot change what gets traced and served.
  outputFileTracingRoot: process.cwd(),
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
