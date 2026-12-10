# Product Requirements Document (PRD)

**Product:** Vaishnav Shah: Portfolio website
**Owner:** Vaishnav Pankaj Shah (Java cloud developer, B.Tech CSE (Microsoft specialization), Parul University, expected May 2027)
**Status:** Live build in active development
**Related:** [DESIGN](DESIGN.md) · [ARCHITECTURE](ARCHITECTURE.md) · [API](API.md) · [TESTING](TESTING.md)

---

## 1. Purpose

A personal portfolio that presents the owner as a **Java Cloud Developer** and gets recruiters, hiring managers and collaborators to (a) understand the stack and strengths quickly, (b) see real shipped work in depth, and (c) get in touch or download the resume. The site is itself a demonstration of craft: cinematic motion, a coherent visual system and solid engineering, without sacrificing readability or accessibility.

## 2. Goals and non-goals

### Goals
| # | Goal | How it is measured |
|---|---|---|
| G1 | A visitor learns who the owner is and what they do within the first screen | Hero states name, four role words and a one-sentence description |
| G2 | Proof of ability: projects with architecture and features, not just names | Eight projects, each with a detail panel and its own page |
| G3 | Credibility signals are easy to find | Certifications, skills, experience, education, numbers |
| G4 | A low-friction way to reach the owner | Contact form, mailto link, LinkedIn, GitHub, resume PDF |
| G5 | The site feels memorable and cinematic | Preloader, colour rooms, scroll-driven set pieces |
| G6 | Works for everyone | Keyboard and screen-reader friendly, reduced-motion safe, phones supported |
| G7 | Easy for the owner to maintain | All content in typed data files |

### Non-goals
- No user accounts, login, comments or a CMS.
- No blog, no e-commerce, no multi-language UI.
- No server-side analytics dashboard (page analytics come from Vercel Analytics; only a simple visit counter is built in).
- No heavy new media: no video backgrounds beyond the existing ATM animation asset, no audio.

## 3. Audience and key journeys

| Persona | Wants | Primary path |
|---|---|---|
| **Recruiter / hiring manager** | Role fit, stack, certifications, contact | Hero → Skills → Experience → Credentials → Resume / Contact |
| **Engineering lead / interviewer** | Depth: architecture, trade-offs | Projects → case-file panel → architecture diagram → Supply Chain playground |
| **Peer / collaborator** | Taste, ideas, how it's built | Whole page; command palette; GitHub |
| **Keyboard / assistive-tech user** | Full access without a mouse | Skip link → nav → sections; command palette; dialogs with focus trap |
| **Phone visitor** | Fast, readable, thumb-friendly | Same content, lighter effects, full-screen project panels |

## 4. Scope: features and requirements

Priority: **P0** must work, **P1** should, **P2** polish.

### 4.1 Site shell
| ID | Requirement | P |
|---|---|---|
| S-1 | Fixed top nav with logo (initials + name) and links: Story, Skills, Experience, Projects, Impact, Credentials, Contact; burger menu on small screens (full-screen menu) | P0 |
| S-2 | "Skip to content" link, first focusable element | P0 |
| S-3 | `⌘K` / `Ctrl+K` command palette: filter and run commands for every section, every project page, open resume, email, GitHub, LinkedIn; ↑ ↓ Enter, Esc | P1 |
| S-4 | Smooth scrolling (Lenis); in-page anchors scroll through it; locked while the preloader runs and while a project panel is open | P1 |
| S-5 | Scroll progress bar (gold→emerald line at the top) | P2 |
| S-6 | SEO: title/description, Open Graph + Twitter card, generated OG image, `robots.txt` (disallows `/api/`), `sitemap.xml` (home + project pages), JSON-LD `Person` | P0 |
| S-7 | Vercel Analytics mounted once in the layout | P2 |

