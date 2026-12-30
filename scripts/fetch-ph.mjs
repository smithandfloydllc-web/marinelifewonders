// Makes the data for "Since you were born" on the ocean acidification page.
//
//   node scripts/fetch-ph.mjs
//
// Asks the University of Hawaii for the Hawaii Ocean Time-series surface carbon dioxide file, once, through scripts/request.mjs,
// and writes src/_data/oceanPh.json. The page reads that file, so a visitor's browser never calls the university.
// Terms: the program gives "free and open access to its data set". Its set citation must stay on the page (see README).
// We use pHcalc_insitu: the pH at the sea's own temperature, worked out from dissolved carbon and alkalinity. It is the only
// column that runs from the first cruise to the last. The directly measured column starts in 1992 and has gaps.
import fs from 'node:fs';
import { request } from './request.mjs';

const URL_ = 'https://hahana.soest.hawaii.edu/hot/hotco2/HOT_surface_CO2.txt';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const lines = (await request(URL_, { accept: 'text/plain' })).body.toString('latin1').split(/\r?\n/);
const head = lines.findIndex((l) => l.startsWith('cruise\t')), cols = lines[head].split('\t').map((c) => c.trim());
const updated = lines.find((l) => l.startsWith('Last updated')).replace(/^Last updated (.*?) by.*$/, '$1').trim();
const D = cols.indexOf('date'), P = cols.indexOf('pHcalc_insitu');
if (D < 0 || P < 0) throw new Error('The file has new column names. Read it before using it.');

const points = [];
let cruises = 0;
for (const l of lines.slice(head + 1)) {
  const c = l.split('\t');
  if (!/^\d+$/.test(c[0].trim())) continue;
  cruises++;
  const ph = Number(c[P]), [d, m, y] = c[D].split('-');
  if (ph < 0) continue; // -999 means no reading
  if (!(ph > 7.9 && ph < 8.3)) throw new Error(`Odd pH: ${l}`);
  points.push([(Number(y) > 80 ? 1900 : 2000) + Number(y), MONTHS.indexOf(m) + 1, Number(d), ph]);
}
fs.writeFileSync('src/_data/oceanPh.json', `${JSON.stringify({ source: URL_, updated, cruises, points }).replace(/\],\[/g, '],\n[')}\n`);
console.log(`${points.length} readings from ${cruises} cruises, ${points[0].slice(0, 3).join('-')} to ${points.at(-1).slice(0, 3).join('-')}. File last updated ${updated}.`);
