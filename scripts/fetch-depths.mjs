// Makes the depth chart's data for the deep sea creatures page.
//
//   node scripts/fetch-depths.mjs
//
// Asks OBIS (https://obis.org/) for every record of the ten animals, and for the data sets they come from, then writes
// src/_data/deepDepths.json. About 20 requests, all through scripts/request.mjs. The page reads the file, so a visitor's
// browser never calls OBIS. The reasons for every record left out are below and in RESEARCH-NOTES.md.
import fs from 'node:fs';
import { request } from './request.mjs';

const ANIMALS = [['giant-squid', 'Architeuthis dux'], ['colossal-squid', 'Mesonychoteuthis hamiltoni'], ['vampire-squid', 'Vampyroteuthis infernalis'], ['atolla-jellyfish', 'Atolla wyvillei'], ['giant-phantom-jelly', 'Stygiomedusa gigantea'],
  ['siphonophores', 'Praya dubia'], ['light-vomiting-shrimp', 'Heterocarpus ensifer'], ['sea-pig', 'Scotoplanes'], ['headless-chicken-monster', 'Enypniastes eximia'], ['tubeworms', 'Riftia pachyptila']];
const FIELDS = 'depth,minimumDepthInMeters,maximumDepthInMeters,dataset_id,absence,dropped,date_year,basisOfRecord,originalScientificName,decimalLatitude,decimalLongitude,institutionCode';

// Clear mistakes only. A record that is just unusual stays in, and the page says so under the table.
const MISTAKES = [
  ['vampire-squid', 'another animal: Stephanomia rubra is an old name for a siphonophore, Halistemma rubrum', (r) => r.originalScientificName === 'Stephanomia rubra'],
  ['atolla-jellyfish', 'another animal: Phialidium simplex is an old name for a small jellyfish, Clytia simplex', (r) => r.originalScientificName === 'Phialidium simplex'],
  ['tubeworms', 'wrong ocean: the giant tubeworm lives only at vents in the eastern Pacific, and this place is in the Atlantic', (r) => r.decimalLongitude > -80],
  ['colossal-squid', 'wrong ocean: the colossal squid lives only around Antarctica, and these places are in the tropics or the north', (r) => r.decimalLatitude > -35],
];
const REVIEW = '9dda6bd7-c159-44ba-aa3f-6c01914d7f78'; // a review that lists other collections' phantom jellies again

function license(text = '') {
  if (/NC|Non ?Commercial|NoDeriv|ShareAlike/.test(text) || text === 'Restricted') return null;
  if (/CC0|waived all rights/.test(text)) return 'CC0';
  if (/open-government/.test(text)) return 'Open Government Licence, Canada';
  if (/opendatacommons/.test(text)) return 'ODC-BY 1.0';
  return /CC-BY|Attribution/.test(text) ? 'CC BY 4.0' : null;
}
const api = async (path) => (await request(`https://api.obis.org/v3/${path}`, { accept: 'application/json' })).json;
const depthOf = (r) => r.depth ?? r.minimumDepthInMeters ?? r.maximumDepthInMeters;
const near = (a, b, d) => Math.abs(a.decimalLatitude - b.decimalLatitude) <= d && Math.abs(a.decimalLongitude - b.decimalLongitude) <= d;

// One catch can sit in two collections. Count it once.
function sameCatch(a, b) {
  const x = depthOf(a), y = depthOf(b), years = a.date_year && b.date_year;
  if (years && a.date_year !== b.date_year) return false;
  if (a.dataset_id === b.dataset_id || !years) return (near(a, b, 0.01) && Math.abs(x - y) <= 5) || ((a.dataset_id === REVIEW) !== (b.dataset_id === REVIEW) && near(a, b, 0.12) && Math.abs(x - y) <= Math.max(5, x / 100));
  return near(a, b, 0.02) && Math.abs(x - y) <= 5;
}

const out = [], credits = new Map(), total = {};
for (const [id, name] of ANIMALS) {
  const q = encodeURIComponent(name), sets = new Map((await api(`dataset?scientificname=${q}&size=1000`)).results.map((d) => [d.id, d]));
  const got = await api(`occurrence?scientificname=${q}&size=10000&fields=${FIELDS}`);
  if (got.total > got.results.length) throw new Error(`${name}: more records than one answer holds`);
  const left = {}, kept = [], drop = (why) => { left[why] = (left[why] || 0) + 1; total[why] = (total[why] || 0) + 1; };
  // The museum's own record is read before the review's copy of it.
  for (const r of got.results.sort((a, b) => (a.dataset_id === REVIEW) - (b.dataset_id === REVIEW))) {
    const set = sets.get(r.dataset_id) || {}, [min, max] = [r.minimumDepthInMeters, r.maximumDepthInMeters];
    if (/materialsample/i.test(r.basisOfRecord || '') || /DNA/.test(set.title || '')) { drop('a trace of DNA, not an animal'); continue; }
    if (r.absence || r.dropped) { drop('marked absent or dropped'); continue; }
    if (depthOf(r) == null) { drop('no depth'); continue; }
    if (!license(set.intellectualrights)) { drop('license does not allow use here'); continue; }
    const wrong = MISTAKES.find(([a, , test]) => a === id && test(r));
    if (wrong) { drop(wrong[1]); continue; }
    if (min != null && max != null && Math.abs(max - min) > 200) { drop('covers more than 200 m of depth'); continue; }
    if (depthOf(r) <= 0) { drop('depth given as zero'); continue; }
    if (kept.some((k) => sameCatch(k, r))) { drop('the same catch again'); continue; }
    kept.push(r);
  }
  const z = kept.map(depthOf).sort((a, b) => a - b), n = z.length, at = (p) => Math.round(z[Math.floor(p * (n - 1))]), bins = Array(Math.floor(z[n - 1] / 250) + 1).fill(0);
  z.forEach((v) => { bins[Math.floor(v / 250)]++; });
  out.push({ id, name, n, q: [0, 0.05, 0.25, 0.5, 0.75, 0.95, 1].map(at), bins });
  for (const r of kept) { const d = sets.get(r.dataset_id); if (!credits.has(d.id)) credits.set(d.id, { id: d.id, title: d.title.replace(/\s+/g, ' ').trim(), license: license(d.intellectualrights), n: 0 }); credits.get(d.id).n++; }
  console.log(`${name}: ${n} kept`, out.at(-1).q.join(' '), left, 'shallow', z.slice(0, 4).map(Math.round).join(' '), 'deep', z.slice(-4).map(Math.round).join(' '));
}
out.sort((a, b) => a.q[3] - b.q[3]);
const today = new Date().toLocaleDateString('en-CA'), rows = (list) => list.map((x) => `  ${JSON.stringify(x)}`).join(',\n');
fs.writeFileSync(new URL('../src/_data/deepDepths.json', import.meta.url), `{
 "source": "Ocean Biodiversity Information System (OBIS), https://obis.org/. Made by scripts/fetch-depths.mjs. See RESEARCH-NOTES.md for what was left out.",
 "accessed": "${today}",
 "bin": 250,
 "animals": [\n${rows(out)}\n ],
 "datasets": [\n${rows([...credits.values()].sort((a, b) => b.n - a.n))}\n ]\n}\n`);
console.log('Kept', out.reduce((a, x) => a + x.n, 0), 'from', credits.size, 'sets. Left out', total);
