# Project Implementation

How each part of the site is actually built: file, responsibilities, important details and the reason behind them.
**Related:** [ARCHITECTURE](ARCHITECTURE.md) · [DESIGN](DESIGN.md) · [FEATURE_DEVELOPMENT](FEATURE_DEVELOPMENT.md)

---

## 1. Repository tour

```
src/app/            layout.tsx · page.tsx · globals.css · api/contact/route.ts · projects/[slug]/page.tsx
                    opengraph-image.tsx · robots.ts · sitemap.ts · favicon.ico
src/components/     sections/ project/ motion/ scenery/ hero/ ui/
src/data/           profile · skills · experience · projects · projectDetails · *Detail · certifications · resume
src/lib/            site.ts (siteUrl) · scenery.ts (seeded generators)
backend/            Spring Boot API
scripts/            build-resume.mjs
public/             hero-portrait.webp · projects/*.webp · atm-blockchain-animation.mp4 · resume.pdf
.github/workflows/  ci.yml · deploy-backend.yml
```

## 2. Reveal primitives: `components/motion/Reveal.tsx`
- `useReveal(trigger)` returns `[ref, on]`. Trigger `"view"` uses an `IntersectionObserver` (disconnects after the first hit; if the API is missing it shows content on the next tick). `"ready"` waits for `dataset.ready === "1"` or the `preloader:done` event and falls back after 9 s so content is never stuck hidden. A number is a plain delay.
- `RevealText` splits text into words (or letters). Each token is wrapped `.rt-w > .rt-i`; the outer clips, the inner translates from 110% to 0. Delay per token is `--d = delay + index * stagger`. The wrapper has `aria-label={text}` and the visual spans are `aria-hidden`, so screen readers get one clean string.
- `FadeUp` renders any tag (`as="li"`, `"p"`, `"h3"`…) with `.fu` and CSS variables `--x --y --d --dur`. Played once.
- Global reduced-motion rule forces `.rt-i, .fu` to their final state.

## 3. Site shell

### Navigation: `sections/SiteNav.tsx`
- `links` is a const tuple of `[label, "/#hash"]`: Story, Skills, **Experience**, Projects, Impact, Credentials, Contact. The same array renders the desktop `ul.nav__links` and the burger overlay `.menu` (each link has `--i` for a staggered entrance; `tabIndex` is `-1` while closed and `aria-hidden` on the menu).
- Logo: initials computed from `profile.name` (first and last word), plus the name without the middle name.
- `⌘K` button dispatches the `open-palette` window event.
- CSS: links are visible from 768px; between 768 and 1199px the nav compacts (gap 1.1rem, 0.75rem text, name hidden) so seven links fit.

### Command palette: `ui/CommandPalette.tsx`
Commands = sections (Story, Skills, Experience, Projects, Architecture, Impact, Certifications, Contact) + one per project (`/projects/<slug>`) + Open resume / Send email / GitHub / LinkedIn. Opens on `Ctrl/⌘+K` or the `open-palette` event; Esc closes; ↑/↓ move, Enter runs. Filter is case-insensitive substring. Section commands use `router.push("/#hash")`.

### Smooth scroll: `motion/SmoothScroll.tsx`
Creates Lenis, stops it until the page is ready, drives it from one rAF loop, listens for `preloader:done`, `scroll:lock`, `scroll:unlock`, and intercepts same-page `#hash` clicks to `lenis.scrollTo(target)` (with `history.pushState`).

### Colour rooms: `motion/RoomController.tsx`
On scroll/resize (rAF) finds every `[data-room]`, picks the last whose top ≤ 50% of the viewport, writes `html[data-room]`. Runs again 400 ms after mount and on route change. Pages without rooms use `sapphire`.

### Fluid root size: `motion/AdaptiveGrid.tsx`
Above 1920px sets `html { font-size }` to `16 − 16·reduction/100` where `reduction = ((1920 − w)/1920)·100·0.6666` (negative, so the size grows); below that it removes the inline style and CSS `vw` rules take over.

