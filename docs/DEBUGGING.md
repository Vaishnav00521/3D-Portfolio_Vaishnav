# Debugging Guide

Known gotchas, symptoms → causes → fixes, and diagnostic recipes for this codebase. Most entries come from problems that actually happened while building it.
**Related:** [TESTING](TESTING.md) · [SETUP](SETUP.md) · [IMPLEMENTATION](IMPLEMENTATION.md)

---

## 1. Quick triage

| Step | Command / action |
|---|---|
| 1 | `npx tsc --noEmit`: type errors |
| 2 | `npm run lint`: hook and JSX rule violations |
| 3 | `npm run build`: static-generation errors, route table |
| 4 | Browser console on `http://localhost:3000` (not `127.0.0.1`) |
| 5 | Network tab: `/api/contact`, `NEXT_PUBLIC_API_URL` calls, `/_next/…` 4xx |
| 6 | `html[data-ready]`, `html[data-room]` attributes in Elements |

## 2. Symptom table

### Page loads but nothing is interactive / the intro never ends
| Likely cause | Check / fix |
|---|---|
| Hydration failed because dev resources were blocked for the origin | Open `http://localhost:3000`. Another host or IP is blocked by Next 16 unless listed in `allowedDevOrigins` (`next.config.ts` has `127.0.0.1`). Look for blocked `/_next/webpack-hmr` / `/_next/hmr` requests |
| Preloader stuck | It has a 7 s failsafe and `try/catch`. If it truly never ends, check the console for an exception before `finish()`; `html.dataset.ready` should become `"1"` |
| JS disabled | `<noscript>` hides the preloader and un-hides reveals |
| Stale dev build | Stop dev server, delete `.next/dev`, restart |

### The intro does not appear
By design it plays on every **full load** of the plain URL. A client-side route change (for example project page → home via a `Link`) does not remount it. Hard-refresh to see it again. There is no session memory and no `?intro` flag (removed deliberately).

### Every heading or text block is invisible
Almost certainly a **global CSS class collision**. `.rt` is the RevealText class; a component that reused `.rt` hid all headings. Search `globals.css` for any duplicate or generic class name you just added, rename with a unique prefix (see [AGENTS.md](../AGENTS.md)).

### A section's content stays hidden until I scroll back/forth
Reveals depend on `IntersectionObserver` flipping `.is-in`. Inside the project panel the observer root is the panel scroller; `DetailLauncher` runs a 300 ms safety interval that reveals visible-but-hidden blocks. In headless browsers IO only fires when frames render (see §4).

### Pinned Loadout doesn't pin (scrolls away) or the page scrolls sideways
`<main>` must use `overflow-x: clip` (not `hidden`); `hidden` creates a scroll container and breaks `position: sticky`. Also check no ancestor of `.ld__pin` sets `overflow`, `transform` or `contain`.

### A panel opens as a thin strip
During the case-file gate the content is not mounted, so the sheet would collapse. `.panel__sheet.is-gated` gives it a fixed height; keep that rule if you edit the panel CSS.

### Hero text sits in the wrong place / hero colours change between rooms
The hero is pinned to the emerald token set by `.hero { … }`. If you changed token names, update that block. The giant name is deliberately behind the portrait.

### Room colours don't cross-fade (instant switch)
`@property` registrations must exist for each token (top of `globals.css`) and `html { transition: --bg-deep 1200ms … }` must list it. A new token needs both. Reduced motion disables the transition on purpose.

### Smooth scroll stuck / page won't scroll
- Lenis is stopped until `preloader:done`. If the event never fires, scroll stays locked (see failsafe).
- A panel pauses Lenis with `scroll:lock`; `DetailLauncher`'s cleanup must emit `scroll:unlock`. If you add another overlay, do the same and restore `document.body.style.overflow`.
- Content that must scroll natively inside the page needs `data-lenis-prevent`.

### Anchor links do nothing
`SmoothScroll` intercepts same-origin, same-path `#hash` clicks and looks up `document.getElementById(hash)`. Check the section `id` matches the link (`/#experience` → `id="experience"`) and the link is rendered as an `<a>`.

