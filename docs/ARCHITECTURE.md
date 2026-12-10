# Architecture

System design for the portfolio: frontend, backend, data flow, rendering strategy, build and deployment.
(The request named this file "ARCHITECHURE.md"; it is spelled correctly here.)
**Related:** [PRD](PRD.md) · [DESIGN](DESIGN.md) · [API](API.md) · [DATABASE](DATABASE.md) · [SETUP](SETUP.md)

---

## 1. System overview

```
                         ┌───────────────────────────────┐
  Browser ──────────────▶│  Next.js 16 app (Vercel-style) │
   │  HTML/JS/CSS        │  ├─ static pages: /, /projects/* │
   │                     │  ├─ route: POST /api/contact     │
   │                     │  ├─ robots, sitemap, OG image    │
   │                     │  └─ Vercel Analytics script      │
   │                     └──────────────┬────────────────────┘
   │                                    │ server-side fetch (API_URL)
   │  visit counter                     ▼
   │  (browser fetch,    ┌───────────────────────────────────┐
   └──NEXT_PUBLIC_API_URL│ Spring Boot 4.1 / Java 21 (Azure   │
        CORS-allowed ───▶│ Container Apps, port 8080)         │
                         │  ├─ RateLimitFilter (contact)      │
                         │  ├─ ContactController → Service    │
                         │  ├─ StatsController                │
                         │  └─ Actuator /health               │
                         └───────┬──────────────┬─────────────┘
                                 │ JPA          │ SMTP (optional)
                                 ▼              ▼
                     PostgreSQL / Supabase   Mail server → owner's inbox
                     (H2 in memory locally)
```

Two deployables in one repository:

| Part | Path | Runtime | Deployed by |
|---|---|---|---|
| Frontend | `/` (`src/`, `public/`) | Node (Next.js) | Next.js host (Vercel-style) |
| Backend | `backend/` | JVM 21 in a container | `deploy-backend.yml` → Azure Container Registry → Azure Container Apps |

The frontend is fully usable without the backend: the contact route degrades to "log and succeed" and the visit counter hides itself.

## 2. Frontend architecture

### 2.1 Framework configuration
`next.config.ts`:
- `cacheComponents: true`, `partialPrefetching: true`: Next 16 caching model; `/projects/[slug]` is built as **partial prerender** (◐) while `/` is static (○).
- `allowedDevOrigins: ["127.0.0.1"]`: dev-only; Next 16 blocks dev resources (including HMR) from origins other than `localhost`, which silently breaks hydration.
- `turbopack.rules["*.css"]`: Tailwind v4 through `@tailwindcss/turbopack`.

TypeScript is `strict`, path alias `@/* → src/*`, `moduleResolution: bundler`. ESLint is v10 (v9 is deprecated and prints a warning on every install). `eslint-config-next@16` bundles plugins that do not yet declare ESLint 10 support but work with it (checked by linting real and deliberately broken code), so `.npmrc` sets `legacy-peer-deps=true` to keep installs free of peer warnings; the only peers here are `eslint` and `typescript`, both direct dependencies. Delete `.npmrc` once `eslint-config-next` supports ESLint 10. TypeScript stays on 5.x because `eslint-config-next` supports `<6.1`; Dependabot ignores major bumps of `typescript` and `@types/node`. The flat config extends `eslint-config-next` core-web-vitals + TypeScript (React Compiler-era rules apply, for example `react-hooks/set-state-in-effect`).

> Next 16 has breaking changes versus older versions. Before using a Next API, read the matching guide in `node_modules/next/dist/docs/` (see [AGENTS.md](../AGENTS.md)).

### 2.2 Routes
| Route | File | Rendering | Notes |
|---|---|---|---|
| `/` | `src/app/page.tsx` | Static | Composes all sections |
| `/projects/[slug]` | `src/app/projects/[slug]/page.tsx` | Partial prerender, `generateStaticParams` over `projects` | `params` is a `Promise`; unknown slug → `notFound()`; metadata per project |
| `POST /api/contact` | `src/app/api/contact/route.ts` | Dynamic (`ƒ`) | Validate, rate-limit, forward |
| `/opengraph-image` | `src/app/opengraph-image.tsx` | Static (`ImageResponse`, 1200×630) | Emerald gradient card |
| `/robots.txt`, `/sitemap.xml` | `robots.ts`, `sitemap.ts` | Static | Sitemap = home + every project |

