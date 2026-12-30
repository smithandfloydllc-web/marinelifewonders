// Side-view drawings of dolphins, porpoises and the "blackfish". Drawing: Marine Life Wonders.
// Every animal faces left and is 100 units long, so a drawing placed at "length in meters / 100" is to scale.
// The outlines are built from a few numbers for each animal (depth, beak, fin), then the markings are laid on top.
// The middle of the body is y = 0, so the water line of a surfacing animal can be drawn at the same height on all.
const r = (n) => Math.round(n * 100) / 100;

// A smooth line through points (Catmull-Rom, written as cubic curves).
const through = (pts) => {
  let s = '';
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
    s += ` C${r(b[0] + (c[0] - a[0]) / 6)},${r(b[1] + (c[1] - a[1]) / 6)} ${r(c[0] - (d[0] - b[0]) / 6)},${r(c[1] - (d[1] - b[1]) / 6)} ${r(c[0])},${r(c[1])}`;
  }
  return s;
};

// Back fins. x: where the front edge starts; w: length of the base; h: height; y: the back's height there.
const FIN = {
  hook: (x, y, w, h) => `M${r(x)},${r(y + 1.4)} C${r(x + w * 0.35)},${r(y - h * 0.35)} ${r(x + w * 0.6)},${r(y - h * 0.92)} ${r(x + w * 1.12)},${r(y - h)} C${r(x + w * 0.92)},${r(y - h * 0.66)} ${r(x + w * 0.86)},${r(y - h * 0.3)} ${r(x + w)},${r(y + 1.6)} Z`,
  tri: (x, y, w, h) => `M${r(x)},${r(y + 1.4)} C${r(x + w * 0.25)},${r(y - h * 0.3)} ${r(x + w * 0.5)},${r(y - h * 0.8)} ${r(x + w * 0.66)},${r(y - h)} C${r(x + w * 0.72)},${r(y - h * 1.02)} ${r(x + w * 0.76)},${r(y - h * 0.9)} ${r(x + w * 0.8)},${r(y - h * 0.7)} C${r(x + w * 0.86)},${r(y - h * 0.35)} ${r(x + w * 0.94)},${r(y - h * 0.1)} ${r(x + w)},${r(y + 1.6)} Z`,
  tall: (x, y, w, h) => `M${r(x)},${r(y + 1.4)} C${r(x + w * 0.2)},${r(y - h * 0.4)} ${r(x + w * 0.42)},${r(y - h * 0.85)} ${r(x + w * 0.58)},${r(y - h)} C${r(x + w * 0.66)},${r(y - h * 1.03)} ${r(x + w * 0.7)},${r(y - h * 0.8)} ${r(x + w * 0.76)},${r(y - h * 0.55)} C${r(x + w * 0.82)},${r(y - h * 0.3)} ${r(x + w * 0.9)},${r(y - h * 0.1)} ${r(x + w)},${r(y + 1.6)} Z`,
  round: (x, y, w, h) => `M${r(x)},${r(y + 1.4)} C${r(x + w * 0.16)},${r(y - h * 0.5)} ${r(x + w * 0.4)},${r(y - h)} ${r(x + w * 0.72)},${r(y - h)} C${r(x + w * 1.12)},${r(y - h)} ${r(x + w * 1.1)},${r(y - h * 0.35)} ${r(x + w * 0.96)},${r(y + 1.6)} Z`,
  lobe: (x, y, w, h) => `M${r(x)},${r(y + 1.4)} C${r(x + w * 0.1)},${r(y - h * 0.6)} ${r(x + w * 0.35)},${r(y - h)} ${r(x + w * 0.75)},${r(y - h * 1.02)} C${r(x + w * 1.15)},${r(y - h * 1.02)} ${r(x + w * 1.05)},${r(y - h * 0.55)} ${r(x + w * 0.84)},${r(y - h * 0.35)} C${r(x + w * 0.88)},${r(y - h * 0.1)} ${r(x + w * 0.95)},${r(y)} ${r(x + w)},${r(y + 1.6)} Z`,
};

