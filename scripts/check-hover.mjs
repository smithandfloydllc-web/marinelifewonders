// Opens every page in a real browser and fails if the text of a link or button is hard to read while it is hovered,
// focused by keyboard, or tapped: contrast with what is behind it below 4.5 to 1.
//
//   npm run check:hover                       build, then test
//   node scripts/check-hover.mjs --site DIR   test another build
//   node scripts/check-hover.mjs --page /tools/   test one page
//   node scripts/check-hover.mjs --photos     also list every link that sits on a photo
//   node scripts/check-hover.mjs --times      also say how many milliseconds and clicks each page took
//
// Each page is tested as it opens, then again after each of its controls is used: every fold is opened, every glossary
// word and button is clicked, and every choice in a menu or a set of boxes is made, so results and pop-ups are tested
// too. All of that happens at phone and desktop width.
//
// How it hovers: the style sheet is changed on its way to the browser, so that each ":hover" (or ":focus") rule also
// applies when the page has a "data-try-hover" mark. The rule keeps its weight against other rules, so the browser picks
// the same color it picks under a real mouse, and one mark tries every link at once.
//
// It needs Edge or Chrome on this computer, and it asks nothing of the internet. Cloudflare's build has no browser, so
// this is not part of `npm run check`. `npm run push:main` runs it.
import { readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { arg, openBrowser, SITE } from './browser.mjs';

const MIN = 4.5;
const WIDTHS = [[1280, 900], [360, 740]];
// Links over a photo have no single color behind them, so they cannot be measured. Each one is named here and checked by
// eye when its color or photo changes. A link over a photo that is not named here fails the test.
const ON_PHOTO = [
  ['.site-header--over', 'the menu, the Menu button and Search, over the photo at the top of the home page'],
  ['.hero-credit', 'the photo credit on the same photo'],
];

const files = (d) => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? (d === SITE && f.name === 'pagefind' ? [] : files(join(d, f.name))) : f.name.endsWith('.html') ? [join(d, f.name)] : []));
const all = files(SITE).map((f) => `/${relative(SITE, f).split(sep).join('/').replace(/index\.html$/, '')}`).sort();
const pages = arg('--page') ? all.filter((p) => p === arg('--page')) : all;
if (!pages.length) { console.error('check-hover: no such page'); process.exit(1); }

// ":is()" weighs as much as the heaviest thing in it, and ":where()" weighs nothing, so ":hover" keeps its weight of one.
const pretend = (css) => css.replace(/:(hover|active|focus-visible|focus-within|focus)(?![\w-])/g, (m, s) => { const on = s === 'hover' ? 'hover' : s === 'active' ? 'tap' : 'focus'; return `:is(${m}, :where([data-try-${on}], [data-try-${on}] *))`; });
const change = (file, bytes) => {
  if (file.endsWith('.css')) return pretend(bytes.toString('utf8'));
  if (file.endsWith('.html')) return bytes.toString('utf8').replace(/<style>[\s\S]*?<\/style>/g, pretend);
  return bytes;
};

// Runs in the page before its own scripts: nothing prints, saves or leaves the page.
const quiet = `
  window.print = function () { window.dispatchEvent(new Event('afterprint')); }; window.open = function () { return null; };
  HTMLAnchorElement.prototype.click = function () {};
  window.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) e.preventDefault(); });
  window.addEventListener('submit', function (e) { e.preventDefault(); });
`;