### Scenery: `scenery/Scenery.tsx`, `scenery/SectionScene.tsx`, `lib/scenery.ts`
- `rng(seed)` is a Lehmer generator; `ridgePath` is midpoint displacement; `constellation` joins each seeded point to its two nearest neighbours under 300 units (22% of lines gold). Seeds are fixed so server and client markup are identical (no hydration mismatch).
- `Scenery` writes `--p` (page progress) on `<html>`, draws fireflies on a canvas (count 40/14, DPR cap 1.5/1, paused for reduced motion), and renders sky/aurora/ridges/fog/veil/progress bar.

## 4. Preloader: `motion/Preloader.tsx` + `AgentIntroArt.tsx`
- One value drives everything: each frame computes `p = clamp((now − start)/dur · 100)`, writes `--p` on `#preloader`, updates the counter text, and only calls `setUi` when a discrete UI step changes (`uiAt(p)`: status line 0-3, `locked` ≥66, redaction bar 68-75, clearance text ≥75, stamp ≥90). All continuous visuals are `calc()`/`clamp()` of `--p` in CSS.
- Phases: `run → tracer (420 ms) → exit (750 ms) → done` (component returns `null` in `done`).
- `finish()` is idempotent and is the **hand-off contract**: `data-ready="1"`, body overflow restored, `preloader:done` dispatched (at the start of the exit, so the hero enters as the doors open).
- Skip: `exit.current()` cancels the rAF loop (otherwise it would overwrite the skip), forces `--p=100`, starts exit. Bound to Esc/Enter and the skip button.
- Safety: failsafe timer at 7 s; `try/catch` calls `end()`; reduced motion path uses a `setTimeout` (the lint rule forbids synchronous state in effects).
- Art: `Rifle` and `Scope` SVG components exported with a `PARTS` list that `Loadout` reuses.

## 5. Hero: `sections/Hero.tsx`, `hero/HeroBackdrop.tsx`
- Structure (z-order): backdrop → top block (roles + description, z 30) → portrait (z 20, `height: 86vh`, bottom-aligned) → fade (z 20) → giant name (z 10, `bottom: 36vh` phones / `9vh` ≥640) → cue.
- The name sits **behind** the portrait on purpose; `font-size: min(25vw, 31rem)`.
- `trigger="ready"` on every reveal so the entrance follows the preloader.
- Mouse depth: `pointermove` (mouse only; desktop with hover ≥1025px; not reduced motion) eases `--mx/--my` and CSS shifts `.hero__depth--portrait` by `mx·12px, my·6px` and the name by `mx·6px, my·3px`. Separate wrapper elements are used so they never overwrite the portrait's own `translateX(-50%)` or the name's reveal transform.
- `HeroBackdrop` is imported with `dynamic(..., { ssr: false })`; it runs only when `ready && visible && !document.hidden && !reduced`, so it pauses off-screen and in background tabs.

## 6. Content sections

| Component | Notes |
|---|---|
| `Marquee` | Two copies of five phrases in one flex track (CSS `marquee` keyframes 22 s); second copy `aria-hidden`; its `::before` seam blends from the hero's exact bottom colour `#03140f` |
| `Story` | `principles` array; the lead paragraph interpolates the first part of `profile.location`; education row from `profile.education` (strips "Expected ") |
| `Loadout` | See §7 |
| `Skills` | `Section` + `FadeUp` per group (`delay = (i % 4)·90`) |
| `Experience` | See §8 |
| `Projects` | See §9 |
| `Architecture` | Local node/edge arrays → SVG; active node state; hovering/focusing/clicking a node highlights its edges (gold dashed) and writes the description to an `aria-live="polite"` paragraph |
| `Impact` | `stats` = `[projects.length, certifications.length, "2", "AZ-104"]` with labels |
| `Credentials` | Three groups (Microsoft "MS", Oracle "OR", Udemy "UD"); `list` = `certifications.filter(issuer)`; `RevealText key={issuer}` replays the line on change; `.is-key` marks highlights |
| `ContactFooter` | See §10 |
| `SiteFooter` | Social links open in a new tab with `rel="noreferrer noopener"`; `page` prop adjusts spacing for project pages |