// The body outline. d: depth of the body; beak: length of the beak; face: 0 sloping forehead, 1 square and blunt.
const outline = (o) => {
  const d = o.d / 2, b = o.beak || 0, f = o.face ?? 0.4, e = 94, bt = o.beakDepth || 1.25;
  const at = (u) => b + (e - b) * u;
  const top = [[0, 0.2], ...(b ? [[b * 0.5, -bt * 0.75], [b, -bt]] : []),
    ...(b ? [[at(0.035), -d * (0.36 + 0.22 * f)]] : [[0.5, -d * (0.14 + 0.26 * f)], [2.2, -d * (0.3 + 0.36 * f)]]), [at(0.09), -d * (0.62 + 0.2 * f)], [at(0.2), -d * 0.9], [at(0.36), -d], [at(0.52), -d * 0.96], [at(0.68), -d * 0.72], [at(0.84), -d * 0.38], [e, -d * 0.17]];
  const low = [[e, d * 0.17], [at(0.84), d * 0.34], [at(0.68), d * 0.66], [at(0.52), d * 0.92], [at(0.36), d], [at(0.2), d * 0.9], [at(0.09), d * 0.66],
    ...(b ? [[at(0.02), d * 0.42], [b * 0.5, bt * 0.95]] : [[at(0.045), d * 0.46], [1.6, d * 0.24]]), [0, 0.2]];
  const k = o.fluke || 5.4;
  return { top, d, at, path: `M0,0.2${through(top)} C96,${r(-d * 0.2)} 98,${r(-k + 1.2)} 100,${r(-k)} C99.6,${r(-k + 2)} 98.6,-1.2 98,0 C98.6,1.2 99.6,${r(k - 2)} 100,${r(k)} C98,${r(k - 1.2)} 96,${r(d * 0.2)} ${e},${r(d * 0.17)}${through(low)} Z` };
};
const backAt = (top, x) => { for (let i = 0; i < top.length - 1; i++) if (x >= top[i][0] && x <= top[i + 1][0]) return top[i][1] + (top[i + 1][1] - top[i][1]) * (x - top[i][0]) / (top[i + 1][0] - top[i][0]); return 0; };

const shapes = {};
// color: the back; belly: the pale underside, or false; marks: markings clipped to the body; over: drawn on top, not clipped.
const add = (id, o) => {
  const b = outline(o), [type, x, w, h] = o.fin || [], y = x ? backAt(b.top, x + w / 2) : 0;
  const fin = type ? FIN[type](x, y, w, h) : '', fl = o.flipper || 13, fx = o.flipperAt || 23, fy = b.d * 0.62, dark = o.flipperColor || o.color;
  const eye = o.eye || [(o.beak || 0) + 6.4, -b.d * 0.12], mouth = o.beak ? `M0.4,0.5 C${o.beak * 0.6},0.9 ${o.beak},0.6 ${o.beak + 3.4},-0.2` : `M0.3,0.6 C2,1.2 3.8,1 ${o.mouth || 5.4},-0.1`;
  const belly = o.belly === false ? '' : `<path d="M-1,${r(b.d * 0.16)} C14,${r(b.d * (o.line || 0.42))} 40,${r(b.d * ((o.line || 0.42) + 0.12))} 62,${r(b.d * 0.4)} C76,${r(b.d * 0.26)} 88,${r(b.d * 0.12)} 95,${r(b.d * 0.17)} L95,${r(b.d * 1.4)} L-1,${r(b.d * 1.4)} Z" fill="${o.belly || '#e6ecee'}"/>`;
  const top = Math.min(-b.d - (h || 0), -o.fluke || -5.4) - 0.8, bottom = b.d + fl * 0.62;
  shapes[id] = {
    fin: x ? [x, y, w, h] : null, depth: b.d,
    box: [-0.6, r(top), 101.2, r(bottom - top)],
    svg: `<clipPath id="ds-${id}"><path d="${b.path}"/></clipPath>` +
      (fin ? `<path d="${fin}" fill="${o.finColor || o.color}" stroke="#12222f" stroke-width=".35" stroke-linejoin="round"/>${o.finMark ? `<clipPath id="df-${id}"><path d="${fin}"/></clipPath><g clip-path="url(#df-${id})">${o.finMark}</g>` : ''}` : '') +
      `<path d="${b.path}" fill="${o.color}"/><g clip-path="url(#ds-${id})">${belly}${o.marks || ''}</g>` +
      `<path d="${b.path}" fill="none" stroke="#12222f" stroke-width=".35" stroke-linejoin="round"/>` +
      `<path d="M${fx},${r(fy - 1.6)} C${r(fx + fl * 0.3)},${r(fy + fl * 0.02)} ${r(fx + fl * 0.66)},${r(fy + fl * 0.3)} ${r(fx + fl * 0.86)},${r(fy + fl * 0.6)} C${r(fx + fl * 0.5)},${r(fy + fl * 0.52)} ${r(fx + fl * 0.1)},${r(fy + fl * 0.34)} ${r(fx - fl * 0.12)},${r(fy)} Z" fill="${dark}" stroke="#12222f" stroke-width=".35" stroke-linejoin="round"/>` +
      `<path d="${mouth}" fill="none" stroke="${o.lineColor || '#12222f'}" stroke-width=".3" stroke-linecap="round"/><circle cx="${r(eye[0])}" cy="${r(eye[1])}" r=".55" fill="${o.eyeColor || '#0c1720'}"/>${o.over || ''}`,
  };
};
const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const S = (d, stroke, w) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>`;
// Spots scattered over the side, the same every time.
const spots = (n, fill, size, x0, x1, y0, y1) => { let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${r(x0 + ((i * 37.7) % (x1 - x0)))}" cy="${r(y0 + ((i * 5.31) % (y1 - y0)))}" r="${size}"/>`; return `<g fill="${fill}">${s}</g>`; };

