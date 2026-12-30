// The compare tool: the pair in the page, built by the same code the page runs (src/_includes/pair-render.js), the data its
// script needs, and the pictures of the marine mammal line-up.
import fs from 'node:fs';
import fauna from './fauna.js';

const PAIR = new Function(`${fs.readFileSync(new URL('../_includes/pair-render.js', import.meta.url), 'utf8')}; return PAIR;`)();
const CM = 170;
// The line-up on /marine-mammals/: one animal from each group, longest first. [id, figure, group name, a line about the group, more]
const LINE = [
  ['orca', 'usual-male', 'Dolphins', 'The orca is the largest of them.', ['Which dolphin was it?', '/compare/dolphin-vs-porpoise/']],
  ['beluga-whale', 'usual-male', 'Whales', 'A small whale. A usual blue whale is more than five times as long.', ['Whales to scale', '/tools/whale-size-comparison/']],
  ['dugong', 'longest', 'Dugongs', 'A sea cow with a tail like a whale\'s.', ['Manatee vs dugong', '/compare/manatee-vs-dugong/']],
  ['manatee', 'usual', 'Manatees', 'A sea cow with a round tail. It grazes on plants in warm, shallow water.', null],
  ['walrus', 'usual-male', 'Walrus', 'Both sexes grow tusks.', ['Which seal was it?', '/compare/seal-vs-sea-lion/']],
  ['polar-bear', 'usual-male', 'Polar bear', 'A bear that hunts seals from the sea ice.', null],
  ['california-sea-lion', 'usual-male', 'Sea lions and fur seals', 'Small ear flaps, and flippers it can walk on.', ['Seal vs sea lion', '/compare/seal-vs-sea-lion/']],
  ['harbor-seal', 'usual', 'Seals', 'No ear flaps. It wriggles on its belly.', ['Which seal was it?', '/compare/seal-vs-sea-lion/']],
  ['harbor-porpoise', 'usual', 'Porpoises', 'Small and shy, with a triangle of a fin.', ['Dolphin vs porpoise', '/compare/dolphin-vs-porpoise/']],
  ['sea-otter', 'usual-male', 'Sea otter', 'The largest member of the weasel family.', null],
];

export default () => {
  const F = fauna(), fail = (m) => { throw new Error(`pairTool: ${m}`); };
  const arts = Object.fromEntries(F.arts.map((a) => [a.key, [a.box[2], a.box[3], a.ref]]));
  const [a, b] = ['blue-whale', 'orca'].map((id) => F.byId[id]), [f, g] = PAIR.best(a, b);
  const line = LINE.map(([id, fig, group, note, more]) => { const x = F.byId[id] || fail(id); return { x, f: PAIR.fig(x, fig) || fail(`${id} ${fig}`), group, note, more }; });
  if (line.some((l, i) => i && l.f.m > line[i - 1].f.m)) fail('the line-up is not longest first');
  const W = Math.max(...line.map((l) => PAIR.wide(l.f, arts))) + 0.4 + 0.28 * CM / 100;
  // The animals with a page of their own, longest first, for readers without JavaScript.
  const pages = F.items.filter((x) => x.page).map((x) => ({ x, f: x.figs.find((y) => y.cls === 'usual') || x.figs[0] })).sort((p, q) => q.f.m - p.f.m);
  const PW = Math.max(...pages.map((p) => PAIR.wide(p.f, arts))) + 0.6;
  const pic = (l, w) => PAIR.img(l.f.art, PAIR.wide(l.f, arts), w, arts);
  const client = { cm: CM, arts, animals: F.items.map((x) => ({ id: x.id, name: x.name, sci: x.sci, group: x.group, url: x.url, page: x.page, where: x.where, figs: x.figs.map(({ id, cls, sex, m, text, label, mid, rec, part, art }) => ({ id, cls, ...(sex && { sex }), m, text, label, ...(mid && { mid }), ...(rec && { rec }), ...(part && { part }), art })), ...(x.facts && { facts: x.facts }), ...(!x.page && { src: x.src }) })) };
  return { a, b, f, g, picture: PAIR.picture(a, f, b, g, CM, arts), lines: PAIR.lines(a, f, b, g, CM), tall: PAIR.tall(CM),
    line: line.map((l) => ({ ...l, low: PAIR.low(l.x.name), img: pic(l, W) })), you: PAIR.img('person', 0.28 * CM / 100, W, arts),
    pages: pages.map((l) => ({ ...l, img: pic(l, PW) })), pagesYou: PAIR.img('person', 0.28 * CM / 100, PW, arts),
    client: JSON.stringify(client).replace(/</g, '\\u003c') };
};
