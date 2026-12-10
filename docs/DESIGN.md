# Design System

How the portfolio looks, moves and adapts. All tokens and rules live in `src/app/globals.css`; this document is the map to it.
**Related:** [PRD](PRD.md) · [ARCHITECTURE](ARCHITECTURE.md) · [IMPLEMENTATION](IMPLEMENTATION.md)

---

## 1. Design intent

> A cinematic night landscape you scroll through, with an emerald-and-gold identity that never changes, even as the "room" around it does.

- **Cinematic, not noisy.** Big type, a few set pieces (preloader, hero, Loadout, case files), calm everywhere else.
- **Emerald + gold are the brand.** Everything else (background hue) is allowed to drift between rooms.
- **Technical flavour.** Mono-style labels, scope/reticle motifs, "AGENT 005 / case file / declassified" language; a Java-cloud-engineer-who-also-likes-spy-films tone.
- **Content first.** Motion supports reading; it never gates it (safety nets reveal anything that stays hidden).

## 2. Colour

### 2.1 Brand constants
| Token | Value | Use |
|---|---|---|
| `--accent` | `#2fbf8f` (emerald jewel) | links, dots, highlights, the giant hero name, eyebrow dot |
| `--emerald` | `#0f7b5a` | deep emerald (also the accent in the ivory room) |
| `--gold` | `#c9a961` | rules, rings, progress bar, timeline line, numbers |
| `--on-accent` | room background colour | text on accent buttons |

In the **ivory** room, accent becomes `#0f7b5a` and gold `#a8873f` for contrast.

### 2.2 Rooms
The page moves through six palettes. `RoomController` sets `<html data-room="…">` to the **last section whose top has passed the middle of the viewport**; the colour custom properties are registered with `@property` (type `<color>`), so a change cross-fades over 1200 ms.

| Room | Used by | `--bg-deep` | `--bg-mid` | `--surface` | `--text` | `--muted` | `--tint` |
|---|---|---|---|---|---|---|---|
| **emerald** (base / hero) | Hero, Marquee | `#03140f` | `#062a1f` | `#072419` | `#f3f1e7` | `#9fb6aa` | `#2fbf8f` |
| **sapphire** | Story, Loadout, Skills | `#070b14` | `#0b1426` | `#0e1626` | `#f3f1e7` | `#a3b0c6` | `#4f86e8` |
| **espresso** | Experience, Contact | `#0f0c0a` | `#191310` | `#1b1511` | `#efe6d5` | `#b8a893` | `#c9a961` |
| **oxblood** | Projects, Architecture | `#0e0709` | `#190c11` | `#1c0e13` | `#f3f1e7` | `#c8adb0` | `#c47a6b` |
| **aubergine** | Impact | `#0d0814` | `#170d24` | `#1a1026` | `#f3f1e7` | `#b6a8cf` | `#b9a6e8` |
| **ivory** | Credentials | `#f4efe6` | `#ece4d4` | `#ffffff` | `#1a1a17` | `#5e5a50` | `#c9a961` |

Each room also defines `--surface-2`, `--line`, `--line-strong`, `--tint-2` and six mountain-gradient tokens (`--mtn-far/mid/near-top/bot`) so the fixed landscape recolours with the room.

> The **hero is pinned**: `.hero { … }` re-declares the emerald values locally, so it looks identical whatever room is active.

### 2.3 Semantic aliases
`--background`, `--foreground`, `--border`, `--accent-2` (= gold) are mapped into Tailwind through `@theme inline` as `bg-background`, `text-foreground`, `border-border`, `text-muted`, `text-accent`, `text-accent2`, `bg-surface`, `text-on-accent`, `text-gold`, `text-emerald`.

### 2.4 Rules
1. Always use variables (`var(--accent)`, `color-mix(in srgb, var(--gold) 40%, transparent)`), never new hex values in components.
2. The only hard-coded UI colour outside the palette is error red `#f87171` (form) and the playground's failure red `#e5604d`.
3. Check legibility in **ivory**, the only light room.

## 3. Typography
| Role | Face | Notes |
|---|---|---|
| Display | **Anton** (`--font-anton`, 400) | Uppercase, `letter-spacing: -0.01em`, tight leading (0.86-1.05). Class `.display`, `.h2`, `.hero__name` |
| Text | **Onest** (`--font-onest`, 400/500/600) | Body, UI, labels. Also `--font-sans` |
| Mono feel | System mono stack (`ui-monospace, SFMono-Regular, Menlo, Consolas`) | Used for tiny technical labels (preloader, Experience gauge, tech badges) |

Both web fonts come from `next/font/google` (self-hosted at build, no runtime request to Google).

Scale (rem-based, see §5): `.h2` 3.25rem → 5rem at ≥640px; hero name `min(25vw, 31rem)`; `.lead` 1.375rem; `.body` 1.0625rem; `.eyebrow`/`.label` 0.8125rem uppercase, 0.18-0.22em tracking.

