// Build gate (the Cloudflare build command runs this). Fails on:
// - an internal link to a page that wasn't built
// - a page without exactly one <h1>, a <title> or a meta description
// - JSON-LD that doesn't parse
// - a visible Amazon link without our Associates ID exactly once, or with the wrong rel
// - structured data that carries the ID
// - structured data that names an address on this site that wasn't built: a missing page or file,
//   or a #fragment that is neither an id on that page nor one of the node names in NODE_NAMES
// - a page with an Amazon link but without the Associate sentence
// - a number shown without its "press" text, or an Australian or New Zealand local-form number with a country code
// - a page that tells the reader when we checked something ("when we checked in December 2026"): give the fact, and put the date in the sources
// - our own searching on a page ("could not be confirmed", "we could confirm"): give the fact or leave the line out
// - research remarks on a page ("we found", "we read", "we opened"): say what is not known instead. The editorial standards page may
//   describe how we work
// - a drawing in /img/art/ that lacks one of its colors (scripts/check-art.mjs)
// - a page whose main text changed while its date stayed the same (see "Dates" in the README)
// - a redirect in worker.js that points to a page or #part that was not built, or from an address that is still a page
// - a script that asks another site for anything without scripts/request.mjs, which reads REFUSED-SITES.md first
// - a phone link, or a wildlife rescue address, that is not in src/_data/rescue.json, or a contact there without a source and date
import { checkArt } from './check-art.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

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

