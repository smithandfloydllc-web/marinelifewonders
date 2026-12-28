// Side-view drawings for the whale size comparison tool. Drawing: Marine Life Wonders.
// Every animal faces left and is 100 units long from the tip of the snout to the tail, so a drawing
// placed at "length in meters / 100" is to scale. `box` is the drawing's own frame: [left, top, width, height].
// The blue whale and the orca are not here: the tool reuses the drawings in whale-art.njk and orca-art.njk.
// Colors are in the "Whale size comparison" rules in src/css/style.css.

// The tail: flukes drawn the way field guides draw them, turned a little toward the viewer.
// cy is the middle of the tail stock, f half the spread of the flukes, notch how deep the middle notch is.
const tail = (cy, f, notch = 2) =>
  ` C95.6,${cy - 2.3} 98,${(cy - f + 1.4).toFixed(1)} 100,${cy - f}` +
  ` C99.6,${(cy - f + 1.8).toFixed(1)} ${(98.8 + (2 - notch) * 0.5).toFixed(1)},${cy - 1.4} ${100 - notch},${cy}` +
  ` C${(98.8 + (2 - notch) * 0.5).toFixed(1)},${cy + 1.4} 99.6,${(cy + f - 1.8).toFixed(1)} 100,${cy + f}` +
  ` C97.8,${(cy + f - 1.2).toFixed(1)} 95.6,${cy + 2.3} 93.4,${cy + 1}`;

// One animal: the body outline, a pale underside clipped to the body, then the extras on top.
const draw = (id, body, pale, extras = '', under = '') =>
  `<g class="ws ws-${id}"><clipPath id="ws-clip-${id}"><path d="${body}"/></clipPath>${under}` +
  `<path class="ws-b" d="${body}"/>` +
  (pale ? `<g clip-path="url(#ws-clip-${id})">${pale}</g>` : '') +
  `${extras}<path class="ws-e" d="${body}"/></g>`;

const shapes = {};

// Fin whale: long and slim, a swept-back fin two thirds of the way along.
// The fin is 2.3 units tall: 24 inches (61 cm) on the 85-foot (26 m) whale, the most NOAA's 1976 guide gives.
// The flipper is 11.5 units: fin whale flippers are 11.2% to 13.1% of the body (Clapham and Mead, 1999).
{
  const body = 'M0,19 C4,16.4 10,13.6 16,12.2 C24,10.4 32,9.8 40,9.9 C50,10.1 60,11 68.5,12.7 C70.4,12 72.4,11.5 74.2,11.4 C73.9,12.2 74.3,13.1 75.2,13.9 C82,15.2 88,16.6 93.4,17.6' + tail(18.6, 5.6) +
    ' C86,20.8 78,22.4 70,23.4 C58,24.9 46,25.3 36,25 C26,24.7 16,23.8 9,22.4 C5,21.6 1.4,20.4 0,19 Z';
  shapes['fin-whale'] = { box: [0, 8, 100, 22], svg: draw('fin-whale', body,
    '<path class="ws-p" d="M-1,20 C8,22 16,21.2 22,19.8 C34,21.8 50,21.8 66,20.8 C78,20 88,19 94,18.8 L94,30 L-1,30 Z"/><path class="ws-pleat" d="M4,21.4 C16,23.6 32,24 50,22.8 M8,22.8 C18,24.4 32,24.8 46,24"/>',
    '<path class="ws-l" d="M0.6,19.4 C6,21 13,20.6 19,18.8"/><path class="ws-eye" d="M20.6,18.4 v.1"/><path class="ws-b" d="M24,22.3 C27.3,23.5 31.2,26.3 33.5,29.2 C29.5,28.7 25.8,26.3 23.4,23.9 Z"/>') };
}

