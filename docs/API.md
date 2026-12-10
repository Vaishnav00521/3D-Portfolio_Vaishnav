# API Reference

Two HTTP surfaces exist: the **Next.js route** that the website calls, and the **Spring Boot API** behind it (also called directly by the browser for the visit counter).
**Related:** [ARCHITECTURE §3](ARCHITECTURE.md#3-key-flows) · [DATABASE](DATABASE.md) · [SECURITY](SECURITY.md)

---

## 1. Overview

| Surface | Base URL (local) | Endpoints |
|---|---|---|
| Next.js (website) | `http://localhost:3000` | `POST /api/contact`, `GET /robots.txt`, `GET /sitemap.xml`, `GET /opengraph-image` |
| Spring Boot | `http://localhost:8080` (`API_URL` / `NEXT_PUBLIC_API_URL`) | `POST /api/contact`, `GET /api/stats`, `POST /api/stats/visit`, `GET /actuator/health`, `GET /` (static `{"service":"portfolio-api","status":"running"}`) |

- Format: JSON (`Content-Type: application/json`).
- Authentication: **none** (public endpoints, abuse-limited). See [SECURITY](SECURITY.md).
- Versioning: none.

## 2. Next.js route: `POST /api/contact`

File: `src/app/api/contact/route.ts`. Called by the contact form in `ContactFooter`.

### Request
```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "message": "Hello, I would like to talk about a role.",
  "website": ""
}
```

| Field | Type | Rules |
|---|---|---|
| `name` | string | trimmed, 1-100 chars |
| `email` | string | trimmed, valid email, ≤200 |
| `message` | string | trimmed, 5-3000 chars |
| `website` | string, optional | **honeypot**: hidden field; real users never fill it |

### Processing order
1. **Origin check**: a browser request whose `Origin` is neither this site's host nor `NEXT_PUBLIC_SITE_URL` → `403`. Requests without `Origin` (curl, servers) pass this step.
2. **Content type**: anything other than `application/json` → `415`.
3. **Rate limit** by client address → `429` with `Retry-After: 600`. The address is the entry the site's own proxy added to `X-Forwarded-For`, counted from the right (`TRUSTED_PROXY_HOPS`, default 1); left-hand entries are client-supplied and ignored. Limits: 5 per address per 10 minutes, and 60 per hour for the whole site. (Counts every request, including invalid ones.)
4. **Body size**: more than 10 KB → `413` (the body is never buffered past the limit).
5. **Validate** with Zod → `400` on any failure (or non-JSON body).
6. **Honeypot**: if `website` is non-empty → `200 {"ok": true}` and nothing is forwarded.
7. **Deliver** through every configured channel in parallel (8 s timeout each):
   - **Email** (when `RESEND_API_KEY` and `CONTACT_TO_EMAIL` are set): sent to the owner through the Resend HTTP API, `Reply-To` = the visitor, subject `Portfolio message from <name>`.
   - **Database copy** (when `API_URL` is set): forwarded to the Spring Boot `POST /api/contact`. With `API_SHARED_SECRET` set, the request carries `X-Portfolio-Key` and the visitor address in `X-Client-IP`, so the backend accepts it and rate-limits each visitor separately.
   - **Google Sheet row** (when `SHEET_WEBHOOK_URL` starts with `https://script.google.com/` and `SHEET_WEBHOOK_SECRET` is set): a JSON body `{ secret, name, email, message }` is posted to an Apps Script web app (`scripts/google-sheet-webhook.gs`) that appends a row. 10 s timeout.
8. Success if **at least one** channel accepted the message. If none is configured: `503` in production (a message is never silently dropped), `200` with a console log in development.

### Responses
| Status | Body | When |
|---|---|---|
| `200` | `{ "ok": true }` | At least one channel accepted it (or honeypot, or dev mode with nothing configured) |
| `400` | `{ "error": "Invalid input" }` | Schema failure or unparsable JSON |
| `403` | `{ "error": "Forbidden" }` | Cross-site `Origin` |
| `413` | `{ "error": "Payload too large" }` | Body over 10 KB |
| `415` | `{ "error": "Unsupported media type" }` | Content type is not `application/json` |
| `429` | `{ "error": "Too many requests" }` | Per-address or site-wide limit (header `Retry-After: 600`) |
| `502` | `{ "error": "Delivery failed" }` | Every configured channel failed (provider or backend error, timeout, network) |
| `503` | `{ "error": "Not configured" }` | Production, and neither email nor backend is configured |

The form shows "Message sent. Thank you." on `res.ok`, otherwise "Something went wrong. Please email me directly."

### Example
```bash
curl -i -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"Ada","email":"ada@example.com","message":"Hello there"}'
```

## 3. Spring Boot API

Package `dev.vaishnav.portfolio`. CORS: `/api/**`, methods `GET` and `POST`, allowed origins from `ALLOWED_ORIGINS` (comma separated, default `http://localhost:3000`).

### 3.1 `POST /api/contact`
Validates, stores and optionally emails a message.

Request body (`ContactRequest`):
```json
{ "name": "Ada", "email": "ada@example.com", "message": "Hello there" }
```
| Field | Constraints |
|---|---|
| `name` | `@NotBlank`, `@Size(max = 100)` |
| `email` | `@NotBlank`, `@Email`, `@Size(max = 200)` |
| `message` | `@NotBlank`, `@Size(min = 5, max = 3000)` |

| Status | Body | When |
|---|---|---|
| `201 Created` | `{ "ok": true }` | Stored (email notification attempted if configured; a mail failure is logged and does **not** change the response) |
| `400 Bad Request` | `{timestamp,status,error,path}` only (no message, no stack trace) | Bean Validation failed or malformed JSON |
| `401 Unauthorized` | empty body | `API_SHARED_SECRET` is configured and the `X-Portfolio-Key` header is missing or wrong |
| `429 Too Many Requests` | empty body, `Retry-After: 600` | `RateLimitFilter`: more than 5 POSTs to `/api/contact` from one client within 10 minutes |

Rate-limit details: the client address is Tomcat's `getRemoteAddr()`, which already resolves `X-Forwarded-For` against the trusted proxy list (`TRUSTED_PROXIES`, default private and carrier-grade-NAT ranges), so a forged header does nothing. When the request carries a valid `X-Portfolio-Key`, the address in `X-Client-IP` is used instead (that is how the Next server passes the real visitor on). Sliding window of 10 minutes held in memory; at most 20,000 tracked addresses (a full table refuses new addresses rather than growing). Limits: `POST /api/contact` 5 per window, `POST /api/stats/visit` 30 per window.

Email (only when `MAIL_HOST` **and** `NOTIFY_TO` are set): to `NOTIFY_TO`, reply-to the sender, subject `Portfolio message from <name>`, body is the message text.

### 3.2 `GET /api/stats`
Returns the current visit count.
```json
{ "visits": 128 }
```
`200`; `0` if the counter row has not been created yet.

### 3.3 `POST /api/stats/visit`
Increments the counter and returns the new value (transactional).
```json
{ "visits": 129 }
```
`200`. The frontend calls it at most once per browser session (`sessionStorage.visited`), and otherwise uses `GET /api/stats`.

### 3.4 `GET /actuator/health`
Spring Actuator health (the only exposed Actuator endpoint). Used as the container platform's health check. Example: `{"status":"UP"}`.

## 4. Static and generated endpoints (Next.js)
| Endpoint | Content |
|---|---|
| `GET /robots.txt` | `User-agent: *`, `Allow: /`, `Disallow: /api/`, `Sitemap: <siteUrl>/sitemap.xml` |
| `GET /sitemap.xml` | Home (priority 1, monthly) and each `/projects/<slug>` (priority 0.7, monthly) |
| `GET /opengraph-image` | PNG 1200×630: "vaishnav.dev", "Vaishnav Shah", "Java Cloud Developer", stack line, emerald gradient |

## 5. Error handling conventions
- The Next route never leaks provider or backend details; failures are generic (`Delivery failed` / `Not configured`).
- The browser treats any non-OK status the same way (generic failure message).
- The visit counter swallows all errors silently and renders nothing.

## 6. Local testing recipes
```bash
# backend (H2)
curl -i -X POST http://localhost:8080/api/contact -H "Content-Type: application/json" \
     -d '{"name":"Ada","email":"ada@example.com","message":"Hello there"}'      # 201
curl -i -X POST http://localhost:8080/api/contact -H "Content-Type: application/json" \
     -d '{"name":"Ada","email":"nope","message":"Hello there"}'                 # 400
curl -s http://localhost:8080/api/stats                                         # {"visits":0}
curl -s -X POST http://localhost:8080/api/stats/visit                           # {"visits":1}
curl -s http://localhost:8080/actuator/health                                   # {"status":"UP"}

# rate limit: the sixth call inside ten minutes returns 429
for i in 1 2 3 4 5 6; do curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:8080/api/contact \
  -H "Content-Type: application/json" -d '{"name":"A","email":"a@b.co","message":"hello there"}'; done
```

## 7. Extending the API
1. Add a record DTO with validation annotations and a controller method under `/api/...` (CORS already covers `/api/**`).
2. Add a test to `ApiTests`.
3. If the browser or a Next route needs it, add the call and an environment variable (see [FEATURE_DEVELOPMENT](FEATURE_DEVELOPMENT.md)).
4. Document the endpoint here.
