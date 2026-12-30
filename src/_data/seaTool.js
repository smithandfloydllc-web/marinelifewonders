// What the deep-sea pages show before any script runs, drawn by the same code the browser uses (src/_includes/sea-render.js),
// plus the trench drawn at its true proportions, which never changes in the browser.
import fs from 'node:fs';
import shapes from './deepShapes.js';
import { fish, symbols, sheets, ruler, bar } from '../_lib/deepFish.js';
import { depthPanel, depths, depthsOf, feet, meters, longest } from '../_lib/deepDepths.js';

const read = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const SEA = new Function(`${read('../_includes/sea-render.js')}; return SEA;`)();
const land = JSON.parse(read('./landmarks.json'));
const shape = JSON.parse(read('./trenchShape.json'));
const hung = (id) => land.hang.find((i) => i.id === id);

// Where the trench wall north of the deepest point reaches a depth, in km (negative is north).
const wallAt = (depth) => {
  const w = shape.trench.filter(([x]) => x <= 0).reverse();
  for (let i = 1; i < w.length; i++) if (w[i][1] <= depth) { const [x1, z1] = w[i - 1], [x2, z2] = w[i]; return x1 + (x2 - x1) * (z1 - depth) / (z1 - z2); }
  return w[w.length - 1][0];
};
const clip = (line, a, b) => {
  const at = (x) => { for (let i = 1; i < line.length; i++) if (line[i][0] >= x) { const [x1, z1] = line[i - 1], [x2, z2] = line[i]; return z1 + (z2 - z1) * (x - x1) / (x2 - x1); } return line[line.length - 1][1]; };
  return [[a, at(a)], ...line.filter(([x]) => x > a && x < b), [b, at(b)]];
};
const n1 = (v) => Number(v.toFixed(1));

// The trench to scale, with the same scale across as down. from/to: the window in km. w: width in drawing units (about px).
// marks: [{ n, d }] numbered depths, drawn on the north wall with their numbers above. everest: adds Mount Everest above the sea.
function trench({ from, to, w, marks = [], everest = false, id = 't' }) {
  const k = w / (to - from), top = everest ? 9.4 * k : 0, H = n1(top + 11.7 * k), X = (km) => n1((km - from) * k), Y = (m) => n1(top + (m / 1000) * k);
  const line = clip(shape.trench, from, to), f = w < 500 ? 12 : 14;
  let s = `<svg viewBox="0 0 ${w} ${H}" role="img" aria-label="The Mariana Trench in cross-section, with the same scale across as down: a wide valley with gently sloping sides${everest ? ', and Mount Everest above the sea to the same scale' : ''}">`;
  if (everest) {
    const e = clip(shape.everest, from, to);
    s += `<rect width="${w}" height="${n1(top)}" fill="#E7F3F2"/><path d="M0 ${n1(top)}L${e.map(([x, z]) => `${X(x)} ${n1(top - (z / 1000) * k)}`).join('L')}L${w} ${n1(top)}Z" fill="#8a9aa0"/>`;
  }
  s += `<defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5fa9b1"/><stop offset=".03" stop-color="#167D8D"/><stop offset=".12" stop-color="#103B50"/><stop offset="1" stop-color="#071D2B"/></linearGradient></defs><rect y="${n1(top)}" width="${w}" height="${n1(H - top)}" fill="url(#${id})"/>`;
  s += `<path d="M0 ${Y(6000)}H${w}" stroke="#83C5BE" stroke-opacity=".6" stroke-dasharray="3 4"/>`;
  s += `<path d="M0 ${H}L${line.map(([x, z]) => `${X(x)} ${Y(z)}`).join('L')}L${w} ${H}Z" fill="#b9a684"/>`;
  if (marks.length) {
    // Numbers sit in the water, evenly spaced, each tied to a dot at its true depth on the wall.
    const r = w < 500 ? 9 : 12, pts = marks.map((m) => ({ ...m, x: X(Math.max(from + 0.3, wallAt(m.d))), y: Y(m.d) })).sort((a, b) => a.d - b.d || a.n - b.n);
    const gap = r * 2 + 3; let last = -99;
    pts.forEach((p) => { p.nx = Math.max(p.x, last + gap, r + 1); last = p.nx; });
    const over = Math.max(0, pts[pts.length - 1].nx - (w - r - 1)); if (over) { let lim = w - r - 1; [...pts].reverse().forEach((p) => { p.nx = Math.min(p.nx, lim); lim = p.nx - gap; }); }
    const ny = n1(top + 2.6 * k);
    pts.forEach((p) => { s += `<path d="M${n1(p.nx)} ${ny}L${p.x} ${p.y}" stroke="#dceaec" stroke-width="1" fill="none" opacity=".75"/><circle cx="${p.x}" cy="${p.y}" r="${w < 500 ? 2.4 : 3.2}" fill="#E58B76"/>`; });
    pts.forEach((p) => { s += `<circle cx="${n1(p.nx)}" cy="${ny}" r="${r}" fill="#F8FAFA"/><text x="${n1(p.nx)}" y="${n1(ny + f * 0.36)}" text-anchor="middle" font-size="${f}" font-weight="700" fill="#071D2B">${p.n}</text>`; });
  } else {
    s += `<circle cx="${X(0)}" cy="${Y(10935)}" r="4" fill="#E58B76" stroke="#fff"/>`;
  }
  return `${s}</svg>`;
}

