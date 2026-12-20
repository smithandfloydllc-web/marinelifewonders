// Build gate (the Cloudflare build command runs this). Fails on:
// - an internal link to a page that wasn't built
// - a page without exactly one <h1>, a <title> or a meta description
// - JSON-LD that doesn't parse
import fs from 'node:fs';
import path from 'node:path';

const root = '_site';
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p); else if (p.endsWith('.html') && !p.includes(`${path.sep}pagefind${path.sep}`)) files.push(p);
  }
})(root);

const exists = (href) => {
  const clean = href.split('#')[0].split('?')[0];
  if (!clean) return true;
  const p = path.join(root, clean);
  return fs.existsSync(p) && (fs.statSync(p).isFile() || fs.existsSync(path.join(p, 'index.html')));
};

const errors = [];
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  const rel = f.slice(root.length);
  const h1s = (html.match(/<h1[\s>]/g) || []).length;
  if (h1s !== 1) errors.push(`${rel}: ${h1s} <h1> elements`);
  if (!/<title>[^<]+<\/title>/.test(html)) errors.push(`${rel}: missing <title>`);
  if (!/<meta name="description" content="[^"]+">/.test(html)) errors.push(`${rel}: missing meta description`);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (e) { errors.push(`${rel}: JSON-LD does not parse (${e.message})`); }
  }
  for (const m of html.matchAll(/href="(\/[^"]*)"/g)) {
    if (!exists(m[1])) errors.push(`${rel}: broken internal link ${m[1]}`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`check: ${files.length} pages OK`);