### Nav overflows or the name wraps
Seven links need the compaction rule at 768-1199px (end of the nav block in `globals.css`). Adding links: re-check widths at 768, 1024, 1199.

### Contact form always says "Something went wrong"
| Check | Meaning |
|---|---|
| Network tab: `/api/contact` status | 400 invalid input; 403 cross-site Origin; 413 body over 10 KB; 415 not JSON; 429 rate limit (5 per 10 min per visitor, 60 per hour site-wide); 502 every delivery channel failed |
| 503 "Not configured" | Production with neither `RESEND_API_KEY` + `CONTACT_TO_EMAIL` nor `API_URL` set |
| 502 "Delivery failed" | Every channel failed: invalid or revoked Resend key, recipient not allowed for the test sender (account email must equal `CONTACT_TO_EMAIL`), backend down or returning non-2xx, timeout |

### Messages do not appear in the Google Sheet
Run `npm run contact:test`. "secret does not match" means `SHEET_WEBHOOK_SECRET` differs from the script property `SECRET`. Otherwise check the URL is the deployed Web app (ends in `/exec`), access is **Anyone**, and that you redeployed a **new version** after editing the script.

### Contact form says "sent" but no email arrives
First run `npm run contact:test`: it reproduces the send with your settings and names the problem.
- Development with nothing configured: the route succeeds and only logs (by design). Set `RESEND_API_KEY` and `CONTACT_TO_EMAIL` in `.env.local` and restart.
- Check the spam folder; the first message from a new sender is often filtered.
- With the default test sender, `CONTACT_TO_EMAIL` must be the address the Resend account was created with.
- The honeypot `website` field being filled (browser autofill) returns success without sending.