// Sei whale: like a small fin whale, with a taller, more upright fin.
// The fin is 3.3 units tall: 24 inches (61 cm) on the 60-foot (18.5 m) whale, the most NOAA's 1976 guide gives.
// The flipper is 12.6 units: sei whale flippers are 12.6% to 14.3% of the body (Clapham and Mead, 1999).
{
  const body = 'M0,19.4 C4,16.6 10,13.6 16,12 C24,10.2 32,9.5 40,9.6 C48,9.8 56,10.5 62.5,11.8 C64.2,10.8 66.2,9.8 68.4,9.5 C67.7,10.6 68,11.8 69.2,12.9 C78,14.6 86,16.6 93.4,17.8' + tail(18.8, 6.2) +
    ' C86,21.2 78,22.8 70,23.8 C58,25.3 46,25.8 36,25.5 C26,25.2 16,24.2 9,22.8 C5,22 1.4,20.8 0,19.4 Z';
  shapes['sei-whale'] = { box: [0, 7, 100, 25], svg: draw('sei-whale', body,
    '<path class="ws-p" d="M-1,20.6 C8,22.6 16,21.8 22,20.4 C34,22.6 50,22.6 66,21.4 C78,20.4 88,19.4 94,19 L94,30 L-1,30 Z"/><path class="ws-pleat" d="M4,22 C14,24 28,24.6 44,23.6 M8,23.4 C16,24.8 28,25.2 40,24.6"/>',
    '<path class="ws-l" d="M0.6,19.8 C6,21.4 13,21 19,19.2"/><path class="ws-eye" d="M20.6,18.8 v.1"/><path class="ws-b" d="M24.1,22.6 C27.7,23.9 31.8,27 34.2,30.3 C29.9,29.7 25.8,27 23.3,24.2 Z"/>') };
}

// Humpback: stout, with flippers about a third of its length (28.3% to 34.1%: Clapham and Mead, 1999) and a small
// fin on a hump. No source we read gives a height for the fin.
{
  const body = 'M0,21 C2,18 6,15.4 11,13.6 C16,11.6 22,9.6 30,8.6 C40,7.6 50,8.2 58,10.2 C59.6,9.2 61.4,8 63.4,7.8 C63.2,9 63.8,10.4 65.2,11.8 C74,14.2 84,17.2 93.4,19' + tail(20, 9) +
    ' C86,23.4 78,26 68,28 C56,30.4 42,31 32,30.2 C22,29.4 12,27 6,24.4 C3,23.2 0.8,22.2 0,21 Z';
  shapes['humpback-whale'] = { box: [0, 6, 100, 37], svg: draw('humpback-whale', body,
    '<path class="ws-p" d="M-1,22.4 C6,24.6 12,24.6 18,23.4 C30,27 46,27.6 60,25.6 C72,23.8 84,21.6 94,20.4 L94,34 L-1,34 Z"/><path class="ws-pleat" d="M3,24.4 C14,27.6 28,29 44,28 M6,26 C16,28.8 28,29.8 40,29.2"/>',
    '<path class="ws-knob" d="M4,18.6 v.1 M7,16.8 v.1 M10.2,15.2 v.1 M13.4,13.8 v.1 M3.4,22.6 v.1 M6.6,23.6 v.1"/><path class="ws-l" d="M0.6,21.4 C6,23.2 13,23 19.4,21"/><path class="ws-eye" d="M20.8,20.6 v.1"/>' +
    '<path class="ws-b" d="M22,26.4 C28,28.8 38,34.2 50,41.6 C44,41.8 34,37.8 26,32.8 C23.4,31.2 22,28.6 22,26.4 Z"/><path class="ws-p" d="M24.4,29.4 C30,32 39,36.8 47.6,41 C42,40.2 33.4,36.4 26.6,32.2 C25.4,31.4 24.6,30.4 24.4,29.4 Z"/>') };
}

// Bowhead: a head a third of its length with a high arched jaw, a white chin and no back fin.
{
  const body = 'M0,24 C1,19 4,13 9,9.6 C13,7 18,6.4 22,7.6 C25,6.4 30,5.8 36,6 C48,6.4 62,9.6 74,13.4 C82,16 88,18 93.4,19' + tail(20, 8) +
    ' C86,24 76,28.4 64,31.4 C52,34 38,34.6 28,33.6 C18,32.6 8,30 3,27 C1,26 0,25 0,24 Z';
  shapes['bowhead-whale'] = { box: [0, 4, 100, 37], svg: draw('bowhead-whale', body,
    '<path class="ws-p" d="M-1,24.4 C3,24 8,25.4 13,28.4 C11,31.6 5,32.6 -1,31 Z"/>',
    '<path class="ws-l" d="M0.6,23.6 C6,14.8 16,12.8 24,17.6 C26,19.2 27,21 27.4,23"/><path class="ws-eye" d="M28.8,24.8 v.1"/><path class="ws-b" d="M30,30 C34,31.6 38,35.4 39.6,39.6 C35,39.8 30.6,36.6 28.6,32.6 Z"/>') };
}

