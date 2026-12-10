// Security regression tests for a RUNNING site. Never point this at a server you do not own.
//
//   npm run build
//   RESEND_API_KEY= CONTACT_TO_EMAIL= SHEET_WEBHOOK_URL= SHEET_WEBHOOK_SECRET= API_URL= npx next start -p 3012
//   BASE_URL=http://localhost:3012 npm run test:security
//
// Start the server with the delivery variables blanked (as above) so these tests can never send a real email.
// The rate-limit tests use up the server's limits, so restart the server before running this again.
// The server must run with TRUSTED_PROXY_HOPS=1 (the default), which is what a real host in front of it looks like.

const BASE = (process.env.BASE_URL ?? "http://localhost:3012").replace(/\/$/, "");
if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(BASE) && process.env.I_OWN_THIS_SERVER !== "yes") {
  console.error(`Refusing to test ${BASE}: only localhost is allowed unless I_OWN_THIS_SERVER=yes.`);
  process.exit(2);
}

let failed = 0;
let passed = 0;
function check(name, ok, detail = "") {
  if (ok) passed++;
  else failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `   -> ${detail}`}`);
}

const VALID = { name: "Security Test", email: "test@example.com", message: "Automated security test message" };
let n = 0;
/** POSTs to the contact route as if arriving through one proxy that saw `realIp`; the client claims `spoof`. */
function post(body, { realIp = `198.51.100.${++n}`, spoof = "1.1.1.1", headers = {}, raw } = {}) {
  return fetch(`${BASE}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Forwarded-For": `${spoof}, ${realIp}`, ...headers },
    body: raw ?? JSON.stringify(body),
  });
}
const ACCEPTED = [200, 503]; // 503 = valid message but no delivery channel configured (expected with blanked env)

// 1. Headers
{
  const res = await fetch(`${BASE}/`);
  const h = res.headers;
  const csp = h.get("content-security-policy") ?? "";
  check("CSP present", csp.length > 0);
  for (const d of ["default-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'"]) {
    check(`CSP contains ${d}`, csp.includes(d), csp);
  }
  check("CSP has no wildcard source", !/(^|[ ;])\*([ ;]|$)/.test(csp), csp);
  check("HSTS present", /max-age=\d{7,}/.test(h.get("strict-transport-security") ?? ""));
  check("COOP same-origin", h.get("cross-origin-opener-policy") === "same-origin");
  check("CORP same-origin", h.get("cross-origin-resource-policy") === "same-origin");
  check("COEP require-corp", h.get("cross-origin-embedder-policy") === "require-corp");
  check("nosniff", h.get("x-content-type-options") === "nosniff");
  check("X-Frame-Options DENY", h.get("x-frame-options") === "DENY");
  check("Referrer-Policy set", !!h.get("referrer-policy"));
  check("Permissions-Policy set", !!h.get("permissions-policy"));
  check("no X-Powered-By", !h.get("x-powered-by"));
}

// 2. Forced browsing and information leaks
for (const p of ["/.env", "/.env.local", "/.git/config", "/package.json", "/backend/pom.xml", "/src/data/profile.ts", "/admin", "/actuator", "/actuator/health", "/h2-console", "/swagger-ui.html", "/v3/api-docs", "/api/stats", "/..%2f..%2fpackage.json", "/_next/static/../../package.json", "/projects/nope"]) {
  const res = await fetch(`${BASE}${p}`);
  check(`GET ${p} is 404`, res.status === 404, `status ${res.status}`);
}
{
  const html = await (await fetch(`${BASE}/`)).text();
  const ld = html.match(/<script type="application\/ld\+json"[^>]*>([^]*?)<\/script>/)?.[1] ?? "";
  check("JSON-LD block found and has no '<' inside", ld.length > 10 && !ld.includes("<"));
}

// 2b. Static files must still be served (a routing rule once swallowed everything under /projects/)
for (const [p, type] of [["/projects/atm-web3.webp", "image/webp"], ["/projects/vakasa-cover.webp", "image/webp"], ["/projects/atm-blockchain-animation.mp4", "video/mp4"], ["/hero-portrait.webp", "image/webp"], ["/resume.pdf", "application/pdf"]]) {
  const res = await fetch(`${BASE}${p}`);
  check(`GET ${p} is 200 ${type}`, res.status === 200 && (res.headers.get("content-type") ?? "").startsWith(type), `status ${res.status} ${res.headers.get("content-type")}`);
}
{
  const res = await fetch(`${BASE}/_next/image?url=%2Fprojects%2Fatm-web3.webp&w=640&q=75`);
  check("optimised cover image via /_next/image is 200", res.status === 200 && (res.headers.get("content-type") ?? "").startsWith("image/"), `status ${res.status}`);
}

