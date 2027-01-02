import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { email, experience, github, profile, skills, work } from "../src/data/portfolio.ts";

const root = new URL("../", import.meta.url);
const escape = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");

function link(address, label) {
  const url = new URL(address, profile.portfolio);
  if (!["https:", "mailto:"].includes(url.protocol)) throw Error("Unsupported résumé link");
  return `<a href="${escape(url.href)}">${escape(label)}</a>`;
}

function bullets(lines) {
  // Native list markers are drawn as shapes in Chromium's PDF output.
  return `<ul>${lines.map(line => `<li>• ${escape(line)}</li>`).join("")}</ul>`;
}

const contacts = [
  link("mailto:" + email, email),
  link(github, new URL(github).host + new URL(github).pathname),
  link(profile.portfolio, "Portfolio"),
];
if (profile.linkedin) contacts.push(link(profile.linkedin, profile.linkedin));

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>${escape(profile.name)} — ${escape(profile.role)}</title>
<style>
@page {size:A4; margin:15mm}
* {box-sizing:border-box;margin:0;padding:0}
body {font:9.5pt/1.38 "Segoe UI",Arial,sans-serif;color:#111827;letter-spacing:-.01em;print-color-adjust:exact}
h1 {font-size:21pt;line-height:1.12;letter-spacing:-.035em}
header {font-size:9.5pt;color:#4B5563;break-inside:avoid}
h1, strong {color:#111827}
header p {margin-top:2pt}
nav {margin-top:3pt}
a,h2 {color:#115E67}
a {text-decoration:underline;text-underline-offset:1.5pt;text-decoration-thickness:.45pt}
h2 {font-size:9.8pt;letter-spacing:.04em;text-transform:uppercase;border-bottom:.8pt solid #E5E7EB;
    margin:10pt 0 4pt;padding-bottom:2pt}
h3 {font-size:10.2pt;line-height:1.32}
h3.experience {display:flex;align-items:baseline;justify-content:space-between;gap:8pt}
h3>a:first-child {color:#111827;text-decoration:none}
h3 span {font-size:9.3pt;font-weight:500;white-space:nowrap;color:#4B5563}
article+article {margin-top:6pt}
ul {list-style:none}
li {padding-left:9pt;text-indent:-9pt}
.meta {color:#4B5563}
h3 span a {font-weight:600}
p+p {margin-top:1pt}
</style></head>
<body>
<header>
  <h1>${escape(profile.name)}</h1>
  <p><strong>${escape(profile.role)}</strong> · ${escape(profile.location)} (Remote-friendly)</p>
  <nav>${contacts.join(" · ")}</nav>
</header>
<h2>Summary</h2>
<p>${escape(profile.summary)}</p>
<h2>Experience &amp; Open Source</h2>
${experience.map(item => `<article>
  <h3 class="experience">${link(item.url,item.title)}<span>${escape(item.date)}</span></h3>
  ${bullets([item.impact])}
</article>`).join("")}
<h2>Selected Projects</h2>
${work.map(item => `<article>
  <h3>${escape(item.title)} · ${escape(item.role)} <span>· ${escape(item.year)} · ${link(item.url,"Live site")}${item.source ? " · "+link(item.source,"Source") : ""}</span></h3>
  <div class="meta">${escape(item.stack.join(", "))}</div>
  ${bullets(item.highlights)}
</article>`).join("")}
<h2>Technical Skills</h2>
${Object.entries(skills).map(([group,items]) => `<p><strong>${escape(group)}</strong> · ${escape(items.join(", "))}</p>`).join("")}
<h2>Education &amp; Recognition</h2>
<p><strong>${escape(profile.degree)}</strong> — ${escape(profile.university)}</p>
<p><strong>${escape(profile.award)}</strong> · ${escape(profile.awardDate)}</p>
</body></html>`;

const browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : {channel:"chrome"});
try {
  const page = await browser.newPage({offline:true});
  await page.emulateMedia({media:"print"});
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  const pdf = await page.pdf({preferCSSPageSize:true,printBackground:true,tagged:true});
  // Chromium writes an uncompressed page dictionary for every printed page.
  const pages = pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length ?? 0;
  if (pages !== 1) throw Error(`Expected one A4 page, got ${pages}. Shorten the content and regenerate.`);
  const output = fileURLToPath(new URL("public/resume.pdf", root));
  writeFileSync(output, pdf);
  console.log(`Saved one A4 page to ${output}`);
  if (process.argv.includes("--preview")) {
    const dir = new URL(".ui-references/review/", root);
    mkdirSync(dir,{recursive:true});
    execFileSync("pdftoppm",["-png","-singlefile","-r","144",output,fileURLToPath(new URL("resume-preview",dir))]);
  }
} finally {
  await browser.close();
}