// Porpoises
add('harbor-porpoise', { d: 23, face: 0.35, color: '#55626b', belly: '#eef1f1', line: 0.3, fin: ['tri', 45, 14, 6], flipper: 11, fluke: 8, marks: P('M12,3.4 C24,-3 50,-3 84,2 C60,6 30,6.6 12,3.4 Z', '#87949b'), eye: [8.4, -1.6], mouth: 5 });
// Vaquita: a stout, small porpoise with a tall triangular fin, a dark ring round the eye and dark lips.
add('vaquita', { d: 25, face: 0.42, color: '#77838a', belly: '#e9edee', line: 0.24, fin: ['tri', 40, 16, 11], finColor: '#66727a', flipper: 14, flipperColor: '#66727a', fluke: 8.6, marks: P('M6,-1.8 C6.6,-4.6 10.6,-4.8 11.4,-2 C11.4,0.4 6.4,0.8 6,-1.8 Z', '#2b343b') + P('M-0.4,-0.9 C1.8,-1 4.4,-0.6 6,0.6 C4.2,2.2 1.6,2.4 -0.4,1.6 Z', '#2b343b'), eye: [8.7, -1.9], eyeColor: '#f4f6f6', mouth: 5.4 });
add('dalls-porpoise', { d: 27, face: 0.25, color: '#1d252c', belly: false, fin: ['tri', 40, 15, 7], finMark: P('M47.4,-19.4 C48.6,-20.6 50,-21 50.8,-19.6 C51.6,-17.6 52.2,-15.8 53,-14.2 L44.4,-14.2 Z', '#e9eeef'), flipper: 10, fluke: 7.4, marks: P('M34,15 C34,6 40,0.5 52,0.5 C62,0.5 68,4 70,8 L66,15 Z', '#f4f6f6'), eye: [7.4, -1.2], eyeColor: '#6b7880', mouth: 4.4, lineColor: '#6b7880' });

