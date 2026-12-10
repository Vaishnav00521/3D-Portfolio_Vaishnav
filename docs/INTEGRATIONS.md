# Integrations

Every external service, library and platform the project touches: what it is used for, where it is wired, what data it sees, how to configure it, and what happens when it is absent.
**Related:** [ARCHITECTURE](ARCHITECTURE.md) · [SETUP](SETUP.md) · [SECURITY](SECURITY.md)

---

## 1. Summary

| Integration | Kind | Used for | Required? | Where |
|---|---|---|---|---|
| **Spring Boot API** (own backend) | Service | Contact messages, visit counter | Optional | `app/api/contact/route.ts`, `ui/VisitorCount.tsx`, `backend/` |
| **PostgreSQL / Supabase** | Database | Production persistence | Optional (H2 locally) | `backend/.../application.yml` |
| **Resend (email API)** | Service | Email every contact message to the owner's inbox | Recommended | `app/api/contact/route.ts` |
| **Google Sheets (Apps Script)** | Service | Second record of every contact message | Recommended | `app/api/contact/route.ts`, `scripts/google-sheet-webhook.gs` |
| **SMTP mail server** | Service | Alternative: backend emails per message | Optional | `backend/.../ContactService.java` |
| **Azure Container Registry + Container Apps** | Hosting | Run the backend | Optional | `.github/workflows/deploy-backend.yml` |
| **GitHub Actions** | CI/CD | Lint, build, test, deploy | Recommended | `.github/workflows/` |
| **Vercel Analytics** | Analytics | Page-view analytics | Optional | `app/layout.tsx` |
| **Vercel / Next.js host** | Hosting | Frontend | Any Next host works | `next.config.ts` |
| **Google Fonts via `next/font`** | Fonts | Anton, Onest | Required (self-hosted at build) | `app/layout.tsx` |
| **schema.org JSON-LD, Open Graph, Twitter cards** | SEO | Rich previews | Built in | `app/layout.tsx`, `opengraph-image.tsx` |
| **three.js** | Library | Hero backdrop | Required | `hero/HeroBackdrop.tsx` |
| **Lenis** | Library | Smooth scroll | Required | `motion/SmoothScroll.tsx` |
| **lucide-react** | Library | Icons | Required | many components |
| **Zod** | Library | Contact input validation | Required | `app/api/contact/route.ts` |
| **Microsoft Edge / Chrome (headless)** | Tool | Resume PDF generation | Only for `npm run resume` | `scripts/build-resume.mjs` |
| **GitHub / LinkedIn / mailto** | Links | Social and contact | Built in | `data/profile.ts` |

## 2. Spring Boot backend

**Purpose:** persistence and email for the contact form; a global visit counter.
**Config:** `API_URL` (server) and `NEXT_PUBLIC_API_URL` (browser) on the frontend; `ALLOWED_ORIGINS` on the backend.
**Data sent:** contact name, email and message (server to server); nothing identifying for the counter.
**When absent:** contact route logs the sender's name and reports success (message dropped); counter hidden.
**Details:** [API](API.md), [DATABASE](DATABASE.md), `backend/README.md`.

## 3. PostgreSQL / Supabase
- Set `DB_URL` (`jdbc:postgresql://<host>:5432/<db>?sslmode=require`), `DB_USER`, `DB_PASSWORD` as secrets on the backend host.
- Tables are auto-created by Hibernate (`contact_messages`, `site_stats`).
- Use the Supabase table editor or `psql` to read messages. Keep credentials out of the repo.
- When absent: in-memory H2 (data lost on restart).

