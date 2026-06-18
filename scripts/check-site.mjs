import { access, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const required = [
  "index.html",
  "resume.html",
  "styles.css",
  "script.js",
  "assets/favicon.svg",
  "assets/og-card.svg",
  "robots.txt",
  "sitemap.xml",
  "site.webmanifest"
];

const failures = [];

for (const file of required) {
  try {
    await access(join(root, file));
  } catch {
    failures.push(`Missing required file: ${file}`);
  }
}

const html = await readFile(join(root, "index.html"), "utf8");
const resume = await readFile(join(root, "resume.html"), "utf8");
const css = await readFile(join(root, "styles.css"), "utf8");
const js = await readFile(join(root, "script.js"), "utf8");
const sitemap = await readFile(join(root, "sitemap.xml"), "utf8");
const robots = await readFile(join(root, "robots.txt"), "utf8");
const notFound = await readFile(join(root, "404.html"), "utf8");

if ((html.match(/<h1[\s>]/g) || []).length !== 1) {
  failures.push("Expected exactly one h1 on the homepage.");
}

for (const fragment of [
  '<link rel="stylesheet" href="styles.css">',
  "mailto:youxiang.dong@outlook.com",
  "resume.html",
  "application/ld+json",
  "Skip to content",
  "Building language-model systems that can be measured"
]) {
  if (!html.includes(fragment)) failures.push(`Missing homepage fragment: ${fragment}`);
}

for (const fragment of [
  "Evaluation audit",
  "Post-training build",
  "Inference review",
  "Commercial engagement options",
  "Read the paper",
  "Evidence and disclosure"
]) {
  if (!html.includes(fragment)) failures.push(`Missing credibility fragment: ${fragment}`);
}

for (const fragment of ["Experience", "Selected Results", "Education", "youxiang.dong@outlook.com"]) {
  if (!resume.includes(fragment)) failures.push(`Missing resume fragment: ${fragment}`);
}

if (
  html.includes("+8617200364132") ||
  html.includes("17200364132") ||
  resume.includes("+8617200364132") ||
  resume.includes("17200364132")
) {
  failures.push("Phone number should not be published by default.");
}

for (const forbidden of ["assets/youxiang-dong-resume.pdf", "netlify.toml"]) {
  for (const [label, content] of [
    ["index.html", html],
    ["resume.html", resume],
    ["sitemap.xml", sitemap],
    ["robots.txt", robots],
    ["404.html", notFound]
  ]) {
    if (content.includes(forbidden)) failures.push(`${label} still references ${forbidden}`);
  }
}

for (const expected of [
  "https://dong237.github.io/me.com/",
  "https://dong237.github.io/me.com/resume.html"
]) {
  if (!sitemap.includes(expected)) failures.push(`Sitemap missing ${expected}`);
}

if (!robots.includes("https://dong237.github.io/me.com/sitemap.xml")) {
  failures.push("robots.txt sitemap URL does not match the production origin.");
}

for (const [label, content] of [
  ["resume.html", resume],
  ["404.html", notFound]
]) {
  if (content.includes('href="index.html"') || content.includes('href="index.html#')) {
    failures.push(`${label} should avoid hard-coded index.html links.`);
  }
}

for (const fragment of ['href="/me.com/styles.css"', 'href="/me.com/assets/favicon.svg"', 'href="/me.com/"']) {
  if (!notFound.includes(fragment)) failures.push(`404.html missing GitHub Pages-safe fragment: ${fragment}`);
}

for (const cssFragment of [
  "prefers-reduced-motion",
  ":focus-visible",
  "@media (max-width: 720px)",
  ".offer-grid",
  ".resume-section",
  ".disclosure-card",
  ".resume-nav"
]) {
  if (!css.includes(cssFragment)) failures.push(`Missing CSS accessibility/responsive fragment: ${cssFragment}`);
}

if (/font-size:[^;]*vw/.test(css) || /font-size:[^;]*clamp\([^;]*vw/.test(css)) {
  failures.push("Font sizes should not scale directly with viewport width.");
}

for (const jsFragment of [
  "IntersectionObserver",
  "nav-open",
  "aria-expanded",
  "spotlight-card",
  "matchMedia",
  "handleDesktopResize"
]) {
  if (!js.includes(jsFragment)) failures.push(`Missing JS behavior fragment: ${jsFragment}`);
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("Static site checks passed.");