### 2.3 Root layout (`src/app/layout.tsx`)
Responsibilities, in DOM order:
1. `<html lang="en" suppressHydrationWarning>` with font variables (`Anton`, `Onest` from `next/font/google`).
2. `<head>`: JSON-LD `Person` (name, job title, URL, address locality, `alumniOf`, `knowsAbout`) and a `<noscript>` style that hides the preloader and un-hides reveals.
3. Skip link.
4. **Global client layers** (all render nothing or fixed, decorative elements): `Scenery`, `AdaptiveGrid`, `SmoothScroll`, `RoomController`, `Preloader`, `ScopeCursor`, `CommandPalette`.
5. `{children}` then `<Analytics />`.

Metadata: title default `Vaishnav Shah | Java Cloud Developer`, description, keywords, Open Graph, Twitter `summary_large_image`, `metadataBase` from `siteUrl`.

### 2.4 Page composition (`src/app/page.tsx`)
```
SiteNav
<main id="main" style="position:relative; width:100%; overflow-x: clip">
  Hero → Marquee → Story → Loadout → Skills → Experience → Projects → Architecture → Impact → Credentials
</main>
ContactFooter          (it is the page <footer id="contact">)
```
`overflow-x: clip` (not `hidden`) is required so the Loadout can use `position: sticky`.

### 2.5 Component map
```
src/components
├─ sections/    Hero, Marquee, Story, Skills, Experience, Projects, Architecture, ArchitectureAtlas, Impact,
│               Credentials, ContactFooter, SiteNav, SiteFooter, Loadout
├─ project/     *Detail.tsx (8), *Architecture.tsx (7), AtmCover, DetailLauncher, SupplyChainPlayground
├─ motion/      Reveal, SmoothScroll, RoomController, Preloader, AgentIntroArt, ScopeCursor,
│               LiquidFrame, ParallaxList, AdaptiveGrid
├─ scenery/     Scenery (fixed landscape + fireflies), SectionScene (per-section backdrops)
├─ hero/        HeroBackdrop (three.js, dynamic import, ssr: false)
└─ ui/          Section, CommandPalette, FlowDiagram, Badge, BrandIcons, VisitorCount
```
Server vs client: components are server components by default; the ones that use state, effects or browser APIs start with `"use client"` (all of `motion/`, `Hero`, `Loadout`, `Experience`, `ArchitectureAtlas`, `Credentials`, `ContactFooter`, `SiteNav`, `CommandPalette`, `Scenery`, `DetailLauncher`, `SupplyChainPlayground`, `FlowDiagram`, `VisitorCount`, `HeroBackdrop`). `Story`, `Skills`, `Impact`, `Projects`, `Architecture` (a server wrapper that hands data to `ArchitectureAtlas`), `Marquee`, `Section` and the `*Detail` views stay server-rendered; they use client primitives (`FadeUp`, `RevealText`) for their reveals.

### 2.6 Data layer
All content is static TypeScript in `src/data/`. There is **no runtime data fetching for content**; pages are built from these modules.

| Module | Shape (summary) |
|---|---|
| `profile.ts` | `{ name, role, location, email, whatsapp{display, url}, linkedin, github, resume, typing[], summary, education{degree, school, graduation} }` |
| `skills.ts` | `skillGroups: { title, items[] }[]` |
| `experience.ts` | `Role { company, months, remote, location, title?, dates?, bullets?, tech? }[]` |
| `projects.ts` | `Project { slug, title, tagline, category[], stack[], highlights[], featured, github?, live?, cover?, coverAlt?, coverChips?, coverWide?, coverLabel? }[]` |
| `projectDetails.ts` | `Record<slug, { problem, architecture: FlowNode[], challenges?, learned? }>` for the generic layout |
| `architectureAtlas.ts` | Data for the Architecture section: the 7-node reference blueprint, six patterns with evidence lines, and the eight replayable project flows. It reuses the pipelines in the detail files below and throws at build time if a project slug is unknown |
| `atmDetail.ts`, `mindsparkDetail.ts`, `qcommerceDetail.ts`, `supplyChainDetail.ts`, `traveloopDetail.ts`, `lifeConnectDetail.ts`, `vakasaDetail.ts`, `mindAiDetail.ts` | Rich content for each panel/page: overview, feature groups, workflow, stack, architecture fan/pipelines |
| `certifications.ts` | `Cert { name, issuer: "Microsoft"\|"Oracle"\|"Udemy", highlight? }[]` |
| `resume.ts` | Self-contained (no imports) so Node can load it directly in `build-resume.mjs` |

