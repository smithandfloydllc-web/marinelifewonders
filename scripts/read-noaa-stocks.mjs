// Makes the US part of the fish look-up on the overfishing page.
//
//   node scripts/read-noaa-stocks.mjs TABLES.pdf "2026-09-30" https://www.fisheries.noaa.gov/s3/.../tables.pdf
//
// TABLES.pdf is NOAA's quarterly "Stock Status Tables", saved by hand from
// https://www.fisheries.noaa.gov/national/population-assessments/fishery-stock-status-updates
// The second argument is the day the status counts from, and the third is the file's own address, which the page links to.
// This script makes no request. It needs pdftotext. It counts what it read and stops if the totals are not NOAA's own totals:
// put those in TOTALS first (they are in NOAA's "Summary of Stock Status Changes" for the same quarter).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const [file, asOf, url] = process.argv.slice(2);
if (!file || !/^\d{4}-\d\d-\d\d$/.test(asOf || '') || !url) { console.error('Usage: node scripts/read-noaa-stocks.mjs TABLES.pdf YYYY-MM-DD ADDRESS'); process.exit(1); }
// Third quarter of 2026. A: the 175 main stocks. C: the other 349.
const TOTALS = { A: { fast: { no: 143, yes: 8, unknown: 24 }, small: { no: 137, yes: 19, unknown: 19 } }, C: { fast: { no: 215, yes: 6, unknown: 128 }, small: { no: 89, yes: 22, unknown: 238 } } };

const lines = execFileSync('pdftotext', ['-raw', '-enc', 'UTF-8', file, '-']).toString('utf8').replace(/\f/g, '\n').split('\n').map((l) => l.trim());
const WHO = '(?:Atlantic HMS|CFMC|GMFMC|MAFMC|NEFMC|NPFMC|PFMC|SAFMC|WPFMC)', START = new RegExp(`^(${WHO}(?: ?/ ?${WHO})*)\\b ?(.*)$`);
const rows = [];
let table = null, cur = null;
for (const l of lines) {
  const t = l.match(/^\*?Table ([A-G])\./);
  if (t) { table = t[1]; continue; }
  if (!l || l.startsWith('National Marine Fisheries')) continue;
  const m = l.match(START);
  if (m) {
    // "NEFMC" / "/" / "MAFMC": one row shared by two councils
    if (cur && cur.table === table && cur.text.every((x) => x === '/')) { cur.who += ` / ${m[1]}`; cur.text = m[2] ? [m[2]] : []; } else rows.push(cur = { table, who: m[1], text: m[2] ? [m[2]] : [] });
  } else if (cur) cur.text.push(l);
}
const word = { No: 'no', Yes: 'yes', Unknown: 'unknown', Rebuilding: 'no', Rebuilt: 'no', Exception: 'unknown' };
const stocks = [];
for (const r of rows.filter((x) => x.table === 'A' || x.table === 'C')) {
  const t = r.text.join(' ').split(/ (?:\d{1,2} )?Jurisdiction FMP Stock/)[0].replace(/\bNo ?- ?(?:Rebuilding)?/g, 'Rebuilding ').replace(/NA Exception (\d)/g, 'Exception$1');
  const m = t.match(/^(.*?)\s*\**\s*(?<![\w-])(No|Yes|Unknown|Exception\d)\s+(Rebuilding|Rebuilt|No|Yes|Unknown|Exception\d)\s+(?:No|Yes|Unknown|NA)(?=\s|$)(.*)$/);
  if (!m) throw new Error(`Cannot read this row: ${t.slice(0, 160)}`);
  stocks.push({ table: r.table, who: r.who, name: m[1].replace(/[ *]+$/, ''), fast: word[m[2].replace(/\d/, '')], small: word[m[3].replace(/\d/, '')], growing: m[3] === 'Rebuilding', except: Number(m[2].match(/\d/)?.[0] || 0), plan: m[4].match(/Year (\d+) of (\d+) ?- ?year/)?.slice(1).map(Number) });
}
for (const t of ['A', 'C']) for (const what of ['fast', 'small']) {
  const got = { no: 0, yes: 0, unknown: 0 }; stocks.filter((s) => s.table === t).forEach((s) => got[s[what]]++);
  if (JSON.stringify(got) !== JSON.stringify(TOTALS[t][what])) throw new Error(`Table ${t}, ${what}: read ${JSON.stringify(got)}, NOAA says ${JSON.stringify(TOTALS[t][what])}`);
}

