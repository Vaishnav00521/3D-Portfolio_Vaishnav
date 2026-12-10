# Feature Development Guide

Step-by-step recipes for the changes you will actually make, plus the rules every change must follow.
**Related:** [IMPLEMENTATION](IMPLEMENTATION.md) · [DESIGN](DESIGN.md) · [TESTING](TESTING.md) · [AGENTS](../AGENTS.md)

---

## 0. Ground rules (read once)
1. **Next.js 16 differs from older versions.** Check `node_modules/next/dist/docs/` before using a Next API.
2. **Content goes in `src/data/`.** Never invent facts about the owner; leave optional fields out until supplied.
3. **CSS is global and flat.** Pick a unique prefix (`grep -n "\.myprefix" src/app/globals.css` must be empty), append a banner-commented block at the **end** of `globals.css`.
4. **Use theme variables** (`--accent`, `--gold`, `--surface`, `--line`, `--muted`, …). No new palettes, heavy libraries, images or audio.
5. **Every animation needs** a `prefers-reduced-motion: reduce` path, and must work at **390px** wide. Pointer effects only for `(hover: hover) and (pointer: fine)`.
6. **Accessibility:** real `button`/`a`, labelled controls, `aria-hidden` on decoration, visible focus, keyboard path for anything hover-based.
7. **The hero stays as it is** unless the owner asks.
8. **Finish with** `npx tsc --noEmit`, `npm run lint`, `npm run build`, and look at the result on desktop and phone.

## 1. Add a page section

Example: a new "Awards" section.

1. **Data** (if it has content): `src/data/awards.ts` with a typed array.
2. **Component** `src/components/sections/Awards.tsx`:
   ```tsx
   import { Section } from "@/components/ui/Section";
   import { FadeUp } from "@/components/motion/Reveal";
   import { awards } from "@/data/awards";

   export function Awards() {
     return (
       <Section id="awards" eyebrow="Recognition" title="Noted along the way." scene="mist" room="aubergine">
         <ul className="aw">
           {awards.map((a, i) => (
             <FadeUp as="li" key={a.title} delay={i * 90} className="aw__item">{a.title}</FadeUp>
           ))}
         </ul>
       </Section>
     );
   }
   ```
   `Section` provides the `id`, eyebrow, animated `h2` and the `data-room` that triggers the colour room. `scene` is one of `constellation | spotlight | rays | mist`.
3. **Page**: import it in `src/app/page.tsx` and place it in the `<main>` order.
4. **Navigation**: add `["Awards", "/#awards"]` to `links` in `SiteNav.tsx` (this feeds both the desktop bar and the mobile menu) and a `{ label: "Awards", hint: "section", run: go("#awards") }` entry in `CommandPalette.tsx`. Check the nav still fits at 768-1199px (it holds seven links today; an eighth may need the compact rule in `globals.css` tightened or a link removed).
5. **CSS**: append a `/* Awards: prefix aw */` block with your classes; include a `@media (prefers-reduced-motion: reduce)` rule if you added motion.
6. **Choose a room** that differs from its neighbours (rooms: sapphire, espresso, oxblood, aubergine, ivory; ivory is light, so check contrast).
7. **Verify** (see [TESTING](TESTING.md)): anchor link scrolls to it, heading reveals, room cross-fades, phone layout, reduced motion.

If the section needs scroll-linked motion, publish **one CSS custom property** from a single passive, rAF-throttled scroll listener and do the rest in CSS (pattern: `Experience.tsx`, `Loadout.tsx`, `ParallaxList.tsx`).

## 2. Add or edit skills / certifications / profile
- Skills: edit `skillGroups` in `src/data/skills.ts` (the grid is 4 columns on desktop; 8 groups fill two rows).
- Certifications: add `{ name, issuer, highlight? }` to `certifications.ts`. `issuer` must be `"Microsoft" | "Oracle" | "Udemy"`; a new issuer also needs a group in `Credentials.tsx` (`groups` array with `issuer`, `role`, `mark`, `line`) and a type update. The Impact count updates automatically.
- Profile: `src/data/profile.ts`. `profile.name` drives the footer, nav initials and JSON-LD; `profile.email` and `profile.whatsapp` the contact links, footer and palette.

## 3. Add a project

1. **Card data**: append to `projects` in `src/data/projects.ts`:
   ```ts
   {
     slug: "my-project",             // URL: /projects/my-project
     title: "My Project",
     tagline: "One sentence.",
     category: ["java", "ai"],       // java | ai | fullstack | mobile | web3
     stack: ["Java", "Spring Boot"],
     highlights: ["…", "…", "…"],    // first 3 appear on the card
     featured: false,
     cover: "/projects/my-project-cover.webp",   // optional, put the file in public/projects
     coverAlt: "Describe the artwork",
     coverWide: true,                // 16:9 artwork
     coverChips: false,              // artwork already shows the stack
     coverLabel: "bottom-right",     // when the default top-left label would hide artwork
     github: "https://github.com/…", live: "https://…",
   }
   ```
   Without `cover` a generated cover is used. This single entry also updates the sitemap, the command palette, the static params, the "next project" chain and the Impact count.
