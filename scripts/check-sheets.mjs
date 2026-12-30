// Prints the fact sheet of every animal page to PDF, on Letter and A4, and fails if one runs past a single page.
//
//   npm run check:sheets                       build, then test
//   node scripts/check-sheets.mjs --save DIR   also keep the PDFs, printed with 0.4 inch margins
//   node scripts/check-sheets.mjs --site DIR   test another build
//
// It needs Edge or Chrome on this computer, and it asks nothing of the internet. Cloudflare's build has no browser, so
// this is not part of `npm run check`. `npm run push:main` runs both.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, normalize, resolve } from 'node:path';

const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : ''; };
const ROOT = resolve(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const SITE = resolve(arg('--site') || join(ROOT, '_site'));
const SAVE = arg('--save');

// Browsers differ by a line or so. The test prints with wider margins than a browser's usual 0.4 inch, and keeps another
// half inch free at the foot. A sheet that passes here has room to spare.
const MARGIN = 0.5, SPARE = 0.5;
const PAPERS = { letter: [8.5, 11], a4: [8.27, 11.69] };
const MIN_TABLE_PT = 9.5, MIN_SOURCE_PT = 8;

const read = (f) => JSON.parse(readFileSync(join(ROOT, 'src/_data', f), 'utf8'));
const pages = [...read('species.json').map((s) => `/marine-mammals/${s.slug}/`), ...read('turtles.json').map((s) => `/sea-turtles/${s.slug}/`)];

const BROWSERS = [process.env.BROWSER_PATH, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
const exe = BROWSERS.find((p) => p && existsSync(p));
if (!exe) { console.error('check-sheets: no Edge or Chrome found. Set BROWSER_PATH to one.'); process.exit(1); }

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png' };
// There is no server: the browser asks for a file, and this hands it over from the build. The address is not a real one.
const base = 'http://sheets.test';
const fileFor = (url) => {
  const u = new URL(url); let f = join(SITE, normalize(decodeURIComponent(u.pathname)));
  if (u.origin !== base || !f.startsWith(SITE) || !existsSync(f)) return '';
  if (statSync(f).isDirectory()) f = join(f, 'index.html');
  return existsSync(f) ? f : '';
};

const profile = mkdtempSync(join(tmpdir(), 'mlw-sheets-'));
// Every address leads nowhere, so nothing here can reach the internet.
const browser = spawn(exe, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', '--host-resolver-rules=MAP * ~NOTFOUND', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((ok, no) => {
  let out = ''; const late = setTimeout(() => no(new Error('the browser did not start')), 20000);
  browser.stderr.on('data', (d) => { out += d; const m = /DevTools listening on (ws:\S+)/.exec(out); if (m) { clearTimeout(late); ok(m[1]); } });
});
const ws = new WebSocket(wsUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
let id = 0; const waiting = new Map(), events = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); if (m.error) w.no(new Error(m.error.message)); else w.ok(m.result); } else for (const f of [...events]) f(m);
};
const send = (method, params = {}, sessionId) => new Promise((ok, no) => { waiting.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId })); });

// Runs in the page, laid out as the paper is: what is cut off, too small, missing or not loaded.
const look = (tablePt, sourcePt) => {
  const bad = [], W = document.documentElement.clientWidth, seen = (e) => e.getClientRects().length > 0;
  for (const e of document.querySelectorAll('.page-head h1, .page-head .lead, .sheet, .sheet *, .sheet-art')) {
    if (!seen(e)) { bad.push(`hidden: ${e.tagName} ${(e.textContent || e.src || '').trim().slice(0, 40)}`); continue; }
    const r = e.getBoundingClientRect(); if (r.right > W + 1 || r.left < -1) bad.push(`cut off at the side: ${e.tagName} ${(e.textContent || '').trim().slice(0, 40)}`);
  }
  const pt = (e) => parseFloat(getComputedStyle(e).fontSize) * 0.75;
  for (const e of document.querySelectorAll('table.sheet th, table.sheet td')) if (pt(e) < tablePt - 0.01) { bad.push(`table text is ${pt(e)} pt`); break; }
  for (const e of document.querySelectorAll('.source-note.sheet, .source-note.sheet a')) if (pt(e) < sourcePt - 0.01) { bad.push(`source text is ${pt(e)} pt`); break; }
  for (const i of document.querySelectorAll('.sheet-art')) if (!i.naturalWidth) bad.push(`drawing did not load: ${i.src}`);
  if (!document.querySelector('table.sheet tr') || !document.querySelector('.source-note.sheet') || !document.querySelector('.sheet-foot.sheet') || !document.querySelector('.sheet-art')) bad.push('no table, sources, footer or drawing');
  return bad;
};

