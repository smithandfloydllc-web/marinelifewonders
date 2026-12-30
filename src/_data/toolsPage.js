// The tools page: every tool on the site under the question it answers, with a small preview of each.
// The previews are drawn from the same data as the tools. The ones with a month start on START_MONTH, and the page's
// script moves them to the visitor's own month.
import fs from 'node:fs';
import fauna from './fauna.js';
import seasons from './seasons.js';
import seenPage from './seenPage.js';
import consTool from './consTool.js';
import seaTool from './seaTool.js';

const json = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}.json`, import.meta.url), 'utf8'));
const get = (d) => (typeof d === 'function' ? d() : d);
const START_MONTH = 11; // December, counting from 0

export default () => {
  const F = fauna(), S = get(seasons), P = get(seenPage), C = get(consTool), sea = get(seaTool);
  const box = Object.fromEntries(F.arts.map((a) => [a.key, a.box]));
  const months = P.months;
  const img = (key, w) => { if (!box[key]) throw new Error(`toolsPage: no drawing called ${key}`); return `<img src="/img/art/${key}.svg" alt="" width="${Math.round(box[key][2] * 6)}" height="${Math.round(box[key][3] * 6)}" loading="lazy" style="width:${w}%">`; };
  const bars = (list, id) => { const top = Math.max(...list); return `<span class="tp-bars"${id ? ` id="${id}"` : ''}>${list.map((n, i) => `<i${i === START_MONTH ? ' class="on"' : ''} style="height:${Math.round(n / top * 100)}%"></i>`).join('')}</span>`; };
  // How many seasons are under way in each month, from the calendar's own list.
  const inSeason = months.map((_, m) => S.items.filter((i) => i.strip[m] !== '0').length);
  // The animal most often recorded near Seattle in each month, from the same counts as "What could I see?".
  const salish = P.coasts.find((c) => c.id === 'salish-sea');
  const top = months.map((_, m) => salish.species.reduce((a, b) => (b.months[m] > a.months[m] ? b : a)).name);
  const topArt = { Orca: 'orca-male', 'Humpback whale': 'humpback-whale' };
  if (top.some((n) => !topArt[n])) throw new Error('toolsPage: a new top animal near Seattle needs a drawing in topArt');
  const joins = months.map((_, m) => json('joinIn').places.reduce((n, p) => n + p.list.filter((l) => l.months[m] === '1').length, 0));
  // Yearly average pH at Station ALOHA, as a line.
  const ph = C.ph.years, lo = Math.min(...ph.map((y) => y.ph)), hi = Math.max(...ph.map((y) => y.ph));
  const line = ph.map((y, i) => `${(i / (ph.length - 1) * 96 + 2).toFixed(1)},${(4 + (hi - y.ph) / (hi - lo) * 42).toFixed(1)}`).join(' ');
  const chips = (list) => `<span class="tp-chips">${list.map((c) => `<b>${c}</b>`).join('')}</span>`;
  const at = 1 + 609.6 / 10.06, small = Math.round(Math.cbrt(1 / at) * 100);

  const groups = [
    { id: 'what', q: 'What did I see?', tools: [
      ['A whale', '/marine-mammals/types-of-whales/', 'Pick the blow, the back and the tail.', img('humpback-whale', 78)],
      ['A dolphin or a porpoise', '/compare/dolphin-vs-porpoise/', 'Pick your coast, then look at the back fin.', img('bottlenose-dolphin', 58) + img('harbor-porpoise', 36)],
      ['A seal or a sea lion', '/compare/seal-vs-sea-lion/', 'Watch how it moves.', img('california-sea-lion', 42) + img('harbor-seal', 46)],
      ['A manatee or a dugong', '/compare/manatee-vs-dugong/', 'Say where you were, then check the tail.', img('manatee', 74)],
      ['A sea turtle', '/tools/sea-turtle-identifier/', 'Start from the shell, the head, a track or a hatchling.', img('hawksbill', 46)],
      ['Something else', '/marine-life-a-z/', 'Pick what you noticed, or look up a name.', chips(['A', 'B', 'C', '…', 'Z'])],
    ] },
    { id: 'when', q: 'What could I see, and when?', tools: [
      ['When and where to see them', '/tools/when-and-where-to-see-marine-animals/', 'Enter your dates and a coast. You get what is in season, and how far back to stay.', `${bars(inSeason, 'tp-season')}<small><span data-month>${months[START_MONTH]}</span>: <b data-count="season">${inSeason[START_MONTH]}</b> seasons under way</small>`],
      ['What could I see?', '/tools/what-could-i-see/', 'Whales and dolphins people have photographed on four coasts, month by month.', `<span id="tp-top">${img(topArt[top[START_MONTH]], 62)}</span><small>Most recorded near Seattle in <span data-month>${months[START_MONTH]}</span>: <b data-count="top">${top[START_MONTH].toLowerCase()}</b></small>`],
      ['Which turtles nest where I am going?', '/sea-turtles/', 'Pick a place and a month.', img('loggerhead', 46)],
    ] },
    { id: 'size', q: 'How big is it?', tools: [
      ['Whale size comparison', '/tools/whale-size-comparison/', 'Sixteen animals beside a person of your height.', `<span class="tp-foot">${img('blue-whale', 88)}${img('person', 1.25)}</span>`],
      ['Compare two animals', '/tools/compare-animals/', `Any two of ${F.items.length}, to one scale, with their facts side by side.`, `<span class="tp-foot">${img('orca-longest', 74)}${img('sea-otter', 11)}</span>`],
      ['You against the records', '/ocean-animal-records/', 'Your height, age, breath and best sprint against the record holders.', '<span class="tp-lines"><i style="width:100%"></i><i style="width:54%"></i><i class="me" style="width:6%"></i></span><small>Oldest clam, oldest shark, you</small>'],
      ['Deep sea fish at life size', '/deep-sea/deep-sea-fish/', 'Match a bank card on your screen, and the fish turn true to size.', `<span class="tp-fish">${sea.art('hatchetfish')}</span>`],
    ] },
    { id: 'deep', q: 'How deep is it?', tools: [
      ['Ocean Depth Explorer', '/tools/ocean-depth-explorer/', 'Hang your own building, hill or dive in the water, to scale.', `<span class="tp-depth">${[200, 800, 3000, 2000, 4935].map((n) => `<i style="height:${(n / 109.35).toFixed(1)}%"></i>`).join('')}</span><small>The five zones, to scale</small>`],
      ['Ocean pressure calculator', '/tools/ocean-pressure-calculator/', 'Type a depth and watch a balloon shrink.', `<span class="tp-balloon"><i style="width:3.6rem"></i><i style="width:${(3.6 * small / 100).toFixed(2)}rem"></i></span><small>The same balloon at 2,000 ft (610&nbsp;m)</small>`],
      ['Which color disappears first?', '/ocean-zones/', 'Pick your clothes, then sink.', '<span class="tp-dots"><i style="background:#c8372d"></i><i style="background:#e58a2b"></i><i style="background:#e8c63a"></i><i style="background:#3f9150"></i><i style="background:#2c6fb0"></i></span>'],
    ] },
    { id: 'help', q: 'How can I help?', tools: [
      ['I found an animal in trouble', '/conservation/found-a-stranded-animal/', 'Say where you are for the number to call, and what to do while you wait.', '<strong class="tp-say">Do not push it back.</strong>'],
      ['Something to join', '/conservation/', 'Counts, cleanups and training, by country and month.', `${bars(joins, 'tp-join')}<small><span data-month>${months[START_MONTH]}</span>: <b data-count="join">${joins[START_MONTH]}</b> to join</small>`],
      ['Is this fish being overfished?', '/conservation/overfishing/', 'Look up a fish in the United States, UK, Ireland, Canada or Australia.', chips(['Cod', 'Haddock', 'Tuna'])],
      ['The sea since you were born', '/conservation/ocean-acidification/', 'Give a year and see how far the water has changed.', `<svg viewBox="0 0 100 50" aria-hidden="true"><polyline points="${line}" fill="none" stroke="#a8452f" stroke-width="2" stroke-linejoin="round"/></svg><small>Seawater pH near Hawaii, ${ph[0].y} to ${ph[ph.length - 1].y}</small>`],
    ] },
    { id: 'learn', q: 'Where do I start?', tools: [
      ['Marine biology in eight steps', '/start-here/', 'A free course for beginners, with a sheet to print and tick.', '<span class="tp-ticks">✓ ✓ ✓ ☐ ☐ ☐ ☐ ☐</span>'],
      ['Find the right book', '/marine-biology/best-books/', 'Say who it is for.', '<span class="tp-books"><i></i><i></i><i></i><i></i><i></i></span>'],
      ['Plan a career', '/marine-biology/how-to-become-a-marine-biologist/', 'Your next three steps, by country and stage.', chips(['1', '2', '3'])],
      ['Named the year you were born', '/marine-biology/', 'A sea animal that science first described in your year.', chips(['1985', '1996', '2010'])],
      ['Glossary', '/glossary/', 'What a word means and how to say it.', chips(['sih-TAY-shun'])],
    ] },
  ];
  const urls = groups.flatMap((g) => g.tools.map((t) => t[1]));
  if (new Set(urls).size !== urls.length) throw new Error('toolsPage: a tool is listed twice');
  return { groups, count: urls.length, client: JSON.stringify({ months, season: inSeason, join: joins, top: top.map((n) => n.toLowerCase()), art: top.map((n) => img(topArt[n], 62)) }).replace(/</g, '\\u003c') };
};