### 4.2 Preloader ("AGENT 005 // LOADING")
| ID | Requirement | P |
|---|---|---|
| L-1 | Plays on **every** full load of the plain site URL: no query flag, no session memory | P0 |
| L-2 | One progress value (0-100) drives all visuals and the counter; ~2.6 s on desktop, ~2.2 s on phones | P1 |
| L-3 | Phases: counter → tracer shot (~420 ms) → door-open exit (~750 ms); status lines: *initializing portfolio…*, *loading Spring Boot modules…*, *connecting Azure…*, *access granted*; "CLEARANCE LEVEL: MAXIMUM" stamp | P1 |
| L-4 | Skippable with **Esc** or **Enter**; a visible Skip control exists | P0 |
| L-5 | Fail-safe: the page is never covered for more than 7 s; any error shows the page | P0 |
| L-6 | Hand-off contract: sets `document.documentElement.dataset.ready = "1"`, releases body overflow, dispatches `preloader:done` (hero entrance, Lenis, 3D backdrop and the sweep logic key off it) | P0 |
| L-7 | Reduced motion: still monogram in a scope ring, fades out in about a second | P0 |

### 4.3 Hero
| ID | Requirement | P |
|---|---|---|
| H-1 | Emerald aurora + wireframe terrain + particles (three.js, custom shaders), client-only, lazy | P0 |
| H-2 | Giant name "VAISHNAV" behind the portrait; role words Java / Cloud / Full Stack / Gen AI; short description; "Scroll to enter" cue | P0 |
| H-3 | Letter-by-letter entrance triggered by `preloader:done` | P1 |
| H-4 | Subtle mouse depth (desktop ≥1025px with hover): name, portrait and background shift a few pixels | P2 |
| H-5 | Liquid ripple on the portrait on hover (desktop with hover, not reduced motion) | P2 |
| H-6 | The hero keeps its emerald palette whatever room the page is in | P0 |
| H-7 | Hero content is not altered by later experiments (an X-ray lens trial was built and removed at the owner's request) | P0 |

### 4.4 Content sections
| Section | Requirements |
|---|---|
| **Marquee** | Continuous strip: *Build Cloud-Native, Scale With Spring Boot, Secure With JWT, Containerise Everything, Ship With AI*; duplicate set hidden from assistive tech |
| **Story** (`#story`) | Heading "Cloud-native by conviction."; lead paragraph; four numbered principles (Java at the core, Cloud-native by default, Secure by design, AI where it earns its place); education row (degree, university, graduation) |
| **The Loadout** (`#loadout`) | Pinned scroll-driven scene: the rifle from the intro assembles part by part; each part is a stack layer (Java 21, Spring Boot, Microservices, Azure / Oracle Cloud, Data layer, Gen AI) with role line and stack list. Reduced motion: shown fully assembled, not pinned |
| **Skills** (`#skills`, "Toolkit") | Eight groups: Languages, Frameworks, Web Services, Databases, Cloud, AI & Data, DevOps & Tools, Soft Skills; staggered reveal |
| **Experience** (`#experience`) | Vertical timeline: gold line that draws on scroll, emerald waypoint per role, large month counter, month gauge, chips for duration / remote / location, optional title, dates, 2-3 bullets and tech badges (rendered only when supplied), closing "Next: open to a Java Cloud Developer role or internship" node. Current data: **Internmo, 4 months, remote, Gurugram, Haryana** (role title, dates, bullets and tech are not yet supplied and are deliberately not invented) |
| **Projects** (`#projects`) | Eight alternating rows (cover left/right) with parallax and staggered reveal; each shows number, categories, title, tagline, 3 highlights and a "View details" / "Case study" affordance; cover image or generated cover; three stack chips on the cover |
| **Architecture** (`#architecture`) | "Systems atlas". Part 1: six patterns (verify at the boundary, keep the hot path light, process at the source, let events decide, keep apart what must not mix, pick the right brain); choosing one lights the nodes it involves on a 7-node reference blueprint and lists evidence lines that link to the project pages. Part 2: pick a project and replay one of its real flows step by step (play/pause/step, outcome branches where the project data has them). Everything is derived from the project data, so no claims are added here |
| **Impact** (`#impact`) | Four figures: number of projects, number of certifications (both computed from data), 2 cloud platforms, AZ-104 |
| **Credentials** (`#certifications`) | Three issuers (Microsoft, Oracle, Udemy) as a hover/focus/click list; selected issuer shows a line, the certification list (key ones highlighted) and a badge. 12 certifications in total |
| **Contact** (`#contact`) | See 4.6 |
| **Footer** | Name, "Designed & built with care.", LinkedIn / GitHub / Resume (PDF), copyright, visit counter |

### 4.5 Projects in detail
The eight projects (`src/data/projects.ts`): **ATM Simulation with Web3 Security**, **Mindspark AI**, **Q-Commerce Parametric Insurance** (CodeofDuty), **Supply Chain Management System** (Control Tower), **Traveloop**, **Life Connect**, **VAKASA: Personalized Vehicle AI**, **Mind AI Mood Tracker**.

| ID | Requirement | P |
|---|---|---|
| P-1 | Every project has a card, a slug, categories (java / ai / fullstack / mobile / web3), stack, highlights, `featured` flag, optional github/live and cover artwork | P0 |
| P-2 | Clicking a card opens a **case-file panel** (modal dialog): short "CASE FILE // NAME … DECLASSIFIED" opening (~1.1 s, click to skip), then the full detail; Esc / close button / backdrop closes; focus is trapped and restored; page scroll is locked; full screen on phones | P0 |
| P-3 | Each project also has a standalone page `/projects/[slug]` (statically generated) with metadata, back link, "next project" link and the same detail view | P0 |
| P-4 | Detail content per project: overview, feature groups with icons, workflow / how it works, stack, architecture diagram (self-drawing node by node as it scrolls in) and data pipelines | P0 |
| P-5 | **Supply Chain failure playground**: take a layer (client, API, services, Flowable engine, MySQL) down and watch requests fail, degrade and recover; stats (served / failed / pending / approved) and a plain-language status. Clearly labelled an illustration, not live telemetry | P1 |
| P-6 | Generic project page layout (problem, architecture flow, features, challenges, learned) remains for any project without a custom detail view | P1 |

### 4.6 Contact
| ID | Requirement | P |
|---|---|---|
| C-1 | Form: name, email, message; client states idle / sending / ok / error with accessible messages | P0 |
| C-2 | Server validation: name 1-100, email valid ≤200, message 5-3000 (trimmed); invalid → 400 | P0 |
| C-3 | Spam defence: hidden honeypot field `website` (bots get a silent success), per-IP rate limit 5 per 10 min (HTTP 429) at both the Next route and the backend | P0 |
| C-4 | Email every accepted message straight to the owner's inbox (Resend API, reply-to the sender); optionally also keep a copy in the Spring Boot database. Success if at least one channel accepts it | P0 |
| C-4b | Optionally also append every accepted message as a row in the owner's Google Sheet (Apps Script web app with a shared secret), as a second, exportable record | P1 |
| C-5 | If no delivery channel is configured: development logs the sender's name and succeeds; production returns 503 so the visitor is told to email directly. A message is never silently dropped in production | P0 |

### 4.7 Visitor counter
Footer shows "· N visits" when `NEXT_PUBLIC_API_URL` is set. A visit is counted once per browser session (`sessionStorage` key `visited`); later page loads only read the count. If the API is unreachable nothing is shown. (P2)

### 4.8 Resume
`public/resume.pdf`: 2-page A4, same layout as the owner's original (centred name, navy role line, contact line, heavy rule, SUMMARY / SKILLS / PROJECT / CERTIFICATION / EDUCATION), with Traveloop and VAKASA in place of the two replaced projects. Generated from `src/data/resume.ts` by `npm run resume`. Linked from the footer and the command palette. (P0)

### 4.9 Atmosphere layer
Fixed night landscape behind everything (sky, aurora, three mountain ridges, fog, gold fireflies in canvas: 40 desktop / 14 phone), per-section decorative scenes (constellation, spotlight, rays, mist, horizon, about), colour **rooms** that cross-fade as you scroll, and a desktop **scope cursor** that locks onto links, buttons and cards. (P1/P2)

## 5. Cross-cutting requirements

### 5.1 Accessibility (WCAG 2.2 AA intent)
- Semantic landmarks (`header`, `nav`, `main#main`, `section`, `footer`); one `h1` per page.
- All controls keyboard-operable with a visible `:focus-visible` ring; dialogs trap and restore focus.
- Decorative layers `aria-hidden`; animated text keeps a full `aria-label`; diagrams expose text via `aria-live`.
- `prefers-reduced-motion: reduce`: every animation has a still equivalent (see [DESIGN §9](DESIGN.md#9-motion-system)).
- `<noscript>` styles show all content and hide the preloader.
- Contrast: ivory room darkens accent/gold for legibility.

### 5.2 Responsive
Fluid root font size (rem authored against a 1920 design): `0.8333vw` ≤1920, `1.1111vw` ≤1440, `1.5625vw` ≤1024, `4.4444vw` ≤640; above 1920 the root size scales up (damped). Breakpoints of note: 640 (nav name appears), 720 (Experience card goes two-column), 768/769 (burger vs links, pointer effects), 1024, 1200 (nav compaction below it).

### 5.3 Performance
- three.js dynamically imported, client-only; scroll handlers are rAF-throttled single listeners; offscreen rows skipped; DPR capped (1 on phones, 1.5 desktop) for canvas; covers served through `next/image` as WebP with `sizes`.
- Static prerender for `/` and all project pages; `/api/contact` is dynamic.

### 5.4 Security and privacy
See [SECURITY](SECURITY.md). No accounts, no cookies set by the app, no personal data collected beyond what a visitor types into the contact form.

### 5.5 Browser support
Evergreen browsers. Uses `color-mix()`, `@property`, `clip-path`, `backdrop-filter`, `IntersectionObserver`; where `IntersectionObserver` is missing content is simply shown.

## 6. Content model (what the owner edits)

| File | Drives |
|---|---|
| `src/data/profile.ts` | Name, role, location, email, links, summary, education |
| `src/data/skills.ts` | Skills section |
| `src/data/experience.ts` | Experience timeline (optional fields) |
| `src/data/projects.ts` | Project cards, sitemap, command palette, Impact count |
| `src/data/*Detail.ts`, `projectDetails.ts` | Project panels and pages |
| `src/data/certifications.ts` | Credentials, Impact count |
| `src/data/resume.ts` | Resume PDF |

## 7. Success criteria (release checklist)
- `npx tsc --noEmit`, `npm run lint`, `npm run build` pass; backend `mvn verify` passes.
- Preloader plays on a plain load, can be skipped, never traps the page.
- All nav links and palette entries land on the right section; every `/projects/[slug]` renders.
- Contact form: valid message succeeds; invalid returns 400; sixth message in 10 minutes returns 429.
- Layouts verified at 390, 768, 1024 and 1440 widths; reduced-motion verified.
- No console errors on load.

## 8. Known gaps and open questions
| Item | Note |
|---|---|
| Experience details | Role title, dates, bullets, tech for Internmo are not supplied; only company, 4 months, remote, Gurugram, Haryana are shown |
| Location mismatch | `profile.location` is "Dhule, India"; resume and JSON-LD use Vadodara |
| Placeholder links | `profile.ts` carries a TODO to confirm real links; `.env.example` URLs are placeholders |
| Backend rate limit | In memory, single instance only |
| Frontend tests | None automated; QA is manual plus lint/type/build (see [TESTING](TESTING.md)) |
| Hero name occlusion | The portrait covers the middle letters of the name; an X-ray lens fix was tried and undone at the owner's request, so alternatives remain open |

## 9. Change history (product level)
1. Base portfolio: hero, story, skills, projects, architecture, impact, credentials, contact, backend.
2. Cinematic upgrades: colour rooms, scenery, parallax project rows, liquid frames, command palette.
3. AGENT 005 preloader (single URL, always plays).
4. Scope cursor, The Loadout, case-file panels with self-drawing diagrams, Supply Chain failure playground.
5. Resume rebuilt for the current project set (2 pages).
6. Hero X-ray lens + touch name band: trialled, removed on request.
7. Experience timeline added under Skills; nav + palette link; nav compacted at 768-1199px.
8. Documentation set.
