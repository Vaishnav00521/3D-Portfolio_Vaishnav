// Verifies the contact-form email setup end to end: node scripts/test-contact.mjs  (or: npm run contact:test)
// Reads RESEND_API_KEY and CONTACT_TO_EMAIL (and optionally CONTACT_FROM_EMAIL) from the environment or .env.local,
// sends one test email through Resend and explains the result. It never prints the key.
try { process.loadEnvFile(".env.local"); } catch { /* no .env.local: use the real environment */ }

const sheetUrl = process.env.SHEET_WEBHOOK_URL;
const sheetSecret = process.env.SHEET_WEBHOOK_SECRET;
const key = process.env.RESEND_API_KEY;
const to = process.env.CONTACT_TO_EMAIL;
const from = process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>";

let failed = false;

// Google Sheet channel (optional)
if (sheetUrl && sheetSecret) {
  const r = await fetch(sheetUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, redirect: "follow", signal: AbortSignal.timeout(15000),
    body: JSON.stringify({ secret: sheetSecret, name: "Test (contact:test)", email: "test@example.com", message: "Test row from npm run contact:test" }) }).catch((e) => ({ ok: false, error: e.message }));
  const out = r.json ? await r.json().catch(() => null) : null;
  if (r.ok && out?.ok) console.log("OK: a test row was added to your Google Sheet (tab \"Messages\"). You can delete it.");
  else { failed = true; console.error(`FAILED (Google Sheet): ${out?.error === "unauthorized" ? "the secret does not match the script's SECRET property." : "check SHEET_WEBHOOK_URL (it must be the deployed Web app URL ending in /exec, access set to Anyone)."}`); }
} else console.log("Skipped: Google Sheet (SHEET_WEBHOOK_URL / SHEET_WEBHOOK_SECRET not set).");

if (!key || !to) {
  console.error("Skipped: email (set RESEND_API_KEY and CONTACT_TO_EMAIL in .env.local). See docs/SETUP.md section 3.1.");
  process.exit(failed || !(sheetUrl && sheetSecret) ? 1 : 0);
}

const res = await fetch("https://api.resend.com/emails", {
  method: "POST",
  headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
  body: JSON.stringify({ from, to: [to], subject: "Portfolio contact form: test", text: `This is a test from npm run contact:test.\nSent ${new Date().toISOString()}.\nIf you can read this, the contact form can reach your inbox.` }),
  signal: AbortSignal.timeout(10000),
}).catch((e) => { console.error("Could not reach Resend:", e.message); process.exit(1); });

const body = await res.json().catch(() => ({}));
if (res.ok) {
  console.log("OK: test email accepted by Resend. Check the inbox (and spam) of the CONTACT_TO_EMAIL address.");
  process.exitCode = failed ? 1 : 0; // let Node exit on its own (calling process.exit right after fetch trips a libuv assertion on Windows)
} else {
const hint = {
  401: "The API key is invalid or revoked. Create a new key (Sending access) and update RESEND_API_KEY.",
  403: "Not allowed. With the default test sender you can only send to the address the Resend account was created with: make CONTACT_TO_EMAIL equal to that address, or verify a domain and set CONTACT_FROM_EMAIL.",
  422: "The request was rejected: check CONTACT_TO_EMAIL and CONTACT_FROM_EMAIL formats.",
  429: "Rate limited by Resend. Wait a moment and try again.",
}[res.status] ?? "Unexpected response from Resend.";
console.error(`FAILED (${res.status}${body.name ? ", " + body.name : ""}): ${hint}`);
process.exitCode = 1;
}