// One of our drawings (src/_data/deepShapes.js), on its own.
const art = (id, extra = '') => { const s = shapes[id]; return `<svg viewBox="${s.box.join(' ')}" aria-hidden="true"${extra}>${s.svg}</svg>`; };

// Animals side by side with a hand (or a person), all to one scale. items: [{ shape, cm, label, size }]; cm is the length of the
// drawing's long side. The page's --cm sets how many pixels one centimeter gets, so phones and desktops both keep the scale true.
const HAND = { shape: 'hand', cm: 19, label: 'An adult hand', size: '7.5 in (19 cm)' }, PERSON = { shape: 'person', cm: 170, label: 'A person', size: '5 ft 7 in (1.7 m)' };
const lineup = (items, person = false) => `<ul class="lineup${person ? ' lineup--person' : ''}">${[person ? PERSON : HAND, ...items].map((i) => {
  const [, , w, h] = shapes[i.shape].box, k = i.cm / 100;
  return `<li><span class="lineup-art">${art(i.shape, ` style="width:max(3px,calc(var(--cm) * ${(w * k).toFixed(2)}));height:max(3px,calc(var(--cm) * ${(h * k).toFixed(2)}))"`)}</span><b>${i.label}</b><small>${i.size}</small></li>`;
}).join('')}</ul>`;