// Runs in the page.
const test = async (MIN, ON_PHOTO) => {
  const PAPER = '.print-part, .tick-sheet'; // Shown on paper only.
  const root = document.documentElement, LINKS = 'a[href], button, summary, select, [role="button"], [role="tab"], label:has(input[type="radio"], input[type="checkbox"])';
  const found = new Map(), counts = { tested: 0, photo: 0, clicks: 0 }, seen = new Set(), counted = new Set();
  const still = document.createElement('style'); still.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; pointer-events: auto !important; scroll-behavior: auto !important; }'; document.head.append(still);

  const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), known = new Map();
  const rgba = (c) => { // [red, green, blue, alpha] of any CSS color
    if (!known.has(c)) {
      const m = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(c);
      if (m) known.set(c, [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]]);
      else { pen.clearRect(0, 0, 1, 1); pen.fillStyle = '#000'; pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); const d = pen.getImageData(0, 0, 1, 1).data; known.set(c, [d[0], d[1], d[2], d[3] / 255]); }
    }
    return known.get(c);
  };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3]));
  const light = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const x = light(a), y = light(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const hex = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
  const name = (e) => { const one = (x) => x.tagName.toLowerCase() + (x.getAttribute('class') ? `.${x.getAttribute('class').trim().split(/\s+/).join('.')}` : ''); let s = one(e); for (let p = e.parentElement, n = 0; p && p !== document.body && n < 3; p = p.parentElement) if (p.getAttribute('class') || p.id) { s = `${p.id ? `#${p.id}` : one(p)} ${s}`; n += 1; } return s; };

  // What is behind a point of the text: the list of possible colors, or null for a photo.
  const behind = (holder, x, y) => {
    let stack = document.elementsFromPoint(x, y); const at = stack.indexOf(holder);
    if (at >= 0) stack = stack.slice(at); else { stack = []; for (let p = holder; p; p = p.parentElement) stack.push(p); }
    const layers = []; let solid = false;
    for (const e of stack) {
      const s = getComputedStyle(e);
      if (e instanceof SVGElement && !(e instanceof SVGSVGElement)) {
        if (/^(text|tspan|textPath|g|a)$/.test(e.tagName) || s.fill === 'none') continue;
        if (s.fill.startsWith('url')) return null;
        const c = [...rgba(s.fill)]; c[3] *= +s.fillOpacity * +s.opacity; layers.push([c]); if (c[3] > 0.99) { solid = true; break; } continue;
      }
      if (/^(IMG|VIDEO|CANVAS|IFRAME)$/.test(e.tagName)) return null;
      if (s.backgroundImage !== 'none') {
        if (s.backgroundImage.includes('url(')) return null;
        const stops = (s.backgroundImage.match(/(?:rgba?|color|oklch|oklab|lab|lch)\([^()]*\)/g) || []).map(rgba);
        if (stops.length) { layers.push(stops); if (stops.every((c) => c[3] > 0.99)) { solid = true; break; } }
      }
      const c = rgba(s.backgroundColor); if (c[3] > 0) { layers.push([c]); if (c[3] > 0.99) { solid = true; break; } }
    }
    let colors = [solid ? null : [255, 255, 255]];
    for (const layer of layers.reverse()) colors = colors.flatMap((u) => layer.map((c) => (u ? over(c, u) : c.slice(0, 3))));
    return colors;
  };

  const visible = (e) => e.isConnected && !e.disabled && e.getClientRects().length > 0;
  const texts = (link) => {
    const out = [], w = document.createTreeWalker(link, NodeFilter.SHOW_TEXT);
    for (let t; (t = w.nextNode());) {
      if (!/\S/.test(t.data)) continue;
      const e = t.parentElement; if (e.closest('option, optgroup, title, desc, style, script, .sr-only')) continue;
      out.push([t, e]);
    }
    if (link.tagName === 'SELECT') out.push([link, link]);
    return out;
  };

  // Everything about a link that a style rule can look at: two links with the same marks have the same colors. After a click
  // only links with new marks are measured, or the test would take many minutes.
  const css = [...document.styleSheets].flatMap((s) => [...s.cssRules]).map((x) => x.cssText).join(' '), pick = (re) => new Set([...css.matchAll(re)].map((m) => m[1]));
  const attrs = pick(/\[([a-z][\w-]*)/g), ids = pick(/#([a-zA-Z][\w-]*)/g), done = new Set(), tried = new Set(); attrs.add('class');
  for (const a of attrs) if (a.startsWith('data-try-') || ['href', 'src', 'hidden', 'open'].includes(a)) attrs.delete(a);
  let above = new Map(); // What was worked out for the elements above, until something changes.
  const marks = (link) => {
    const one = (e) => { let s = e.tagName; if (e === hit) s += ':target'; for (const { name: a, value } of e.attributes) if (a === 'id' ? ids.has(value) : a === 'style' ? /color|background|opacity|fill/.test(value) : attrs.has(a)) s += `[${a}=${value}]`; return s; };
    const chain = (p) => { if (!p) return ''; let s = above.get(p); if (s === undefined) { s = `${one(p)}<${chain(p.parentElement)}`; above.set(p, s); } return s; };
    const hit = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null; let s = chain(link);
    link.querySelectorAll('*').forEach((e) => { s += `>${one(e)}${e.checked ? '!' : ''}`; });
    const before = link.previousElementSibling; return before?.checked ? `${s}!` : s;
  };

  const measure = (links, after, every) => {
    above = new Map();
    // Asking whether a link is visible makes the browser lay the page out, which is slow, so that comes last.
    links = [...links].filter((l) => { const m = marks(l), old = done.has(m); if (old) seen.add(l); if ((old && !every) || !visible(l)) return false; done.add(m); return true; });
    if (!links.length) return;
    for (const state of [['hover'], ['focus'], ['hover', 'focus', 'tap']]) {
      const label = state.length > 1 ? 'tapped' : state[0] === 'hover' ? 'hovered' : 'focused';
      state.forEach((s) => root.setAttribute(`data-try-${s}`, ''));
      for (const link of links) {
        if (!link.isConnected || link.disabled || !link.getClientRects().length) continue;
        let any = false;
        for (const [node, e] of texts(link)) {
          const s = getComputedStyle(e); if (s.visibility !== 'visible') continue;
          const range = document.createRange(); if (node.nodeType === 3) range.selectNodeContents(node);
          const box = () => [...(node.nodeType === 3 ? range : node).getClientRects()].find((r) => r.width > 2 && r.height > 2);
          let r = box(); if (!r) continue;
          let shown = +s.opacity; for (let p = e.parentElement; p; p = p.parentElement) shown *= +getComputedStyle(p).opacity;
          if (shown < 0.02) continue;
          let x = r.left + r.width / 2, y = r.top + r.height / 2;
          if (y < 0 || y >= innerHeight || x < 0 || x >= innerWidth) { e.scrollIntoView({ block: 'center', inline: 'center' }); r = box(); if (!r) continue; x = r.left + r.width / 2; y = r.top + r.height / 2; }
          any = true;
          const inSvg = e instanceof SVGElement, ink = [...rgba(inSvg ? s.fill : s.color)]; ink[3] *= shown * (inSvg ? +s.fillOpacity : 1);
          const text = (node.data || node.selectedOptions?.[0]?.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60), where = name(e);
          const note = (kind, extra) => { const key = `${kind}|${label}|${where}|${extra.ink}|${extra.back}`, old = found.get(key); if (old) old.texts.add(text); else found.set(key, { kind, label, where, texts: new Set([text]), after, ...extra }); };
          const backs = behind(e, x, y);
          if (!backs) { const ok = ON_PHOTO.find((q) => e.closest(q)); if (label === 'hovered') counts.photo += 1; note(ok ? 'photo' : 'unlisted', { ink: hex(ink.slice(0, 3)), back: 'photo' }); continue; }
          let worst = null; for (const b of backs) { const c = over(ink, b), n = ratio(c, b); if (!worst || n < worst.n) worst = { n, ink: hex(c), back: hex(b) }; }
          if (worst.n < MIN) note('low', { ink: worst.ink, back: worst.back, n: worst.n });
        }
        if (any) { seen.add(link); if (!counted.has(link)) { counted.add(link); counts.tested += 1; } }
      }
      state.forEach((s) => root.removeAttribute(`data-try-${s}`));
    }
  };

  // Measures the links in every part of the page that has changed since the last time.
  const changed = new Set(), late = [];
  const watch = new MutationObserver((m) => { late.push(...m); }); watch.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden', 'style', 'open', 'aria-pressed', 'aria-selected', 'aria-disabled', 'aria-expanded'] });
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const again = (after, near, every) => {
    if (near) changed.add(near);
    for (const m of [...late.splice(0), ...watch.takeRecords()]) if (m.type === 'childList') m.addedNodes.forEach((n) => { if (n.nodeType === 1) changed.add(n); else if (m.target.nodeType === 1) changed.add(m.target); }); else if (m.target !== root) changed.add(m.target === document.body ? m.target : m.target.parentElement || m.target);
    const links = new Set();
    for (const e of changed) { if (!e.isConnected) continue; e.querySelectorAll('details:not([open])').forEach((d) => { d.open = true; }); const up = e.closest(LINKS); if (up) links.add(up); e.querySelectorAll(LINKS).forEach((l) => links.add(l)); }
    changed.clear(); measure(links, after, every); watch.takeRecords();
  };
  const say = (e) => (e.getAttribute('aria-label') || e.closest('label')?.textContent || e.textContent || e.name || e.id || '').trim().replace(/\s+/g, ' ').slice(0, 40);

  measure(document.querySelectorAll(LINKS), '', true);
  document.querySelectorAll('details').forEach((d) => { d.open = true; }); await wait(0); again('every fold is open', null, true);

  const typed = document.querySelector('#search input');
  if (typed) { typed.value = 'whale'; typed.dispatchEvent(new Event('input', { bubbles: true })); for (let i = 0; i < 100 && !document.querySelector('.pagefind-ui__result-link'); i++) await wait(50); await wait(200); again('searching for "whale"'); if (!document.querySelector('.pagefind-ui__result-link')) throw new Error('the search gave no results'); }

  // Parts of a page that open, or change color, when a link leads to them: the "who to call" cards, a glossary entry.
  const targets = pick(/([.#][\w-]+):target/g); const hop = targets.size ? document.querySelectorAll([...targets].join()) : [];
  for (const e of hop) {
    above = new Map(); const inside = [...e.querySelectorAll(LINKS)], key = [...new Set(inside.map(marks))].sort().join('|');
    if (!e.id || !key) continue; if (tried.has(key)) { inside.forEach((l) => seen.add(l)); continue; } tried.add(key); // One of each kind.
    location.hash = `#${e.id}`; again(`following a link to #${e.id}`, e);
  }
  if (hop.length) location.hash = '';

  // Some parts show only once the page is scrolled.
  scrollTo(0, root.scrollHeight); await Promise.race([new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 20)))), wait(500)]); again('scrolling to the foot of the page');

  // Every control is used once. What it brings up is used next, before another choice hides it again.
  const used = new Set(), USE = 'button, [role="button"], [role="tab"], a.term, a[data-a], a[href*="depth="], input, select';
  const which = (e) => [name(e), e.id, e.name, e.type === 'radio' || e.type === 'checkbox' ? e.value : '', say(e)].join('|'); // Some tools redraw their buttons each time.
  const fresh = () => [...document.querySelectorAll(USE)].filter((e) => !e.disabled && !used.has(which(e)) && visible(e)).filter((e) => { const k = which(e), first = !used.has(k); used.add(k); return first; });
  for (const queue = fresh(); queue.length; queue.unshift(...fresh())) {
    if (counts.clicks >= 1000) throw new Error('there seem to be more than 1,000 buttons and choices, so the test gave up');
    const e = queue.shift(); if (!visible(e)) { used.delete(which(e)); continue; } counts.clicks += 1;
    const near = e.closest('label, li, p, div'), fire = (t) => e.dispatchEvent(new Event(t, { bubbles: true }));
    if (e.tagName === 'SELECT') {
      for (const o of [...e.options]) if (!o.disabled) { e.value = o.value; fire('input'); fire('change'); again(`choosing "${o.textContent.trim().slice(0, 40)}"`, near); }
    } else if (e.tagName === 'INPUT' && !/^(radio|checkbox|button|submit)$/.test(e.type)) {
      const old = e.value, tries = e.type === 'range' || e.type === 'number' ? [e.min, e.max, old].filter((v) => v !== '') : e.type === 'date' ? ['2027-06-01'] : ['sea', 'zzz', ''];
      for (const v of tries) { e.value = v; fire('input'); fire('change'); again(`setting "${say(e)}" to "${v}"`, near); }
    } else { e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })); await wait(0); again(`clicking "${say(e)}"`, near); }
  }

  // Two questions together can bring up what neither does alone, so where a page has few answers every pair is given.
  const radios = [...document.querySelectorAll('input[type="radio"]')].filter(visible), pairs = radios.flatMap((a) => radios.filter((b) => a.name < b.name).map((b) => [a, b]));
  if (pairs.length <= 150) for (const [a, b] of pairs) { a.click(); b.click(); again(`choosing "${say(a)}" and "${say(b)}"`, b.closest('label, li, p, div')); }

  // Without scripts, a page shows other parts.
  root.classList.remove('js'); measure(document.querySelectorAll(LINKS), 'turning scripts off'); root.classList.add('js');

  // A link that never showed was never tested.
  above = new Map();
  const missed = [...document.querySelectorAll(LINKS)].filter((l) => !l.disabled && !seen.has(l) && !done.has(marks(l)) && texts(l).length && !l.closest(PAPER)).map(name);
  return { ...counts, missed, shown: [...document.querySelectorAll(LINKS)].filter((l) => seen.has(l) || done.has(marks(l))).map(name), found: [...found.values()].map((f) => ({ ...f, texts: [...f.texts] })) };
};

