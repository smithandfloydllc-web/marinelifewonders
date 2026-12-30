// The fish look-up on the overfishing page. Two official findings for each stock, never mixed: is it caught too fast, and is the
// population too small. US: stocksUs.json, made by scripts/read-noaa-stocks.mjs. The rest: stocksOther.json, by hand from the
// sources in RESEARCH-NOTES.md, batch 6.
import fs from 'node:fs';

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../_data/${f}`, import.meta.url), 'utf8'));
const us = read('stocksUs.json'), other = read('stocksOther.json');
const longDate = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

// NOAA's place names in plain words.
const PLACES = [[/ \(Cook Inlet EEZ\)/, ', Cook Inlet, Alaska'], [/Aggregate Other sockeye salmon stock complex/, 'Other rivers'], [/Kasliof/, 'Kasilof'], [/Kenai Late Run/, 'Kenai River late run'], [/^Northern Subpopulation$/, 'Northern group, off the US West Coast'], [/ \/ /g, ' and '],
  [/Western and Central and West Yakutat Gulf of Alaska/, 'Western and central Gulf of Alaska'], [/Gulf of America/, 'Gulf of Mexico'], [/Northwestern Atlantic Coast/, 'Northeast coast'], [/Southern Atlantic Coast/, 'Southeast coast'], [/Mid-Atlantic Coast/, 'Mid-Atlantic coast'], [/Southern Pacific Coast/, 'Southern Pacific coast'], [/Northern Pacific Coast/, 'Northern Pacific coast'], [/(Atlantic|Pacific) Coast/, '$1 coast'],
  [/^Central Western Pacific/, 'Western and central Pacific'], [/^Caribbean$/, 'US Caribbean'], [/^Bogoslof$/, 'Bogoslof Island, Alaska'], [/^Arctic Management Area$/, 'Arctic, north of Alaska'], [/^(Bristol Bay|Norton Sound|Pribilof Islands|Saint Matthew Island|(?:Western )?Aleutian Islands|(?:Eastern )?Bering Sea)$/, '$1, Alaska'], [/^Gulf of Maine and Cape Hatteras$/, 'Gulf of Maine to Cape Hatteras'], [/^Georges Bank and Cape Hatteras$/, 'Georges Bank to Cape Hatteras'], [/^Northwestern Atlantic coast$/, 'Northeast coast']];
const place = (p) => PLACES.reduce((s, [a, b]) => s.replace(a, b), p);

const usRows = us.stocks.map((s) => ({
  fish: s.fish, place: `${s.kind && s.kind.toLowerCase() !== s.fish.toLowerCase() ? `${s.kind}: ` : ''}${place(s.place)}`, fast: s.fast, small: s.small,
  smallNote: s.growing ? 'But still growing back to the target' : undefined, when: longDate(us.asOf), url: us.url, src: 'NOAA Fisheries',
}));
// Table G of the same file: managed with Canada by a treaty body, and kept outside NOAA's own totals.
usRows.push({ fish: 'Halibut, Pacific', place: 'Pacific coast and Alaska', fast: 'unknown', small: 'no', when: longDate(us.asOf), url: us.url, src: 'NOAA Fisheries' });

const low = (r) => (r.advice ? { ...r, advice: r.advice[0].toLowerCase() + r.advice.slice(1) } : r);
const sorted = (rows) => rows.map((r, i) => [r, i]).sort((a, b) => a[0].fish.localeCompare(b[0].fish, 'en') || a[1] - b[1]).map((x) => x[0]);
export const lands = [
  { id: 'us', name: 'United States', rows: sorted(usRows), first: 'Cod, Atlantic' },
  { id: 'uk', name: 'UK and Ireland', rows: sorted(other.uk.map(low)), first: 'Cod' },
  { id: 'ca', name: 'Canada', rows: sorted(other.ca), first: 'Cod, Atlantic' },
  { id: 'au', name: 'Australia', rows: sorted(other.au), first: 'Flathead' },
].map((l) => ({ ...l, fish: [...new Set(l.rows.map((r) => r.fish))] }));

const SAY = { yes: 'Yes', no: 'No', unknown: 'Not known' };
export const say = (v) => { if (!SAY[v]) throw new Error(`Not a finding: ${v}`); return SAY[v]; };
export const firstCards = lands[0].rows.filter((r) => r.fish === lands[0].first);
const uk = (f, s) => lands[1].rows.filter((r) => r.fast === f && r.small === s).length, both = uk('yes', 'yes'), fastOnly = uk('yes', 'no'), smallOnly = uk('no', 'yes'), neither = uk('no', 'no');
export const ukBars = [['Caught too fast, and too few left', both], ['Only too few left', smallOnly], ['Only caught too fast', fastOnly], ['Neither', neither], ['Not known, one or both', lands[1].rows.length - both - fastOnly - smallOnly - neither]];

// FAO, The State of World Fisheries and Aquaculture 2026: 100 stocks for the 2,665 assessed, as they stood in 2023.
export const world = { over: 37.6, full: 46.9, under: 15.5 };
if (Math.abs(world.over + world.full + world.under - 100) > 0.01) throw new Error('The FAO shares do not add up to 100');
export const worldFish = () => {
  const fish = (x, y, c) => `<path class="${c}" transform="translate(${x},${y})" d="M0,9 C5,2.5 15,1.5 23,7 L30,2 L28.4,9 L30,16 L23,11 C15,16.5 5,15.5 0,9 Z"/>`;
  let s = '';
  for (let i = 0; i < 100; i++) s += fish((i % 10) * 34 + 2, Math.floor(i / 10) * 21 + 1, i < 38 ? 'wf-over' : i < 85 ? 'wf-full' : 'wf-under');
  return `<svg class="world-fish" viewBox="0 0 342 212" role="img" aria-label="100 fish: 38 for overfished stocks, 47 for stocks fished to the limit and 15 for stocks that could take more fishing.">${s}</svg>`;
};
export const seas = [['Antarctic', 100], ['Northeast Pacific', 89.3], ['Southwest Pacific', 86.8], ['Western Central Atlantic', 68.5], ['Northeast Atlantic', 67.3, 'around Britain and Ireland'], ['Northwest Pacific', 67.0], ['Eastern Indian Ocean', 65.1], ['Eastern Central Pacific', 64.0], ['Southeast Atlantic', 60.0], ['Northwest Atlantic', 58.5, 'off New England and eastern Canada'], ['Western Indian Ocean', 58.3], ['Southwest Atlantic', 55.2], ['Western Central Pacific', 55.1], ['Southeast Pacific', 52.0], ['Eastern Central Atlantic', 47.1], ['Mediterranean and Black Sea', 45.7]];
