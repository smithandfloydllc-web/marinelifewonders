// The life cycle guide: "follow one egg", nest warmth, years at sea and first nests.
// days: laying to hatching, shortest to longest. sea: years in the open ocean (null: seaText says why). first: the
// youngest and oldest single turtles found at a first nest, in years (null: no upper limit known). usual: averages and
// estimates, shown beside the range and never as its limit. Where the profile gives a range, the numbers are the profile's and "proof" holds them to it.
// The wider day ranges for the green, leatherback, hawksbill and flatback join studies from different beaches, which are
// listed on the page. The sums are done by src/_includes/egg-render.js, on the server and in the browser alike.
import fs from 'node:fs';

const EGGS = {
  leatherback: { days: [52, 91], first: [12, 28], usual: { say: 'Averages', ages: [9, 20] }, sea: null, seaText: 'Not known', eggs: '60 to 100', back: '2 to 4 years', clutch: '5 to 7',
    eggsText: 'With 60 to 100 others, plus some small ones that have no yolk.', hatchText: 'Most take about two months. In 867 Brazilian nests the time ran from 52 to 91 days.',
    seaNote: 'No one knows where young leatherbacks go. They are hardly ever seen until the shell is over 3 feet (1 m) long.', firstText: 'Growth rings put single turtles at 12 to 28 years. Some may start sooner, since one average is as low as 9.', unknown: 'Almost everything between the beach and a shell 3 feet (1 m) long.',
    pivot: [29.2, 30.4], rowText: '9 to 20', proof: ['A clutch holds about 60 to 100 eggs', '9 to 20 years on average', 'A female nests every 2 to 4 years', 'she lays 5 to 7 clutches'] },
  green: { days: [40, 97], first: [12, null], usual: { say: 'Most estimates', ages: [25, 35] }, sea: [1, 10], eggs: 'About 110', back: '2 to 5 years', clutch: '',
    eggsText: 'With about 109 others.', hatchText: 'Most take about two months. It can be as short as 40 days, in Malaysia, or as long as 97, in Hawaii.',
    seaNote: 'About 1 to 7 years in the northwest Atlantic, and 4 to 10 around Hawaii.', firstText: 'Turtles of known age in Mexico started at 12 to 20 years. Others start far later, and no upper limit is known.', unknown: 'Where the young go, and why some start to nest at twice the age of others.',
    pivot: [28, 30.3], rowText: '25 to 35', proof: ['about 110 eggs', 'every 2 to 5 years', 'Females at 25 to 35 years', 'between 82 and 87°F (28 and 30°C)'] },
  loggerhead: { days: [42, 75], first: [22.5, null], usual: { say: 'Averages', ages: [35, 38] }, sea: [7, 15], eggs: 'About 100', back: '2 to 3 years', clutch: '3 to 5',
    eggsText: 'With about 99 others.', hatchText: 'About two months for most. Warm sand is quicker than cool.',
    seaNote: 'By NOAA\'s account, 7 to 15 years.', firstText: 'The earliest found was 22 and a half years. Many start after the average, and no upper limit is known.', unknown: 'Where she spends her first years, and how long she will live.',
    pivot: [29, 29], rowText: 'About 35', proof: ['42 to 75 days', 'stay 7 to 15 years', 'the average at 36 to 38 and the earliest at 22 and a half', 'she nests every 2 to 3 years and lays 3 to 5 clutches'] },
  flatback: { days: [47, 64], first: [12, 23], usual: { say: 'Average', ages: [16] }, sea: null, seaText: 'None: it stays in shallow seas', eggs: 'About 50', back: 'About 3 years', clutch: '',
    eggsText: 'With about 49 others, the fewest of any sea turtle.', hatchText: 'About 48 days on Queensland beaches. The range is from eggs kept at steady warmth in a laboratory.',
    seaNote: 'Flatbacks never drift across the ocean. The young stay over the shallow shelf around Australia.', firstText: 'From growth marks in bone, in the one study so far. Others may start sooner or later.', unknown: 'Much of what the young do. They are too small for an ordinary satellite tag.',
    pivot: [29.3, 30.3], rowText: 'About 16', proof: ['gave ages from 12 to 23', 'About 48 days', 'balance point is 84.7°F (29.3°C). At Port Hedland it is 86.5°F (30.3°C)', 'too small for an ordinary satellite tag'] },
  hawksbill: { days: [47, 91], first: [15, null], usual: { say: 'NOAA\'s estimate', ages: [20, 35] }, sea: [1, 5], eggs: '130 to 160', back: '1 to 5 years', clutch: '3 to 5',
    eggsText: 'With 130 to 160 in the nest, one of the biggest clutches of any sea turtle.', hatchText: 'Most take about two months: 47 to 71 days on one Australian island, 49 to 91 in Hawaii.',
    seaNote: 'About 1 to 5 years, by NOAA\'s account. Other estimates are longer.', firstText: 'Bone rings from the United States gave 15 to 25 years, and studies in Australia 30 to 40. No upper limit is known.', unknown: 'How long the young stay at sea. Good sources disagree.',
    pivot: [29.2, 29.7], rowText: '20 to 35', proof: ['about 130 to 160 eggs each, every 1 to 5 years', 'NOAA says they stay about 1 to 5 years', '20 to 35 years'] },
  olive: { days: [45, 60], first: [10, 18], usual: { say: 'Average', ages: [14] }, sea: null, seaText: 'Not known', eggs: 'About 100', back: 'Every year for many', clutch: '1 to 3',
    eggsText: 'With about 99 others. If it is an arribada, thousands of nests may be laid around it in a few nights.', hatchText: '45 to 60 days for most. A few nests in the Maldives took up to 66.',
    seaNote: 'Nobody has followed them. A few young ones have been seen in deep water off Mexico.', firstText: 'The ages found in the Pacific. Others may start sooner or later.', unknown: 'Where the young live, and how many survive.',
    pivot: [29.3, 30.7], rowText: 'About 14', proof: ['45 to 60 days', 'About 14 years', 'one to three times a season'] },
  kemps: { days: [50, 60], first: [7, 22], usual: { say: 'Average', ages: [13] }, sea: [1, 2], eggs: 'About 100', back: '1 to 3 years', clutch: '2 to 3',
    eggsText: 'By day, unlike most, and with about 99 others.', hatchText: '50 to 60 days for most. In Mexico it has run from 42 to 62.',
    seaNote: 'About 1 to 2 years, adrift with floating seaweed.', firstText: 'From growth rings in bone. Others may start sooner or later.', unknown: 'Whether nests will rise again. They stopped climbing in 2010, and scientists have not settled why.',
    pivot: [30, 30.2], rowText: 'About 13', proof: ['50 to 60 days', 'For their first year or two they float', 'anywhere from 7 to 22 years', 'scientists have not settled it'] },
};
const ORDER = ['leatherback', 'green', 'loggerhead', 'flatback', 'hawksbill', 'olive', 'kemps'];
const START = '2026-06-15';
const TITLE = { leatherback: 'A leatherback egg', green: 'A green turtle egg', loggerhead: 'A loggerhead egg', flatback: 'A flatback egg', hawksbill: 'A hawksbill egg', olive: 'An olive ridley egg', kemps: "A Kemp's ridley egg" };