// Every request goes through scripts/request.mjs. worker.js is the site itself: it only serves our own files.
const ASKS = /\bfetch\s*\(|\bhttps?\.(get|request)\b|from ['"](node:)?https?['"]|XMLHttpRequest|\b(curl|wget)\b|urllib|urlopen|\brequests\.(get|post|Session)|http\.client|Invoke-(WebRequest|RestMethod)|\b(axios|undici|playwright|puppeteer)\b/;
const badAsks = [];
for (const f of fs.readdirSync('scripts', { recursive: true }).map(String)) {
  if (!/\.(mjs|cjs|js|py|sh|ps1)$/.test(f) || ['request.mjs', 'request.test.mjs', 'check.mjs'].includes(f)) continue;
  if (ASKS.test(fs.readFileSync(path.join('scripts', f), 'utf8'))) badAsks.push(`scripts/${f} makes a request of its own. Use request() from scripts/request.mjs, so REFUSED-SITES.md is read first.`);
}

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
// Rescue numbers. Every number on the site comes from one file, where each has the page it was checked on.
const rescue = JSON.parse(fs.readFileSync('src/_data/rescue.json', 'utf8'));
const rescueAdvice = JSON.parse(fs.readFileSync('src/_data/rescueAdvice.json', 'utf8'));
const rescueTels = new Set(Object.values(rescue.contacts).map((c) => c.tel).filter(Boolean));
const LOCAL_NUMBER = /^(13\d{4}|1[38]00\d{6}|0800\d{5,7}|0508\d{6})$/;
const pressOf = new Map(Object.values(rescue.contacts).filter((c) => c.tel && c.press).map((c) => [c.tel, c.press]));
let telLinks = 0;
// A real calendar day, written YYYY-MM-DD.
const validDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const urls = (sitemap.match(/<url>/g) || []).length;
const lastmods = [...sitemap.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)].map((m) => m[1]);
errors.push(...badAsks);
if (lastmods.length !== urls) errors.push(`/sitemap.xml: ${urls} pages but ${lastmods.length} lastmod dates`);
for (const d of lastmods) if (!validDay(d)) errors.push(`/sitemap.xml: lastmod is not a valid date (${d})`);
const realDay = /^\d{4}-\d{2}-\d{2}$/;
if (!realDay.test(rescue.checked) || !validDay(rescue.checked)) errors.push(`rescue.json: "checked" is not a valid date (${rescue.checked})`);
for (const [id, c] of Object.entries(rescue.contacts)) {
  if (!/^https:\/\//.test(c.url || '')) errors.push(`rescue.json: ${id} has no source page`);
  // Australian 13, 1300 and 1800 numbers and New Zealand 0800 and 0508 numbers are dialed as written, with no country code
  // (Australian Government Style Manual, https://stylemanual.gov.au/node/137). Every other number starts with + and its country code.
  const local = LOCAL_NUMBER.test(c.tel || '') && c.tel === (c.show || '').replace(/\D/g, '');
  if (/^\+61(13|1[38]00)|^\+64(800|508)/.test(c.tel || '')) errors.push(`rescue.json: ${id} must dial in local form, without the country code (${c.tel})`);
  if (!c.email && !((/^\+\d{8,15}$/.test(c.tel || '') || local) && c.show)) errors.push(`rescue.json: ${id} has no usable number`);
  // The number shown must be the number dialed: the same digits, with or without a country code and a leading zero.
  if (c.tel && !c.tel.replace(/\D/g, '').endsWith(c.show.replace(/\D/g, '').replace(/^0/, ''))) errors.push(`rescue.json: ${id} shows ${c.show} but dials ${c.tel}`);
}
for (const [animal, places] of Object.entries(rescue.cards)) for (const [place, k] of Object.entries(places)) {
  if (!rescue.places[place]) errors.push(`rescue.json: ${animal} names an unknown place (${place})`);
  for (const id of [k.call, k.dead, ...(k.more || []).map((m) => m[0])].filter(Boolean)) if (!rescue.contacts[id]) errors.push(`rescue.json: ${animal}, ${place} names an unknown contact (${id})`);
  if (animal !== 'all' && !rescueAdvice[k.advice]) errors.push(`rescue.json: ${animal}, ${place} has no advice (${k.advice})`);
}
// The words a visitor reads in the page body, without scripts, drawings, the side column, the quiz and citation boxes, or the date line.
const mainText = (html) => {
  const a = html.indexOf('<main'), b = html.indexOf('</main>');
  return html.slice(a, b)
    .replace(/<a class="term"[^>]*>([^<]*)<\/a>/g, '$1') // A dotted glossary word is the same word.
    .replace(/<(script|style|svg|aside|noscript)\b[\s\S]*?<\/\1>/g, ' ')
    .replace(/<section class="quiz"[\s\S]*?<\/section>/g, ' ')
    .replace(/<details class="cite"[\s\S]*?<\/details>/g, ' ')
    .replace(/<p class="(updated|sheet-foot)[^"]*">[\s\S]*?<\/p>/g, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
};
// scripts/page-dates.json holds, for every page, a fingerprint of that text and the date the page showed with it.
const DATES = 'scripts/page-dates.json';
const known = fs.existsSync(DATES) ? JSON.parse(fs.readFileSync(DATES, 'utf8')) : {};
const seen = {};
const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const latest = new Date(now.getTime() + 14 * 3600e3).toISOString().slice(0, 10); // today, in the time zone where the day starts first
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  const rel = f.slice(root.length);
  // The date a page shows ("Last reviewed", "Effective"), or its dateModified if it shows none.
  const pageUrl = rel.replace(/\\/g, '/').replace(/index\.html$/, '');
  const shown = (html.match(/<p class="updated">[^<]*<time datetime="([^"]*)"/) || html.match(/"dateModified":\s*"(\d{4}-\d{2}-\d{2})/) || [])[1];
  if (shown !== undefined) {
    if (!validDay(shown)) errors.push(`${rel}: the date on the page is not a valid date (${shown})`);
    else if (shown > latest) errors.push(`${rel}: the date on the page is in the future (${shown})`);
    const text = crypto.createHash('sha256').update(mainText(html)).digest('hex').slice(0, 16), was = known[pageUrl];
    if (was && was.text !== text && shown <= was.date && shown !== today) errors.push(`${rel}: the main text changed but its date is still ${shown}. Review the page, then set "reviewed" to today's date.`);
    seen[pageUrl] = { date: shown, text };
  }
  // Our own checking stays out of the text. A dated source line (class "source-note") may say when a page was read.
  const said = mainText(html.replace(/<p class="source-note[^"]*">[\s\S]*?<\/p>/g, ' ')).match(/\b(?:when|as|since) we (?:last )?(?:checked|looked|read)\b[^.]{0,40}|\bchecked in (?:January|February|March|April|May|June|July|August|September|October|November|December) 20\d\d/i);
  if (said) errors.push(`${rel}: "${said[0]}" is about our own checking. Give the fact, and put the date in the sources.`);
  // Research remarks, anywhere on the page: scripts and quizzes hold words that are shown too.
  const remark = rel.includes('editorial-standards') ? null : html.replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").match(/.{0,30}\bwe(?:'ve| have| could)?(?: not)? (?:found|find|read|opened|open)\b.{0,30}/i);
  if (remark) errors.push(`${rel}: "${remark[0].trim()}" is a research remark. Say what is not known instead.`);
  // Our own searching, on every page: "could not be confirmed", "we could confirm", "no page could be found".
  const hunt = rel.includes('editorial-standards') ? null : html.replace(/<[^>]+>/g, ' ').replace(/&#39;|’/g, "'").match(/.{0,40}(?:\b(?:could|can|cannot|can't|couldn't)(?: not)? be (?:confirmed|verified|traced|sourced)\b|\bwe (?:could|can|cannot|can't|couldn't|did|didn't|were|have|are)(?: not| never)?(?: able to| unable to)? ?(?:confirm|confirmed|verify|verified|check|checked|trace|traced|source|sourced|locate|located)\b|\bno (?:official |reliable )?(?:page|source|record|figure|count|list)s? (?:could be |was |were )(?:found|confirmed|located)\b).{0,30}/i);
  if (hunt) errors.push(`${rel}: "${hunt[0].trim()}" is about our own searching. Give the fact, or leave the line out.`);
  if (/Invalid Date/.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))) errors.push(`${rel}: shows "Invalid Date"`);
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
  for (const m of visible.matchAll(/href="tel:([^"]*)"/g)) {
    telLinks++;
    if (!rescueTels.has(m[1])) errors.push(`${rel}: phone number ${m[1]} is not in src/_data/rescue.json`);
    // A number that needs a key press after it ("Then press 1") must say so right after the link.
    const press = pressOf.get(m[1]);
    if (press) {
      const after = visible.slice(visible.indexOf('</a>', m.index) + 4).slice(0, 200).replace(/<[^>]*>/g, '').replace(/^[\s,]+/, '');
      if (!after.toLowerCase().startsWith(press.toLowerCase())) errors.push(`${rel}: ${m[1]} is shown without "${press}"`);
    }
  }
  // One figure for the Challenger Deep across the site: 10,935 m (35,876 ft). Only its own page compares the other measurements.
  // 35,800 ft is what the crew of the Trieste reached in 1960 and 10,898 m is where a plastic bag was seen, so neither is caught here. Nor is 10,929 m, where an amphipod was trapped.
  if (rel.replace(/\\/g, '/') !== '/deep-sea/challenger-deep/index.html') {
    for (const m of html.matchAll(/\b(10,9(?:0[89]|1\d|2[0-8]|8\d|9\d)|10,86\d|10,971|35,8[1-6]\d|35,79\d|36,0\d\d|36,2\d\d) ?(m\b|meters?|ft\b|feet)/g)) {
      errors.push(`${rel}: "${m[0]}" is not this site's figure for the Challenger Deep (10,935 meters, 35,876 feet)`);
    }
    for (const m of html.matchAll(/\b(3,688|3,68[013-9]|3,700|3,800|12,100|12,000|12,500) ?(m\b|meters?|ft\b|feet)[^.<]{0,40}average|average[^.<\d]{0,60}\b(3,688|3,700|3,800|12,100|12,000|12,500) ?(m\b|meters?|ft\b|feet)/gi)) {
      errors.push(`${rel}: "${m[0]}" is not this site's figure for the average depth (3,682 meters, 12,080 feet)`);
    }
  }
  for (const m of html.matchAll(/href="(\/[^"]*)"/g)) {
    if (!exists(m[1])) errors.push(`${rel}: broken internal link ${m[1]}`);
  }
}