## 4. Email to your inbox: Resend (primary)
- Used by the Next route, server-side, through one `fetch` to `https://api.resend.com/emails`; no npm package.
- Variables (server-only): `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, optional `CONTACT_FROM_EMAIL` (default `Portfolio <onboarding@resend.dev>`).
- Data sent to Resend: the visitor's name, email and message, and the owner's recipient address. Resend's free tier is limited (about 100 emails a day on the free plan at the time of writing; check current limits).
- The default test sender can only deliver to the address the Resend account was created with, so create the account with the inbox that should receive messages.
- When absent: no email; see the 503/dev behaviour in [API §2](API.md).
- Setup steps: [SETUP §3.1](SETUP.md#31-receive-contact-messages-in-your-inbox-recommended).

## 4.0 Google Sheet (second record)
- Variables (server-only): `SHEET_WEBHOOK_URL` (deployed Apps Script web app, `https://script.google.com/macros/s/.../exec`), `SHEET_WEBHOOK_SECRET`.
- Data sent to Google: the visitor's name, email and message, into your own Sheet.
- When absent: no sheet copy. Setup: [SETUP §3.2](SETUP.md#32-keep-every-message-in-a-google-sheet-second-place-recommended).

## 4.1 Email (SMTP, backend alternative)
- Backend variables: `MAIL_HOST`, `MAIL_PORT` (587), `MAIL_USER`, `MAIL_PASSWORD`, `NOTIFY_TO`.
- STARTTLS and auth are enabled in `application.yml`.
- Behaviour: one plain-text mail per stored message, `Reply-To` = sender. Failures are logged, never surfaced.
- Use an app password or a transactional provider's SMTP credentials, not a personal account password.
- When absent (`MAIL_HOST` or `NOTIFY_TO` empty): no email, message still stored.

## 5. Azure (Container Registry + Container Apps)
- Image `portfolio-api:<git sha>` is built remotely with `az acr build` (no local Docker needed) and rolled out with `az containerapp update`.
- Secrets: `AZURE_CREDENTIALS`, `ACR_NAME`; variables: `AZURE_RG`, `CONTAINER_APP`.
- Container app: external ingress, port 8080; set the env vars from [SETUP §3](SETUP.md#backend-environment-variables) there.
- Health: `GET /actuator/health`.
- Note: the same Azure/Oracle stack is part of the owner's skill story; this deployment is a live example of it.

## 6. GitHub Actions
- `ci.yml`: on push to `main` and PRs: frontend (`npm ci`, `lint`, `build` on Node 22) and backend (`mvn -B verify` on Temurin 21).
- `deploy-backend.yml`: on pushes touching `backend/**` or manually.
- Suggested additions: `npm audit`, Dependabot, secret scanning (see [SECURITY](SECURITY.md)).

## 7. Vercel Analytics and hosting
- `<Analytics />` from `@vercel/analytics/next` is mounted once at the end of `<body>`. It reports page views only on Vercel deployments; locally it is inert.
- To remove: delete the import and the element in `layout.tsx` and the dependency.
- The frontend is host-agnostic; `NEXT_PUBLIC_*` variables must be present at **build** time.

## 8. Fonts
`next/font/google` downloads Anton and Onest at build time and serves them from your own domain (no runtime request to Google). Variables `--font-anton` and `--font-onest` feed the CSS tokens (`--font-display`, `--font-sans`).

## 9. SEO and social
| Feature | Where | Notes |
|---|---|---|
| Title, description, keywords, authors | `layout.tsx` `metadata` | Per-project titles in `generateMetadata` |
| Open Graph + Twitter `summary_large_image` | `layout.tsx` | Image from `app/opengraph-image.tsx` (1200×630) |
| `robots.txt`, `sitemap.xml` | `robots.ts`, `sitemap.ts` | Need `NEXT_PUBLIC_SITE_URL` set to the real domain |
| JSON-LD `Person` | `layout.tsx` | name, jobTitle, url, address locality, `alumniOf`, `knowsAbout`. Keep it consistent with `profile.ts` (the locality there is Vadodara) |

Validate with the Rich Results Test and a social-card preview after deploying.

## 10. Front-end libraries
| Library | Version (package.json) | Use | Replacing / removing |
|---|---|---|---|
| `next` | 16.5.1 | Framework | n/a |
| `react`, `react-dom` | 19.3.1 | UI | n/a |
| `three` (+ `@types/three`) | ^0.187 | Hero shader + terrain | Large; keep lazy-loaded |
| `lenis` | ^1.3.30 | Smooth scroll | Remove `SmoothScroll` from layout; anchors fall back to native |
| `lucide-react` | ^1.89 | Icons | n/a |
| `zod` | ^4.6 | Contact validation | n/a |
| `@vercel/analytics` | ^2.0.1 | Analytics | See §7 |
| `framer-motion` | ^15.0.1 | **Not imported anywhere**; candidate for removal | `npm uninstall framer-motion` |
| `tailwindcss`, `@tailwindcss/turbopack` | 4.3.3 | Utilities + token bridge | n/a |

Project-content technologies (Gemini, Groq, Ollama, OpenWeather, TomTom, AWS IoT Core, Leaflet, Flowable, Supabase in a project, etc.) are **described in project case studies**, not integrated into this website.

## 11. Resume tooling
`npm run resume` needs Microsoft Edge or Chrome installed (found by path); it prints HTML to PDF headlessly. No network is used. The output `public/resume.pdf` is committed.

## 12. Adding a new integration: checklist
1. Decide if it must be client-side; prefer server-side calls from a route handler.
2. Add environment variables (server-only unless needed in the browser), placeholders in `.env.example`, entries in [SETUP](SETUP.md).
3. Define behaviour when it is absent or failing (the site must still work).
4. Record what data it receives in this file and check [SECURITY](SECURITY.md) (privacy, CSP, consent).
5. Check bundle impact (`npm run build` output) and Core Web Vitals; lazy-load if large.
6. Add tests/QA steps to [TESTING](TESTING.md).
