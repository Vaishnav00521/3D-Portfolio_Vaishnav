// Opens pages in headless Edge/Chrome and reports every Content-Security-Policy violation and script error.
//   node scripts/csp-check.mjs [baseUrl]        (default http://localhost:3012; localhost only)
// Needs Microsoft Edge or Chrome. Use a production build (npm run build && npx next start -p 3012).
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";

const base = (process.argv[2] ?? "http://localhost:3012").replace(/\/$/, "");
if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base)) {
  console.error("Only localhost is allowed.");
  process.exit(2);
}
const candidates = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
];
const browser = candidates.find(existsSync);
if (!browser) {
  console.error("No Edge or Chrome found.");
  process.exit(2);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9500 + Math.floor(Math.random() * 400);
const proc = spawn(browser, ["--headless=new", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--disable-extensions", `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP}/csp-${port}`, "about:blank"], { stdio: "ignore" });

let problems = 0;
try {
  let tab;
  for (let i = 0; i < 40 && !tab; i++) {
    await sleep(300);
    try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"); } catch {}
  }
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const pending = new Map();
  let issues = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result); pending.delete(d.id); return; }
    // /_vercel/insights only exists on Vercel hosting; locally it is a plain-text 404, which is not a policy problem.
    if (d.method === "Log.entryAdded" && /content security policy|refused to/i.test(d.params.entry.text) && !d.params.entry.text.includes("/_vercel/insights")) issues.push("CSP: " + d.params.entry.text.slice(0, 260));
    if (d.method === "Runtime.exceptionThrown") issues.push("EXC: " + (d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 200));
    if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") issues.push("console.error: " + d.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 200));
    if (d.method === "Network.loadingFailed" && !d.params.canceled && !String(d.params.errorText).includes("ERR_ABORTED")) issues.push("network failure: " + d.params.errorText + " " + (d.params.blockedReason ?? ""));
  };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (e) => (await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true })).result?.value;
  for (const d of ["Page", "Runtime", "Log", "Network"]) await send(`${d}.enable`);

  async function visit(path, label, width = 1280, height = 800) {
    issues = [];
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 700 });
    await send("Page.navigate", { url: base + path });
    for (let i = 0; i < 40; i++) { await sleep(500); if (await ev(`!!document.querySelector('.pl__skip')`)) break; if (path !== "/") break; }
    await ev(`document.querySelector('.pl__skip')?.click()`);
    await sleep(2500);
    // scroll the whole page so lazy sections, media and observers all run
    const h = await ev(`document.documentElement.scrollHeight`);
    for (let y = 0; y < h; y += 700) { await ev(`window.scrollTo(0, ${y})`); await sleep(120); }
    return h;
  }

  const results = [];
  async function finish(label, extra = "") {
    await sleep(600);
    const unique = [...new Set(issues)];
    if (unique.length) problems += unique.length;
    console.log(`${unique.length ? "FAIL" : "PASS"}  ${label}${extra ? "  " + extra : ""}`);
    for (const u of unique) console.log("      " + u);
  }

  await visit("/", "home");
  const hasCanvas = await ev(`!!document.querySelector('canvas')`);
  const headings = await ev(`document.querySelectorAll('h1,h2').length`);
  await finish("home (desktop)", `canvas=${hasCanvas} headings=${headings}`);

  // open a project panel, if the launcher exists
  await ev(`window.scrollTo(0,0)`);
  const opened = await ev(`(() => { const b = document.querySelector('button.card__open'); if (b) { b.scrollIntoView(); b.click(); return true } return false })()`);
  await sleep(1500);
  const dialog = await ev(`!!document.querySelector('[role="dialog"]')`);
  if (!opened || !dialog) problems++;
  await finish("project panel opened", `clicked=${opened} dialog=${dialog}`);

  // submit the contact form through the page itself: connect-src must allow /api/contact, and the response must be handled
  const submit = await ev(`(async () => { const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'CSP check', email: 'csp@example.com', message: 'hello from the csp check' }) }); return r.status })()`);
  if (![200, 429, 503].includes(submit)) problems++; // 429 = site-wide cap used up by earlier tests; still proves connect-src allowed the call
  await finish("contact fetch from the page", `status=${submit}`);

  // a script injected from a foreign origin must be BLOCKED by the policy (proves the policy is enforced)
  issues = [];
  await ev(`(() => { const s = document.createElement('script'); s.src = 'https://example.org/x.js'; document.head.appendChild(s); })()`);
  await sleep(1200);
  const blocked = issues.some((i) => i.startsWith("CSP"));
  console.log(`${blocked ? "PASS" : "FAIL"}  foreign script is blocked by CSP`);
  if (!blocked) problems++;

  for (const slug of ["atm-web3", "mindspark-ai", "traveloop"]) {
    await visit(`/projects/${slug}`, slug);
    await finish(`/projects/${slug}`);
  }
  await visit("/", "home-phone", 390, 844);
  await finish("home (390px phone)");
  ws.close();
} finally {
  proc.kill();
}
console.log(problems ? `\n${problems} problem(s)` : "\nNo CSP violations or script errors");
process.exitCode = problems ? 1 : 0;