// Right whale: round and black, pale rough patches on the head, broad paddle flippers, no back fin.
{
  const body = 'M0,22 C1.5,17.6 5,12.6 10,10 C16,7.4 24,6.6 32,6.8 C46,7 60,9.8 72,13.2 C80,15.6 88,17.8 93.4,19' + tail(20, 8.5) +
    ' C86,24 76,28.6 64,31.6 C52,34.2 38,34.8 28,33.8 C18,32.8 8,30 3,26.4 C1.2,25 0,23.6 0,22 Z';
  shapes['right-whale'] = { box: [0, 5, 100, 38], svg: draw('right-whale', body,
    '<path class="ws-callus" d="M1.6,18 C3,15.6 5.6,13.6 8.4,12.8 C8,15 5.4,17.6 1.6,18 Z M12.6,10.2 C14.4,9.2 16.6,9 18.4,9.6 C16.8,10.8 14.4,11 12.6,10.2 Z M1.4,25 C3,25 4.8,25.8 6,27 C4,27.4 2.2,26.6 1.4,25 Z M26,20.6 C27.2,20 28.6,20.2 29.4,21 C28.2,21.6 26.8,21.4 26,20.6 Z"/>',
    '<path class="ws-l" d="M0.8,21.4 C5,15 13,13.4 20,17.6 C22.4,19.4 23.6,21.4 24,23.4"/><path class="ws-eye" d="M25.4,24.8 v.1"/><path class="ws-b" d="M28,30.4 C33,32 37.6,36 39,41 C34,41 29.6,37.4 27,33 Z"/>') };
}

// Gray whale: mottled gray, a low hump and a row of knuckles where other whales have a fin.
// The flipper is 17.5 units: gray whale flippers are 17.5% to 20.9% of the body (Clapham and Mead, 1999).
{
  const body = 'M0,20 C3,17 8,14.4 14,12.8 C22,10.8 32,9.6 42,9.8 C52,10 60,11 65,12.2 C66,11.2 67.4,10.8 68.6,11.4 C69.4,12 70,12.6 70.6,13.2 C71.6,12.8 72.6,13 73.2,13.8 C74.2,13.5 75.2,13.8 75.8,14.5 C76.8,14.3 77.8,14.6 78.4,15.3 C79.4,15.2 80.4,15.5 81,16.1 C85,17 89,17.8 93.4,18.6' + tail(19.6, 6.5) +
    ' C86,21.8 78,24 68,25.6 C56,27.4 44,27.8 34,27.4 C24,27 14,25.6 8,23.6 C4,22.6 1,21.4 0,20 Z';
  shapes['gray-whale'] = { box: [0, 8, 100, 30], svg: draw('gray-whale', body,
    '<path class="ws-blotch" d="M6,17 h2 M12,15 h2.6 M20,13 h2 M27,16.4 h3 M34,12.4 h2.4 M41,16 h3 M48,12.6 h2.2 M55,16.6 h2.6 M61,14 h2 M30,21 h2.4 M44,21.6 h2.6 M57,21.4 h2 M70,18 h2 M78,19 h1.8 M16,20.6 h2"/>',
    '<path class="ws-l" d="M0.6,20.3 C6,21.4 12,20.6 17,18.6"/><path class="ws-eye" d="M18.8,18.6 v.1"/><path class="ws-b" d="M22.2,24.3 C27.7,26.2 33.3,31 35.5,36 C29.9,35.4 24.4,31.2 21,26.5 Z"/>') };
}

// Minke whale: small and sharp-snouted, with a white band across each flipper.
// No guide gives a fin height. It is drawn 4 units tall, after one measured minke whose fin was 4% of its length
// (PMC8357180). The flipper is 14 units: minke flippers are 14% to 23% of the body (Clapham and Mead, 1999).
{
  const body = 'M0,19.6 C5,16.4 11,13.4 17,11.8 C25,10 33,9.4 41,9.6 C50,9.8 58,10.8 64.5,12.2 C66.2,11 68.2,9.9 70.2,9.5 C69.5,10.8 69.8,12.2 71,13.6 C79,15.2 87,16.8 93.4,17.8' + tail(18.8, 6) +
    ' C86,21.2 78,23 70,24 C58,25.6 46,26 36,25.6 C26,25.2 16,24 9,22.6 C5,21.8 1.4,20.8 0,19.6 Z';
  shapes['minke-whale'] = { box: [0, 7, 100, 27], svg: draw('minke-whale', body,
    '<path class="ws-p" d="M-1,20.8 C8,22.8 16,22 22,20.6 C34,22.8 50,22.8 66,21.6 C78,20.6 88,19.4 94,19 L94,30 L-1,30 Z"/><path class="ws-pleat" d="M4,22.2 C14,24.2 28,24.8 42,23.8"/>',
    '<path class="ws-l" d="M0.6,20 C6,21.6 13,21.2 19,19.4"/><path class="ws-eye" d="M20.6,19 v.1"/><path class="ws-b" d="M23.5,22.6 C27.5,24.2 31.8,27.9 34.2,31.9 C29.6,31.1 25.1,27.9 22.5,24.4 Z"/><path class="ws-band" d="M25.4,25 L29.4,26 L31.8,29 L27.3,27.9 Z"/>') };
}

