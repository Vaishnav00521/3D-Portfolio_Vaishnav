// Builds public/resume.pdf from src/data/resume.ts.
//   node scripts/build-resume.mjs
// The layout reproduces the original resume: centred name, navy role line, contact line with links, a heavy
// rule, then bold SUMMARY / SKILLS / PROJECT / CERTIFICATION / EDUCATION headings with a thin rule under each,
// justified Arial text, and a bold skills table. The PDF is printed by Microsoft Edge (or Chrome) in headless mode.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { resume: r } = await import(pathToFileURL(join(root, "src/data/resume.ts")).href);

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");

const project = (p) => `
  <div class="proj">
    <p class="proj__t"><b>${esc(p.title)}</b>${p.subtitle ? " " + esc(p.subtitle) : ""}</p>
    <ul>${p.bullets.map((b) => `<li>${rich(b)}</li>`).join("")}</ul>
  </div>`;

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(r.name)} - Resume</title>
<style>
  @page { size: A4; margin: 10mm 12.5mm 10mm; }
  * { box-sizing: border-box; }
  html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { margin: 0; font-family: Arial, "Liberation Sans", Helvetica, sans-serif; font-size: 10pt; line-height: 1.15; color: #000; }
  header { text-align: center; padding-bottom: 7pt; margin-bottom: 9pt; border-bottom: 1.6pt solid #000; }
  header h1 { margin: 0; font-size: 24pt; line-height: 1.1; font-weight: 700; letter-spacing: 0; }
  header .role { margin: 4pt 0 0; font-size: 14.4pt; font-weight: 700; color: #002060; }
  header .contact { margin: 4pt 0 0; font-size: 9.4pt; color: #1d1d1d; }
  header .contact a { color: #0563c1; text-decoration: underline; }
  h2 { margin: 9pt 0 0; font-size: 11pt; font-weight: 700; line-height: 1.2; letter-spacing: 0; border-bottom: 0.9pt solid #000; padding-bottom: 0.5pt; }
  h2 { break-after: avoid; }
  h2 + * { margin-top: 1.5pt; }
  .edu { break-inside: avoid; }
  p { margin: 0; text-align: justify; }
  header p { text-align: center; }
  .skills { width: 100%; border-collapse: collapse; font-weight: 700; }
  .skills td { padding: 0; vertical-align: top; }
  .skills td:first-child { width: 31.5%; }
  .skills td:nth-child(2) { width: 3.5%; }
  .skills .sub { font-weight: 700; border-bottom: 0.9pt solid #000; padding-bottom: 0.5pt; }
  .proj { margin-top: 6.5pt; break-inside: avoid; }
  .proj:first-of-type { margin-top: 1pt; }
  .proj__t { text-align: left; break-after: avoid; }
  ul { margin: 0; padding: 0 0 0 28pt; }
  li { text-align: justify; padding-left: 0; break-inside: avoid; }
  li::marker { font-size: 8pt; }
  .cert { margin: 0; padding: 0; list-style: none; color: #222; }
  .cert li { text-align: left; line-height: 1.22; }
  .edu { padding-left: 14pt; }
  .edu p { text-align: left; }
</style></head><body>
<header>
  <h1>${esc(r.name)}</h1>
  <p class="role">${esc(r.role)}</p>
  <p class="contact">${esc(r.phone)} | <a href="mailto:${esc(r.email)}">E-Mail</a> | <a href="${esc(r.linkedin)}">LinkedIn</a> | <a href="${esc(r.github)}">GitHub</a> | ${esc(r.location)}</p>
</header>

<h2>SUMMARY</h2>
<p>${rich(r.summary)}</p>

<h2 style="border-bottom:0">SKILLS</h2>
<table class="skills">
  <tr><td colspan="3" class="sub">Technical Skills :-</td></tr>
  ${r.skills.map(([k, v]) => `<tr><td>${esc(k)}</td><td>:</td><td>${esc(v)}</td></tr>`).join("\n  ")}
</table>

<h2>PROJECT</h2>
${r.projects.map(project).join("")}

<h2>CERTIFICATION</h2>
<ul class="cert">${r.certifications.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>

<h2>EDUCATION</h2>
<div class="edu"><p><b>${esc(r.education.degree)}</b></p><p>${esc(r.education.school)}</p><p><i>${esc(r.education.graduation)}</i></p></div>
</body></html>`;

const browsers = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
];
const browser = browsers.find(existsSync);
if (!browser) throw new Error("Microsoft Edge or Google Chrome is needed to print the PDF.");

const dir = mkdtempSync(join(tmpdir(), "resume-"));
const page = join(dir, "resume.html");
writeFileSync(page, html);
mkdirSync(join(root, "public"), { recursive: true });
const out = join(root, "public", "resume.pdf");

execFileSync(browser, [
  "--headless=new", "--disable-gpu", "--no-pdf-header-footer", `--user-data-dir=${join(dir, "profile")}`,
  `--print-to-pdf=${out}`, pathToFileURL(page).href,
], { stdio: "ignore", timeout: 60000 });

console.log("Wrote", out);