### Visit counter doesn't show
`NEXT_PUBLIC_API_URL` missing (baked at build time: restart/rebuild), CORS blocking (`ALLOWED_ORIGINS` must include the site's origin exactly, scheme and port), or the API is down. The component swallows errors silently; look at the Network tab.

### CORS error in the console
`ALLOWED_ORIGINS` on the backend must list the exact origin (`https://example.com`, no trailing slash or path). Methods allowed: GET, POST.

### Backend won't start / tests fail
| Symptom | Fix |
|---|---|
| Java version error | Use JDK 21 |
| Port in use | Set `PORT` |
| DB connection error in production | `DB_URL` must be a JDBC URL; check SSL and credentials; unset to fall back to H2 |
| Mail errors in logs | Expected if SMTP is misconfigured; messages are still stored. Leave `MAIL_HOST` empty to disable |
| Test fails with 429 | The rate limiter state is per context; avoid sending more than 5 contact POSTs in one test context |

### Build errors
| Error | Fix |
|---|---|
| ESLint `react-hooks/set-state-in-effect` | Don't set state synchronously in an effect; use a `setTimeout(…, 0)`, derive state, or move logic to an event handler |
| `react/jsx-no-comment-textnodes` | Write `{"//"}` instead of `//` in JSX text |
| Next API errors after copying older examples | Next 16 changes; `params` is a Promise; read `node_modules/next/dist/docs/` |
| Type error for CSS variables in `style` | Cast: `{ "--i": i } as React.CSSProperties` |
| Missing env at build | `NEXT_PUBLIC_*` undefined → code paths fall back (counter hidden); check `siteUrl` for sitemap/OG |

### Hero 3D background is blank or slow
- Hidden tab / off-screen / reduced motion pauses it (`ready && visible && !document.hidden && !reduced`).
- Software WebGL (VMs, headless) can block the main thread for seconds. Test on real GPU hardware.
- It starts only after `preloader:done`.

### Resume PDF script fails
`npm run resume` needs Microsoft Edge or Chrome installed, and a Node version that can import a `.ts` file natively (Node 24 used). `resume.ts` must stay import-free. If the page count changes, adjust font size/margins in `scripts/build-resume.mjs`.

### Images missing or layout jumps
`next/image` with `fill` needs a sized parent (the cover frame provides it). Files must exist in `public/projects/`. Check `cover` path spelling.

### `next build` while `next dev` is running
Safe: dev writes to `.next/dev`, production to `.next`. If you still see odd state, stop dev, remove `.next`, rebuild.

## 3. Debugging techniques

### 3.1 Inspect the colour room and hand-off state
```js
document.documentElement.dataset.room   // emerald | sapphire | espresso | oxblood | aubergine | ivory
document.documentElement.dataset.ready  // "1" after the intro hands over
getComputedStyle(document.documentElement).getPropertyValue("--accent")
```

### 3.2 Watch scroll-driven variables
```js
document.querySelector(".xp")?.style.getPropertyValue("--xp")      // experience line 0-1
document.getElementById("loadout")?.style.getPropertyValue("--k")  // loadout progress 0-1
document.documentElement.style.getPropertyValue("--p")             // page progress 0-1
document.querySelector(".prow")?.style.getPropertyValue("--p")     // row parallax -1..1
```

### 3.3 Force reveals (to look at layout, not timing)
```js
document.querySelectorAll(".fu,.rt").forEach(e => e.classList.add("is-in"));
```

### 3.4 Skip or replay the intro
Press **Esc**/**Enter**, or call the skip button: `document.querySelector(".pl__skip")?.click()`. To replay, reload the page.

### 3.5 Emulate conditions in DevTools
- Rendering → *Emulate CSS media feature prefers-reduced-motion*
- Device toolbar: 390×844, 768×1024
- Rendering → *Emulate CSS media feature hover/pointer* to test touch vs mouse paths
- Network → *Offline* / block `NEXT_PUBLIC_API_URL` to test the counter and contact error paths

### 3.6 Headless-browser quirks (testing)
- IntersectionObserver callbacks and CSS animations advance only when frames render. Keep screenshots/pulses running, or finish animations: `document.getAnimations().forEach(a => a.finish())`.
- Software WebGL stalls the main thread; add generous waits.
- Test on `localhost`; never kill the developer's server on 3000; use another port for your own.

### 3.7 Backend
```bash
curl -i http://localhost:8080/actuator/health
curl -i -X POST http://localhost:8080/api/contact -H "Content-Type: application/json" -d '{"name":"A","email":"a@b.co","message":"hello there"}'
```
Raise logging temporarily with `LOGGING_LEVEL_DEV_VAISHNAV_PORTFOLIO=DEBUG`. Mail problems appear as `Could not send notification email` warnings. For database inspection see [DATABASE §6](DATABASE.md#6-handy-operations).

### 3.8 Isolate CSS issues
1. Toggle the suspect block in devtools (Sources → `globals.css`) or comment it out.
2. Search for the class name across the file; duplicates are the usual cause.
3. Remember global specificity: later rules win when specificity ties (a media-query rule placed **before** its base rule is overridden by the base rule).

## 4. Logging and observability
- Frontend: browser console only; no remote logging.
- Next route: logs the sender's name when `API_URL` is missing; otherwise silent.
- Backend: Spring default logging; mail failures at WARN; `GET /actuator/health` for liveness.
- Analytics: Vercel dashboard (page views), if deployed there.

## 5. Escalation path
1. Reproduce at 390px and 1440px, with and without reduced motion.
2. Capture console + network output and the room/ready attributes.
3. Bisect with the last passing `tsc/lint/build`; for CSS, bisect by block.
4. If it concerns a deliberate behaviour (intro always plays, hero name behind portrait, resume not LaTeX), check [PRD](PRD.md) and [AGENTS](../AGENTS.md) before "fixing" it.

## 6. Known open issues
| Issue | Status |
|---|---|
| Hero name partly hidden behind the portrait | Intentional layout; an X-ray lens fix was tried and removed on request |
| `profile.location` Dhule vs Vadodara elsewhere | Needs owner confirmation |
| Experience details (title, dates, bullets, tech) | Awaiting the owner's input |
| In-memory rate limiters | Per instance only |