Derived values: Impact reads `projects.length` and `certifications.length`; sitemap, command palette and `generateStaticParams` read `projects`.

### 2.7 Cross-component communication
There is no global store. Coordination uses the DOM:

| Signal | Producer | Consumers |
|---|---|---|
| `html[data-ready="1"]` + `window` event `preloader:done` | `Preloader` | `useReveal("ready")`, `SmoothScroll`, `HeroBackdrop` |
| `html[data-room]` | `RoomController` | all CSS (tokens) |
| `--p` on `html` (page scroll 0-1) | `Scenery` | landscape parallax, progress bar |
| `--p` on each project row (-1…1) | `ParallaxList` | `.prow` CSS |
| `--k` on `#loadout` (0-1) | `Loadout` | `.ld*` CSS |
| `--xp` on `.xp` (0-1) | `Experience` | timeline fill |
| `--mx`, `--my` on `.hero` | `Hero` | `.hero__depth*` |
| `scroll:lock` / `scroll:unlock` events | `DetailLauncher` | `SmoothScroll` |
| `open-palette` event | `SiteNav` (⌘K button) | `CommandPalette` |

Scroll listeners are single, passive and rAF-throttled; they write CSS custom properties, so React does not re-render on scroll (the Loadout re-renders only when the active stage changes).

### 2.8 Styling architecture
- **Tailwind v4** is imported (`@import "tailwindcss"`) for utilities used in a few components (project page, Architecture, palette, layout skip link), with theme tokens bridged through `@theme inline`.
- The bulk of the design is **hand-written CSS** in one flat `globals.css` (~1,200 lines) organised by banner comments: tokens → adaptive grid → shared bits → reveals → nav → hero → marquee → story → cells → projects → contact/footer → scenery → per-section scenes → mobile/reduced-motion → project panel/detail blocks → preloader → scope cursor → Loadout → case file → playground → Experience.
- Because class names are global, **prefixes are mandatory** (see [AGENTS.md](../AGENTS.md)).

### 2.9 3D hero
`HeroBackdrop` (three.js, `^0.187`): a full-screen sky quad with a GLSL fragment shader (value noise, two aurora curtains), wireframe terrain and gold particles, coloured with the same hex values as the CSS. It is loaded through `next/dynamic` with `ssr: false`, starts on `preloader:done`, and is the one place software-WebGL environments (headless browsers) can stall the main thread.

## 3. Key flows

### 3.1 First load
1. Server HTML renders; `Preloader` mounts covering the page (also with JS disabled the `<noscript>` rule removes it).
2. Preloader locks body scroll, runs the counter, plays the tracer and exit, then calls `finish()` once: sets `data-ready="1"`, restores scroll, dispatches `preloader:done`.
3. Lenis starts, hero text reveals (`"ready"`), 3D backdrop begins.
4. Fail-safes: `FAILSAFE_MS = 7000` ends the preloader regardless; `useReveal("ready")` falls back after 9 s.

### 3.2 Scroll
`Scenery` publishes page progress → landscape parallax; `RoomController` picks the room → tokens cross-fade; section-local listeners (`ParallaxList`, `Loadout`, `Experience`) set their own variables; `FadeUp`/`RevealText` flip `.is-in` once via `IntersectionObserver`.

