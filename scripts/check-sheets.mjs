// Prints the fact sheet of every animal page to PDF, on Letter and A4, and fails if one runs past a single page.
//
//   npm run check:sheets                       build, then test
//   node scripts/check-sheets.mjs --save DIR   also keep the PDFs, printed with 0.4 inch margins
//   node scripts/check-sheets.mjs --site DIR   test another build
//
// It needs Edge or Chrome on this computer, and it asks nothing of the internet. Cloudflare's build has no browser, so
// this is not part of `npm run check`. `npm run push:main` runs it.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { arg, openBrowser, ROOT } from './browser.mjs';

const SAVE = arg('--save');

// Browsers differ by a line or so. The test prints with wider margins than a browser's usual 0.4 inch, and keeps another
// half inch free at the foot. A sheet that passes here has room to spare.
const MARGIN = 0.5, SPARE = 0.5;
const PAPERS = { letter: [8.5, 11], a4: [8.27, 11.69] };
const MIN_TABLE_PT = 9.5, MIN_SOURCE_PT = 8;

const read = (f) => JSON.parse(readFileSync(join(ROOT, 'src/_data', f), 'utf8'));
const pages = [...read('species.json').map((s) => `/marine-mammals/${s.slug}/`), ...read('turtles.json').map((s) => `/sea-turtles/${s.slug}/`)];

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
const browser = await openBrowser().catch((e) => { console.error(`check-sheets: ${e.message}`); process.exit(1); });
async function worker(list) {
  const { send, run, go } = await browser.tab();
  for (let page; (page = list.shift());) {
    try {
      await go(page);
      const press = "window.print = function () {}; document.querySelector('[data-print-sheet]').click(); document.fonts.ready.then(function () { return document.body.classList.contains('print-sheet'); })";
      if (!await run(press)) { errors.push(`${page} the button did not open the sheet`); continue; }
      for (const [paper, [w, h]] of Object.entries(PAPERS)) {
        await send('Emulation.setEmulatedMedia', { media: 'print' });
        await send('Emulation.setDeviceMetricsOverride', { width: Math.floor((w - 2 * MARGIN) * 96), height: Math.floor((h - 2 * MARGIN) * 96), deviceScaleFactor: 1, mobile: false });
        await run(press);
        for (const b of await run(`document.fonts.ready.then(function () { return (${look})(${MIN_TABLE_PT}, ${MIN_SOURCE_PT}); })`)) errors.push(`${page} ${paper}: ${b}`);
        const pdf = async (m, foot) => Buffer.from((await send('Page.printToPDF', { paperWidth: w, paperHeight: h, marginTop: m, marginLeft: m, marginRight: m, marginBottom: foot, printBackground: false })).data, 'base64');
        await run(press);
        const n = ((await pdf(MARGIN, MARGIN + SPARE)).toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length; made += 1;
        if (n !== 1) errors.push(`${page} ${paper}: ${n} pages, not 1`);
        if (SAVE) { mkdirSync(SAVE, { recursive: true }); await run(press); writeFileSync(join(SAVE, `${page.split('/')[2]}-${paper}.pdf`), await pdf(0.4, 0.4)); }
      }
      await send('Emulation.setEmulatedMedia', { media: '' }); await send('Emulation.clearDeviceMetricsOverride', {});
    } catch (e) { errors.push(`${page} ${e.message}`); }
  }
}
try { const list = [...pages]; await Promise.all([1, 2, 3, 4].map(() => worker(list))); } finally { await browser.close(); }
if (errors.length || made !== pages.length * 2) { console.error(errors.sort().join('\n')); console.error(`check-sheets: FAILED, ${errors.length} problems in ${pages.length} fact sheets (${made} of ${pages.length * 2} printed)`); process.exit(1); }
console.log(`check-sheets: ${pages.length} fact sheets fit on one page, on Letter and A4`);
process.exit(0);
