// Side-view drawings of seals, sea lions, fur seals and the walrus on land. Drawing: Marine Life Wonders.
// Every animal faces left. True seals lie flat, 100 units from nose to tail. Eared seals and the walrus sit up, and
// their body measured along the middle, nose to tail, is about 100 units, so "length in meters / 100" is to scale.
// The ground is y = 0 on every drawing.
const r = (n) => Math.round(n * 100) / 100;
const through = (pts) => {
  let s = '';
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
    s += ` C${r(b[0] + (c[0] - a[0]) / 6)},${r(b[1] + (c[1] - a[1]) / 6)} ${r(c[0] - (d[0] - b[0]) / 6)},${r(c[1] - (d[1] - b[1]) / 6)} ${r(c[0])},${r(c[1])}`;
  }
  return s;
};
const LINE = 'stroke="#12222f" stroke-width=".4" stroke-linejoin="round"';
const blots = (list, fill) => `<g fill="${fill}">${list.map(([x, y, a, b, t]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" transform="rotate(${t || 0} ${x} ${y})"/>`).join('')}</g>`;
const scatter = (n, fill, rx, ry, x0, x1, y0, y1) => blots(Array.from({ length: n }, (_, i) => [r(x0 + ((i * 41.3) % (x1 - x0))), r(y0 + ((i * 7.13) % (y1 - y0))), r(rx * (0.7 + ((i * 3) % 5) / 8)), r(ry * (0.7 + ((i * 7) % 5) / 8)), (i * 40) % 180]), fill);

const shapes = {};

// True seals, lying on the belly with the head a little raised. h: height of the body; head: the profile of the face.
const HEADS = {
  // forehead, bridge, nose, chin: heights above the middle of the mouth, from the crown forward.
  dished: { pts: [[13, -7.6], [8.6, -7.4], [5.8, -5.2], [3, -4], [0.6, -3.6], [0, -1.6]], eye: [7, -4.4] },
  roman: { pts: [[15, -8], [10, -7.8], [6, -7], [2.4, -5.6], [0.2, -3.6], [0, -1.4]], eye: [9.4, -5] },
  romanSlim: { pts: [[14, -7], [9.6, -6.8], [5.6, -5.8], [2.2, -4.6], [0.2, -3.2], [0, -1.4]], eye: [8.8, -4.4] },
  trunk: { pts: [[15, -8.4], [11, -8.6], [7, -8.4], [3, -8.2], [0, -6], [-1, -2.6], [0.2, 0.2], [2.2, 0.4]], eye: [10.4, -5.6] },
  hood: { pts: [[16, -10.4], [11, -11.6], [6, -11], [2, -8.4], [-0.6, -5], [-0.2, -1.6]], eye: [10.4, -4.8] },
  long: { pts: [[17, -7], [12, -7], [7.6, -5.8], [3, -4.6], [0.4, -4], [0, -1.8]], eye: [9.4, -4.6] },
};
const seal = (id, o) => {
  const H = HEADS[o.head], h = o.h, lift = o.lift ?? 5, my = -(h * 0.32 + lift);
  const face = H.pts.map(([x, y]) => [x, my + y]);
  const back = [[24, -h * 0.94 - lift * 0.35], [38, -h], [54, -h * 0.92], [70, -h * 0.68], [84, -h * 0.4], [93, -h * 0.24]];
  const low = [[93, -1.4], [80, -0.2], [60, 0], [38, 0], [24, -1], [16, -h * 0.2 - lift * 0.3], [9, my + 3.4], [3, my + 1.6]];
  const last = face[face.length - 1];
  const path = `M${r(last[0])},${r(last[1])}${through([...face].reverse())}${through([face[0], ...back])} L93,-1.4${through(low)} Z`;
  const tail = `M91,${r(-h * 0.26)} C96,${r(-h * 0.36 - 1)} 102,${r(-h * 0.4 - 1.6)} 107,${r(-h * 0.36 - 1)} C104.6,${r(-h * 0.28)} 104.6,${r(-h * 0.2)} 106.6,${r(-h * 0.08)} C101,${r(-h * 0.02)} 95,-0.4 90,-0.6 Z`;
  const fl = o.flipper || 11, e = [H.eye[0], my + H.eye[1]];
  shapes[id] = { box: [-2.4, r(-Math.max(h, -Math.min(...face.map((p) => p[1]))) - 1.4), 111, r(Math.max(h, -Math.min(...face.map((p) => p[1]))) + 3)],
    svg: `<clipPath id="ss-${id}"><path d="${path}"/></clipPath><path d="${tail}" fill="${o.dark || o.color}" ${LINE}/><path d="M101,${r(-h * 0.3)} L106,${r(-h * 0.24)} M100,${r(-h * 0.16)} L105.6,${r(-h * 0.16)}" fill="none" stroke="#12222f" stroke-width=".3"/>` +
      `<path d="${path}" fill="${o.color}"/><g clip-path="url(#ss-${id})">${o.belly ? `<path d="M0,${r(my + 1.4)} C16,${r(-h * 0.34)} 40,${r(-h * 0.36)} 96,${r(-h * 0.16)} L96,4 L0,4 Z" fill="${o.belly}"/>` : ''}${o.marks || ''}</g>` +
      `<path d="${path}" fill="none" ${LINE}/>` +
      `<path d="M27,${r(-h * 0.36)} C31,${r(-h * 0.24)} ${r(27 + fl * 0.8)},${r(-h * 0.1)} ${r(27 + fl)},-0.6 C${r(27 + fl * 0.6)},0.6 ${r(27 + fl * 0.2)},0.2 24.4,${r(-h * 0.14)} Z" fill="${o.dark || o.color}" ${LINE}/>` +
      `<path d="M0.4,${r(my - 0.8)} C2,${r(my)} 4,${r(my + 0.2)} 6,${r(my - 0.6)}" fill="none" stroke="${o.line || '#12222f'}" stroke-width=".35" stroke-linecap="round"/><circle cx="${r(e[0])}" cy="${r(e[1])}" r=".95" fill="${o.eye || '#0c1720'}"/>` +
      `<path d="M1.6,${r(my - 1.6)} L-1.6,${r(my - 0.4)} M1.8,${r(my - 1.2)} L-1.2,${r(my + 0.8)}" fill="none" stroke="${o.whisker || '#5f6b72'}" stroke-width=".2"/>${o.over ? o.over(my, h) : ''}` };
};
seal('harbor-seal', { h: 25, head: 'dished', color: '#a9aa9f', belly: '#d6d5c8', dark: '#8d8f86', marks: scatter(60, '#5a5e5a', 1.1, 0.8, 6, 92, -25, -4) });
seal('gray-seal-male', { h: 25, head: 'roman', color: '#4f5659', dark: '#434a4d', marks: scatter(22, '#7f878a', 2.2, 1.3, 20, 92, -24, -2), line: '#9aa2a5' });
seal('gray-seal-female', { h: 26, head: 'romanSlim', color: '#8f979a', belly: '#dcdcd3', dark: '#7d8588', marks: scatter(20, '#4b5255', 2.2, 1.3, 16, 90, -22, -2) });
seal('harp-seal', { h: 27, head: 'dished', color: '#dfe1dc', dark: '#c6cac7', marks: `<path d="M-2,-26 L11,-26 C13,-18 12,-10 9,-6 L-2,-6 Z" fill="#23292d"/><path d="M26,-28 C40,-20 60,-20 86,-7 C76,-4 62,-9 52,-12 C42,-14 32,-16 26,-28 Z" fill="#33393d"/>`, line: '#8a9195', eye: '#7d868b' });
seal('hooded-seal', { h: 25, head: 'hood', color: '#b9bec0', dark: '#4a5053', marks: `<path d="M-3,-34 L17,-34 L14,-4 L-3,-4 Z" fill="#272c30"/>` + scatter(34, '#3c4245', 2.4, 1.5, 18, 94, -25, -1), line: '#8a9195', eye: '#7d868b' });
seal('ringed-seal', { h: 29, head: 'dished', color: '#6a7174', belly: '#c9cbc5', dark: '#5d6467', marks: `<g fill="none" stroke="#c9cdcb" stroke-width=".8">${Array.from({ length: 22 }, (_, i) => `<ellipse cx="${r(20 + ((i * 37.7) % 70))}" cy="${r(-27 + ((i * 6.1) % 20))}" rx="2.2" ry="1.5"/>`).join('')}</g>` });
seal('bearded-seal', { h: 27, head: 'dished', color: '#8c8377', dark: '#7b7267', whisker: '#f2efe8', over: (m) => `<path d="M2,${r(m - 1.6)} C0,${r(m)} -1.4,${r(m + 2)} -1.6,${r(m + 3.4)} M3,${r(m - 1.4)} C1.4,${r(m + 0.6)} 0.4,${r(m + 2.4)} 0.4,${r(m + 4)} M4,${r(m - 1.2)} C3,${r(m + 1)} 2.4,${r(m + 2.6)} 2.6,${r(m + 4)}" fill="none" stroke="#f2efe8" stroke-width=".5" stroke-linecap="round"/>` });
seal('northern-elephant-seal', { h: 27, head: 'trunk', lift: 8, color: '#8d7762', dark: '#7b6754', marks: `<path d="M10,-20 C16,-24 24,-22 28,-10 C22,-6 14,-8 10,-20 Z" fill="#b99a86"/>` });
seal('southern-elephant-seal', { h: 28, head: 'trunk', lift: 8, color: '#7d7063', dark: '#6b6055' });
seal('hawaiian-monk-seal', { h: 25, head: 'dished', color: '#7f7a70', belly: '#cfc6b0', dark: '#6d695f' });
seal('spotted-seal', { h: 25, head: 'dished', color: '#b9bdb9', belly: '#d9dbd3', dark: '#9ba09c', marks: scatter(90, '#4a4f50', 0.9, 0.6, 6, 92, -25, -3) });
seal('ribbon-seal', { h: 24, head: 'dished', color: '#2f3335', dark: '#262a2c', marks: `<g fill="none" stroke="#eceeea" stroke-width="4"><path d="M15,-27 C19,-18 18,-9 13,-3"/><path d="M76,-22 C73,-13 73,-7 77,1"/><ellipse cx="33" cy="-9" rx="9" ry="9.4"/></g>`, line: '#8a9195', eye: '#7d868b' });
seal('leopard-seal', { h: 21, head: 'long', color: '#5f6a72', belly: '#cfd5d7', dark: '#525d65', marks: scatter(26, '#2f383e', 1.2, 0.8, 10, 90, -12, -3) });

// Eared seals, sitting up on the front flippers. neck: thickness; mane: a heavier neck; snout: blunt or pointed.
const eared = (id, o) => {
  const n = o.neck ?? 1, c = o.color, s = o.snout === 'pointed' ? 1 : 0, crown = o.crest || 0;
  // nose at the top left; the back curves down to the tail.
  const top = [[-0.4 - s * 1.6, -53], [3, -55.4], [7, -57.2 - crown * 0.4], [10, -60 - crown], [14.6, -60.4 - crown * 0.8], [18.6, -56.6], [21 + 2 * n, -50], [25 + 4 * n, -41], [33 + 4 * n, -31], [45 + 2 * n, -23.4], [57, -16.6], [66, -9], [71, -4.4]];
  const low = [[71, -4.4], [66, -1.2], [54, -0.4], [42, -1.6], [33, -5], [25 - n, -13], [18.6 - 3.6 * n, -22], [14.6 - 4.6 * n, -32], [12.4 - 3.6 * n, -41], [10 - 0.6 * n, -48], [5, -50.8], [0.4 - s, -51.2], [-0.4 - s * 1.6, -53]];
  const path = `M${top[0]}${through(top)}${through(low)} Z`;
  const front = `M${r(20 - 2 * n)},-25 C${r(19 - 2 * n)},-16 ${r(17 - 2 * n)},-7 ${r(9 - 2 * n)},-1.4 C${r(6 - 2 * n)},0.2 ${r(9 - 2 * n)},0.6 ${r(15 - 2 * n)},0.4 C${r(24 - n)},0 29,-7 31,-18 C31,-25 ${r(25 - n)},-29 ${r(20 - 2 * n)},-25 Z`;
  const hind = `M56,-7 C52,-5 48,-2.6 43,-1.6 C40,-1 40,0.4 44,0.5 C53,0.8 62,0.4 67,-2 Z`;
  shapes[id] = { box: [-6, r(-62.4 - crown), 80, r(64 + crown)],
    svg: `<clipPath id="ss-${id}"><path d="${path}"/></clipPath><path d="${path}" fill="${c}"/><g clip-path="url(#ss-${id})">${o.marks || ''}</g><path d="${path}" fill="none" ${LINE}/>` +
      `<path d="${hind}" fill="${o.dark}" ${LINE}/><path d="${front}" fill="${o.dark}" ${LINE}/>` +
      `<path d="M${r(-0.4 - s * 1.2)},-52 C2,-51.6 4.4,-51.8 6.4,-53" fill="none" stroke="#12222f" stroke-width=".4" stroke-linecap="round"/><circle cx="7.4" cy="-55.2" r="1" fill="#0c1720"/>` +
      `<path d="M14.4,-56.4 C16.4,-56 17.4,-54.4 17.2,-52.6 C15.8,-53.4 14.6,-54.6 14.4,-56.4 Z" fill="${o.dark}" ${LINE}/>` +
      `<path d="M1.6,-53 L-5,-51.4 M1.8,-52.6 L-4.2,-49.4 M2.2,-52.4 L-2.4,-48" fill="none" stroke="#5f6b72" stroke-width=".25"/>` };
};
eared('california-sea-lion', { neck: 1, crest: 2, color: '#6b4f3a', dark: '#4b3728' });
eared('steller-sea-lion', { neck: 2.1, crest: 0, color: '#c19a6b', dark: '#5b4130', marks: '<path d="M8,-50 C16,-46 26,-38 34,-24 L20,-10 L2,-30 Z" fill="#ad855a"/>' });
eared('australian-sea-lion', { neck: 1.7, crest: 0, color: '#4e4038', dark: '#382d27', marks: '<path d="M9,-64 L22,-60 L30,-42 C22,-46 14,-50 11,-55 Z" fill="#e4d3ad"/>' });
eared('new-zealand-sea-lion', { neck: 2, crest: 0, color: '#4a3c33', dark: '#352a24', marks: '<path d="M10,-62 C18,-58 28,-46 34,-30 L26,-24 C20,-36 14,-48 10,-52 Z" fill="#3b2f28"/>' });
eared('australian-fur-seal', { neck: 1.5, crest: 0, snout: 'pointed', color: '#87786a', dark: '#4d4138' });
eared('long-nosed-fur-seal', { neck: 1.2, crest: 0, snout: 'pointed', color: '#5b5048', dark: '#3a322c', marks: '<path d="M4,-50 C12,-46 18,-34 26,-14 L10,-20 Z" fill="#776a5e"/>' });
eared('northern-fur-seal', { neck: 1.8, crest: 0, snout: 'pointed', color: '#4b3a30', dark: '#30251f' });
eared('guadalupe-fur-seal', { neck: 1.3, crest: 0, snout: 'pointed', color: '#5a4b40', dark: '#392f28', marks: '<path d="M8,-63 L20,-60 L27,-44 L14,-48 Z" fill="#a08c73"/>' });

// The walrus, sitting up: thick, wrinkled, two tusks.
{
  const body = `M2,-46${through([[2, -46], [6, -50.6], [12, -52.6], [18, -51], [24, -46], [34, -38], [48, -29], [60, -18], [69, -8], [74, -3]])}${through([[74, -3], [66, -0.6], [48, -0.2], [30, -1], [18, -7], [12, -18], [9, -30], [6, -38], [1.4, -40.4], [0.4, -43.4], [2, -46]])} Z`;
  shapes.walrus = { box: [-3, -54, 80, 56], svg: `<path d="${body}" fill="#a5785f"/><path d="M22,-42 C24,-34 25,-26 24,-18 M30,-37 C32,-28 32,-20 30,-10 M40,-31 C42,-22 41,-14 38,-6 M52,-23 C53,-16 52,-10 49,-4" fill="none" stroke="#7d5743" stroke-width=".6"/><path d="${body}" fill="none" ${LINE}/>` +
    `<path d="M6.4,-40 C6.6,-32 5.6,-24 3.4,-19 C2.6,-25 2.4,-33 3,-40 Z" fill="#f3ead6" ${LINE}/><path d="M0.2,-43.6 C0,-47.4 4,-48.6 7.6,-46.6 C10.4,-44.6 10,-40 7,-38.8 C3.6,-38 0.6,-40 0.2,-43.6 Z" fill="#b98c73" ${LINE}/>` +
    `<path d="M1.4,-42 L-1.6,-38.6 M2.6,-41 L0.4,-36.6 M4.2,-40.4 L3.2,-35.8 M6,-40.2 L6.2,-35.8" stroke="#f2efe8" stroke-width=".4" fill="none"/><circle cx="9.4" cy="-48.4" r=".9" fill="#0c1720"/>` +
    `<path d="M20,-22 C18,-14 14,-6 6,-1.4 C4,0.2 8,0.6 14,0.4 C24,0 30,-6 33,-16 C33,-23 25,-27 20,-22 Z" fill="#8f6550" ${LINE}/><path d="M58,-6 C54,-4 48,-2 44,-1 C42,0.4 46,0.6 50,0.5 C60,0.6 68,0.2 73,-2 Z" fill="#8f6550" ${LINE}/>` };
}
export default shapes;