// Sperm whale: a square head a third of its length, a thin lower jaw, a low hump and wrinkled skin.
{
  const body = 'M0,14 C0.2,10.6 2,8.4 5,8 C14,7.4 26,7.4 36,7.8 C46,8.2 56,9.4 64,11 C65.4,10 67,9.4 68.6,9.8 C69.6,10.6 70.4,11.6 71,12.6 C72,12.4 73,12.8 73.6,13.6 C74.6,13.4 75.6,13.8 76.2,14.6 C82,16.2 88,18.4 93.4,20' + tail(21, 8) +
    ' C86,24.4 78,26.4 68,27.8 C56,29.4 44,29.6 36,29 C31,28.6 27.4,27.2 25,25.4 C18,25.2 9,24 3,22.4 C1.2,20.4 0.2,17.4 0,14 Z';
  shapes['sperm-whale'] = { box: [0, 6, 100, 28], svg: draw('sperm-whale', body,
    '<path class="ws-wrinkle" d="M40,12 C46,12.6 52,13.6 58,15 M38,16 C46,16.4 54,17.6 62,19.4 M40,20.6 C48,21 56,22 64,23.4 M42,25 C48,25.2 54,25.6 60,26"/>',
    '<path class="ws-jaw" d="M6,23.4 C11,24.8 18,25.4 24.6,25 C25.4,25.6 25.6,26.4 25,27 C19,27.6 12,26.8 6.4,24.8 C5.6,24.4 5.4,23.8 6,23.4 Z"/><path class="ws-eye" d="M27.6,22.2 v.1"/><path class="ws-b" d="M30,26.6 C33,27.6 35.6,30 36.4,32.6 C33.4,32.4 30.6,30.4 29,28 Z"/>') };
}

// Beluga: white, with a round forehead, a short beak and a low ridge in place of a fin.
{
  const body = 'M0,20.6 C1,19.4 2.6,18.8 4.2,18.6 C4.6,15.4 7,12.4 11,11.2 C14,10.4 17,10.6 19.4,11.6 C26,9.8 36,9.2 46,9.6 C58,10.2 70,12.4 80,15 C86,16.4 90,17.4 93.4,18' + tail(19, 7) +
    ' C86,22 76,25.4 64,27.4 C52,29.2 40,29.2 30,28.2 C20,27.2 12,25.2 7,23.2 C4,22.6 1.4,21.8 0,20.6 Z';
  shapes['beluga-whale'] = { box: [0, 8, 100, 27], svg: draw('beluga-whale', body,
    '<path class="ws-shade" d="M-1,24 C10,27 24,28.6 40,28.4 C56,28.2 72,25.6 94,19.4 L94,32 L-1,32 Z"/>',
    '<path class="ws-l" d="M0.4,20.8 C3,21.6 6,21.4 8.6,20.4 M46,9.8 C52,9.6 58,10.4 63,11.6"/><path class="ws-eye" d="M10.6,18.8 v.1"/><path class="ws-b" d="M24,26.4 C27.4,27.6 30.6,30.4 31.6,33.6 C28,33.2 24.6,30.6 23,27.8 Z"/><path class="ws-e" d="M24,26.4 C27.4,27.6 30.6,30.4 31.6,33.6 C28,33.2 24.6,30.6 23,27.8 Z"/>') };
}

