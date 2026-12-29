// The family tree on /marine-mammals/are-orcas-dolphins/: rows from top to bottom, and where the branches meet.
// Branching: McGowen and others (2020). Drawings: Marine Life Wonders.
import whaleShapes from './whaleShapes.js';
import dolphins from './dolphinShapes.js';

const shapes = { ...dolphins, ...whaleShapes };
const rows = [
  { art: 'humpback-whale', name: 'Baleen whales', sub: 'Blue, gray, right' },
  { art: 'sperm-whale', name: 'Sperm whales' },
  { art: 'ganges-river-dolphin', name: 'South Asian', sub: 'river dolphins' },
  { art: 'cuviers-beaked-whale', name: 'Beaked whales' },
  { art: 'amazon-river-dolphin', name: 'Amazon river', sub: 'dolphin and its kin' },
  { art: 'beluga-whale', name: 'Beluga, narwhal' },
  { art: 'harbor-porpoise', name: 'Porpoises' },
  { art: 'bottlenose-dolphin', name: 'Other dolphins', sub: 'Bottlenose, pilots', on: true },
  { art: 'orca-male', name: 'The orca', on: true, orca: true },
];
const H = 58, TOP = -6, W = 78, LEAF = 128;

export default () => {
  const y = (i) => TOP + i * H + H / 2;
  const leaves = rows.map((r, i) => {
    const s = shapes[r.art], h = Math.round(W * s.box[3] / s.box[2] * 10) / 10;
    return { ...r, y: y(i), x: LEAF + 8, w: W, h, top: Math.round((y(i) - h / 2) * 10) / 10, box: s.box.join(' '), svg: s.svg.replace(/(id="|url\(#)((?:ds|df|ws)-)/g, `$1tree-$2`) };
  });
  // Each fork: its x, and the two things that meet there (a row number, or another fork).
  const forks = {}, lines = [];
  const at = (n) => (typeof n === 'number' ? { x: LEAF, y: y(n) } : forks[n]);
  const join = (id, x, a, b, on) => {
    const p = at(a), q = at(b);
    forks[id] = { x, y: (p.y + q.y) / 2 };
    lines.push({ d: `M${p.x},${p.y} H${x} V${q.y} H${q.x}`, on });
  };
  join('dolphins', 112, 7, 8, true);
  join('small', 98, 5, 6);
  join('kin', 82, 'small', 'dolphins');
  join('delphinida', 66, 4, 'kin');
  join('beaked', 50, 3, 'delphinida');
  join('platanista', 36, 2, 'beaked');
  join('toothed', 22, 1, 'platanista');
  join('all', 8, 0, 'toothed');
  return { leaves, lines, forks, height: TOP + rows.length * H + 22, y };
};