export default ({ by, prove, fail }, regions) => {
  const script = fs.readFileSync(new URL('../_includes/egg-render.js', import.meta.url), 'utf8');
  const EGG = new Function(`${script}; return EGG;`)();
  const kinds = ORDER.map((id) => {
    const e = EGGS[id]; prove(id, e.proof, `life cycle, ${id}`);
    for (const r of [e.days, e.first]) if (r[1] !== null && !(r[0] < r[1])) fail(`life cycle, ${id}: every answer must be a range`);
    // Months in which some place on the nesting list has this turtle laying.
    const on = regions.flatMap((r) => r.nests.filter((n) => n.id === id && n.on).map((n) => n.on));
    const when = Array.from({ length: 12 }, (_, i) => (on.some((o) => o[i] !== '0') ? '1' : '0')).join('');
    return { id, title: TITLE[id], short: by[id].short, baby: by[id].baby, url: by[id].url, when, whenText: `Nowhere on our nesting list has this turtle laying in that month. The dates below still show how long each stage takes.`, ...e };
  });
  const start = kinds.find((k) => k.id === 'loggerhead');
  const MIN = 26, MAX = 34, pct = (t) => Math.round((t - MIN) / (MAX - MIN) * 1000) / 10, f = (t) => Math.round(t * 9 / 5 + 32);
  const rows = kinds.map((k) => { const [lo, hi] = k.pivot, one = f(lo) === f(hi); return { short: k.short, pivot: k.pivot, a: pct(lo - (lo === hi ? 0.05 : 0)), b: pct(hi + (lo === hi ? 0.05 : 0)), label: one ? `About ${f(lo)}°F (${lo === hi ? lo : `${lo} to ${hi}`}°C)` : `${f(lo)} to ${f(hi)}°F (${lo} to ${hi}°C)` }; });
  return {
    kinds, start, startDate: START, example: EGG.follow(start, START), script,
    sexText: 'The warmth of the nest at about this time decides which.',
    tasks: ['Which stage has the widest range of dates? Why might that be?', 'How old will you be when this turtle may first nest?', 'The nest is dug in cooler sand. What might change?', 'A light is left on behind the beach. Which stage does it put at risk?'],
    client: Object.fromEntries(kinds.map(({ id, days, sea, seaText, first, usual, title, eggsText, hatchText, seaNote, firstText, unknown, when, whenText }) => [id, { days, sea, seaText, first, usual, title, eggsText, hatchText, seaNote, firstText, unknown, when, whenText }])),
    warmth: { min: MIN, max: MAX, at: 29.5, rows, ticks: [26, 28, 30, 32, 34].map((c) => ({ at: pct(c), f: f(c), c })),
      caption: 'The pale band is where a nest gives about as many males as females. It is a band because different beaches, and different studies, give different answers.' },
    seaBars: kinds.map((k) => ({ short: k.short, from: k.sea ? k.sea[0] : 0, to: k.sea ? k.sea[1] : 0, text: k.sea ? `${k.sea[0]} to ${k.sea[1]} years` : k.seaText })),
  };
};