const errors = []; let made = 0;
async function worker(list) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Page.enable', {}, s); await send('Fetch.enable', {}, s);
  events.push((m) => {
    if (m.sessionId !== s || m.method !== 'Fetch.requestPaused') return;
    const { requestId, request } = m.params, f = fileFor(request.url);
    (f ? send('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [{ name: 'content-type', value: TYPES[extname(f)] || 'application/octet-stream' }], body: readFileSync(f).toString('base64') }, s)
      : send('Fetch.failRequest', { requestId, errorReason: 'NameNotResolved' }, s)).catch(() => {});
  });
  const run = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, s); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  for (let page; (page = list.shift());) {
    try {
      const loaded = new Promise((ok) => { const f = (m) => { if (m.sessionId === s && m.method === 'Page.loadEventFired') { events.splice(events.indexOf(f), 1); ok(); } }; events.push(f); });
      await send('Page.navigate', { url: base + page }, s); await loaded;
      const press = "window.print = function () {}; document.querySelector('[data-print-sheet]').click(); document.fonts.ready.then(function () { return document.body.classList.contains('print-sheet'); })";
      if (!await run(press)) { errors.push(`${page} the button did not open the sheet`); continue; }
      for (const [paper, [w, h]] of Object.entries(PAPERS)) {
        await send('Emulation.setEmulatedMedia', { media: 'print' }, s);
        await send('Emulation.setDeviceMetricsOverride', { width: Math.floor((w - 2 * MARGIN) * 96), height: Math.floor((h - 2 * MARGIN) * 96), deviceScaleFactor: 1, mobile: false }, s);
        await run(press);
        for (const b of await run(`document.fonts.ready.then(function () { return (${look})(${MIN_TABLE_PT}, ${MIN_SOURCE_PT}); })`)) errors.push(`${page} ${paper}: ${b}`);
        const pdf = async (m, foot) => Buffer.from((await send('Page.printToPDF', { paperWidth: w, paperHeight: h, marginTop: m, marginLeft: m, marginRight: m, marginBottom: foot, printBackground: false }, s)).data, 'base64');
        await run(press);
        const n = ((await pdf(MARGIN, MARGIN + SPARE)).toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length; made += 1;
        if (n !== 1) errors.push(`${page} ${paper}: ${n} pages, not 1`);
        if (SAVE) { mkdirSync(SAVE, { recursive: true }); await run(press); writeFileSync(join(SAVE, `${page.split('/')[2]}-${paper}.pdf`), await pdf(0.4, 0.4)); }
      }
      await send('Emulation.setEmulatedMedia', { media: '' }, s); await send('Emulation.clearDeviceMetricsOverride', {}, s);
    } catch (e) { errors.push(`${page} ${e.message}`); }
  }
}
try { const list = [...pages]; await Promise.all([1, 2, 3, 4].map(() => worker(list))); } finally {
  const gone = new Promise((ok) => browser.once('exit', ok)); send('Browser.close').catch(() => {}); await Promise.race([gone, new Promise((ok) => setTimeout(ok, 4000))]);
  ws.close(); try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* The system clears its temporary folder. */ }
}
if (errors.length || made !== pages.length * 2) { console.error(errors.sort().join('\n')); console.error(`check-sheets: FAILED, ${errors.length} problems in ${pages.length} fact sheets (${made} of ${pages.length * 2} printed)`); process.exit(1); }
console.log(`check-sheets: ${pages.length} fact sheets fit on one page, on Letter and A4`);
process.exit(0);
