// The deep sea creatures page: where each animal has been recorded (src/_data/deepDepths.json, counted from OBIS and stored here),
// and the giant siphonophore beside a person. Everything is drawn when the site is built.
import fs from 'node:fs';

const data = JSON.parse(fs.readFileSync(new URL('../_data/deepDepths.json', import.meta.url), 'utf8'));
const FT = 3.28084, n1 = (v) => Number(v.toFixed(1));
const num = (v) => v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const round = (v) => (v < 100 ? Math.round(v) : Math.round(v / 10) * 10);
export const feet = (m) => num(round(m * FT)), meters = (m) => num(round(m));

// Depths in words. q holds the shallowest record, then the 5th, 25th, 50th, 75th and 95th in every 100, then the deepest.
export const depths = data.animals.map((a) => ({
  ...a, first: `${feet(a.q[0])} ft (${meters(a.q[0])} m)`, half: `${feet(a.q[2])} to ${feet(a.q[4])} ft (${meters(a.q[2])} to ${meters(a.q[4])} m)`,
  middle: `${feet(a.q[3])} ft (${meters(a.q[3])} m)`, last: `${feet(a.q[6])} ft (${meters(a.q[6])} m)`,
}));

export const depthsOf = Object.fromEntries(depths.map((d) => [d.id, d]));

const LABEL = {
  siphonophores: ['Giant', 'siphono-', 'phore'], 'giant-squid': ['Giant', 'squid'], 'light-vomiting-shrimp': ['Light-', 'vomiting', 'shrimp'], 'giant-phantom-jelly': ['Giant', 'phantom', 'jelly'], 'atolla-jellyfish': ['Atolla', 'jelly'],
  'vampire-squid': ['Vampire', 'squid'], 'colossal-squid': ['Colossal', 'squid'], 'headless-chicken-monster': ['Headless', 'chicken', 'monster'], tubeworms: ['Giant', 'tubeworm'], 'sea-pig': ['Sea pig'],
};
const ZONES = [[0, 200, '#2f93a0'], [200, 1000, '#17647a'], [1000, 4000, '#103B50'], [4000, 6000, '#0b2a3b'], [6000, 7000, '#071D2B']];

// Five animals side by side, with depth going down. The width of a shape at any depth is the share of that animal's own records there.
export function depthPanel(ids) {
  const W = 340, left = 50, top = 58, H = 420, k = H / 7000, col = (W - left) / ids.length, Y = (m) => n1(top + m * k);
  const say = ids.map((id) => { const a = depths.find((d) => d.id === id); return `${LABEL[id].join(' ').replace('- ', id === 'siphonophores' ? '' : '-')}, half of the records between ${a.half}`; }).join('; ');
  let s = `<svg viewBox="0 0 ${W} ${top + H + 16}" role="img" aria-label="Where each animal has been recorded, with depth going down. ${say}.">`;
  ZONES.forEach(([a, b, fill]) => { s += `<rect x="${left}" y="${Y(a)}" width="${W - left}" height="${n1((b - a) * k)}" fill="${fill}"/>`; });
  for (let m = 0; m <= 7000; m += 1000) {
    s += `<path d="M${left} ${Y(m)}H${W}" stroke="#fff" stroke-opacity="${m ? 0.22 : 0}"/><text x="${left - 5}" y="${n1(Y(m) + (m ? 0 : 9))}" text-anchor="end" font-size="11" fill="#17313d">${m ? `${num(m)} m` : 'Surface'}</text>${m ? `<text x="${left - 5}" y="${n1(Y(m) + 11)}" text-anchor="end" font-size="10" fill="#4b626c">${num(Math.round(m * FT / 100) * 100)} ft</text>` : ''}`;
  }
  ids.forEach((id, i) => {
    const a = depths.find((d) => d.id === id), x = left + col * (i + 0.5), max = Math.max(...a.bins), half = col * 0.43, name = LABEL[id];
    name.forEach((t, j) => { s += `<text x="${n1(x)}" y="${n1(top - 8 - (name.length - 1 - j) * 13)}" text-anchor="middle" font-size="12" font-weight="600" fill="#17313d">${t}</text>`; });
    a.bins.forEach((n, j) => { if (!n) return; const w = Math.max(1.2, half * n / max); s += `<rect x="${n1(x - w)}" y="${n1(Y(j * data.bin) + 0.6)}" width="${n1(w * 2)}" height="${n1(data.bin * k - 1.2)}" rx="1.5" fill="#F0A48F"/>`; });
    s += `<path d="M${n1(x - half)} ${Y(a.q[3])}H${n1(x + half)}" stroke="#fff" stroke-width="2.2"/>`;
  });
  return `${s}</svg>`;
}

// The giant siphonophore at 130 to 160 ft (40 to 50 m) beside a person, to one scale. w: width in drawing units (about px).
export function longest(w, person) {
  const pad = 8, k = (w - pad * 2) / 53, x0 = pad + 3 * k, y = 34, f = w < 500 ? 12 : 14, ph = 1.7 * k, base = y + 1.4 * k;
  let s = `<svg viewBox="0 0 ${w} ${n1(y + 62)}" role="img" aria-label="A giant siphonophore, a line 130 to 160 feet (40 to 50 meters) long, beside a person drawn to the same scale. The person is a small mark at one end.">`;
  s += `<rect width="${w}" height="${n1(y + 62)}" fill="#103B50"/><svg x="${pad}" y="${n1(base - ph)}" width="${n1(ph * 0.34)}" height="${n1(ph)}" viewBox="${person.box.join(' ')}">${person.svg}</svg>`;
  const wave = (a, b) => { let d = `M${n1(x0 + a * k)} ${y}`; for (let m = a; m < b; m += 5) d += `q${n1(1.25 * k)} ${m % 10 ? 2.4 : -2.4} ${n1(2.5 * k)} 0t${n1(2.5 * k)} 0`; return d; };
  let t = ''; for (let m = 1.4; m < 50; m += 0.7) t += `M${n1(x0 + m * k)} ${y}v${n1(5 + 4 * Math.abs(Math.sin(m * 1.7)))}`;
  s += `<path d="${t}" stroke="#F0A48F" stroke-width=".7" opacity=".7"/><path d="${wave(0, 40)}" fill="none" stroke="#F0A48F" stroke-width="2.4"/><path d="${wave(40, 50)}" fill="none" stroke="#F0A48F" stroke-width="2.4" stroke-dasharray="3 3"/><ellipse cx="${n1(x0)}" cy="${y}" rx="4.5" ry="3.4" fill="#fbe3da"/><ellipse cx="${n1(x0 + 7)}" cy="${y}" rx="4" ry="3" fill="#fbe3da"/>`;
  const tick = (m, t1) => `<path d="M${n1(x0 + m * k)} ${y + 14}v7" stroke="#dceaec"/><text x="${n1(x0 + m * k + (m > 45 ? 4 : 0))}" y="${y + 21 + f}" text-anchor="${m > 45 ? 'end' : 'middle'}" font-size="${f}" fill="#fff">${t1}</text>`;
  return `${s}${tick(40, w < 500 ? '40 m' : '130 ft (40 m)')}${tick(50, w < 500 ? '50 m' : '160 ft (50 m)')}<text x="${pad}" y="${y + 21 + f}" font-size="${f}" fill="#fff">A person</text></svg>`;
}