// The fish and shellfish people eat. [name on the page, the name NOAA uses, a stock to leave out]
const EAT = [['Albacore tuna', 'Albacore'], ['American plaice', 'American plaice'], ['Anchovy', 'Northern anchovy'], ['Bigeye tuna', 'Bigeye tuna'], ['Black sea bass', 'Black sea bass'], ['Bluefin tuna', '(?:Pacific )?[Bb]luefin tuna'], ['Bluefish', 'Bluefish'], ['Clams and quahogs', 'Atlantic surfclam|Ocean quahog'],
  ['Cod, Atlantic', 'Atlantic cod'], ['Cod, Pacific', 'Pacific cod'], ['Conch, queen', 'Queen conch'], ['Dogfish, spiny', 'Spiny dogfish'], ['Flounder, summer (fluke)', 'Summer flounder'], ['Flounder, winter', 'Winter flounder'], ['Flounder, witch (gray sole)', 'Witch flounder'], ['Flounder, yellowtail', 'Yellowtail flounder'],
  ['Grouper, black', 'Black grouper'], ['Grouper, gag', 'Gag'], ['Grouper, Nassau', 'Nassau grouper'], ['Grouper, red', 'Red grouper'], ['Grouper, snowy', 'Snowy grouper'], ['Haddock', 'Haddock'], ['Hake, red', 'Red hake'], ['Hake, silver (whiting)', 'Silver hake'], ['Hake, white', 'White hake'], ['Halibut, Atlantic', 'Atlantic halibut'],
  ['Herring, Atlantic', 'Atlantic herring'], ['King crab', '(?:Red|Blue|Golden) king crab'], ['Lingcod', 'Lingcod'], ['Lobster, spiny', 'Caribbean spiny lobster'], ['Mackerel, Atlantic', 'Atlantic mackerel'], ['Mackerel, king', 'King mackerel'], ['Mackerel, Spanish', 'Spanish mackerel'], ['Mahi-mahi (dolphinfish)', 'Dolphinfish'], ['Monkfish (goosefish)', 'Goosefish'],
  ['Pacific whiting (hake)', 'Pacific hake'], ['Pollock, Alaska', 'Walleye pollock'], ['Pollock, Atlantic', 'Pollock'], ['Redfish and ocean perch', 'Acadian redfish|Pacific ocean perch'], ['Sablefish (black cod)', 'Sablefish'], ['Salmon, Atlantic', 'Atlantic salmon'], ['Salmon, sockeye', 'Sockeye salmon'], ['Sardine, Pacific', 'Pacific sardine'], ['Scallops', 'Sea scallop|Weathervane scallop'], ['Scup (porgy)', 'Scup'],
  ['Shortfin mako shark', 'Shortfin mako'], ['Shrimp', '(?:Brown|Pink|White|Royal red|Brown rock) shrimp'], ['Skates', '(?:Little|Winter|Thorny|Barndoor|Smooth|Clearnose|Rosette|Big|Longnose) skate'], ['Skipjack tuna', 'Skipjack tuna'], ['Snapper, red', 'Red snapper'], ['Snapper, vermilion', 'Vermilion snapper'], ['Snapper, yellowtail', 'Yellowtail snapper'], ['Snow crab and Tanner crab', 'Snow crab|Southern Tanner crab'],
  ['Sole, Dover', 'Dover sole'], ['Sole, petrale', 'Petrale sole'], ['Sole, yellowfin', 'Yellowfin sole'], ['Squid', 'Longfin inshore squid|Northern shortfin squid|Opalescent inshore squid'], ['Swordfish', 'Swordfish'], ['Tilefish', 'Tilefish|Blueline tilefish'], ['Yellowfin tuna', 'Yellowfin tuna']];
const out = [], many = /\||\(\?:(?!Pacific \))/;
for (const [fish, pattern] of EAT) {
  const re = new RegExp(`(?:^|\\s)(${pattern}) - (.+)$`);
  const got = stocks.map((s) => [s, s.name.match(re)]).filter(([s, m]) => m && !(fish === 'Pollock, Atlantic' && /Walleye/.test(s.name)) && !(fish === 'Tilefish' && false));
  if (!got.length) throw new Error(`No stock for ${fish}`);
  got.forEach(([s, m]) => out.push({ fish, kind: many.test(pattern) ? m[1] : undefined, place: m[2].replace(/\s*&.*$/, ''), fast: s.fast, small: s.small, growing: s.growing || undefined, plan: s.plan, except: s.except || undefined }));
}
fs.writeFileSync('src/_data/stocksUs.json', `${JSON.stringify({ asOf, url, stocks: out }).replace(/\},\{/g, '},\n{')}\n`);
console.log(`${stocks.length} stocks read, totals match. ${out.length} kept, for ${EAT.length} fish.`);