### 3.3 Opening a project
`DetailLauncher` (inside each project card): click → portal to `document.body` → `scroll:lock`, body overflow hidden, focus to close button → case-file gate 1.1 s (skipped with reduced motion or click) → children rendered inside `.panel__scroll[data-lenis-prevent]` → `IntersectionObserver` rooted at the panel makes `.arch` / `.pipes` diagrams self-draw → a 300 ms safety interval force-reveals anything visible but still hidden → close restores scroll, unlocks Lenis, returns focus.

### 3.4 Contact form
```
ContactFooter (client)
  POST /api/contact  { name, email, message, website }   ← JSON
        │
Next route handler
  1. per-IP limiter (in memory): >5 in 10 min → 429
  2. zod validate → 400 on failure
  3. honeypot `website` filled → 200 {ok:true} (silently dropped)
  4. deliver in parallel, 8 s timeout each:
       a. RESEND_API_KEY + CONTACT_TO_EMAIL set → email to the owner via the Resend API (Reply-To = visitor)
       b. SHEET_WEBHOOK_URL + SHEET_WEBHOOK_SECRET set → append a row to the owner's Google Sheet (Apps Script)
       c. API_URL set → forward {name,email,message} to the Spring Boot API (database copy)
  5. ≥1 channel ok → 200 {ok:true};  all failed → 502;
     none configured → 503 in production (200 + log in development)
        │
Spring Boot
  RateLimitFilter (5 / 10 min / IP, X-Forwarded-For aware) → 429
  @Valid ContactRequest → 400
  ContactService: save ContactMessage → optional SMTP notify (failure logged, never fails the request)
  201 {"ok": true}
```

### 3.5 Visit counter
`VisitorCount` (footer): if `NEXT_PUBLIC_API_URL` is set, `sessionStorage.visited !== "1"` → `POST /api/stats/visit` else `GET /api/stats`; on success stores the flag and renders "· N visits". Browser → API directly, so the API needs CORS for the site's origin.

## 4. Backend architecture (`backend/`)

Package `dev.vaishnav.portfolio` (Spring Boot 4.1.3, Java 21, Maven; also `SlidingWindowLimiter`, `ClientAddress`, `SecurityHeadersFilter`, `ProdStartupGuard`):

| Class | Role |
|---|---|
| `PortfolioApiApplication` | Boot entry point |
| `ContactController` | `POST /api/contact` → 201 `{ok:true}` |
| `ContactRequest` | Record + Bean Validation (`name` ≤100, `email` ≤200 valid, `message` 5-3000) |
| `ContactService` | Persists, then optionally sends email through `JavaMailSender` (only when `spring.mail.host` and `portfolio.notify-to` are set) |
| `ContactMessage` / `ContactMessageRepository` | JPA entity / repository, table `contact_messages` |
| `StatsController` | `GET /api/stats`, `POST /api/stats/visit` (transactional) |
| `RootController` | `GET /` returns a static "running" JSON so the bare API address is not Spring's Whitelabel 404 page |
| `SiteStat` / `SiteStatRepository` | Single-row counter, table `site_stats` (id 1) |
| `RateLimitFilter` | `OncePerRequestFilter`, 5 POSTs to `/api/contact` per 10 min per IP, in-memory deque per IP |
| `CorsConfig` | `/api/**`, methods GET/POST, origins from `portfolio.allowed-origins` |

Configuration (`application.yml`): port `${PORT:8080}`; datasource defaults to in-memory H2; `ddl-auto: validate` with Flyway migrations; `open-in-view: false`; mail optional; Actuator exposes only `health`.

Container: multi-stage `Dockerfile` (Maven 3.9 + Temurin 21 build → Temurin 21 JRE runtime, non-root user `app` uid 1001, port 8080).

## 5. Build, CI and deployment