// Narwhal: mottled, no back fin, and on a male a tusk that is not counted in its length.
{
  const body = 'M0,20.4 C0.6,16.6 3.6,13 8,11.6 C12,10.4 16,10.4 19,11.2 C28,9.6 38,9.4 48,10 C60,10.8 72,13 82,15.6 C87,16.8 90.6,17.6 93.4,18' + tail(19, 7, 1.4) +
    ' C86,22 76,25 64,26.8 C52,28.4 40,28.4 30,27.6 C20,26.8 10,24.8 4.6,23 C2,22.4 0.4,21.6 0,20.4 Z';
  shapes.narwhal = { box: [-46, 8, 146, 26], svg: draw('narwhal', body,
    '<path class="ws-shade" d="M-1,23 C10,26 24,27.6 40,27.4 C56,27.2 72,25 94,19.6 L94,32 L-1,32 Z"/><path class="ws-blotch" d="M8,14 h1.6 M13,12.4 h2 M19,14.6 h1.8 M25,12 h2.2 M31,15 h2 M37,11.6 h2.4 M43,14.6 h2 M49,12 h2.2 M55,15.4 h2 M61,13 h2.2 M67,16 h1.8 M73,14.6 h2 M79,17.2 h1.6 M28,18 h1.8 M46,18.4 h2 M58,19 h1.8 M70,19.4 h1.6 M16,17.6 h1.6 M36,19.6 h1.6"/>',
    '<path class="ws-l" d="M0.4,20.8 C2.6,21.6 5,21.4 7.2,20.6"/><path class="ws-eye" d="M9.4,18.6 v.1"/><path class="ws-b" d="M22,25.6 C25,26.6 27.8,29 28.8,31.6 C25.6,31.4 22.6,29.2 21.2,26.8 Z"/>',
    '<path class="ws-tusk" d="M1.4,19 L-45,17.4 L1.4,20.6 Z"/>') };
}

// Long-finned pilot whale: black, with a round head, a broad low fin set well forward and long flippers.
// The flipper is 20.5 units: one-fifth of the body or more in adults (NOAA's 1976 guide). The fin is 7.6 units,
// about the 8% measured on 13 pilot whales (PMC8357180).
{
  const body = 'M0,21 C0.2,16.6 3,12.6 8,11.4 C13,10.4 18,10.6 22,11 C26,10.6 28.6,10.6 30,10.6 C32,7.4 36,4.6 41.6,3.8 C40,6.4 40.4,9 43.6,11.6 C56,12.6 70,14.8 82,17 C87,17.8 90.6,18.2 93.4,18.6' + tail(19.6, 7) +
    ' C86,22 76,24.4 64,26 C52,27.6 40,27.6 30,27 C20,26.4 10,25 4.6,23.4 C2,22.8 0.4,22 0,21 Z';
  shapes['pilot-whale'] = { box: [0, 2, 100, 36], svg: draw('pilot-whale', body,
    '<path class="ws-saddle" d="M44,12.2 C50,12.2 56,13.2 60,15 C55,16 49,15.6 45,14.2 Z"/><path class="ws-p" d="M4,24.4 C9,24.6 14,25.6 18,27.4 C13,27.6 8,26.6 4,24.4 Z"/>',
    '<path class="ws-l" d="M0.4,21.2 C2.4,22 4.6,21.8 6.6,21"/><path class="ws-eye" d="M9,19.4 v.1"/><path class="ws-b" d="M20,25.2 C25.8,26.4 32.7,30.1 38.5,35.9 C31.6,34.8 24.6,30.8 20.6,27.6 Z"/>') };
}

// Cuvier's beaked whale: a cigar-shaped body, a small sloping head with a short beak, and a small fin far back.
{
  const body = 'M0,21.6 C2,20.4 4.4,19.6 6.6,19 C8.6,16 12,13.4 17,12 C26,10 38,9.6 48,10.2 C56,10.8 62,11.8 66.5,13 C67.6,11.4 69,10.2 70.8,9.8 C70.2,11.2 70.4,12.6 71.4,14 C80,15.8 87,17.4 93.4,18.6' + tail(19.6, 7, 0.5) +
    ' C86,22.4 76,25.4 64,27 C52,28.4 40,28.4 30,27.6 C20,26.8 11,25 6,23.6 C3.4,23.2 1,22.6 0,21.6 Z';
  shapes['cuviers-beaked-whale'] = { box: [0, 8, 100, 24], svg: draw('cuviers-beaked-whale', body,
    '<path class="ws-p" d="M-1,8 L15,8 C24,13 22,23 10,30 L-1,30 Z"/><path class="ws-scar" d="M30,14 l6,3 M38,12.6 l5,4.4 M46,15 l7,2 M52,20 l6,-2.6 M34,21 l6,1.6 M60,16 l5,3"/>',
    '<path class="ws-l" d="M0.4,21.8 C3,22.4 6,21.8 8.4,20.4"/><path class="ws-eye" d="M11.4,19.4 v.1"/><path class="ws-b" d="M22,25 C24.6,25.8 27,27.8 28,30 C25.4,29.8 23,28 21.6,26 Z"/>') };
}