## 4. Layout system
- `--gutter: 2.5rem` (16px on phones), `--section: 9rem` vertical padding, `.section { padding: var(--section) var(--gutter) }`.
- Section header pattern (`ui/Section.tsx`): `eyebrow` (dot + uppercase label) → `h2.h2.h2--md` with word reveal → content. Optional `scene` and `room` props.
- Content widths: Experience max 62rem; project pages `max-w-4xl`; panels up to ~1056px.
- Grids: skills/impact `.cells` 1 → 2 (≥640) → 4 (≥1024) columns with hairline dividers; projects `.rows` alternating two-column rows (`.prow--flip`).

## 5. Adaptive grid (fluid rem)
The layout is authored in `rem` against a 1920px design, and the root font size follows the viewport:

| Viewport | Root font size |
|---|---|
| > 1920px | 16px, scaled up by `AdaptiveGrid` (damped, coefficient 0.6666) |
| ≤ 1920 | `0.833333vw` |
| ≤ 1440 | `1.111111vw` |
| ≤ 1024 | `1.5625vw` |
| ≤ 640 | `4.444444vw` (and `--gutter: 16px`) |

Consequence: spacing and type scale proportionally, so do **not** mix `px` lengths into layouts unless a fixed size is intended (borders, rings, icons).

## 5.1 Breakpoints that change behaviour
| Width | Change |
|---|---|
| 640 | nav name appears; hero stacks to row; larger headings |
| 720 | Experience card becomes two columns |
| 768 / 769 | burger ↔ inline links; heavy pointer effects (liquid hover, scope cursor) need ≥769 + hover |
| 1024 / 1025 | hero mouse-depth enabled at ≥1025; hero portrait 50vw |
| 1200 | below it the nav compacts (smaller gap/letter-spacing, name hidden) to fit seven links |

## 6. Atmosphere layer
Layered behind all content (`z-index: -1`, `pointer-events: none`):
1. **Sky** gradient (`--bg-deep → --bg-mid → --bg-deep`).
2. **Aurora**: radial tint gradients, 26 s alternate drift.
3. **Three mountain ridges** generated deterministically (`lib/scenery.ts` `ridgePath` with fixed seeds) with scroll-linked parallax (`--p` × `--par`: 1 desktop, 0.4 phones, 0 reduced motion).
4. **Mist and fog** layers (some hidden on phones).
5. **Gold fireflies** on a canvas (40 desktop, 14 phone, DPR ≤1.5/1).
6. **Veil**: radial + linear darkening that keeps text readable.

Per-section **scenes** (`SectionScene`): `about` (ridge + mist), `constellation` (30 seeded stars joined to nearest neighbours, some lines gold), `spotlight` (four alternating light cones), `rays`, `horizon`, `mist`. All are SVG/CSS, `aria-hidden`.

## 7. Components and patterns

| Pattern | Class / component | Look |
|---|---|---|
| Eyebrow | `.eyebrow` | uppercase muted label with an emerald dot |
| Glass panel | `.glass` | 80% surface, 10px blur, faint gold border |
| Gradient text | `.gradient-text` | emerald → gold |
| Cell | `.cell` | top/bottom hairlines, big figure or skill list, figure turns accent on hover |
| Project row | `.prow`, `.card`, `.cover` | cover frame with liquid hover, number, categories, title, tagline, 3 bullets, go-link |
| Chip / badge | `.chip`, `Badge`, `.xp__tech li` | small bordered or tinted pills |
| Principle | `.principle` | numeric index + title + text |
| Voices list | `.voice`, `.badge` | Credentials selector and ring badge |
| Timeline | `.xp*` | see §8 |
| Systems atlas | `.sa*` | pattern tabs, 7-node blueprint, evidence cards, flow replay timeline (see `ArchitectureAtlas.tsx`) |
| Detail panel | `.panel`, `.panel__sheet`, `.atm*`, `.cf*` | full-screen sheet on phones, centred sheet on desktop |
| Command palette | `CommandPalette` | glass dialog, mono-ish list |
| Buttons | `.btn`, `.mail` | outlined/solid emerald with arrow |
| Forms | `.form`, `.field` | underlined fields, error text `#f87171`, success accent |

## 8. Experience timeline ("mission log")
- **Rail:** 2px gold line at 22% opacity with a gold fill whose height is `--xp` (0-1) set from scroll (`(0.62·viewport − top) / height`).
- **Waypoint:** 1.2rem emerald dot, gold outer ring, glow, expanding ping ring (2.6 s); the closing waypoint is a hollow dashed gold dot.
- **Card:** surface gradient, 1rem radius; big outlined month number (Anton, gold stroke, transparent fill) + "MONTHS"; company in display type; chips (duration, dates, Remote, location); **month gauge** (one segment per month, filling gold→emerald with 200 ms steps, "M01…M04" labels); optional bullets with a gold dash marker; optional tech badges in emerald tint.
- **Reveal:** each item fade-and-rises (`FadeUp as="li"`).
- **Mobile:** card is one column, counter above content, rail on the left.
- **Reduced motion:** line fully drawn, gauge full, ping off.