// Dolphins with a beak
add('bottlenose-dolphin', { d: 20, beak: 4.6, beakDepth: 1.7, face: 0.7, color: '#75838c', belly: '#dfe6e8', fin: ['hook', 44, 12, 9.4], flipper: 14, fluke: 7.6 });
add('indo-pacific-bottlenose-dolphin', { d: 18.6, beak: 5.8, beakDepth: 1.5, face: 0.6, color: '#7c8a92', belly: '#e3e9ea', fin: ['hook', 44, 13, 9.8], flipper: 14, fluke: 7.4, marks: spots(16, '#8a979d', 0.4, 26, 62, 5, 8.6) });
add('common-dolphin', { d: 18, beak: 6.4, face: 0.45, color: '#2f3a44', belly: '#f0f3f2', line: 0.5, fin: ['hook', 43, 12, 9.2], flipper: 13.5, fluke: 7.4,
  marks: P('M8,1.4 C16,-6.4 32,-6 47,2.6 C38,7.6 20,7.4 8,1.4 Z', '#d8b979') + P('M47,2.6 C58,-6.6 74,-5.6 96,-1.6 L96,2 C78,3.6 60,6.4 47,2.6 Z', '#98a6ad') });
add('striped-dolphin', { d: 18, beak: 5.6, face: 0.45, color: '#46535e', belly: '#f1f4f4', line: 0.3, fin: ['hook', 43, 12, 9.2], flipper: 13, fluke: 7.4,
  marks: P('M8,-0.4 C24,-3.8 50,-3.4 86,0.8 C60,3.4 24,3 8,-0.4 Z', '#b9c4c9') + S('M12,-0.8 C30,1.6 52,3.4 78,3', '#1c2730', 1) + S('M12.4,-0.4 C15,2 19,4 23,5', '#1c2730', 0.8) + P('M24,-3.4 C36,-5.4 46,-6.6 52,-8.8 C49,-4.4 38,-2.4 24,-3.4 Z', '#b9c4c9') });
add('spinner-dolphin', { d: 15.6, beak: 9, beakDepth: 1.1, face: 0.4, color: '#4a5661', belly: '#f0f3f3', line: 0.55, fin: ['tri', 43, 12, 9], flipper: 13, fluke: 6.8, marks: P('M9,0.6 C30,-3 60,-3 94,0 C70,4 40,5.4 9,0.6 Z', '#9aa7ae') });
add('pantropical-spotted-dolphin', { d: 16, beak: 7.4, beakDepth: 1.2, face: 0.4, color: '#4b5660', belly: '#c3cccf', line: 0.45, fin: ['hook', 43, 12, 9.4], flipper: 13, fluke: 6.8, marks: spots(46, '#aab5ba', 0.42, 24, 82, -6.4, 2), over: S('M0.2,0.2 L1.6,0.3', '#fff', 1.3) });
add('atlantic-spotted-dolphin', { d: 18.4, beak: 6, beakDepth: 1.6, face: 0.55, color: '#5a656e', belly: '#cfd7da', line: 0.4, fin: ['hook', 43, 12, 9.4], flipper: 13.5, fluke: 7.2, marks: spots(40, '#c9d1d5', 0.42, 24, 84, -7, 1.6) + spots(30, '#4a545c', 0.42, 22, 74, 3.4, 8.4), over: S('M0.2,0.2 L1.4,0.3', '#fff', 1.4) });
add('rough-toothed-dolphin', { d: 17.4, beak: 9, beakDepth: 2.2, face: 0, color: '#4a545d', belly: '#d9dfe1', line: 0.62, fin: ['hook', 43, 13, 9.6], flipper: 15, fluke: 7.2, marks: spots(14, '#e5e0dc', 0.5, 30, 74, 2, 7), over: S('M0.4,0.7 C4,1.3 8,1 11,0', '#f3f0ec', 0.8) });
add('white-beaked-dolphin', { d: 22, beak: 3.4, beakDepth: 1.7, face: 0.6, color: '#333d46', belly: '#edf1f1', line: 0.6, fin: ['hook', 42, 13, 10.4], flipper: 14, fluke: 7.6,
  marks: P('M58,-9.6 C72,-8 84,-3.8 94,-1 C80,-1.6 66,-3.4 58,-9.6 Z', '#c8d1d5') + P('M16,0 C30,-4 44,-2.4 58,2 C44,4.4 28,4 16,0 Z', '#aab6bc') + P('M-1,-3 L4.6,-3 L4.8,3 L-1,3 Z', '#eef1f1') });