2. **Simple route (minimum)**: add an entry in `src/data/projectDetails.ts` (`problem`, `architecture: FlowNode[]`, optional `challenges`, `learned`). The generic project page renders it and the card links to `/projects/<slug>`.
3. **Rich route (case-file panel)**, like the existing eight:
   - `src/data/myProjectDetail.ts`: overview, feature groups (`{ icon, title, text }`), workflow/stack, architecture data.
   - `src/components/project/MyProjectDetail.tsx` (copy `TraveloopDetail.tsx` or `VakasaDetail.tsx`): props `titleTag?: "h1" | "h2"`, title element with a unique `id` (for example `myproject-detail-title`); reuse the `.atm*` classes; map icon names to `lucide-react` icons in a local record; add `*Architecture.tsx` if you want a self-drawing diagram (use `.arch` / `.pipes` with `.node`, `.drop`, `.hop` so the draw effect finds them).
   - Register it in **both** places:
     - `Projects.tsx` → `panels["my-project"] = { titleId: "myproject-detail-title", node: <MyProjectDetail /> }`
     - `app/projects/[slug]/page.tsx` → `detailViews["my-project"] = <MyProjectDetail titleTag="h1" />`
4. **Cover image**: WebP, mind the file size, emerald/gold-friendly artwork, descriptive alt.
5. **Resume**: if it belongs on the resume, add it to `src/data/resume.ts` and run `npm run resume`.
6. **Verify**: card, panel (open, Esc, Tab trap, focus return), standalone page, phone full-screen panel, `npm run build` lists the new static path.

## 4. Add or edit an experience role
Edit `src/data/experience.ts`. Only `company`, `months`, `remote` and `location` are required.

```ts
export const experience: Role[] = [
  {
    company: "Internmo",
    months: 4,
    remote: true,
    location: "Gurugram, Haryana",
    title: "…",                       // add when known
    dates: "Mon YYYY – Mon YYYY",     // add when known
    bullets: ["…", "…"],              // 2-3 points, from the owner only
    tech: ["Java", "Spring Boot"],    // badges
  },
  // newest first
];
```
Each role gets a waypoint, a month counter and a gauge with `months` segments. Keep `months` realistic (the gauge shows one segment each). Do not fill optional fields with guesses.

## 5. Add a nav link or palette command
- Nav: `links` in `SiteNav.tsx`. Palette: the `commands` array in `CommandPalette.tsx` (`label`, `hint`, `run`). Keep both in sync.
- External link: use `window.open(url, "_blank")` in the palette and `target="_blank" rel="noreferrer noopener"` in markup.

## 6. Add a reveal or scroll-linked animation
- One-off reveal: wrap in `FadeUp` (`delay`, `x`, `y`, `duration`, `trigger`) or use `RevealText` for headings. Use `trigger="ready"` only in the hero.
- Staggers: `delay = index * 90` for lists.
- Scroll-linked: copy the `Experience` effect (rAF-throttled `scroll` + `resize`, writes `--something` on a ref'd element, reduced motion sets the final value once, cleanup removes listeners and cancels rAF).
- Pure CSS transitions on `.is-in` (as the Experience gauge does) beat JS timers.
- Reduced motion: either rely on the global rule (`.rt-i`, `.fu`) or add a local `@media (prefers-reduced-motion: reduce)` block.

## 7. Add a colour room
1. Add `html[data-room="name"] { … }` in `globals.css` with the full token set (copy an existing room; keep `--accent` / `--gold` unless it is a light room).
2. Add the name to `type Room` in `ui/Section.tsx`.
3. Set `room="name"` on a section.
4. Check text contrast and the landscape tokens (`--mtn-*`).

## 8. Add a backend endpoint
1. Record DTO with Bean Validation, controller in `backend/src/main/java/dev/vaishnav/portfolio/`.
2. Persist with an entity + `JpaRepository` if needed (table is auto-created; see [DATABASE](DATABASE.md) limits).
3. Add MockMvc tests to `ApiTests`.
4. If the browser calls it directly, CORS already covers `/api/**` for `ALLOWED_ORIGINS` (GET and POST only; extend `CorsConfig` for other methods).
5. If it needs rate limiting, extend `RateLimitFilter.shouldNotFilter`.
6. Frontend: add a Next route handler or client call, a new env var in `.env.example`, and document everything in [API](API.md) and [SETUP](SETUP.md).
7. `cd backend && mvn verify`.

## 9. Add a Next.js route handler
Create `src/app/api/<name>/route.ts`. Validate with Zod, rate-limit, return generic errors, read secrets from `process.env` (server-only names without `NEXT_PUBLIC_`). Read the route-handler docs in `node_modules/next/dist/docs/` first, since Next 16 caching rules (`cacheComponents`) affect dynamic behaviour.

## 10. Update SEO / metadata
- Defaults: `src/app/layout.tsx` (`metadata`, JSON-LD). Per project: `generateMetadata` in the project page. Domain: `NEXT_PUBLIC_SITE_URL`.
- OG image: `src/app/opengraph-image.tsx`. Sitemap: derives from `projects`.

## 11. Pull-request checklist
- [ ] `npx tsc --noEmit`, `npm run lint`, `npm run build` pass (and `mvn verify` if the backend changed)
- [ ] New CSS classes prefixed and appended; no collisions
- [ ] Theme variables only
- [ ] Reduced motion and 390px checked; keyboard path works
- [ ] No console errors on load
- [ ] No invented personal facts; no secrets
- [ ] Docs updated (`PRD` features, `DESIGN` tokens, `API`/`DATABASE` for backend, `SETUP` for env vars)
- [ ] Hero unchanged