// Dwarf sperm whale: small, with a blunt shark-like head, a mouth set underneath and a tall fin at mid back.
// The fin is 7.2 units (measured fins average 7.7% of the body) and the flipper 13 units (10.7% from the armpit,
// 14.9% from the front of its base): Nagorsen, 1985.
{
  const body = 'M0,17.6 C0.6,14.6 3,12.4 7,11.4 C14,9.8 24,9.2 34,9.2 C40,9.2 44,9.6 47,10.2 C48.6,7.4 51,5 54.4,4.2 C53.2,6.6 53.4,9.2 55.6,11.6 C66,13.2 78,15.8 88,17.8 C90,18.2 92,18.4 93.4,18.6' + tail(19.6, 7) +
    ' C86,22.6 76,25.6 64,27.4 C52,28.8 40,28.8 30,28 C22,27.4 14,26 9,24.2 C7,23.6 5.6,23 4.6,22.2 C2.4,21.4 0.6,19.8 0,17.6 Z';
  shapes['dwarf-sperm-whale'] = { box: [0, 3, 100, 32], svg: draw('dwarf-sperm-whale', body,
    '<path class="ws-p" d="M-1,22 C8,25 20,25.6 32,25 C50,24.4 70,22.4 94,19.4 L94,32 L-1,32 Z"/>',
    '<path class="ws-l" d="M3.4,22 C6,23.6 9,24 11.6,23.4"/><path class="ws-gill" d="M15,16.6 C16.8,18.8 16.8,22 15,24.2"/><path class="ws-eye" d="M11.6,18.2 v.1"/><path class="ws-b" d="M19.1,25.3 C23.6,26.5 28.1,29.8 29.6,33.4 C25.1,33.1 21.2,30.1 18.5,27.1 Z"/>') };
}

// Manatee: not a whale. Round, with a paddle for a tail and no back fin.
{
  const body = 'M0,24 C0.4,20 3,16.6 7,15 C10,13.8 13,13.6 15,14 C22,10 32,7.6 42,7.6 C54,7.6 64,10.4 72,14.4 C76,16.4 79,17.6 81,17.8 C84,16 88,14.6 92,14.8 C97,15.2 100,18.4 100,22.4 C100,26.4 97,29.6 92,30 C88,30.2 84,28.8 81,27 C78,27.4 74,29.4 68,31.6 C58,34.8 44,35.6 34,34.2 C24,32.8 16,30 11,28 C8,29.4 4,29 2,27.4 C0.6,26.4 0,25.2 0,24 Z';
  shapes.manatee = { box: [0, 6, 100, 37], svg: draw('manatee', body,
    '<path class="ws-shade" d="M-1,29 C14,33 30,34.6 46,34.4 C60,34.2 72,31 84,27 L84,40 L-1,40 Z"/>',
    '<path class="ws-l" d="M2,26.4 C4,26.8 6,26.4 7.6,25.4"/><path class="ws-crease" d="M10.4,24.4 C12,26 14.4,26.8 17,26.6 M11,26.6 C13,28 15.6,28.6 18.2,28.2 M15.2,14.3 C15.9,15.2 16.4,16 16.6,17 M19,29.8 C20.6,28.6 22.8,28.4 24.8,29.2 M78.6,19 C79.6,20.8 79.8,22.6 79.4,24.6 M75.6,19.4 C76.2,20.6 76.4,21.8 76.3,23"/><path class="ws-eye" d="M8.8,19.4 v.1"/><path class="ws-b" d="M22,31 C25,33.4 26.6,37.4 26,41 C22.6,40.2 20,36.4 19.6,32.4 Z"/><path class="ws-e" d="M22,31 C25,33.4 26.6,37.4 26,41 C22.6,40.2 20,36.4 19.6,32.4 Z"/>') };
}

// Frames for the two drawings kept in the art includes.
shapes['blue-whale'] = { box: [0, 3, 100, 24], macro: 'blueWhale' };
// The orca's fin is 17.6 units tall: 5.7 feet (1.7 m) on the 32-foot (9.8 m) orca, inside NOAA's 6 feet (1.8 m).
shapes.orca = { box: [0, 17, 100, 57], macro: 'orca' };

export default shapes;