| Stage | Tooling |
|---|---|
| Frontend CI | `.github/workflows/ci.yml` job `frontend`: Node 22, `npm ci`, `npm audit`, `tsc`, lint, build |
| Backend CI | job `backend`: Temurin 21, `mvn -B verify` (all backend tests) |
| Security CI | job `security`: Gitleaks over the full git history, Trivy (dependencies, secrets, Dockerfile) failing on HIGH/CRITICAL |
| Backend deploy | `deploy-backend.yml` (push to `main` touching `backend/**`, or manual): tests → `azure/login` (OpenID Connect) → `az acr build` (image `portfolio-api:<sha>`) → `az containerapp update` |
| Dependency updates | `.github/dependabot.yml`: weekly npm, Maven, Docker and Actions updates with a 7-day cooldown. Actions are pinned by commit SHA |
| Frontend deploy | Any Next.js host; `NEXT_PUBLIC_*` variables are inlined at build time |

Required secrets/variables for backend deploy: `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`, `ACR_NAME` (secrets); `AZURE_RG`, `CONTAINER_APP` (variables). See [SETUP](SETUP.md).

Build artefacts: Next writes dev output to `.next/dev` and production output to `.next`, so `npm run build` does not disturb a running `next dev`.

## 6. Environment variables
| Variable | Side | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | build/client | Canonical URL for metadata, sitemap, robots, JSON-LD. **Required for a production build** (the build fails without it); local builds use `http://localhost:3000` from `.env.local` |
| `TRUSTED_PROXY_HOPS` | server only | Proxies in front of the app (default 1); decides which `X-Forwarded-For` entry identifies a visitor |
| `API_SHARED_SECRET` | server only | Shared key sent to the Spring Boot API as `X-Portfolio-Key`; same value on the API |
| `API_URL` | server only | Spring Boot base URL for the contact route (optional database copy) |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | server only | Direct email delivery of contact messages |
| `SHEET_WEBHOOK_URL`, `SHEET_WEBHOOK_SECRET` | server only | Google Sheet copy of contact messages |
| `NEXT_PUBLIC_API_URL` | browser | Spring Boot base URL for the visit counter |
| `PORT`, `DB_URL`, `DB_USER`, `DB_PASSWORD`, `ALLOWED_ORIGINS`, `API_SHARED_SECRET`, `TRUSTED_PROXIES`, `SPRING_PROFILES_ACTIVE`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASSWORD`, `NOTIFY_TO` | backend | See [DATABASE](DATABASE.md), [SETUP](SETUP.md) |

## 7. Resume pipeline
`npm run resume` → `scripts/build-resume.mjs` imports `src/data/resume.ts` (Node 24 native type stripping; the file has no imports), renders an HTML document with print CSS (A4, 10-12.5 mm margins, Arial 10pt, justified, heavy rule under the header, thin rule under each heading, `break-inside: avoid` on the education block), then prints it to `public/resume.pdf` through headless Microsoft Edge (or Chrome). The result is committed and served statically; it is **not** LaTeX.

## 8. Architectural decisions and trade-offs
| Decision | Why | Cost |
|---|---|---|
| Content as typed TS modules, no CMS | Zero infrastructure, type-checked, trivially versioned | Edits need a deploy |
| Hand-written global CSS + Tailwind utilities | Full control over cinematic styling and tokens | Class-name collisions; needs prefixes |
| Scroll/pointer state in CSS custom properties | No React re-renders per frame; cheap | Logic split between TS and CSS |
| Separate Spring Boot API | Shows Java/cloud skills; real persistence | Extra deployable; the site works without it |
| Next route proxies the contact form | Hides `API_URL`, adds a second validation and rate-limit layer, avoids CORS for the form | Extra hop |
| Visit counter calls the API from the browser | Simple | Needs CORS and a public API URL |
| In-memory rate limiters | No Redis | Per instance only; reset on restart |
| Static pages with `'unsafe-inline'` CSP | Nonces would make every page dynamic | Script injection is not blocked by CSP alone; see [SECURITY §4](SECURITY.md) |
| Registered `@property` colours for rooms | Smooth cross-fades with plain CSS | Needs modern browsers (falls back to instant change) |
| three.js lazy, client-only | Keeps first paint light | Hero background appears after hydration |

## 9. Extension points
Add a section, project, role, nav link or animation: see [FEATURE_DEVELOPMENT](FEATURE_DEVELOPMENT.md). Add an integration: see [INTEGRATIONS](INTEGRATIONS.md).
