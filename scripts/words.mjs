// Counts the words on show on a built animal page: the page body with its folds closed.
// Usage: npm run build, then  node scripts/words.mjs blue-whale   (a marine mammal or sea turtle slug, or any path under _site/)
// Not counted: the contents list, folded parts (sources and "Table:" folds, apart from their labels),
// drawings and their labels, the letters in a month strip, scripts, the quiz, and everything outside the page body (header, photo, side
// column, footer).
import { readFileSync, existsSync } from "node:fs";

const arg = process.argv[2];
if (!arg) { console.error("Give an animal slug, for example: node scripts/words.mjs blue-whale"); process.exit(1); }
const file = arg.endsWith(".html") ? arg : ["marine-mammals", "sea-turtles"].map((d) => `_site/${d}/${arg}/index.html`).find((f) => existsSync(f)) || `_site/marine-mammals/${arg}/index.html`;
const html = readFileSync(file, "utf8");
const start = html.indexOf('<div class="species-main">');
const end = html.indexOf('<aside class="species-side">');
if (start < 0 || end < 0) { console.error("No page body found in " + file); process.exit(1); }

let body = html.slice(start, end)
  .replace(/<(script|style|svg|audio|button)\b[\s\S]*?<\/\1>/g, " ")
  .replace(/<span class="oc-strip"[\s\S]*?<\/span>/g, " ")
  .replace(/<details class="toc"[\s\S]*?<\/details>/g, " ")
  .replace(/<section class="quiz"[\s\S]*?<\/section>/g, " ")
  .replace(/<details\b(?![^>]*\sopen)[^>]*>([\s\S]*?)<\/details>/g, (m, inner) => (inner.match(/<summary[^>]*>[\s\S]*?<\/summary>/) || [" "])[0]);

const words = (s) => (s.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/g, " ").match(/\S+/g) || []).length;
const parts = body.split(/(?=<h2\b)/);
let total = 0;
for (const p of parts) {
  const n = words(p); total += n;
  const h = (p.match(/<h2[^>]*>([\s\S]*?)<\/h2>/) || [, "(before the first heading)"])[1].replace(/<[^>]+>/g, "").trim();
  if (n) console.log(String(n).padStart(6) + "  " + h);
}
console.log(String(total).padStart(6) + "  words on show in " + file);
