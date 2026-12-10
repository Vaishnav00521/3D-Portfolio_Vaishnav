# Setup

Everything needed to run, build and deploy the portfolio and its backend.
**Related:** [README](../README.md) · [ARCHITECTURE §5-6](ARCHITECTURE.md#5-build-ci-and-deployment) · [DEBUGGING](DEBUGGING.md)

---

## 1. Prerequisites

| Tool | Version | Needed for |
|---|---|---|
| Node.js | **22** (CI uses 22; Node 24+ is required only for `npm run resume`, which loads a `.ts` file natively) | Frontend |
| npm | bundled with Node | Frontend |
| Java JDK | **21** (Temurin recommended) | Backend |
| Maven | 3.9+ | Backend (`mvn`) |
| Microsoft Edge or Google Chrome | any recent | `npm run resume` (headless print to PDF) and manual QA |
| Docker | optional | Building the backend image locally |
| Azure CLI | optional | Backend deployment |

The frontend alone is enough to work on the site.

## 2. Install and run the frontend

```bash
git clone <repo-url>
cd Vaishnav-Portfolio
npm install
npm run dev
```
Open **`http://localhost:3000`** (use `localhost`, not `127.0.0.1`, unless you rely on the `allowedDevOrigins` entry; see [DEBUGGING](DEBUGGING.md)).

The intro ("AGENT 005 // LOADING") plays on every load; press **Esc** or **Enter**, or click *Skip intro*, to jump in.

### Environment file
Create `.env.local` in the repo root (gitignored; `.env.example` is the committed template):

```bash
# Public site URL (SEO, sitemap, Open Graph, JSON-LD)
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Spring Boot API
API_URL=http://localhost:8080            # server only: used by /api/contact
NEXT_PUBLIC_API_URL=http://localhost:8080 # browser: used by the visit counter

# Contact form -> your inbox (server-only). See section 3.1.
RESEND_API_KEY=re_...
CONTACT_TO_EMAIL=<the address that should receive messages>
```

| Variable | If missing |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Defaults to `http://localhost:3000` (set the real domain for production) |
| `SHEET_WEBHOOK_URL` + `SHEET_WEBHOOK_SECRET` | No Google Sheet copy (optional) |
| `RESEND_API_KEY` + `CONTACT_TO_EMAIL` | No email delivery. In development the contact route logs only the sender's name and succeeds; **in production it answers 503** so the visitor is told to email directly |
| `CONTACT_FROM_EMAIL` | Defaults to Resend's test sender `Portfolio <onboarding@resend.dev>` |
| `API_URL` | No database copy of messages |
| `NEXT_PUBLIC_API_URL` | The visit counter is not rendered |

`NEXT_PUBLIC_*` values are baked into the client bundle at build time; restart the dev server or rebuild after changing them.

## 3.1 Receive contact messages in your inbox (recommended)
1. Create a free account at https://resend.com **using the same email address that should receive the messages**. (Resend's built-in test sender can only deliver to the account owner's own address, which is exactly this use.)
2. Create an **API key with "Sending access"** only.
3. Set on your host (and in `.env.local` for local testing): `RESEND_API_KEY=<key>` and `CONTACT_TO_EMAIL=<your address>`. Server-only; never prefix with `NEXT_PUBLIC_`; never commit.
4. **Verify with one command:** `npm run contact:test` (reads `.env.local`) sends a test email and tells you exactly what is wrong if it fails (bad key, wrong recipient for the test sender, rate limit). It never prints the key.
5. Redeploy / restart the site, submit the form once; the message arrives with *Reply-To* set to the visitor, so Reply answers them. Check spam the first time and mark it "not spam".

Permanence: the key does not expire; the setup is one-time. If delivery ever fails, the route retries once for temporary errors and logs the provider's status and error name (never message text), and the form shows the visitor a prefilled "send by email instead" link, so no message is lost.
6. Optional: verify your own domain in Resend and set `CONTACT_FROM_EMAIL=Portfolio <contact@your-domain>` for a branded sender.

Do not also set `MAIL_HOST`/`NOTIFY_TO` on the backend, or each message will be emailed twice.

## 3.2 Keep every message in a Google Sheet (second place, recommended)
Your inbox is place one. A Google Sheet is a second, searchable record that downloads as Excel (File > Download > .xlsx) at any time. (A website cannot write into a local Excel or Word file; a Google Sheet is the practical equivalent.)

1. Create a Google Sheet (any name) in your Google account.
2. **Extensions > Apps Script.** Delete the sample code, paste the contents of `scripts/google-sheet-webhook.gs`, save.
3. **Project Settings (gear) > Script properties > Add script property:** name `SECRET`, value a long random string (for example 40 random characters). Keep a copy.
4. **Deploy > New deployment > type Web app.** *Execute as:* **Me**. *Who has access:* **Anyone**. Deploy, approve the permissions, and copy the **Web app URL** (ends in `/exec`).
5. Add to `.env.local` and to your hosting provider (server-only, never committed):
   ```
   SHEET_WEBHOOK_URL=<the Web app URL>
   SHEET_WEBHOOK_SECRET=<the same random string as SECRET>
   ```
6. Run `npm run contact:test`: it adds one test row (tab **Messages**) and reports success. Delete the test row.

The script carries an `@OnlyCurrentDoc` line, so Google asks permission only for this one spreadsheet, not all of them. Google will still show "Google hasn't verified this app" because it is your own unpublished script: choose *Advanced > Go to ... (unsafe) > Allow*.

Each message becomes a row: *Received (UTC), Name, Email, Message*. Cells are plain text, so a message starting with `=` can never run as a formula. Anyone with the web app URL still needs the secret to add a row. If you change the script, redeploy via *Deploy > Manage deployments > Edit > New version*.

A Google Form is an alternative, but its submit address is unofficial and can change; the Apps Script route above is official and checks a secret.

## 3. Run the backend (optional)

```bash
cd backend
mvn spring-boot:run          # http://localhost:8080, in-memory H2
```

Smoke test:
```bash
curl http://localhost:8080/actuator/health          # {"status":"UP"}
curl -X POST http://localhost:8080/api/stats/visit  # {"visits":1}
```
With the backend running and `.env.local` pointing at it, submit the contact form and a row appears in `contact_messages` (H2 in memory; see [DATABASE](DATABASE.md)). The footer shows "· N visits".

### Backend environment variables
| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `8080` | HTTP port |
| `DB_URL` | `jdbc:h2:mem:portfolio` | JDBC URL (PostgreSQL in production) |
| `DB_USER` | `sa` | DB user |
| `DB_PASSWORD` | *(empty)* | DB password |
| `ALLOWED_ORIGINS` | `http://localhost:3000` | CORS origins (comma separated). Include the production site origin |
| `MAIL_HOST` | *(empty)* | SMTP host; empty disables email |
| `MAIL_PORT` | `587` | SMTP port (STARTTLS and auth are enabled) |
| `MAIL_USER`, `MAIL_PASSWORD` | *(empty)* | SMTP credentials |
| `NOTIFY_TO` | *(empty)* | Address that receives a notification per message |
| `API_SHARED_SECRET` | *(empty)* | Key the frontend sends as `X-Portfolio-Key`. Empty = no gate (local only); required, 24+ characters, in the `prod` profile |
| `TRUSTED_PROXIES` | private ranges | Regex of proxy addresses whose `X-Forwarded-For` is believed |
| `SPRING_PROFILES_ACTIVE` | *(none)*; `prod` in the Docker image | Use `dev` to run the container locally with the in-memory database |

Email is sent only when both `MAIL_HOST` and `NOTIFY_TO` are non-empty.

## 4. Day-to-day commands

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server with HMR |
| `npx tsc --noEmit` | Type-check the whole project |
| `npm run lint` | ESLint |
| `npm run build` | Production build (output `.next`; the dev server uses `.next/dev`, so both can run together) |
| `npm start` | Serve the production build on port 3000 (`-p 3010` for another port) |
| `npm run resume` | Rebuild `public/resume.pdf` |
| `npm run contact:test` | Send a test email (Resend) and a test row (Google Sheet) and diagnose failures |
| `cd backend && mvn verify` | Compile and run backend tests |
| `cd backend && mvn spring-boot:run` | Run the API |

**Definition of done** for any change: `tsc`, `lint` and `build` pass.

## 5. Updating content
Edit files in `src/data/` (see [PRD §6](PRD.md#6-content-model-what-the-owner-edits)). Typical tasks:

| Task | File |
|---|---|
| Change name, links, summary, education | `profile.ts` |
| Add or edit skills | `skills.ts` |
| Add experience | `experience.ts` |
| Add or edit a project | `projects.ts` + a detail module (see [FEATURE_DEVELOPMENT §3](FEATURE_DEVELOPMENT.md#3-add-a-project)) |
| Add a certification | `certifications.ts` |
| Update the resume | `resume.ts`, then `npm run resume` |

## 6. Production build and local preview
```bash
npm run build
npm start -- -p 3010      # preview the production build without touching a dev server on 3000
```
A successful build lists `/` (static), `/projects/[slug]` (partial prerender, one entry per project), `/api/contact` (dynamic), `/opengraph-image`, `/robots.txt`, `/sitemap.xml`.

## 7. Deploying

### 7.1 Frontend
Deploy to any Next.js-capable host (the project is set up for Vercel-style hosting and includes `@vercel/analytics`). Configure environment variables on the host:

```
NEXT_PUBLIC_SITE_URL=https://<your-domain>   # required: the production build fails without it
API_URL=https://<your-api>
NEXT_PUBLIC_API_URL=https://<your-api>
API_SHARED_SECRET=<same value as on the API>
TRUSTED_PROXY_HOPS=1                          # proxies in front of the app (Vercel/Netlify/Azure: 1)
```
Generate the shared secret with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
Build command `npm run build`; Node 22.

### 7.2 Backend: Azure Container Apps
1. Create a resource group, an **Azure Container Registry** and a **Container App** (external ingress, target port **8080**).
2. Set container-app environment variables/secrets: `DB_URL`, `DB_USER`, `DB_PASSWORD` (PostgreSQL, for example Supabase), `ALLOWED_ORIGINS=https://<your-domain>`, `API_SHARED_SECRET` (24+ characters, same as the frontend host). The image runs the `prod` profile, which refuses to start without a non-H2 `DB_URL`, the secret and a non-localhost origin. and optionally `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASSWORD`, `NOTIFY_TO`.
3. In Azure create an Entra app registration with a **federated credential** for this repository (branch `main`) and give it permission to push to the registry and update the container app. In the GitHub repo add **secrets** `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID` (no password is stored) and `ACR_NAME`, and **variables** `AZURE_RG` and `CONTAINER_APP`.
4. Push a change under `backend/**` to `main`, or run **Deploy backend** manually. Until the repo variables `CONTAINER_APP` and `AZURE_RG` exist, the workflow is skipped instead of failing. The workflow builds `portfolio-api:<sha>` with `az acr build` and updates the container app image.
5. Verify: `https://<api>/actuator/health` returns `{"status":"UP"}`.
6. Set `API_URL` and `NEXT_PUBLIC_API_URL` on the frontend host to the API URL and redeploy the frontend.

Local image build for a smoke test:
```bash
cd backend
docker build -t portfolio-api .
docker run --rm -p 8080:8080 portfolio-api
```


### 7.3 Backend: Render free plan (permanent alternative to Azure)
Azure for Students credit expires; Render's free web service does not. `render.yaml` at the repo root is a Blueprint for it.
1. **Database.** Create a free PostgreSQL project at Supabase (region Mumbai or Singapore) and note the **Session pooler** host and user (`postgres.<ref>`). Do not use the direct connection (IPv6 only).
2. **Service.** Render: **New > Blueprint**, pick this repository, and enter the five values it asks for (`DB_URL`, `DB_USER`, `DB_PASSWORD`, `API_SHARED_SECRET`, `ALLOWED_ORIGINS`). Wait for `/actuator/health` to answer `{"status":"UP"}`.
3. **Domain (optional).** Render > service > Settings > Custom Domains > add `api.<your-domain>`, then add the CNAME record Render shows in your DNS provider. Remove any existing A/AAAA record for the `api` name first, or the certificate stays pending.
4. **Vercel.** Set `API_URL` and `NEXT_PUBLIC_API_URL` to the API address, `API_SHARED_SECRET` to the same value as in Render, `TRUSTED_PROXY_HOPS=1`, then redeploy (the `NEXT_PUBLIC_` value is baked in at build time and the CSP `connect-src` is built from it). If the site gets its own domain, also set `NEXT_PUBLIC_SITE_URL` and add that origin to the API's `ALLOWED_ORIGINS` (comma separated; `www` and the bare domain are different origins).
5. **Keep it awake.** The free plan sleeps after 15 minutes without inbound traffic and takes about a minute to wake. A service cannot ping itself, so use an external scheduler that requests `GET /api/stats` every 5 minutes: a Cloudflare Worker with a cron trigger (below) and/or UptimeRobot. That endpoint does not change the visit counter, is not rate limited, and reads the database, which also stops a free Supabase project pausing after 7 idle days.
6. **Limits.** 750 free instance hours per month are shared by the whole Render workspace, so one always-on service fits (about 744 h) and a second free service would not. Render may also restart a free service at any time, so the first request after a restart can be slow; the contact form does not depend on the API.
7. **Memory.** In a local test under a 512 MB cap the API used about 195 MB with the `JAVA_TOOL_OPTIONS` in `render.yaml` (about 245 MB without) and started in 26 s at half a CPU; Render's free plan has less CPU, so start-up is slower there.

Cloudflare Worker keep-alive (dashboard: Workers & Pages > Create > Hello World > Edit code; then Settings > Triggers > Cron `*/5 * * * *`; Settings > Variables: `TARGET=https://api.<your-domain>/api/stats`):
```js
export default {
  // Runs on the cron schedule: ping the API and log the HTTP status (visible under the Worker's Observability tab).
  async scheduled(event, env, ctx) {
    ctx.waitUntil(ping(env));
  },
  // Answers the dashboard preview and stray visits to the workers.dev address, so the log is not full of "no fetch() handler" errors.
  async fetch() {
    return new Response("portfolio keep-alive worker", { status: 200 });
  },
};

async function ping(env) {
  const res = await fetch(env.TARGET, { headers: { "User-Agent": "portfolio-keepalive" } });
  console.log("keepalive", res.status);
}
```
### 7.3 Rate limiting behind a proxy
The backend reads the first `X-Forwarded-For` address; Azure Container Apps ingress and Vercel set it. If you add another proxy in front, ensure it preserves the header, otherwise all visitors share one rate-limit bucket.

## 8. CI
`.github/workflows/ci.yml` runs on pushes to `main` and every pull request:
- `frontend`: Node 22 → `npm ci` → `npm run lint` → `npm run build`
- `backend`: Temurin 21 → `mvn -B verify`

Note: CI does not run `tsc --noEmit` separately; `next build` type-checks.

## 9. Checklist for a fresh machine
- [ ] `node -v` ≥ 22, `java -version` = 21, `mvn -v` works
- [ ] `npm install` finished without errors
- [ ] `.env.local` created
- [ ] `npm run dev` → `http://localhost:3000` shows the intro and the hero
- [ ] (optional) backend up; contact form returns "Message sent. Thank you."
- [ ] `npx tsc --noEmit && npm run lint && npm run build` all pass