// The book finder never favors our own book: it may be the answer to one set of answers at most, and its card must name another publisher's book.
const picks = JSON.parse(fs.readFileSync('src/_data/bookPicks.json', 'utf8')), answers = picks.questions.flatMap((a) => a.opts.flatMap((q) => q.opts.map((o) => o[2])));
for (const id of answers) if (!picks.books[id]) errors.push(`bookPicks.json: no book called ${id}`);
const mine = Object.keys(picks.books).filter((id) => picks.books[id].ours);
if (answers.filter((id) => mine.includes(id)).length > 1) errors.push('bookPicks.json: our own book is the answer more than once');
for (const id of mine) if (!picks.books[picks.books[id].alt] || picks.books[picks.books[id].alt].ours) errors.push(`bookPicks.json: ${id} is ours and names no book from another publisher`);

// Career deadlines with a year in them go out of date. List the ones that have passed: a warning, not a failure.
// "Opened September 1, 2026" and "listed on December 29, 2026" are not deadlines. CHECK_TODAY=2027-02-01 tries another day.
const dayNow = process.env.CHECK_TODAY || new Date().toLocaleDateString('en-CA');
const passed = [];
for (const c of JSON.parse(fs.readFileSync('src/_data/careers.json', 'utf8')).countries) {
  for (const [stage, steps] of Object.entries(c.steps)) {
    for (const s of steps) {
      for (const m of `${s.when} | ${s.who} | ${s.text}`.matchAll(/(\b(?:open(?:ed|s)?|listed|read)(?: on)? )?\b((?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4})/gi)) {
        if (!m[1] && new Date(`${m[2]} 12:00 UTC`).toISOString().slice(0, 10) < dayNow) passed.push(`${c.name}, ${stage}: "${s.prog}" gives ${m[2]}`);
      }
    }
  }
}
if (passed.length) console.warn(`check: WARNING, career dates that have passed. Read each program's page and update src/_data/careers.json:\n  ${passed.join('\n  ')}`);