## 9. Motion system

### 9.1 Primitives (`components/motion/`)
| Primitive | Behaviour |
|---|---|
| `RevealText` | Masked rise, per word (headings) or per letter (hero name); `--d` delay and `--rt-dur`; `small` variant rises 18px |
| `FadeUp` | `opacity 0 → 1` + translate (`--x`, `--y`), `--dur`, `--d`; played once |
| `useReveal(trigger)` | `"view"` (IntersectionObserver), `"ready"` (preloader hand-off, 9 s fallback), or a number (ms after mount) |
| `SmoothScroll` | Lenis; stopped until `preloader:done`; `scroll:lock` / `scroll:unlock` events; anchor clicks scroll through Lenis; `[data-lenis-prevent]` areas scroll natively |
| `LiquidFrame` | SVG turbulence + displacement filter, spring (tension 140, friction 13); desktop with hover only |
| `ParallaxList` | Publishes `--p` (-1…1) per row from one rAF scroll listener; offscreen rows skipped |
| `ScopeCursor` | Gold ring that follows the mouse and locks onto interactive elements with corner brackets (desktop, fine pointer, not reduced motion) |
| `RoomController` | Room switching (see §2.2) |
| `AdaptiveGrid` | Root font scaling above 1920px |

Easing: `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`; most reveals 560-900 ms.

### 9.2 Set pieces
- **Preloader**: scene of a rifle, scope, grid, scanline, typed status lines; everything is a CSS function of `--p`. Doors (top/bottom halves) open on exit.
- **Hero backdrop**: three.js full-screen sky shader with two aurora curtains + wireframe terrain + particles in raw hex colours matched to the CSS (`0x03140f`, `0x062a1f`, `0x0f7b5a`, `0x2fbf8f`, `0xc9a961`).
- **The Loadout**: section is tall with pinned content; scroll position → `--k` (0-1); six stages light the rifle parts in order.
- **Case file**: card click → "CASE FILE // NAME … DECLASSIFIED" (1.1 s) → detail; diagrams self-draw (`.cf-draw` → `.is-drawn`, staggered `--n`).
- **Supply Chain playground**: SVG packets travelling along routes at 240 units/s, bouncing back at 16 units before a down layer.

### 9.3 Reduced motion (global)
`@media (prefers-reduced-motion: reduce)`:
- `.rt-i, .fu { opacity: 1 !important; transform: none !important; transition: none !important }`; `html` colour transition off; `--par: 0`.
- Aurora, fog, mist, spotlight, rays, constellation twinkle, marquees stop; cards do not lift.
- Preloader → still monogram + short fade. Loadout → assembled, unpinned. Scope cursor, liquid hover, hero depth, auto effects → off. Experience → static.

### 9.4 Phones
`--par: 0.4`; fewer fireflies and no second fog/mist layer; project panels full screen; hover lifts removed; no pointer effects; shorter preloader (2.2 s).

## 10. Iconography and imagery
- Icons: **lucide-react** (MapPin, Wifi, X, ChevronRight, ArrowLeft, ExternalLink, plus per-project feature icons mapped by name in each `*Detail.tsx`). GitHub mark is a local SVG in `ui/BrandIcons.tsx` (lucide has no brand icons).
- Images: hero portrait `public/hero-portrait.webp` (transparent cut-out, `object-fit: contain`, bottom-aligned); eight project covers in `public/projects/*.webp`, art already in the emerald/gold palette, with `.cover__shade` to keep labels readable; projects without a cover get a generated cover (radial gradient + grid + big index number). One MP4 (`atm-blockchain-animation.mp4`) for the ATM panel.
- Alt text: every cover has a descriptive `coverAlt`.

## 11. Accessibility design rules
- Focus: `:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px }`.
- Never rely on hover alone: every hover interaction also responds to focus and click (Architecture atlas tabs and steps, FlowDiagram, Credentials list).
- Decorative: `aria-hidden` on scenery, scenes, cursor, preloader scene, gauge, rail, duplicate marquee words.
- Text effects keep `aria-label` with the full string.
- Colour is never the only signal (playground uses text status + stats).

## 12. Voice and microcopy
Short, confident, concrete. Headings: "Cloud-native by conviction.", "The stack behind the work.", "Where I've worked.", "Things I've built.", "How I think about systems.", "Measured in shipped work.", "Certified, not just curious.", "Have a role, an internship or an idea?". Spy-film language is confined to set pieces (preloader, case file, scope).

## 13. Do / don't
| Do | Don't |
|---|---|
| Add new blocks to the end of `globals.css` with a prefix and a banner comment | Add generic class names (`.rt`, `.card`) |
| Use room-aware variables | Hard-code colours |
| Provide a reduced-motion and phone path | Ship hover-only or pointer-only features |
| Keep the hero pinned and untouched | Let a section's room leak into the hero |