add('atlantic-white-sided-dolphin', { d: 21.4, beak: 2.8, beakDepth: 1.6, face: 0.55, color: '#262f37', belly: '#f1f4f4', line: 0.62, fin: ['hook', 42, 12, 10], flipper: 13.5, fluke: 7.4,
  marks: P('M6,1 C30,-4 60,-3.6 94,0 C70,5 32,7.6 6,1 Z', '#8d9aa2') + P('M40,-2.6 C50,-3.8 58,-3.6 66,-2.4 C58,-0.6 48,-0.6 40,-2.6 Z', '#f6f8f8') + P('M64,-2.6 C74,-3.6 82,-2.8 90,-1.4 C82,-0.6 72,-0.8 64,-2.6 Z', '#d3a955') });
add('pacific-white-sided-dolphin', { d: 21, beak: 2, beakDepth: 1.5, face: 0.55, color: '#323c45', belly: '#f3f5f5', line: 0.5, fin: ['hook', 41, 13, 11], finMark: P('M51.4,-12.4 C52.4,-16.6 53.4,-19.4 55.2,-21 C53,-18 52.6,-13.4 54,-9.4 L50.6,-9.8 Z', '#aeb9be'), flipper: 13.5, fluke: 7.4,
  marks: P('M5,0.4 C16,-6 30,-4.8 38,0 C30,5.8 14,5.6 5,0.4 Z', '#a9b5bb') + P('M58,0 C68,-6 82,-4 94,0 C80,3 68,4 58,0 Z', '#a9b5bb') + S('M14,-7.4 C30,-8.6 50,-6.6 64,-5', '#a9b5bb', 0.9) });
add('dusky-dolphin', { d: 20, beak: 1.6, beakDepth: 1.4, face: 0.5, color: '#39444d', belly: '#f3f5f5', line: 0.4, fin: ['hook', 42, 12, 9.6], finMark: P('M51,-12 C52,-15 53,-17.6 54.6,-19.2 C52.6,-16 52.4,-12.4 53.6,-8.8 L50.4,-9.2 Z', '#b4bec3'), flipper: 13, fluke: 7.2,
  marks: P('M4,0.4 C16,-5.2 28,-4 36,0 C28,4.6 13,5 4,0.4 Z', '#b7c1c6') + P('M50,-3.6 C62,-7.4 78,-5 94,-0.6 C80,1 66,2.8 56,3.6 C62,0.4 58,-1.6 50,-3.6 Z', '#b7c1c6') });
add('australian-humpback-dolphin', { d: 19.6, beak: 7.6, beakDepth: 1.5, face: 0.5, color: '#8a9197', belly: '#cfd3d4', line: 0.3, fin: ['tri', 42, 17, 5.6], flipper: 13, fluke: 7.4, marks: spots(16, '#a9adb0', 0.45, 40, 82, -2, 4) });

// Blunt heads
add('rissos-dolphin', { d: 24, face: 0.95, color: '#aab3b7', belly: '#dfe4e5', line: 0.5, fin: ['hook', 40, 12, 12.6], finColor: '#7d888e', flipper: 17, fluke: 7.4, mouth: 6.4, eye: [8.8, -2],
  marks: S('M14,-6 l9,3 M20,-9 l7,5 M30,-2 l11,-3 M34,-8 l8,5 M46,-4 l10,3 M52,-8 l9,4 M60,-1 l9,-3 M26,3 l10,2 M42,2 l9,3 M66,-5 l8,3 M12,0 l7,2', '#f7f9f9', 0.5) });
add('australian-snubfin-dolphin', { d: 21, face: 1, color: '#9b9c99', belly: '#e2ddd8', line: 0.4, fin: ['round', 54, 8, 3.6], flipper: 16, fluke: 7, mouth: 4.6, eye: [7.4, -1.8] });
add('hectors-dolphin', { d: 26, face: 0.35, color: '#a7afb3', belly: '#f5f6f6', line: 0.5, fin: ['round', 46, 15, 7.6], finColor: '#2a333b', flipper: 13, flipperColor: '#2a333b', fluke: 8.6, mouth: 5,
  marks: P('M-1,-1.4 C4,-4 10,-4.6 14,-2 C12,2 12,5.6 15,8.4 C8,6 3,3.4 -1,2 Z', '#2a333b') + P('M86,-5 L101,-5 L101,5 L86,4 Z', '#2a333b'), over: `<path d="M94,-2.2 C96,-2.6 98,-7.4 100,-8.6 C99.6,-6.6 98.6,-1.2 98,0 C98.6,1.2 99.6,6.6 100,8.6 C98,7.4 96,2.6 94,2.2 Z" fill="#2a333b"/>`, eyeColor: '#0c1720' });
