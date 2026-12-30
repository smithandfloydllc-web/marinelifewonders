// Everything the four sea turtle guides share: the types page, the life cycle, the diet guide and the identifier.
// Figures come from the profiles (turtles.json and animalDisplays.json), so the guides cannot disagree with them. A
// number that a guide needs as a number is typed here beside "proof": words that must stand in that turtle's own
// profile, or the build stops. Facts found only for the guides carry their own source in "src". These parts are in src/_lib/:
//   turtleNesting.js   which species nest where and when, by region
//   turtleLife.js      egg to first nest: days, ages and nest warmth
//   turtleDiet.js      food by species and age, beaks, enemies, plastic
//   turtleKeys.js      the identifier: a view from above, a head, a track or a hatchling
import fs from 'node:fs';
import nesting from '../_lib/turtleNesting.js';
import life from '../_lib/turtleLife.js';
import diet from '../_lib/turtleDiet.js';
import keys from '../_lib/turtleKeys.js';

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');

// Largest first. m is the shell length drawn: the top of the adult range, as on the leatherback page. art and head name
// the drawings in turtle-art.njk; the two ridleys share a head and a hatchling.
const KINDS = [
  { id: 'leatherback', slug: 'leatherback-sea-turtle', short: 'Leatherback', m: 1.8, drawn: '6 ft (1.8 m)', head: 'leatherback', baby: 'leatherback' },
  { id: 'green', slug: 'green-sea-turtle', short: 'Green turtle', m: 1.2, drawn: '4 ft (1.2 m)', head: 'green', baby: 'green' },
  { id: 'loggerhead', slug: 'loggerhead-sea-turtle', short: 'Loggerhead', m: 1.07, drawn: '3 ft 6 in (1.07 m)', head: 'loggerhead', baby: 'loggerhead' },
  { id: 'flatback', slug: 'flatback-sea-turtle', short: 'Flatback', m: 1, drawn: '3 ft 3 in (1 m)', head: 'flatback', baby: 'flatback' },
  { id: 'hawksbill', slug: 'hawksbill-sea-turtle', short: 'Hawksbill', m: 0.91, drawn: '3 ft (0.91 m)', head: 'hawksbill', baby: 'hawksbill' },
  { id: 'olive', slug: 'olive-ridley-sea-turtle', short: 'Olive ridley', m: 0.76, drawn: '2 ft 6 in (0.76 m)', head: 'ridley', baby: 'ridley' },
  { id: 'kemps', slug: 'kemps-ridley-sea-turtle', short: "Kemp's ridley", m: 0.61, drawn: '2 ft (0.61 m)', head: 'ridley', baby: 'ridley' },
];

// Only a default export: a named one beside it would make Eleventy read this file as empty.
export default () => {
  const turtles = JSON.parse(read('./turtles.json')), displays = JSON.parse(read('./animalDisplays.json'));
  const fail = (m) => { throw new Error(`turtle guides: ${m}`); };
  const flat = (s) => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/[’]/g, "'").replace(/\s+/g, ' ');
  // The first thing in the profile's Diet line, for the row of seven: "Mainly crabs".
  const short = (diet) => { const s = diet.split(';')[0].replace(/ near the coast$/, ''); return `Eats ${s.charAt(0).toLowerCase()}${s.slice(1)}`; };
  const kinds = KINDS.map((k) => {
    const t = turtles.find((x) => x.slug === k.slug) || fail(`no profile for ${k.slug}`);
    const facts = Object.fromEntries(t.facts), show = displays[k.slug] || {};
    const text = flat([read(`../_includes/species-${k.slug}.njk`), JSON.stringify(show), t.facts.map((f) => f.join(': ')).join('\n'), t.lead].join('\n'));
    const food = short(facts.Diet), status = facts['IUCN Red List'].split(' (')[0];
    return { ...k, food, status, url: `/sea-turtles/${k.slug}/`, name: t.name, sci: t.sci, facts, show, text };
  });
  const by = Object.fromEntries(kinds.map((k) => [k.id, k]));
  // Every "proof" must be found word for word in the profile it names.
  const prove = (id, words, where) => { for (const w of [].concat(words || [])) if (!by[id].text.includes(w)) fail(`${where}: the ${by[id].short} profile does not say "${w}"`); };
  const ctx = { kinds, by, prove, fail };
  const where = nesting(ctx);
  const out = { kinds, by, nesting: where, life: life(ctx, where.regions), diet: diet(ctx), keys: keys(ctx, where.regions) };
  for (const k of kinds) { delete k.text; delete k.show; }
  return out;
};
