# Vaishnav Shah: Portfolio

A cinematic, single-page developer portfolio for **Vaishnav Pankaj Shah**, a Java cloud developer (Spring Boot, microservices, Azure, Oracle Cloud, Gen AI). The page moves through colour "rooms" as you scroll, opens with an "AGENT 005 // LOADING" title sequence, and ships with a small Spring Boot backend for the contact form and a visit counter.

> Live content lives in typed data files under `src/data/`. You rarely need to touch a component to change what the site says.

---

## At a glance

| | |
|---|---|
| **Frontend** | Next.js 16.5.1 (App Router, Turbopack, `cacheComponents`), React 19.3.1, TypeScript 5, Tailwind CSS 4.3.3 (plus a large hand-written `globals.css`) |
| **Motion / 3D** | Lenis smooth scroll, three.js hero backdrop (custom GLSL), SVG + canvas scenery, CSS scroll-linked animation |
| **Validation** | Zod 4 (contact route) |
| **Contact delivery** | Email to your inbox via the Resend API (primary); Google Sheet row via Apps Script (second record); optional database copy in the backend |
| **Backend** | Spring Boot 4.1, Java 21, Spring Data JPA, Bean Validation, Actuator, optional SMTP mail |
| **Database** | H2 in memory locally, PostgreSQL (for example Supabase) in production |
| **Hosting** | Frontend: Vercel-style Next.js host. Backend: Azure Container Apps through Azure Container Registry |
| **CI/CD** | GitHub Actions: `ci.yml` (lint + build + `mvn verify`) and `deploy-backend.yml` |
| **Analytics** | `@vercel/analytics` |

## What is on the page

In order, top to bottom (`src/app/page.tsx`):

1. **Preloader**: "AGENT 005 // LOADING" cinematic intro (plays on every full load, skippable with Esc / Enter).
2. **Hero**: three.js aurora + wireframe terrain, giant name, portrait, role words (Java, Cloud, Full Stack, Gen AI).
3. **Marquee**: scrolling principles strip.
4. **Story**: four principles and education.
5. **The Loadout**: pinned, scroll-driven assembly of the rifle from the intro; each part is one layer of the tech stack.
6. **Skills** ("Toolkit"): eight skill groups.
7. **Experience**: mission-log timeline (Internmo, 4 months, remote, Gurugram, Haryana).
8. **Projects**: eight projects as alternating parallax rows; each opens a "case file" detail panel.
9. **Architecture** ("How I think about systems"): six design patterns that repeat across the projects, each lighting up a reference blueprint with linked evidence, plus a step-by-step replay of a real flow from each of the eight projects.
10. **Impact**: "By the numbers" counters.
11. **Credentials**: Microsoft, Oracle and Udemy certifications.
12. **Contact + footer**: contact form (to the Spring Boot API), email link, social links, resume PDF, visit counter.

Also: a `⌘K` / `Ctrl+K` **command palette**, a **scope cursor** (desktop), per-project **pages** at `/projects/[slug]`, an Open Graph image, `robots.txt`, `sitemap.xml` and JSON-LD.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

Optional backend (contact form and visit counter), in a second terminal:

```bash
cd backend
mvn spring-boot:run  # http://localhost:8080, in-memory H2
```

Then create `.env.local` (see [docs/SETUP.md](docs/SETUP.md)):

```bash
NEXT_PUBLIC_SITE_URL=http://localhost:3000
API_URL=http://localhost:8080
NEXT_PUBLIC_API_URL=http://localhost:8080
```

To receive contact messages in your inbox, also set `RESEND_API_KEY` and `CONTACT_TO_EMAIL` (see [docs/SETUP.md §3.1](docs/SETUP.md#31-receive-contact-messages-in-your-inbox-recommended)). Without those variables the site still works in development (the form succeeds and only logs the sender's name, nothing is delivered), the visit counter is hidden, and in production the form answers with an error that asks visitors to email you directly.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (`eslint-config-next` core-web-vitals + TypeScript) |
| `npm run test:security` | 61 security checks against a running localhost test server (see `docs/TESTING.md`) |
| `npm run resume` | Rebuild `public/resume.pdf` from `src/data/resume.ts` (needs Microsoft Edge or Chrome installed) |
| `npx tsc --noEmit` | Type-check |
| `cd backend && mvn verify` | Backend build + tests |

## Project layout

```
.
├─ src/
│  ├─ app/                  layout, page, globals.css, api/contact, projects/[slug], robots, sitemap, OG image
│  ├─ components/
│  │  ├─ sections/          one component per page section (Hero, Story, Skills, Experience, …)
│  │  ├─ project/           the eight project detail panels, diagrams and the Supply Chain playground
│  │  ├─ motion/            Preloader, Reveal, SmoothScroll, RoomController, ScopeCursor, LiquidFrame, …
│  │  ├─ scenery/           fixed night landscape and per-section backdrops
│  │  ├─ hero/              three.js backdrop
│  │  └─ ui/                Section wrapper, CommandPalette, FlowDiagram, Badge, VisitorCount, icons
│  ├─ data/                 all content: profile, skills, experience, projects, certifications, resume, details
│  └─ lib/                  site URL and deterministic scenery generators
├─ backend/                 Spring Boot API (contact + stats), Dockerfile, tests
├─ scripts/build-resume.mjs resume PDF builder
├─ public/                  hero portrait, project covers, resume.pdf
├─ docs/                    full documentation set (see below)
└─ .github/workflows/       CI and backend deploy
```

## Documentation

Start with the document that matches your question.

| Doc | What it covers |
|---|---|
| [docs/PRD.md](docs/PRD.md) | Product requirements: goals, audience, every feature and its acceptance criteria |
| [docs/DESIGN.md](docs/DESIGN.md) | Visual language: rooms, colour tokens, type, layout, motion, accessibility |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System, frontend and backend architecture, rendering, data flow, deployment |
| [docs/DATABASE.md](docs/DATABASE.md) | Tables, entities, configuration, retention and migration notes |
| [docs/API.md](docs/API.md) | Every HTTP endpoint with request/response/error contracts |
| [AGENTS.md](AGENTS.md) | Rules for AI coding agents working in this repo |
| [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md) | How each part is built, component by component |
| [docs/SETUP.md](docs/SETUP.md) | Environment, install, run, build, deploy |
| [docs/FEATURE_DEVELOPMENT.md](docs/FEATURE_DEVELOPMENT.md) | Recipes: add a section, project, role, nav link, animation |
| [docs/SECURITY.md](docs/SECURITY.md) | Authentication (there is none) and the security controls that exist |
| [docs/MCP.md](docs/MCP.md) | Model Context Protocol: current status and how to connect it |
| [docs/INTEGRATIONS.md](docs/INTEGRATIONS.md) | Third-party services and how each is wired |
| [docs/TESTING.md](docs/TESTING.md) | Automated checks, manual QA checklist, browser testing |
| [docs/DEBUGGING.md](docs/DEBUGGING.md) | Known gotchas and how to diagnose them |

## Accessibility and performance, in short

- Skip link, semantic landmarks, visible focus ring, labelled controls, `aria-live` for diagrams.
- Every motion has a `prefers-reduced-motion` path; phones get lighter effects.
- three.js is loaded client-only (`dynamic(..., { ssr: false })`) so it never blocks first paint.
- Fonts via `next/font/google` (Anton, Onest); covers served as WebP through `next/image`.

## Author

Vaishnav Pankaj Shah: [GitHub](https://github.com/Vaishnav00521) · [LinkedIn](https://linkedin.com/in/vaishnav-shah-00521v) · contact details are in `src/data/profile.ts`.
