# Testing and QA

What is automated, what is manual, and how to verify this particular kind of site (scroll-driven, motion-heavy, with a cinematic intro).
**Related:** [SETUP](SETUP.md) · [DEBUGGING](DEBUGGING.md) · [FEATURE_DEVELOPMENT §11](FEATURE_DEVELOPMENT.md#11-pull-request-checklist)

---

## 1. Test strategy at a glance

| Layer | Tool | State |
|---|---|---|
| Types | `npx tsc --noEmit` (strict) | Automated, run locally and implicitly by `next build` |
| Lint | `npm run lint` (ESLint 10 + `eslint-config-next` core-web-vitals + TypeScript) | Automated, CI |
| Build | `npm run build` | Automated, CI (static generation catches many runtime errors) |
| Backend | JUnit 5 + Spring `MockMvc` (`ApiTests`) via `mvn verify` | Automated, CI |
| Frontend unit / component tests | none | **Not present** |
| End-to-end / visual | none committed | Manual checklist (below) + ad-hoc headless-browser scripts |

## 2. Automated checks

### 2.1 Frontend gate
```bash
npx tsc --noEmit && npm run lint && npm run build
```
All three must pass for every change. Notes:
- ESLint includes React hooks rules that matter here, for example `react-hooks/set-state-in-effect` (do not call `setState` synchronously inside an effect; defer with `setTimeout(…, 0)` or restructure) and `jsx-no-comment-textnodes` (write `{"//"}` not a bare `//` in JSX text).
- `next build` prints the route table. Expect: `/` ○ static; `/projects/[slug]` ◐ partial prerender with all project slugs listed; `/api/contact` ƒ dynamic; `/opengraph-image`, `/robots.txt`, `/sitemap.xml` ○.

### 2.2 Backend tests (`backend/src/test/java/dev/vaishnav/portfolio/`)
17 tests, in-memory H2 with the real Flyway migration:

| Class | Covers |
|---|---|
| `ApiTests` | valid message → 201; bad email, control characters in the name, oversize and wrong-typed fields → 400; sixth message from one client → 429 with `Retry-After`, forged `X-Forwarded-For`/`X-Client-IP` ignored; visit counter increments and is limited at 30; security headers on every response; only `health` exposed, no details, no `env`/`heapdump`/`h2-console`, no stack trace in errors |
| `SharedSecretTests` | with a secret configured: missing or wrong `X-Portfolio-Key` → 401; with the key, the forwarded visitor address is what gets limited; the forwarded address is ignored without the key |
| `SlidingWindowLimiterTest` | limit and recovery; bounded table that fails closed and prunes expired keys |
| `ProdStartupGuardTest` | `prod` refuses H2, a missing or short secret and localhost origins |

Run: `cd backend && mvn verify` (Maven is not on PATH by default here; see SETUP). Not yet covered: CORS preflight for allowed and disallowed origins and the mail path with a mocked `JavaMailSender`.

### 2.2.1 Security regression tests (frontend)
Start a production build with the delivery variables blanked, then run the script:
```bash
npm run build
RESEND_API_KEY= CONTACT_TO_EMAIL= SHEET_WEBHOOK_URL= SHEET_WEBHOOK_SECRET= API_URL= npx next start -p 3012
BASE_URL=http://localhost:3012 npm run test:security   # 61 checks: headers, forced browsing, methods/CORS, input validation, rate limits
node scripts/csp-check.mjs http://localhost:3012       # headless Edge/Chrome: CSP violations and script errors on home, panel, 3 project pages, phone width
```
The script refuses non-localhost targets. The rate-limit checks use up the server's limits, so restart the server before running it again. Never run `csp-check` against a server that has real delivery keys: it submits the contact form once.

### 2.3 CI
`.github/workflows/ci.yml` runs frontend (`npm ci`, `npm audit`, `tsc`, lint, build), backend (`mvn -B verify`) and a security job (Gitleaks on the full history, Trivy on dependencies, secrets and the Dockerfile) on every push to `main` and every pull request.

## 3. Manual QA checklist

Run `npm run dev` (or a production build with `npm start -- -p 3010`) and open `http://localhost:3000`.

### 3.1 Load and intro
- [ ] Plain URL plays "AGENT 005 // LOADING" every time (no query flag needed)
- [ ] Counter runs 000→100, status lines change, doors open, hero letters rise afterwards
- [ ] **Esc**, **Enter** and *Skip intro* all skip cleanly; scroll is unlocked afterwards
- [ ] Never covers the page more than ~7 s
- [ ] No console errors or hydration warnings

### 3.2 Navigation
- [ ] Each nav link scrolls to Story, Skills, **Experience**, Projects, Impact, Credentials, Contact
- [ ] Burger menu opens/closes on phones; links work; focus order sensible
- [ ] `Ctrl/⌘+K` opens the palette; filter, ↑ ↓ Enter, Esc work; every section and project entry navigates; resume, email, GitHub, LinkedIn actions work
- [ ] Nav fits without clipping at **768, 900, 1024, 1199, 1440**

### 3.3 Sections
- [ ] **Hero:** name, portrait, roles, description, cue; mouse depth only ≥1025px with a mouse; layout unchanged from baseline
- [ ] **Marquee:** scrolls smoothly, no gap at the seam with the hero
- [ ] **Story:** four principles reveal in order; education row correct
- [ ] **Loadout:** pins; rifle assembles part by part with scroll; each stage text matches; releases at the end; no horizontal scroll
- [ ] **Skills:** eight groups, 4 columns ≥1024, 2 ≥640, 1 below
- [ ] **Experience:** gold line draws with scroll; waypoint pings; "4 MONTHS" counter; gauge M01-M04 fills; chips: 4 months, Remote, Gurugram, Haryana; no placeholder text for missing fields; "Next" node at the end
- [ ] **Projects:** eight rows alternate sides; parallax; covers load (no layout shift); each card opens the right panel
- [ ] **Architecture:** six pattern tabs switch with click and arrow keys and light the blueprint; evidence links open the right project page; the replay plays once when scrolled into view, Play/Pause/Step work, outcomes appear on the last step where defined; with reduced motion every step is shown lit and nothing auto-plays; no horizontal scroll at 390px
- [ ] **Impact:** numbers equal 8 projects and 12 certifications (derived), plus "2" and "AZ-104"
- [ ] **Credentials:** list switches issuer by hover/focus/click; counts correct (Microsoft 5, Oracle 5, Udemy 2)
- [ ] **Contact:** see §3.5
- [ ] Room colours cross-fade; hero stays emerald; Credentials (ivory) text is legible

### 3.4 Project panels and pages
- [ ] Card click: case-file opening (~1.1 s) then detail; click skips
- [ ] Esc, close button and backdrop close; focus returns to the card
- [ ] Tab/Shift+Tab stay inside the dialog; page behind does not scroll
- [ ] Diagrams draw as they scroll in; nothing visible stays hidden
- [ ] Supply Chain playground: taking each layer down changes the status text and stats as described; bringing it back recovers; labelled an illustration
- [ ] `/projects/<slug>` for all eight slugs renders with `h1`, back link and "next project"; unknown slug shows the 404
- [ ] Phone: panel is full screen and scrolls

### 3.5 Contact and backend
- [ ] Valid submit → "Message sent. Thank you."; form resets
- [ ] With the backend up: row appears in `contact_messages`; with SMTP configured, email arrives with the right Reply-To
- [ ] Delivery failure (remove the key or block Resend) → error message with a working "Send this message by email instead" mailto link containing the typed message
- [ ] `npm run contact:test` reports OK and the email arrives (with Reply-To = test sender)
- [ ] Honeypot (fill `website` via devtools) → success shown, nothing stored
- [ ] Sixth submit within 10 minutes → error message (429 upstream/at route)
- [ ] A privacy line sits under the form; typing past 100 / 200 / 3000 characters is stopped by the browser
- [ ] Footer "· N visits" appears only when `NEXT_PUBLIC_API_URL` is set; increments once per browser session

### 3.6 Accessibility
- [ ] Skip link is first Tab stop and works
- [ ] Every interactive element reachable by keyboard with a visible focus ring
- [ ] Headings in order, one `h1` per page
- [ ] Screen-reader pass (NVDA/VoiceOver) on hero, Experience and a project panel: animated text reads as one string; decoration is silent
- [ ] 200% zoom: no clipped content
- [ ] Contrast check in every room, especially ivory

### 3.7 Reduced motion
Enable "reduce motion" in the OS or emulate `prefers-reduced-motion: reduce` in devtools:
- [ ] Preloader: still monogram, fades out
- [ ] All text and blocks visible immediately (no hidden reveals)
- [ ] Loadout fully assembled, not pinned
- [ ] Experience line fully drawn, gauge full, no ping
- [ ] No parallax, no scope cursor, no liquid hover, no marquee/fog/aurora motion
- [ ] Panels open and close instantly

### 3.8 Phones and tablets
Test 390×844 (and 360 wide), 768×1024, a landscape phone:
- [ ] No horizontal scroll anywhere
- [ ] Tap targets comfortable; burger menu works
- [ ] Hero legible; Loadout works with touch scrolling
- [ ] Experience card stacks (counter above text)
- [ ] Panels full-screen; close button reachable

### 3.9 SEO and metadata
- [ ] `/robots.txt`, `/sitemap.xml` (home + 8 projects), `/opengraph-image` respond
- [ ] Title and description correct; project pages have `<Project> | Vaishnav Shah`
- [ ] JSON-LD present and consistent with `profile.ts`
- [ ] With `NEXT_PUBLIC_SITE_URL` set, URLs in the sitemap use it

### 3.10 Resume
- [ ] `public/resume.pdf` opens; 2 pages; Traveloop and VAKASA present; contact line and links correct
- [ ] After `npm run resume`: page count and layout still match

## 4. Browser testing with a headless browser (technique)

The project has no committed E2E suite; screenshots were taken with headless **Microsoft Edge** driven over the DevTools protocol. If you script this yourself:

1. Start a test server on **another port**: `npm run build && npm start -- -p 3010` (do not stop a developer's server on 3000).
2. Use `http://localhost:<port>`; with `next dev`, `127.0.0.1` only works because of `allowedDevOrigins`.
3. Skip the intro by clicking `.pl__skip` (or press Esc) before capturing.
4. Wait for frames. In headless mode **IntersectionObserver callbacks and CSS animations/transitions advance only when frames render**; keep a background screenshot/"pulse" loop running, or seek animations with `document.getAnimations().forEach(a => a.finish())`, or fake the clock.
5. Software WebGL (three.js hero) can stall the main thread for 2-3 s; allow extra wait after load.
6. Use realistic widths (390, 768, 1024, 1440) and compare against a baseline screenshot with an image diff for regressions; expect small differences in the animated wireframe/particles.
7. Emulate reduced motion with `Emulation.setEmulatedMedia` (`prefers-reduced-motion: reduce`).
8. Collect console errors and fail on any.

## 5. Performance checks
- Lighthouse (mobile) on the production build: watch LCP (hero portrait, preloaded with `priority`), CLS (covers use `fill` with sized frames), TBT (three.js is lazy).
- Confirm three.js is not in the initial chunk (Network panel).
- Scroll performance: no long tasks on scroll; all scroll handlers are passive and rAF-throttled.
- Budget: do not add heavy dependencies or large images without justification.

## 6. Suggested next investments (not yet built)
| Item | Why |
|---|---|
| Playwright smoke suite: load, skip intro, nav anchors, open/close a panel, contact submit with a mocked API | Replaces most manual steps |
| Playwright visual snapshots at 390/1440 with the animated canvas masked | Catches layout regressions |
| `axe-core` run in Playwright | Automated accessibility baseline |
| Vitest for pure helpers (`lib/scenery.ts`, rate limiter, `uiAt`) | Cheap, stable |
| Extra backend tests listed in §2.2 | Cover validation boundaries and rate limit |

## 7. Release gate (summary)
`tsc` ✓ · `lint` ✓ · `build` ✓ · `mvn verify` ✓ (if backend changed) · checklist §3 sections touched ✓ · no console errors ✓ · docs updated ✓.
