# Authentication and Security

**Short answer on authentication:** the portfolio has **no user authentication**. There are no accounts, sessions, cookies set by the app, admin pages or protected routes. Every endpoint is public and defended by validation, rate limiting, CORS and a honeypot instead. This document records what exists, the threat model, known gaps and hardening steps.
**Related:** [API](API.md) · [DATABASE](DATABASE.md) · [SETUP](SETUP.md) · [INTEGRATIONS](INTEGRATIONS.md)

---

## 1. Authentication and authorization

| Question | Answer |
|---|---|
| Can visitors log in? | No |
| Is there an admin area? | No. Stored contact messages are read straight from the database (or arrive by email) |
| Are any endpoints protected? | No: `POST /api/contact`, `GET /api/stats`, `POST /api/stats/visit`, `GET /actuator/health` (and a static `GET /` "running" message) are public |
| Is Spring Security on the classpath? | No (`pom.xml` has web, validation, JPA, mail, actuator only) |
| Tokens / JWT in this repo? | None. "JWT" appears only as **content**: several portfolio projects (ATM, Mind AI…) describe JWT-secured architectures |
| Sessions / cookies | The app sets none. The only client storage is `sessionStorage["visited"]` (visit counter flag). Vercel Analytics is cookie-less |

If an admin view of messages is ever added, it must be authenticated (for example Spring Security with a single owner account or an identity provider) and served over HTTPS only; do **not** expose the table through the public API.

## 2. Assets and threats

| Asset | Threat | Control today |
|---|---|---|
| Contact form → inbox/DB | Spam, bot floods, silent message loss | Honeypot field, per-visitor limit (5/10 min) plus a site-wide cap (60/hour) in the Next route, the same per-visitor limit in the backend, `Origin` and content-type checks, 10 KB body cap |
| Database | Injection, bulk insert | Spring Data JPA (parameterised), Bean Validation, length limits |
| Visitor personal data (name, email, message) | Disclosure | Stored only in the DB; not logged (the Next route logs the name only, and only when no backend is configured); no IP/User-Agent stored |
| Backend availability | Abuse of public endpoints | Rate limits on contact (5/10 min) and on the counter (30/10 min); shared-secret gate on contact; bounded limiter tables; container platform limits |
| Secrets (DB password, SMTP password, Azure credentials) | Leakage via repo | `.env*` gitignored (only `.env.example` committed); backend reads env vars; CI uses GitHub secrets |
| Site integrity | XSS | React escapes output; no user-generated content is rendered; the only `dangerouslySetInnerHTML` is the JSON-LD block built from static data |
| Cross-origin abuse of the API | Unwanted origins calling it from a browser | CORS allowlist (`ALLOWED_ORIGINS`), GET/POST only |

## 3. Controls in detail

### 3.1 Input validation (defence in depth)
- **Client:** HTML `required`, `type="email"`.
- **Next route (Zod):** `name` 1-100 with no control characters, `email` valid ≤200, `message` 5-3000, all trimmed; invalid JSON → 400.
- **Backend (Bean Validation):** `@NotBlank`, `@Email`, `@Size` (and `@Pattern` rejecting control characters in `name`) mirroring the same limits; entity columns enforce lengths (100 / 200 / 3000).
- Mismatch is intentional: the backend never trusts the Next route.