## 7. The Loadout: `sections/Loadout.tsx`
- `STAGES` (6): stock → **Java 21**, receiver → **Spring Boot**, magazine → **Microservices**, barrel → **Azure / Oracle Cloud**, handguard → **Data layer**, scope → **Gen AI**; each has role line and stack text. An `EXTRA_CALL` adds the missing "DATA LAYER" label for the handguard.
- The section is tall; its inner `.ld__pin` is `position: sticky`. On scroll: `k = clamp(−top / (offsetHeight − innerHeight))`, written to `--k`; `active = min(5, floor(k·6))` stored in state only when it changes.
- Reduced motion: `still` state → `.ld--static` (assembled, not pinned).
- Requires `overflow-x: clip` on `<main>`.

## 8. Experience: `sections/Experience.tsx`, `data/experience.ts`
- Renders `experience.map` into `FadeUp as="li"` items, plus a final "Next" open node.
- Only fields that exist are rendered (`title`, `dates`, `bullets`, `tech`); `months` drives the counter, the chip and the number of gauge segments; `remote` adds the Remote chip with a `Wifi` icon, `location` uses `MapPin`.
- `--xp` is updated on scroll/resize by one rAF listener: `(innerHeight·0.62 − top) / height`, clamped. Reduced motion sets it to 1 once.
- The gauge fill uses `.xp__item.is-in .xp__seg::before` with `transition-delay: 450ms + i·200ms`; no JS.
- Adding a role = adding an object to the array (see [FEATURE_DEVELOPMENT §4](FEATURE_DEVELOPMENT.md#4-add-or-edit-an-experience-role)).

## 9. Projects, panels and pages

### List: `sections/Projects.tsx`
- `ParallaxList` wraps the `<li class="prow">` rows; even rows have the cover on the left, odd rows are flipped (`prow--flip`) and the cover enters from its own side (`FadeUp x = ±110`).
- Cover: `next/image` with `fill`, `sizes="(min-width: 768px) 38vw, 100vw"`, `.cover__shade`; flags `coverChips`, `coverWide`, `coverLabel` tweak overlay and aspect. No cover → generated art (radial gradient seeded by index, grid, big number).
- Projects with a `panels[slug]` entry render `DetailLauncher` and a "View details" label; others link to `/projects/<slug>` ("Case study").

### Panel: `project/DetailLauncher.tsx`
- Invisible full-card `button.card__open` (`aria-haspopup="dialog"`, descriptive `aria-label`).
- When open: `createPortal` into `document.body`; `role="dialog" aria-modal`; `aria-labelledby` the detail title id; Esc, close button and backdrop mouse-down close; Tab/Shift+Tab are trapped between the first and last focusable; focus moves to the close button and returns to the previously focused element on close; body overflow hidden + `scroll:lock`.
- Case-file gate: `GATE_MS = 1100`; content is not mounted during it; click skips; reduced motion skips it entirely and closes instantly.
- Self-drawing diagrams: an `IntersectionObserver` with `root` = `.panel__scroll` adds `.is-drawn` to `.arch` / `.pipes` groups; children `.node, .drop, .hop, .arch__way i` get `--n` for stagger. Closed or reduced motion: nothing is hidden.
- Safety net: every 300 ms, anything visible but still `.fu:not(.is-in)`, `.rt:not(.is-in)` or `.cf-draw:not(.is-drawn)` inside the panel is revealed.
- `data-lenis-prevent` on `.panel__scroll` lets the panel scroll natively while the page is paused.

### Detail views: `project/*Detail.tsx` + `data/*Detail.ts`
Each takes `titleTag: "h1" | "h2"` (h1 on the project page, h2 inside the panel) and uses the shared `.atm*` styles. Content comes from the matching data module (overview, feature groups or flat features, workflow/stages, stack, architecture "fan" and "pipelines"). Icons are looked up by string name in a local `Record<string, LucideIcon>`.
- ATM: `AtmCover` (client; muted looping inline video with a poster, stays on the poster for reduced motion), `AtmArchitecture`.
- Supply Chain: cover image, **`SupplyChainPlayground`** (see below), `SupplyChainArchitecture`.
- Others follow the same pattern with their own `*Architecture`.

### Playground: `project/SupplyChainPlayground.tsx`
Simplified model: nodes `client → api → svc → db` plus `flow` (Flowable). Three packet kinds: `read` and `order` travel client→api→svc→db, `approve` travels svc→flow. A simulation loop advances packets at 240 units/s; a packet reaching a layer that is down turns back 16 units early and is counted as failed; orders that cannot be approved wait as `pending` and drain once the engine returns. `describe(down)` produces the plain-language explanation. State: `down` set, `stats`, packets in refs; helpers wrapped in `useCallback`; marked as an illustration.

### Project page: `app/projects/[slug]/page.tsx`
`generateStaticParams`, `generateMetadata` (`<title> | Vaishnav Shah`, tagline as description), `detailViews[slug]` map for the eight custom views, generic fallback (problem, `FlowDiagram`, key features, challenges, learned) driven by `projectDetails`, and a "next project" card that wraps around.

## 10. Contact
`ContactFooter` posts `Object.fromEntries(new FormData(form))` to `/api/contact`, tracks `idle | sending | ok | error`, resets the form on success, disables the button while sending. The hidden honeypot input (`name="website"`, `tabIndex=-1`, `autoComplete="off"`, `display:none`, `aria-hidden`) is part of that form data. Server side: [API §2](API.md#2-nextjs-route-post-apicontact) and [API §3](API.md#31-post-apicontact).

## 11. Pointer layer
- `ScopeCursor`: fixed element with CSS variables `--x --y --w --h`; eased toward the pointer or toward the bounding box of the nearest `LOCKABLE` ancestor (`a[href], button, [role=button], summary, input, textarea, select, [data-lock]`) padded by 8px; elements covering more than 40% of the viewport are ignored. Only for `(hover: hover) and (pointer: fine)` and not reduced motion; `pointer-events: none` so clicking and focus are unaffected.
- `LiquidFrame`: unique filter id from `useId`; spring integrator with sub-stepping; `filter: url(#id)` applied only while the effect is non-zero.

## 12. Backend implementation
See [ARCHITECTURE §4](ARCHITECTURE.md#4-backend-architecture-backend), [API §3](API.md#3-spring-boot-api) and [DATABASE](DATABASE.md). Highlights: controller returns `Map` bodies, rate limit is a servlet filter registered as a `@Component`, mail is optional through `ObjectProvider<JavaMailSender>`, mail errors are caught and logged.

## 13. Resume
`data/resume.ts` (name, role, phone, email, links, location, summary, skills table, projects with `**bold**` markup, certifications, education) → `scripts/build-resume.mjs` (HTML string with print CSS) → headless Edge/Chrome `--print-to-pdf` → `public/resume.pdf`. The Next app only links to the PDF.

## 14. Conventions
- TypeScript strict; no `any`; data modules export typed constants.
- Components use named exports; client components say `"use client"` first.
- Each global CSS block begins with a banner comment and a class prefix (`pl`, `scp`, `ld`, `cf`, `pg`, `xp`, `atm`, `ms`, …).
- Effects that listen to scroll/resize clean up listeners and cancel rAF.
- Anything pointer-driven checks `matchMedia` for fine pointer + hover; anything animated checks `prefers-reduced-motion`.
- No new heavy libraries; `framer-motion` is installed but intentionally unused.
