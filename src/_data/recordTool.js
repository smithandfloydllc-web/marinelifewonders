// "You against the records" on /ocean-animal-records/, and the scale bars beside each record.
//
// The records themselves are in src/_data/records.json. `n` there is the number a bar is drawn from: meters long, meters
// down, hours or years. A record with `art` uses one of the site's own drawings (src/_data/fauna.js). `mine` writes the
// visitor's results. The build runs it for the person in the page, and the page runs the same code, so keep it plain.
import fs from 'node:fs';
import fauna from './fauna.js';

const PAIR = new Function(`${fs.readFileSync(new URL('../_includes/pair-render.js', import.meta.url), 'utf8')}; return PAIR;`)();
const groups = JSON.parse(fs.readFileSync(new URL('./records.json', import.meta.url), 'utf8'));
const all = Object.fromEntries(groups.flatMap((g) => g.items.map((r) => [r.id, r])));
const START = { cm: 170, age: 30, year: 2026 };
const NUM = { whale: all['largest-animal'].n, clam: all['oldest-clam'].n, shark: all['oldest-vertebrate'].n, turtle: 10.2 * 3600, beaked: 222 * 60, burst: 7 };

function mine(v, N) {
  var h = v.cm / 100, r1 = function (n) { return n >= 100 ? Math.round(n).toLocaleString('en-US') : String(Math.round(n * 10) / 10); }, out = {};
  out.size = 'The longest blue whale is <b>' + r1(N.whale / h) + ' of you</b>, head to toe.';
  out.age = v.age > 0 ? 'The oldest clam lived <b>' + r1(N.clam / v.age) + ' times</b> as long as you have so far. One that began life when you did could still be here in <b>' + (v.year - v.age + N.clam) + '</b>.' : '';
  var fish = 100 / N.burst, mph = function (s) { return Math.round(100 / s * 2.23694); };
  out.run = v.run ? 'You ran at about <b>' + mph(v.run) + ' mph</b> (' + r1(100 / v.run) + ' meters per second). ' + (Math.abs(v.run - fish) < 0.3 ? 'That is a tie with a hunting sailfish.' : v.run < fish ? '<b>You are faster</b> than a sailfish was in the bursts that were filmed, at least on land.' : 'A hunting sailfish would beat you by <b>' + r1(v.run - fish) + ' seconds</b>.') : 'At the bursts filmed on a hunt, a sailfish would cover 100 meters in about <b>' + Math.round(fish) + ' seconds</b>.';
  return out;
}
function breath(s, N) {
  var t = function (n) { return n < 60 ? Math.round(n) + (Math.round(n) === 1 ? ' second' : ' seconds') : Math.floor(n / 60) + ' min ' + Math.round(n % 60) + ' s'; }, x = function (n) { return Math.round(n).toLocaleString('en-US'); };
  return 'You: <b>' + t(s) + '</b>. The whale went <b>' + x(N.beaked / s) + ' times</b> as long, and the turtle <b>' + x(N.turtle / s) + ' times</b>.';
}

export default () => {
  const F = fauna(), arts = Object.fromEntries(F.arts.map((a) => [a.key, [a.box[2], a.box[3], a.ref]]));
  const bars = {};
  for (const g of groups) {
    const items = g.items.filter((r) => r.n), W = Math.max(...items.map((r) => (r.art ? PAIR.wide({ art: r.art, m: r.n }, arts) : r.n)));
    for (const r of items) {
      if (r.art && !arts[r.art]) throw new Error(`records.json: no drawing called ${r.art}`);
      bars[r.id] = r.art ? PAIR.img(r.art, PAIR.wide({ art: r.art, m: r.n }, arts), W, arts) : `<i style="width:${Math.round(r.n / W * 1000) / 10}%"></i>`;
    }
    if (g.id === 'size') bars.you = PAIR.img('person', 0.28 * START.cm / 100, W, arts);
  }
  const whaleW = PAIR.wide({ art: 'blue-whale', m: NUM.whale }, arts) + 0.4 + 0.28 * 2.5;
  return {
    total: groups.reduce((n, g) => n + g.items.length, 0), bars, start: START, mine: mine(START, NUM), tall: PAIR.tall(START.cm),
    whale: PAIR.img('blue-whale', PAIR.wide({ art: 'blue-whale', m: NUM.whale }, arts), whaleW, arts), you: PAIR.img('person', 0.28 * START.cm / 100, whaleW, arts), youPer: 0.28 / 100 / whaleW * 100,
    agePct: START.age / NUM.clam * 100, sharkPct: NUM.shark / NUM.clam * 100, num: JSON.stringify(NUM), source: `${mine.toString()}\n${breath.toString()}`,
  };
};
