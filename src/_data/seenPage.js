// Joins the saved iNaturalist totals (seen.json, written by scripts/fetch-seen.mjs) to our own notes on
// each animal and coast (seenGuide.json) for the "What could I see?" tool and for animal pages that show its charts.
// Nothing here calls the network: the page is built from the two files in this folder.
import fs from 'node:fs';

const read = (name) => JSON.parse(fs.readFileSync(new URL(`./${name}`, import.meta.url), 'utf8'));
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function () {
  const seen = read('seen.json');
  const guide = read('seenGuide.json');
  const { profileFrom, fewBelow, thinMonthBelow } = guide.limits;

  const coasts = seen.coasts.map((c) => {
    const species = c.species.map((s) => {
      const g = guide.animals[s.taxonId];
      if (!g) throw new Error(`seenGuide.json has no entry for ${s.sci} (${s.taxonId}), recorded at ${c.name}`);
      const local = g.local && g.local[c.id];
      const ocean = guide.coasts[c.id].ocean;
      const byOcean = (v) => (v && typeof v === 'object' ? v[ocean] : v);
      return {
        ...s, ...g,
        lc: g.lc || g.name.toLowerCase(),
        mix: byOcean(g.mix),
        mixShort: byOcean(g.mixShort),
        see: g.see && local ? `${g.see} ${local}` : g.see,
        src: [...(g.src || []), ...((g.localSrc && g.localSrc[c.id]) || [])],
        max: Math.max(...s.months),
        few: s.total < fewBelow,
      };
    });
    const full = species.filter((s) => s.total >= profileFrom);
    for (const s of full) {
      for (const key of ['see', 'mix', 'mixShort', 'spot', 'photo']) if (!s[key] || !s.src.length) throw new Error(`seenGuide.json: ${s.name} needs "${key}" (it has ${s.total} records at ${c.name})`);
    }
    return {
      ...c,
      ...guide.coasts[c.id],
      max: Math.max(...c.months),
      animals: species.length,
      thinnest: c.months.map((n, i) => ({ name: MONTHS[i], n })).sort((a, b) => a.n - b.n)[0],
      species: full,
      also: species.filter((s) => s.total < profileFrom),
      fewAnimals: full.filter((s) => s.few),
      thinMonths: c.months.map((n, i) => ({ name: MONTHS[i], n })).filter((m) => m.n < thinMonthBelow),
      links: c.boxes.map(([swlat, swlng, nelat, nelng], i) => ({
        label: (guide.coasts[c.id].boxNames || [])[i] || '',
        url: `https://www.inaturalist.org/observations?taxon_id=152871&quality_grade=research&license=cc0,cc-by&captive=false&swlat=${swlat}&swlng=${swlng}&nelat=${nelat}&nelng=${nelng}`,
      })),
    };
  });

  // The same totals by animal, for animal pages: byAnimal[taxonId] lists every coast, with zeros where there are no records.
  const byAnimal = {};
  for (const id of Object.keys(guide.animals)) {
    byAnimal[id] = seen.coasts.map((c) => {
      const s = c.species.find((x) => String(x.taxonId) === id);
      const months = s ? s.months : MONTHS.map(() => 0);
      const total = s ? s.total : 0;
      return { id: c.id, name: c.name, months, total, max: Math.max(...months, 1), few: total < fewBelow, coastTotal: c.total };
    });
  }

  return { fetched: seen.fetched, limits: guide.limits, months: MONTHS, letters: MONTHS.map((m) => m[0]), coasts, byAnimal };
}