### 3.1.1 Delivery safety
- Messages are emailed through the Resend HTTP API from the **server**: the API key and the recipient address are server-only environment variables (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`), never exposed to the browser and never committed. Use a key with *sending access* only; rotate it if it leaks.
- The email is plain text, built from validated fields; the JSON API means there is no mail-header injection surface (the visitor's address is only `reply_to`, and control characters are already rejected in `name`).
- Delivery uses independent channels (email, optional database copy) with 8 s timeouts. The visitor sees success if **either** accepted the message; if none is configured in production the route answers 503, so a message is never silently lost.
- Rate limits (5 per 10 min per IP) cap how much of the provider's free quota an attacker can burn.
- The Google Sheet channel posts only to `https://script.google.com/` URLs (a different URL in the setting is ignored), carries a shared secret that the script checks, and writes cells as plain text so a message beginning with `=`, `+`, `-` or `@` cannot execute as a spreadsheet formula. The web app URL is public by design (access "Anyone"); the secret is what authorises a write, so keep it server-only and rotate it by changing the script property and the environment variable together.
- Prefer this over putting your Gmail password in an SMTP setting: a leaked Resend key can only send mail, whereas an SMTP app password is a login to your mailbox.

### 3.2 Abuse control
- **Honeypot:** hidden `website` input (`tabIndex=-1`, `autoComplete="off"`, `display:none`, `aria-hidden`). If filled, the Next route returns `{ok:true}` without forwarding, so bots learn nothing.
- **Rate limit:** 5 requests per 10 minutes per client, plus 60 per hour for the whole site in the Next route; implemented twice (Next route in a `Map`; backend `SlidingWindowLimiter`, bounded to 20,000 clients). The client address is **not** the first `X-Forwarded-For` value (clients write that); it is the entry added by your own proxy, counted from the right (`TRUSTED_PROXY_HOPS`, default 1) in the Next route, and Tomcat's trusted-proxy resolution in the backend (`TRUSTED_PROXIES`). Wrong hop counts weaken the limit: too high lets visitors pick their address, 0 puts everybody in one bucket.
- **Backend gate:** with `API_SHARED_SECRET` set, `POST /api/contact` needs the `X-Portfolio-Key` header (constant-time compare), so the database copy cannot be filled directly. The production profile refuses to start without it.
- Response to the visitor on a block is a generic failure; the form tells them to email directly.

### 3.3 Transport and origin
- Frontend ↔ backend: use HTTPS URLs for `API_URL` / `NEXT_PUBLIC_API_URL` in production.
- **CORS** (`CorsConfig`): mapping `/api/**`, origins from `ALLOWED_ORIGINS`, methods GET/POST. Set it to exactly the production site origin(s). The Next route calls the API server-to-server, so CORS matters for the visit counter only.
- `NEXT_PUBLIC_API_URL` is public by design; `API_URL` is server-only.

### 3.4 Secrets management
- Local: `.env.local` (gitignored by `.env*`).
- Production: host environment / Azure Container App secrets; GitHub Actions secrets `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID` (OpenID Connect login, no stored password), `ACR_NAME` and variables `AZURE_RG`, `CONTAINER_APP`.
- Never put secrets in `NEXT_PUBLIC_*` variables (they ship to the browser).
- Never commit `.env`, credentials JSON, `.pem` files (the latter is ignored too).

### 3.5 Backend hardening already present
- Container runs as a **non-root user** (`app`, uid 1001) on a JRE-only image.
- Actuator exposes only `health` (no details; the optional mail check is excluded so an unconfigured SMTP server cannot make the API report DOWN).
- **`prod` profile guard** (`ProdStartupGuard`): the API refuses to start on the in-memory H2 database, without `API_SHARED_SECRET` (24+ characters) or with `ALLOWED_ORIGINS` still on localhost. The Docker image sets `SPRING_PROFILES_ACTIVE=prod`.
- Schema is owned by Flyway (`db/migration`); Hibernate only validates it (`ddl-auto: validate`).
- Every API response carries `X-Content-Type-Options`, `X-Frame-Options`, `Cache-Control: no-store`, `Content-Security-Policy: default-src 'none'` and HSTS; error bodies contain no message or stack trace.
- Spring Boot 4.1 (Spring Framework 7): all known dependency vulnerabilities fixed (Trivy: 0).
- Image: base images pinned by digest, OS packages upgraded at build, `HEALTHCHECK`, tests run during the build.
- `spring.jpa.open-in-view: false`.
- Email failures are caught and logged without leaking details to the client.
- No stack traces are returned by the custom controllers (Spring's default error handling applies to validation errors).

### 3.5.1 Frontend hardening already present
- Skip link and semantic HTML (also a security-adjacent robustness measure for assistive tech).
- External links use `rel="noreferrer noopener"` with `target="_blank"` in the footer.
- `robots.txt` disallows `/api/`.
- Response headers on every route (`next.config.ts`): `Content-Security-Policy` (default-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; connect-src limited to the site and `NEXT_PUBLIC_API_URL`; scripts and styles allow `'unsafe-inline'`, see §4), `Strict-Transport-Security`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `Cross-Origin-Embedder-Policy: require-corp`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, microphone, geolocation, payment, usb off); `X-Powered-By` removed.
- `src/proxy.ts` answers unknown `/projects/<slug>` addresses with a real HTTP 404 (Cache Components would otherwise stream a 200).
- The production build refuses to run without `NEXT_PUBLIC_SITE_URL`, so robots.txt, the sitemap and the JSON-LD can never publish `http://localhost:3000`.
- The JSON-LD block escapes `<` as `\u003c`, so data can never close the script tag.
- The contact form is `method="post"`, so a submit before JavaScript loads cannot put the message in the URL. A short privacy line sits under the form.
- `<noscript>` style only relaxes animations; it injects no script.

### 3.6 Privacy
- Personal data collected: only what a visitor types into the contact form.
- The owner's email address is intentionally public on the site (`mailto:` link and palette action); do not forward it to third-party services beyond that.
- Analytics: `@vercel/analytics` (cookie-less page-view analytics). If the site is deployed with a cookie banner requirement in your jurisdiction, review it.
- Deleting a person's data: see the SQL in [DATABASE §6](DATABASE.md#6-handy-operations).

## 4. Known gaps and recommended hardening

Fixed in the security audit of 2026-12-10 (see `SECURITY_REPORT.md`): CSP/HSTS/COOP/CORP/COEP headers, trusted client address for rate limits, site-wide cap, `Origin`/content-type/body-size checks, forwarded client address and shared key to the backend, backend limiter bounds and counter limit, `prod` startup guard, Flyway + `validate`, Spring Boot 4.1, CI hardening, Docker hardening, site URL guard, JSON-LD escaping, unknown project URLs return a real 404.

| # | Remaining gap | Risk | Recommendation |
|---|---|---|---|
| 1 | **CSP allows `'unsafe-inline'` scripts and styles** | An injected inline script would still run. Next.js emits about 95 inline scripts per page to start React; hashes (`experimental.sri`) were tried and fail on them; nonces would force every page to render dynamically | Accept for a static portfolio, or move to nonce-based CSP and dynamic rendering if the site ever handles accounts or payments. Everything else in the policy is strict |
| 2 | **In-memory limiters** | Reset on restart; per instance | Move to Redis or the platform's edge rate limiting if traffic grows or several instances run |
| 3 | **Limiter counts invalid requests** | A bot can burn one address's quota | Acceptable |
| 4 | **No CSRF token** on the contact POST | None in practice: no session or cookie exists, and `Origin` plus `application/json` are enforced | Acceptable |
| 5 | **Google Sheet web app is public by design** | The secret is the only gate | Keep the secret long and rotate it if it ever appears in chat, a screenshot or a log |
| 6 | **Residual OS-level findings in the image** | 66 MEDIUM, 12 LOW in the Ubuntu base (no HIGH or CRITICAL) | Dependabot updates the pinned digest; rebuild regularly |

## 5. Secure development checklist
- [ ] No secrets, tokens or real URLs in code, docs, screenshots or commit history
- [ ] New inputs validated on **both** the Next route and the backend
- [ ] New public endpoints are rate limited and documented in [API](API.md)
- [ ] New env vars: server-only unless the browser truly needs them; added to `.env.example` (placeholder values only) and [SETUP](SETUP.md)
- [ ] New external script/service listed in [INTEGRATIONS](INTEGRATIONS.md) with what data it receives
- [ ] User-supplied text is never injected as HTML
- [ ] `npm audit` reviewed; no new unmaintained dependencies

## 6. Incident basics
- Spam wave: lower the limit constants (`RateLimitFilter.MAX`, route `limited`), keep the honeypot, consider an edge rule; purge rows with SQL.
- Leaked credential: rotate it at the provider (DB password, SMTP, Azure service principal), update the host/secret store, redeploy, review access logs.
- Abusive content in `contact_messages`: it is plain text only; it is never rendered on the site.

## 7. Related: security of AI tooling
If AI coding agents or MCP servers are used on this repo, follow [MCP](MCP.md) (least privilege, no secrets in config, treat tool output as untrusted data) and [AGENTS.md](../AGENTS.md).
