# Authentication and Security

**Short answer on authentication:** the portfolio has **no user authentication**. There are no accounts, sessions, cookies set by the app, admin pages or protected routes. Every endpoint is public and defended by validation, rate limiting, CORS and a honeypot instead. This document records what exists, the threat model, known gaps and hardening steps.
**Related:** [API](API.md) · [DATABASE](DATABASE.md) · [SETUP](SETUP.md) · [INTEGRATIONS](INTEGRATIONS.md)

---

## 1. Authentication and authorization

| Question | Answer |
|---|---|
| Can visitors log in? | No |
| Is there an admin area? | No. Stored contact messages are read straight from the database (or arrive by email) |
| Are any endpoints protected? | No: `POST /api/contact`, `GET /api/stats`, `POST /api/stats/visit`, `GET /actuator/health` are public |
| Is Spring Security on the classpath? | No (`pom.xml` has web, validation, JPA, mail, actuator only) |
| Tokens / JWT in this repo? | None. "JWT" appears only as **content**: several portfolio projects (ATM, Mind AI…) describe JWT-secured architectures |
| Sessions / cookies | The app sets none. The only client storage is `sessionStorage["visited"]` (visit counter flag). Vercel Analytics is cookie-less |

If an admin view of messages is ever added, it must be authenticated (for example Spring Security with a single owner account or an identity provider) and served over HTTPS only; do **not** expose the table through the public API.

## 2. Assets and threats

| Asset | Threat | Control today |
|---|---|---|
| Contact form → inbox/DB | Spam, bot floods, silent message loss | Honeypot field, per-IP rate limit in Next route (5/10 min) **and** backend (5/10 min), size limits |
| Database | Injection, bulk insert | Spring Data JPA (parameterised), Bean Validation, length limits |
| Visitor personal data (name, email, message) | Disclosure | Stored only in the DB; not logged (the Next route logs the name only, and only when no backend is configured); no IP/User-Agent stored |
| Backend availability | Abuse of public endpoints | Rate limit on contact; counter endpoint is cheap but unlimited; container platform limits |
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
- **Rate limit:** 5 requests per 10 minutes per client IP, implemented twice (Next route in a `Map`; backend `RateLimitFilter` in a `ConcurrentHashMap` of deques). Client IP = first value of `X-Forwarded-For`, else remote address.
- Response to the visitor on a block is a generic failure; the form tells them to email directly.

### 3.3 Transport and origin
- Frontend ↔ backend: use HTTPS URLs for `API_URL` / `NEXT_PUBLIC_API_URL` in production.
- **CORS** (`CorsConfig`): mapping `/api/**`, origins from `ALLOWED_ORIGINS`, methods GET/POST. Set it to exactly the production site origin(s). The Next route calls the API server-to-server, so CORS matters for the visit counter only.
- `NEXT_PUBLIC_API_URL` is public by design; `API_URL` is server-only.

### 3.4 Secrets management
- Local: `.env.local` (gitignored by `.env*`).
- Production: host environment / Azure Container App secrets; GitHub Actions secrets `AZURE_CREDENTIALS`, `ACR_NAME` and variables `AZURE_RG`, `CONTAINER_APP`.
- Never put secrets in `NEXT_PUBLIC_*` variables (they ship to the browser).
- Never commit `.env`, credentials JSON, `.pem` files (the latter is ignored too).

### 3.5 Backend hardening already present
- Container runs as a **non-root user** (`app`, uid 1001) on a JRE-only image.
- Actuator exposes only `health`.
- `spring.jpa.open-in-view: false`.
- Email failures are caught and logged without leaking details to the client.
- No stack traces are returned by the custom controllers (Spring's default error handling applies to validation errors).

### 3.5.1 Frontend hardening already present
- Skip link and semantic HTML (also a security-adjacent robustness measure for assistive tech).
- External links use `rel="noreferrer noopener"` with `target="_blank"` in the footer.
- `robots.txt` disallows `/api/`.
- Response headers on every route: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, microphone, geolocation, payment, usb off); `X-Powered-By` removed.
- `<noscript>` style only relaxes animations; it injects no script.

### 3.6 Privacy
- Personal data collected: only what a visitor types into the contact form.
- The owner's email address is intentionally public on the site (`mailto:` link and palette action); do not forward it to third-party services beyond that.
- Analytics: `@vercel/analytics` (cookie-less page-view analytics). If the site is deployed with a cookie banner requirement in your jurisdiction, review it.
- Deleting a person's data: see the SQL in [DATABASE §6](DATABASE.md#6-handy-operations).

## 4. Known gaps and recommended hardening

| # | Gap | Risk | Recommendation |
|---|---|---|---|
| 1 | **No Content-Security-Policy** (baseline headers `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` and `poweredByHeader: false` **are** set in `next.config.ts`) | Weaker XSS containment | Add a CSP with a nonce/hash setup (read the Next 16 docs first). It must allow the inline JSON-LD script, inline styles, the three.js WebGL context and `data:`/`blob:` images |
| 2 | **`X-Forwarded-For` is trusted** | A direct caller can spoof it to dodge the limiter | Only expose the API through the platform ingress; configure Spring `server.forward-headers-strategy` / trusted proxies, or rate limit at the edge |
| 3 | **In-memory limiters** | Reset on restart; per instance (the Next limiter's map is pruned once it passes 5,000 IPs) | Move to Redis / platform WAF |
| 4 | **Next limiter counts invalid requests** | A bot can burn a user's quota | Acceptable; or count only after validation |
| 5 | **No limit on `/api/stats/visit`** | Counter inflation | Add a limiter or accept; it is a vanity metric |
| 6 | ~~Email header safety~~ **Fixed** | `name` goes into the mail subject | Control characters are now rejected in the Next route (Zod regex) and the backend (`@Pattern` on `ContactRequest.name`). The backend change has not been run through `mvn verify` on this machine (Maven is not installed here); CI will |
| 7 | **Request body size** | `req.json()` reads the whole body before validation | Rely on platform body limits or add an explicit size guard |
| 8 | **`ddl-auto: update` against production DB** | Unreviewed schema changes | Move to migrations, `validate` mode |
| 9 | **No CSRF token** on the contact POST | Low impact (public, idempotent-ish, no session), CORS + same-origin route | Acceptable; the Next route only accepts JSON bodies |
| 10 | **Dependency drift** | Known CVEs | Run `npm audit` and keep Dependabot (or equivalent) on; update Spring Boot patch versions |
| 11 | **No automated secret scanning** | Accidental commit | Enable GitHub secret scanning / push protection |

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
