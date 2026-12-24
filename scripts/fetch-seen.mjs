// Saves monthly totals of whale and dolphin records for the "What could I see?" prototype.
//
//   node scripts/fetch-seen.mjs
//
// Writes src/_data/seen.json. The page reads that file, so a visitor's browser never calls iNaturalist.
//
// What is counted: iNaturalist observations of whales, dolphins and porpoises (Cetacea) that are
// research grade, not captive, and licensed CC0 or CC BY by the observer, inside each coast's boxes.
//
// iNaturalist's API Recommended Practices (https://www.inaturalist.org/pages/api+recommended+practices,
// read December 24, 2026) ask for about one request a second, no more than about 10,000 a day, a
// User-Agent that names the application, no sign-in unless it is needed, and no bulk downloading.
// This script makes one small counting request per box per month, and one more per box to count the
// records left out by the license filter (78 in all). It waits between requests,
// stops for a minute if it is told to slow down, and downloads no photos or sounds.
import fs from 'node:fs';

const API = 'https://api.inaturalist.org/v1/observations';
const USER_AGENT = 'whale-sightings-static-site-build/0.1 (one-off monthly totals)';
const WAIT_MS = 1200;
const CETACEA = 152871;

// Boxes are [south, west, north, east] in decimal degrees. Scotland needs three so that it
// leaves out Northern Ireland and the Northumberland coast.
const coasts = [
  { id: 'salish-sea', name: 'Seattle and Vancouver area', country: 'US and Canada',
    area: 'Puget Sound, the San Juan Islands, the Strait of Juan de Fuca and the Strait of Georgia',
    boxes: [[47.0, -124.8, 50.2, -122.0]] },
  { id: 'monterey-bay', name: 'Monterey Bay', country: 'US',
    area: 'Monterey Bay, California, from Santa Cruz to Point Lobos and out over the submarine canyon',
    boxes: [[36.4, -122.6, 37.1, -121.7]] },
  { id: 'cape-cod', name: 'Cape Cod', country: 'US',
    area: 'Cape Cod, Cape Cod Bay and Stellwagen Bank, Massachusetts, north to Cape Ann',
    boxes: [[41.4, -70.9, 42.6, -69.5]] },
  { id: 'scotland', name: 'Scotland', country: 'UK',
    area: 'The Scottish mainland coast, the Hebrides, Orkney and Shetland',
    boxes: [[55.85, -8.7, 61.0, -0.5], [55.4, -6.6, 55.85, -5.65], [54.72, -5.65, 55.85, -4.0]] },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let requests = 0;

async function ask(path, params) {
  const q = new URLSearchParams(params);
  for (let attempt = 1; attempt <= 3; attempt++) {
    await sleep(WAIT_MS);
    requests++;
    const res = await fetch(`${API}${path}?${q}`, { headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' } });
    if (res.status === 429) { console.warn('Asked to slow down. Waiting a minute.'); await sleep(60000); continue; }
    if (!res.ok) throw new Error(`iNaturalist answered ${res.status} for ${q}`);
    return res.json();
  }
  throw new Error('Still being asked to slow down. Try again later.');
}

const place = ([swlat, swlng, nelat, nelng]) => ({ taxon_id: CETACEA, quality_grade: 'research', captive: 'false', swlat, swlng, nelat, nelng });

// Records of each species in one box in one month, open licenses only.
async function counts(box, month) {
  const json = await ask('/species_counts', { ...place(box), license: 'cc0,cc-by', month, per_page: 500 });
  if (json.total_results > json.results.length) throw new Error('More species than one page holds');
  return json.results;
}

// How many research-grade records the box holds under any license, to show what the license filter leaves out.
async function anyLicense(box) {
  return (await ask('', { ...place(box), per_page: 0 })).total_results;
}

const today = new Date().toISOString().slice(0, 10);
const out = {
  fetched: today,
  source: 'iNaturalist',
  sourceUrl: 'https://www.inaturalist.org/',
  filters: 'Research-grade observations of whales, dolphins and porpoises (Cetacea), not captive, licensed CC0 or CC BY by the observer. All years up to the date fetched.',
  coasts: [],
};

for (const c of coasts) {
  const species = new Map();
  let everyLicense = 0;
  for (const box of c.boxes) everyLicense += await anyLicense(box);
  for (let month = 1; month <= 12; month++) {
    for (const box of c.boxes) {
      for (const r of await counts(box, month)) {
        const t = r.taxon;
        if (!species.has(t.id)) species.set(t.id, { taxonId: t.id, sci: t.name, rank: t.rank, inatName: t.preferred_common_name || t.name, months: Array(12).fill(0) });
        species.get(t.id).months[month - 1] += r.count;
      }
    }
    process.stdout.write(`${c.id} ${month}/12\r`);
  }
  const list = [...species.values()].map((s) => ({ ...s, total: s.months.reduce((a, b) => a + b, 0) })).sort((a, b) => b.total - a.total);
  const months = Array(12).fill(0).map((_, i) => list.reduce((a, s) => a + s.months[i], 0));
  out.coasts.push({ id: c.id, name: c.name, country: c.country, area: c.area, boxes: c.boxes, total: months.reduce((a, b) => a + b, 0), everyLicense, months, species: list });
  console.log(`${c.name}: ${out.coasts.at(-1).total} of ${everyLicense} records, ${list.length} species`);
}

fs.writeFileSync(new URL('../src/_data/seen.json', import.meta.url), `${JSON.stringify(out, null, 1)}\n`);
console.log(`Saved src/_data/seen.json after ${requests} requests.`);