// Glossary: every word opens in place on at least one guide, or is marked `lookup` (kept for people who look it up).
const wordLinks = new Set(files.flatMap((f) => [...fs.readFileSync(f, 'utf8').matchAll(/class="term" href="\/glossary\/#([\w-]+)"/g)].map((m) => m[1])));
const words = JSON.parse(fs.readFileSync('src/_data/glossary.json', 'utf8'));
for (const g of words) {
  if (!g.src || !g.kind) errors.push(`glossary.json: ${g.id} has no source or no kind`);
  if (g.nolink) continue;
  if (g.lookup && wordLinks.has(g.id)) errors.push(`glossary.json: ${g.id} is linked on a page now, so remove its "lookup"`);
  if (!g.lookup && !wordLinks.has(g.id)) errors.push(`glossary.json: no page uses "${g.term}" any more. Mark it "lookup" or take it out`);
}

// The colors of the drawings in /img/art/ (scripts/check-art.mjs).
const art = checkArt('_site/img/art', 'src/css/style.css');
errors.push(...art.errors);

// Permanent redirects (MOVED in worker.js).
const moved = [...(fs.readFileSync('worker.js', 'utf8').match(/const MOVED = \{([\s\S]*?)\n\};/) || [, ''])[1].matchAll(/'([^']+)': '([^']+)'/g)];
if (!moved.length) errors.push('worker.js: no redirects found in MOVED');
for (const [, from, to] of moved) {
  const [page, part] = to.split('#');
  if (exists(from)) errors.push(`worker.js: ${from} redirects, but it is still a page`);
  if (sitemap.includes(`${site.url}${from}<`)) errors.push(`/sitemap.xml: lists ${from}, which redirects`);
  if (!exists(page)) errors.push(`worker.js: ${from} redirects to ${to}, which was not built`);
  else if (part && !idsOn(page).has(part)) errors.push(`worker.js: ${from} redirects to ${to}, but that page has no #${part}`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
const record = `${JSON.stringify(Object.fromEntries(Object.entries(seen).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1)}\n`;
if (!fs.existsSync(DATES) || fs.readFileSync(DATES, 'utf8').replace(/\r\n/g, '\n') !== record) {
  fs.writeFileSync(DATES, record);
  console.log(`check: page dates recorded in ${DATES}. Commit it with the pages.`);
}
console.log(`check: ${files.length} pages OK, ${schemaAddresses} structured data addresses checked, ${taggedLinks} Amazon links tagged on ${taggedPages.size} pages, ${telLinks} phone links match rescue.json, ${art.count} drawings have their colors, ${moved.length} redirect${moved.length === 1 ? '' : 's'}`);