add('northern-right-whale-dolphin', { d: 11.4, beak: 2.6, beakDepth: 1.1, face: 0.2, color: '#171e24', belly: false, flipper: 9, fluke: 4.4, marks: P('M26,8 C28,3 32,2 36,4 C52,4.6 74,3 96,0.6 L96,8 Z', '#f3f5f5') + P('M-1,1 L3.4,1 L2.4,4 L-1,4 Z', '#f3f5f5'), eyeColor: '#5d6870' });

// River dolphins and the franciscana, for the family tree and the family list
add('ganges-river-dolphin', { d: 20, beak: 17, beakDepth: 1.1, face: 0.75, color: '#7d7a76', belly: '#c9c4bd', line: 0.5, fin: ['tri', 56, 16, 2.4], flipper: 17, flipperAt: 30, fluke: 9 });
add('amazon-river-dolphin', { d: 21, beak: 13, beakDepth: 1.6, face: 0.9, color: '#d9a2a0', belly: '#ecc9c5', line: 0.45, fin: ['tri', 46, 20, 2.8], flipper: 19, flipperAt: 27, fluke: 9 });
add('franciscana', { d: 19, beak: 16, beakDepth: 0.9, face: 0.7, color: '#8d7f70', belly: '#d9cfc0', line: 0.4, fin: ['round', 53, 11, 5.4], flipper: 15, flipperAt: 29, fluke: 8 });
add('baiji', { d: 21, beak: 13, beakDepth: 1.3, face: 0.85, color: '#8b98a1', belly: '#eef1f1', line: 0.4, fin: ['tri', 58, 14, 5], flipper: 16, flipperAt: 27, fluke: 8.4 });

// The larger dark dolphins
const orca = (fin) => ({ d: 26, face: 0.5, color: '#141b21', belly: false, fin, flipper: 17, fluke: 9, mouth: 7, eyeColor: '#141b21', lineColor: '#5a666e',
  marks: P('M-1,1.4 C8,3 16,5.4 26,7.6 C40,9.4 50,8 57,3 C62,-0.4 70,-0.4 74,1.6 C69,4 66,7.4 68,12 L60,16 L-1,16 Z', '#f6f8f8') + P('M9,-4.6 C12,-7 17,-7 19.4,-5.4 C17,-3.2 12,-2.8 9,-4.6 Z', '#f6f8f8') + P('M50,-12.4 C56,-10.6 62,-9.4 68,-8 C62,-5.8 54,-6.4 50,-9 Z', '#7a868d') });
add('orca-male', orca(['tall', 36, 15, 25]));
add('orca-female', orca(['hook', 38, 13, 11]));
add('long-finned-pilot-whale', { d: 21, face: 1, color: '#20272d', belly: false, fin: ['lobe', 27, 18, 8], flipper: 22, flipperAt: 18, fluke: 7.6, mouth: 5, eyeColor: '#59656d', lineColor: '#59656d', marks: P('M14,8.4 C20,6.4 26,7.6 34,8.4 L62,6.6 L62,9 L20,12 Z', '#4b565e') });
add('short-finned-pilot-whale', { d: 21.4, face: 1, color: '#22292f', belly: false, fin: ['lobe', 27, 18, 8.4], flipper: 16, flipperAt: 18, fluke: 7.6, mouth: 5, eyeColor: '#59656d', lineColor: '#59656d', marks: P('M48,-9.4 C56,-8.8 62,-7.4 69,-5 C60,-4.4 52,-6 48,-9.4 Z', '#5e6a71') });
add('false-killer-whale', { d: 17, face: 0.75, color: '#252c32', belly: false, fin: ['hook', 42, 11, 8.6], flipper: 12, fluke: 6.4, mouth: 6.6, eyeColor: '#59656d', lineColor: '#59656d' });

export default shapes;
