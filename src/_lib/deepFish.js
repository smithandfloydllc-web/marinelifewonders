// Life sizes for the deep sea fish page. Each drawing in src/_data/deepShapes.js is 100 units long, tail fin included; a fish
// measured without its tail fin (`sl` in deepSea.json) is scaled by the drawing's `body` length instead.
import shapes from '../_data/deepShapes.js';

const n1 = (v) => Number(v.toFixed(1));

// l: { shape, mm, sl }. w and h are the whole drawing in real millimeters, lures and long rays included.
const frame = (s) => (s === 'anglerfish' ? [0, -2, 100, 94] : shapes[s].box); // room for the whole glow of the lure
export function fish(l) {
  const { body = 100 } = shapes[l.shape], box = frame(l.shape), k = l.mm / (l.sl ? body : 100);
  return { box: box.join(' '), w: n1(box[2] * k), h: n1(box[3] * k), k };
}

export const symbols = (list) => `<svg width="0" height="0" class="lf-defs" aria-hidden="true"><defs>${[...new Set(list.flatMap((f) => f.life.map((l) => l.shape)))].map((s) => `<g id="f-${s}">${shapes[s].svg}</g>`).join('')}</defs></svg>`;

// Pages for the life-size print sheet: fish packed in order, each page at most `tall` millimeters. A fish wider than `wide` shows its
// head at life size and the whole fish small.
export function sheets(list, wide = 180, tall = 212) {
  const items = list.flatMap((f) => f.life.map((l) => { const z = fish(l), cut = z.w > wide; return { ...l, ...z, name: f.name, sci: f.sci, cut, small: cut ? { w: 60, h: n1((60 * z.h) / z.w) } : null, need: z.h + 13 }; }));
  const pages = [[]]; let used = 0;
  items.forEach((i) => { if (used + i.need > tall && pages[pages.length - 1].length) { pages.push([]); used = 0; } pages[pages.length - 1].push(i); used += i.need; });
  return pages;
}

// A 10 cm and 4 inch ruler for the sheet, in real millimeters.
export const ruler = () => {
  let s = '<svg class="ls-ruler" viewBox="0 0 106 15" aria-hidden="true"><path d="M1 7.5H102.6" stroke="#071D2B" stroke-width=".3"/>';
  for (let m = 0; m <= 100; m++) s += `<path d="M${1 + m} 7.5v${m % 10 ? (m % 5 ? 1.5 : 2.3) : 3.4}" stroke="#071D2B" stroke-width=".2"/>`;
  for (let c = 0; c <= 10; c++) s += `<text x="${1 + c * 10}" y="13.8" font-size="2.8" text-anchor="middle">${c}</text>`;
  for (let q = 0; q <= 16; q++) s += `<path d="M${n1(1 + q * 6.35)} 7.5v-${q % 4 ? 1.7 : 3.4}" stroke="#071D2B" stroke-width=".2"/>`;
  for (let i = 0; i <= 4; i++) s += `<text x="${n1(1 + i * 25.4)}" y="3" font-size="2.8" text-anchor="middle">${i}</text>`;
  return `${s}</svg>`;
};

// Depth bars, 0 to 9,000 meters. depth: [from, to] in meters.
export const bar = ([a, b]) => ({ left: n1((a / 9000) * 100), width: n1(((b - a) / 9000) * 100) });