// 3. Methods and CORS
for (const m of ["GET", "PUT", "DELETE", "PATCH"]) {
  const res = await fetch(`${BASE}/api/contact`, { method: m });
  check(`${m} /api/contact is 405`, res.status === 405, `status ${res.status}`);
}
{
  const res = await fetch(`${BASE}/api/contact`, { method: "OPTIONS", headers: { Origin: "https://evil.example", "Access-Control-Request-Method": "POST" } });
  check("preflight gives no CORS allow headers", !res.headers.get("access-control-allow-origin"));
}

// 4. Contact route input handling
{
  let r = await post(VALID, { headers: { Origin: "https://evil.example" } });
  check("foreign Origin rejected (403)", r.status === 403, `status ${r.status}`);
  r = await post(VALID, { headers: { Origin: BASE } });
  check("same Origin accepted", ACCEPTED.includes(r.status), `status ${r.status}`);
  r = await post(VALID, { headers: { "Content-Type": "text/plain" } });
  check("text/plain rejected (415)", r.status === 415, `status ${r.status}`);
  r = await post(VALID, { headers: { "Content-Type": "application/x-www-form-urlencoded" } });
  check("form-encoded rejected (415)", r.status === 415, `status ${r.status}`);
  r = await post(null, { raw: "{bad" });
  check("invalid JSON rejected (400)", r.status === 400, `status ${r.status}`);
  r = await post({ ...VALID, message: "x".repeat(20_000) });
  check("20 KB body rejected (413)", r.status === 413, `status ${r.status}`);
  r = await post({ ...VALID, message: "x".repeat(5_000) });
  check("5000-char message rejected (400)", r.status === 400, `status ${r.status}`);
  r = await post({ ...VALID, name: "a\r\nBcc: x@y.z" });
  check("CR/LF in name rejected", r.status === 400, `status ${r.status}`);
  r = await post({ ...VALID, email: "a@b.co\r\nBcc:x@y.z" });
  check("CR/LF in email rejected", r.status === 400, `status ${r.status}`);
  r = await post({ name: { $ne: 1 }, email: ["a@b.co"], message: 123 });
  check("wrong types rejected", r.status === 400, `status ${r.status}`);
  r = await post({ ...VALID, name: "<script>alert(1)</script>", message: "<img src=x onerror=alert(1)>" });
  check("HTML in text fields is accepted as plain text", ACCEPTED.includes(r.status), `status ${r.status}`);
  r = await post({ ...VALID, website: "http://spam.example" });
  check("honeypot gets silent 200", r.status === 200, `status ${r.status}`);
  const j = await (await post({ ...VALID, name: "" })).text();
  check("error body leaks nothing", !/stack|trace|node_modules|at \w+/i.test(j), j);
}

// 5. Rate limit: a client cannot choose its own address by forging X-Forwarded-For
{
  const real = "203.0.113.50";
  const codes = [];
  for (let i = 1; i <= 8; i++) codes.push((await post(VALID, { realIp: real, spoof: `9.9.9.${i}` })).status);
  check("same real address: 5 allowed then 429, forged left-hand entries do not help", codes.slice(0, 5).every((c) => ACCEPTED.includes(c)) && codes.slice(5).every((c) => c === 429), codes.join(","));
  const other = await post(VALID, { realIp: "203.0.113.51" });
  check("a different real address is not affected", ACCEPTED.includes(other.status), `status ${other.status}`);
  const r = await post(VALID, { realIp: real });
  check("429 carries Retry-After", r.status === 429 && !!r.headers.get("retry-after"), `status ${r.status}`);
}

// 6. Site-wide cap: many different addresses cannot flood the inbox either (60 per hour)
{
  let limitedAt = 0;
  for (let i = 1; i <= 80; i++) {
    const r = await post(VALID, { realIp: `192.0.2.${i}` });
    if (r.status === 429) { limitedAt = i; break; }
  }
  check("site-wide cap kicks in (429) before 80 messages", limitedAt > 0, "never limited");
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
