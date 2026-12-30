// The ocean acidification page: the Hawaii pH record (src/_data/oceanPh.json) as a chart and as yearly averages, the pH scale,
// and what a small step in pH does to acidity. Everything is drawn when the site is built. The page's script only moves the marker.
import fs from 'node:fs';

const data = JSON.parse(fs.readFileSync(new URL('../_data/oceanPh.json', import.meta.url), 'utf8'));
const n1 = (v) => Number(v.toFixed(1)), at = ([y, m, d]) => y + (m - 1 + (d - 1) / 31) / 12;
export const more = (drop) => 10 ** drop - 1; // the share of extra hydrogen ions for a drop in pH
const pct = (v) => `${Math.round(v * 100)}%`;

const byYear = {};
data.points.forEach((p) => { (byYear[p[0]] ||= []).push(p[3]); });
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
// Only full years count: the record starts in October 1988, with two readings that year.
export const years = Object.entries(byYear).filter(([y]) => y > 1988).map(([y, v]) => ({ y: Number(y), n: v.length, ph: mean(v), low: Math.min(...v), high: Math.max(...v) }));
const last = years.at(-1), first = years[0];
years.forEach((r) => { r.show = r.ph.toFixed(3); r.range = `${r.low.toFixed(2)} to ${r.high.toFixed(2)}`; const c = more(r.ph - last.ph); r.acid = r === last ? 'The latest year' : last.y - r.y < 10 ? 'Too few years to tell' : `${pct(c)} more acidic`; });

const xs = data.points.map(at), ys = data.points.map((p) => p[3]), mx = mean(xs), my = mean(ys);
const slope = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0);
export const ph = {
  count: data.points.length, updated: data.updated, years, first, last, acid: pct(more(first.ph - last.ph)), drop: (first.ph - last.ph).toFixed(2),
  perDecade: Math.abs(slope * 10).toFixed(3), client: { y: years.map((r) => [r.y, Number(r.ph.toFixed(4))]), p: data.points.map((p) => [p[0], p[1], p[3]]) },
};

const X0 = 1988, X1 = 2025.5, TOP = 8.14, LOW = 8.02;
export function phChart(w) {
  const wide = w > 500, H = wide ? 330 : 250, left = 40, right = 10, top = 12, bot = 28, f = wide ? 14 : 12;
  const kx = (w - left - right) / (X1 - X0), ky = (H - top - bot) / (TOP - LOW), X = (x) => n1(left + (x - X0) * kx), Y = (v) => n1(top + (TOP - v) * ky);
  let s = `<svg class="ph-svg" viewBox="0 0 ${w} ${H}" data-left="${left}" data-kx="${kx.toFixed(4)}" data-top="${top}" data-ky="${ky.toFixed(2)}" data-h="${H - bot}" role="img" aria-label="The pH of surface water off Hawaii, ${data.points.length} readings from 1988 to 2024. The readings go up and down within each year, but the yearly average falls from ${first.ph.toFixed(2)} in 1989 to ${last.ph.toFixed(2)} in 2024.">`;
  s += `<rect class="ph-since" x="${X(1989)}" y="${top}" width="0" height="${H - bot - top}"/>`;
  for (let v = 8.02; v < 8.141; v += 0.02) s += `<path d="M${left} ${Y(v)}H${w - right}" class="ph-grid"/><text x="${left - 6}" y="${n1(Y(v) + f * 0.35)}" text-anchor="end" font-size="${f}">${v.toFixed(2)}</text>`;
  for (let y = 1990; y <= 2025; y += wide ? 5 : 10) s += `<text x="${X(y + 0.5)}" y="${H - 8}" text-anchor="middle" font-size="${f}">${y}</text>`;
  const r = wide ? 2.6 : 1.9;
  s += `<path class="ph-dots" d="${data.points.map((p) => `M${X(at(p))} ${Y(p[3])}h0`).join('')}" stroke-width="${r * 2}"/>`;
  s += `<path class="ph-line" d="M${years.map((v) => `${X(v.y + 0.5)} ${Y(v.ph)}`).join('L')}"/><circle class="ph-you" r="${wide ? 8 : 7}" cx="${X(1989.5)}" cy="${Y(first.ph)}"/>`;
  return `${s}<circle class="ph-at" r="5" cx="-20" cy="-20"/></svg>`;
}

// The whole pH scale, 0 to 14, with the sea off Hawaii then and now. The two marks almost touch: that is the point.
export function phScale(w) {
  const wide = w > 500, f = wide ? 15 : 12.5, k = (w - 24) / 14, X = (v) => n1(12 + v * k), y = 58, h = wide ? 30 : 26;
  let s = `<svg viewBox="0 0 ${w} ${y + h + 48}" role="img" aria-label="The pH scale from 0 to 14. Below 7 is acid and above 7 is alkaline. The sea off Hawaii sits at ${last.ph.toFixed(2)}, on the alkaline side, almost exactly where it was in 1989.">`;
  s += `<rect x="${X(0)}" y="${y}" width="${n1(7 * k)}" height="${h}" fill="#E58B76"/><rect x="${X(7)}" y="${y}" width="${n1(7 * k)}" height="${h}" fill="#2f93a0"/><path d="M${X(7)} ${y - 6}V${y + h + 8}" stroke="#071D2B" stroke-width="2"/>`;
  for (let v = 0; v <= 14; v += wide ? 1 : 2) s += `<text x="${X(v)}" y="${y + h + 20}" text-anchor="middle" font-size="${f}" fill="#17313d">${v}</text>`;
  if (!wide) s += `<text x="${X(7)}" y="${y + h + 20}" text-anchor="middle" font-size="${f}" font-weight="700" fill="#17313d">7</text>`;
  s += `<text x="${X(3.5)}" y="${n1(y + h / 2 + f * 0.36)}" text-anchor="middle" font-size="${f}" font-weight="700" fill="#071D2B">Acid</text><text x="${X(11)}" y="${n1(y + h / 2 + f * 0.36)}" text-anchor="middle" font-size="${f}" font-weight="700" fill="#071D2B">Alkaline</text><text x="${X(7)}" y="${y + h + 40}" text-anchor="middle" font-size="${f}" fill="#17313d">Neutral</text>`;
  [first, last].forEach((r) => { s += `<path d="M${X(r.ph)} ${y - 8}V${y + h}" stroke="#071D2B" stroke-width="1.5"/>`; });
  return `${s}<text x="${X(8.08)}" y="18" text-anchor="middle" font-size="${f}" font-weight="700" fill="#071D2B">The sea off Hawaii</text><text x="${X(8.08)}" y="37" text-anchor="middle" font-size="${f}" fill="#17313d">1989 and 2024</text></svg>`;
}

// What each step down in pH adds. 100 is the acidity before the step.
export const steps = [[0.07, 'Off Hawaii, 1989 to 2024'], [0.1, 'About the change in the world’s oceans since the 1700s'], [0.3, 'A drop of 0.3 doubles the acidity'], [0.5, 'The largest drop forecast by 2100']]
  .map(([drop, what]) => ({ drop, what, more: more(drop), say: pct(more(drop)) }));