const errors = [], problems = new Map(), photos = new Map(), missed = new Map(), total = { tested: 0, clicks: 0, photo: 0 };
const browser = await openBrowser(change).catch((e) => { console.error(`check-hover: ${e.message}`); process.exit(1); });
async function worker(list) {
  const { send, run, go } = await browser.tab();
  await send('Emulation.setFocusEmulationEnabled', { enabled: true }); // A tab in the back runs its timers slowly.
  await send('Page.addScriptToEvaluateOnNewDocument', { source: quiet });
  for (let job; (job = list.shift());) {
    const [page, [width, height]] = job;
    const from = Date.now();
    try {
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
      await go(page);
      const r = await run(`document.fonts.ready.then(function () { return (${test})(${MIN}, ${JSON.stringify(ON_PHOTO.map((p) => p[0]))}); })`);
      if (process.argv.includes('--times')) console.log(page, width, Date.now() - from, r.clicks);
      total.tested += r.tested; total.clicks += r.clicks; total.photo += r.photo;
      if (!r.tested) errors.push(`${page} at ${width} px: no links were tested`);
      const was = missed.get(page); if (!was) missed.set(page, r); else for (const m of new Set(was.missed)) if (!r.shown.includes(m) && r.missed.includes(m)) errors.push(`${page} never shown, so not tested: ${m}`);
      for (const f of r.found) {
        const into = f.kind === 'photo' ? photos : problems, key = `${f.kind}|${f.where}|${f.ink}|${f.back}`;
        const p = into.get(key) || { ...f, labels: new Set(), pages: new Set(), widths: new Set(), texts: new Set() }; into.set(key, p);
        p.labels.add(f.label); p.pages.add(page); p.widths.add(width); f.texts.forEach((t) => p.texts.add(t));
      }
    } catch (e) { errors.push(`${page} at ${width} px: ${e.message}`); }
  }
}
try { const list = WIDTHS.flatMap((w) => pages.map((p) => [p, w])); await Promise.all(Array.from({ length: 8 }, () => worker(list))); } finally { await browser.close(); }

