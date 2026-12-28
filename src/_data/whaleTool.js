// The whale size comparison tool: the finished chart and the first comparison, built at build time by the same
// code the page runs (src/_includes/ws-render.js), plus the data the page's script needs.
// Figures and sources: src/_data/whaleSizes.json. Drawings: src/_data/whaleShapes.js.
import fs from 'node:fs';
import shapes from './whaleShapes.js';

const sizes = JSON.parse(fs.readFileSync(new URL('./whaleSizes.json', import.meta.url), 'utf8'));
const source = fs.readFileSync(new URL('../_includes/ws-render.js', import.meta.url), 'utf8');
const WS = new Function(`${source}; return WS;`)();

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export default () => {
  const byId = Object.fromEntries(sizes.animals.map((a) => [a.id, a]));
  for (const a of sizes.animals) if (!shapes[a.id]) throw new Error(`whaleSizes.json: no drawing for ${a.id}`);
  for (const id of [...sizes.defaults, ...sizes.pairs.flat()]) if (!byId[id]) throw new Error(`whaleSizes.json: unknown animal ${id}`);
  const boxes = Object.fromEntries(Object.entries(shapes).map(([id, s]) => [id, { box: s.box }]));
  const cm = sizes.person.cm;
  const shown = sizes.defaults.map((id) => byId[id]);
  const [a, b] = sizes.pairs[0].map((id) => byId[id]);
  // The table: largest first by maximum length, then by typical length.
  const table = [...sizes.animals].sort((x, y) => ((y.max || y.typical || {}).m || 0) - ((x.max || x.typical || {}).m || 0));
  const client = {
    person: sizes.person, defaults: sizes.defaults, mode: sizes.mode, shapes: boxes,
    animals: sizes.animals.map(({ id, name, a, the, short, url, tag, typical, max, weight }) => ({ id, name, a, the, short, url, tag, typical, max, weight })),
  };
  return {
    ...sizes, byId, table,
    chart: WS.chart(shown, sizes.mode, cm, boxes),
    pair: WS.compare(a, b, cm, boxes),
    // The table's cells, as printed.
    cells: Object.fromEntries(sizes.animals.map((x) => [x.id, {
      typical: x.typical ? WS.len(x.typical) : '', typicalNote: x.typical ? cap(x.typical.who || (x.typical.m ? '' : 'adults, a range')) : '',
      max: x.max ? cap(WS.len(x.max)) : '', weight: x.weight ? cap(WS.weight(x.weight)) : '',
    }])),
    // The bus table: the animals the chart starts with, at their maximum lengths.
    bus: shown.map((x) => ({ name: x.name, len: WS.len(x.max), ft: x.max.ft })),
    tall: WS.tall(cm),
    client: JSON.stringify(client).replace(/</g, '\\u003c'),
  };
};
