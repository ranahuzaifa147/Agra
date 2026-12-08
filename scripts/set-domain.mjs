// Usage: node scripts/set-domain.mjs https://www.your-domain.it
// Replaces the placeholder domain in index.html, robots.txt and sitemap.xml.
import { readFileSync, writeFileSync } from "node:fs";
const domain = (process.argv[2] || "").replace(/\/+$/, "");
if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) {
  console.error("Give the full domain, e.g. node scripts/set-domain.mjs https://www.agrafastfood.it");
  process.exit(1);
}
const files = ["index.html", "robots.txt", "sitemap.xml"];
const current = readFileSync("robots.txt", "utf8").match(/Sitemap:\s*(https:\/\/[^/\s]+)/)[1];
for (const f of files) {
  const before = readFileSync(f, "utf8");
  const after = before.split(current).join(domain);
  writeFileSync(f, after);
  console.log(`${f}: ${before.split(current).length - 1} replaced`);
}
console.log(`Domain set to ${domain}`);