const few = (set, n) => { const a = [...set]; return a.slice(0, n).join(', ') + (a.length > n ? ` and ${a.length - n} more` : ''); };
const line = (p) => `${few([...p.texts].map((t) => `"${t}"`), 4)}\n    ${p.kind === 'low' ? `${p.n.toFixed(2)} to 1, ${p.ink} on ${p.back}` : 'over a photo'}, when ${few(p.labels, 3)}, at ${few(p.widths, 2)} px${p.after ? `, after ${p.after}` : ''}\n    ${p.where}\n    ${few(p.pages, 4)}`;
if (process.argv.includes('--photos')) console.log(`Over a photo, checked by eye:\n${[...photos.values()].map(line).join('\n')}\n`);
if (errors.length || problems.size) {
  const list = [...problems.values()], low = list.filter((p) => p.kind === 'low').sort((a, b) => a.n - b.n), un = list.filter((p) => p.kind === 'unlisted');
  if (low.length) console.error(`Hard to read, below ${MIN} to 1:\n${low.map(line).join('\n')}`);
  if (un.length) console.error(`Over a photo and not named in ON_PHOTO:\n${un.map(line).join('\n')}`);
  if (errors.length) console.error(errors.sort().join('\n'));
  console.error(`check-hover: FAILED, ${low.length} hard to read, ${un.length} over an unnamed photo, ${errors.length} errors, on ${pages.length} pages`); process.exit(1);
}
console.log(`check-hover: ${total.tested} links and buttons on ${pages.length} pages, at two widths and after ${total.clicks} clicks and choices, are readable when hovered, focused and tapped (${total.photo} over a photo are checked by eye)`);
process.exit(0);
