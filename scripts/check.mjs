// Build gate (the Cloudflare build command runs this). Fails on:
// - an internal link to a page that wasn't built
// - a page without exactly one <h1>, a <title> or a meta description
// - JSON-LD that doesn't parse
// - a visible Amazon link without our Associates ID exactly once, or with the wrong rel
// - structured data that carries the ID
// - structured data that names an address on this site that wasn't built: a missing page or file,
//   or a #fragment that is neither an id on that page nor one of the node names in NODE_NAMES
// - a page with an Amazon link but without the Associate sentence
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

const site = JSON.parse(fs.readFileSync('src/_data/site.json', 'utf8'));
const TAG = site.amazonTag;
const ASSOCIATE = 'As an Amazon Associate I earn from qualifying purchases.';
let taggedLinks = 0;
const taggedPages = new Set();

// Structured data. Every address on this site that JSON-LD names (in "@id", "url", "item", "image"
// or any other field) must be a page or file that was built. An address may end in a #fragment:
// either the id of an element on that page, such as /books/#aquatic-life, or, in an "@id" only,
// one of the names below, which label a thing described on a page (the page itself, the publisher,
// a book) and are not anchors. A new kind of node needs its name added here.
const NODE_NAMES = new Set(['webpage', 'website', 'publisher', 'person', 'series', 'book', 'faq', 'terms']);
const idCache = new Map();
const idsOn = (pathname) => {
  if (!idCache.has(pathname)) {
    let p = path.join(root, pathname);
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
    const html = fs.existsSync(p) && p.endsWith('.html') ? fs.readFileSync(p, 'utf8').replace(/<script[\s\S]*?<\/script>/g, '') : '';
    idCache.set(pathname, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return idCache.get(pathname);
};
let schemaAddresses = 0;
const checkSchemaAddresses = (node, rel, key = '') => {
  if (Array.isArray(node)) { for (const n of node) checkSchemaAddresses(n, rel, key); return; }
  if (node && typeof node === 'object') { for (const [k, v] of Object.entries(node)) checkSchemaAddresses(v, rel, k); return; }
  if (typeof node !== 'string' || /\s/.test(node)) return;
  if (node !== site.url && !node.startsWith(`${site.url}/`)) return;
  schemaAddresses++;
  const [pathname, fragment] = node.slice(site.url.length).split('#');
  if (!exists(pathname)) { errors.push(`${rel}: structured data "${key}" names a page that was not built (${node})`); return; }
  if (fragment === undefined) return;
  if (key === '@id' && NODE_NAMES.has(fragment)) return;
  if (!idsOn(pathname).has(fragment)) errors.push(`${rel}: structured data "${key}" names #${fragment}, but ${pathname || '/'} has no element with that id (${node})`);
};

const errors = [];
// A real calendar day, written YYYY-MM-DD.
const validDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const urls = (sitemap.match(/<url>/g) || []).length;
const lastmods = [...sitemap.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)].map((m) => m[1]);
if (lastmods.length !== urls) errors.push(`/sitemap.xml: ${urls} pages but ${lastmods.length} lastmod dates`);
for (const d of lastmods) if (!validDay(d)) errors.push(`/sitemap.xml: lastmod is not a valid date (${d})`);
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  const rel = f.slice(root.length);
  const h1s = (html.match(/<h1[\s>]/g) || []).length;
  if (h1s !== 1) errors.push(`${rel}: ${h1s} <h1> elements`);
  if (!/<title>[^<]+<\/title>/.test(html)) errors.push(`${rel}: missing <title>`);
  if (!/<meta name="description" content="[^"]+">/.test(html)) errors.push(`${rel}: missing meta description`);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    for (const d of m[1].matchAll(/"dateModified":\s*"([^"]*)"/g)) {
      if (!/^\d{4}-\d{2}-\d{2}T00:00:00\+00:00$/.test(d[1]) || !validDay(d[1].slice(0, 10))) errors.push(`${rel}: dateModified is not a valid date (${d[1]})`);
    }
    try { checkSchemaAddresses(JSON.parse(m[1]), rel); } catch (e) { errors.push(`${rel}: JSON-LD does not parse (${e.message})`); }
    if (m[1].includes(TAG) || /amazon\.[a-z.]+\/[^"]*[?&]tag=/.test(m[1])) errors.push(`${rel}: structured data carries an Amazon Associates ID`);
  }
  // Visible Amazon links: everything outside <script> blocks.
  const visible = html.replace(/<script[\s\S]*?<\/script>/g, '');
  for (const m of visible.matchAll(/<a\b[^>]*href="(https?:\/\/(?:[a-z0-9-]+\.)*(?:amazon\.[a-z.]+|amzn\.[a-z]+)\/[^"]*)"[^>]*>/g)) {
    const [tag, href] = m;
    const url = new URL(href.replace(/&amp;/g, '&'));
    const ids = url.searchParams.getAll('tag');
    if (url.hostname !== 'www.amazon.com') errors.push(`${rel}: Amazon link does not go straight to www.amazon.com (${href})`);
    if (ids.length !== 1 || ids[0] !== TAG) errors.push(`${rel}: Amazon link should carry tag=${TAG} exactly once (${href})`);
    if (!/rel="sponsored nofollow noopener"/.test(tag)) errors.push(`${rel}: Amazon link needs rel="sponsored nofollow noopener" (${href})`);
    taggedLinks++; taggedPages.add(rel);
  }
  if (taggedPages.has(rel) && !visible.includes(ASSOCIATE)) errors.push(`${rel}: has an Amazon link but not the Associate sentence`);
  for (const m of html.matchAll(/href="(\/[^"]*)"/g)) {
    if (!exists(m[1])) errors.push(`${rel}: broken internal link ${m[1]}`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`check: ${files.length} pages OK, ${schemaAddresses} structured data addresses checked, ${taggedLinks} Amazon links tagged on ${taggedPages.size} pages`);