// The five zones: a true-to-scale column on the left, opened out into five readable rows. w: width in drawing units (about px).
function zones(w) {
  const wide = w > 500, H = wide ? 560 : 600, bar = wide ? 92 : 40, gx = wide ? 170 : 74, rh = H / 5, k = H / SEA.DEEPEST;
  const who = ['mackerel', 'lanternfish', 'anglerfish', 'dumbo', 'snailfish'], say = ['Enough light for plants to grow', 'Dim blue light, then none', 'Dark all the time', 'Dark, and close to freezing', 'Only in deep trenches'];
  const ft = SEA.num, F = { 0: 0, 200: 660, 1000: 3300, 4000: 13100, 6000: 19700 };
  let s = `<svg viewBox="0 0 ${w} ${H}" role="img" aria-label="The five ocean zones. On the left, the whole ocean to scale: the sunlight zone is a thin line at the top. On the right, each zone with its depth.">`;
  land.zones.forEach((z, i) => {
    const a = z.from * k, b = Math.min(z.to, SEA.DEEPEST) * k, t = i * rh, y = t + rh / 2, last = i === 4, box = shapes[who[i]].box, aw = wide ? 150 : 74, ah = Math.min(rh * 0.62, aw * box[3] / box[2]), rw = ah * box[2] / box[3];
    s += `<path d="M${bar} ${n1(a)}L${gx} ${n1(t)}V${n1(t + rh)}L${bar} ${n1(b)}Z" fill="${z.fill}" stroke="#F8FAFA" stroke-opacity=".35"/><rect y="${n1(a)}" width="${bar}" height="${n1(b - a)}" fill="${z.fill}"/><rect x="${gx}" y="${n1(t)}" width="${w - gx}" height="${n1(rh + 0.5)}" fill="${z.fill}"/>`;
    s += `<g fill="${i ? '#fff' : '#071D2B'}"><text x="${gx + (wide ? 24 : 12)}" y="${n1(y - 16)}" font-size="${wide ? 25 : 18}" font-weight="600" font-family="Fraunces, Georgia, serif">${z.name}</text><text x="${gx + (wide ? 24 : 12)}" y="${n1(y + 6)}" font-size="${wide ? 16 : 13}">${last ? `Below ${ft(F[z.from])} ft (${ft(z.from)} m)` : `${ft(F[z.from])} to ${ft(F[z.to])} ft`}</text>${last ? '' : `<text x="${gx + (wide ? 24 : 12)}" y="${n1(y + (wide ? 27 : 23))}" font-size="${wide ? 16 : 13}">(${ft(z.from)} to ${ft(z.to)} m)</text>`}<text x="${gx + (wide ? 260 : 12)}" y="${n1(y + (wide ? 6 : last ? 23 : 41))}" font-size="${wide ? 16 : 13}" opacity=".9">${say[i]}</text></g>`;
    s += `<svg x="${n1(w - rw - (wide ? 26 : 8))}" y="${n1(y - ah / 2 - (wide ? 0 : 14))}" width="${n1(rw)}" height="${n1(ah)}" viewBox="${box.join(' ')}">${shapes[who[i]].svg}</svg>`;
  });
  return `${s}</svg>`;
}

export default () => ({
  art, lineup, zones, fish, symbols, sheets, ruler, bar, feet, meters, depthPanel, depths, depthsOf, depthCount: SEA.num(depths.reduce((s, d) => s + d.n, 0)), longest: (w) => longest(w, shapes.person),
  scene: (color, what, z, water) => SEA.scene({ color, what, z, water }),
  colorText: (color, what, z, water) => SEA.colorText(color, what, z, water),
  look: (color, z, water) => SEA.look(color, z, water),
  balloon: (m) => SEA.balloon(m),
  squeeze: (m) => SEA.squeeze(m),
  fraction: (m) => SEA.fraction(SEA.squeeze(m)),
  // A balloon 30 cm (12 inches) wide at the surface, at this depth.
  wide: (m) => { const cm = 30 * Math.cbrt(SEA.squeeze(m)); return `${SEA.num(cm / 2.54, 1)} inches (${SEA.num(cm, cm < 10 ? 1 : 0)} cm)`; },
  column: (unit, depth = SEA.AVERAGE, id = 'empire') => SEA.column({ marks: land.marks, zones: land.zones, depth, unit, width: 400, hung: hung(id) }),
  readout: (depth, unit) => SEA.readout({ marks: land.marks, zones: land.zones, depth, unit }),
  hang: (id, unit) => SEA.hang({ item: hung(id), marks: land.hangMarks, unit, width: 340, id: 's' }),
  hangText: (id, unit) => SEA.hangText(hung(id), unit),
  paint: (color, z, water) => SEA.paint(color, z, water),
  sea: (z, water) => SEA.sea(z, water),
  light: (water, z) => SEA.light(water, z),
  colors: SEA.colors,
  trench,
  client: { marks: land.marks.map(({ src, ...m }) => m), zones: land.zones, hang: land.hang, hangMarks: land.hangMarks },
});
