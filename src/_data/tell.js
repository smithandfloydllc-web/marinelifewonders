// Joins the picker data (tellSeals.js, tellDolphins.js, tellWhales.js) with our own drawings, and stops the build if a
// coast, a clue or a drawing is missing. Used by src/_includes/tell.njk.
import art from './tellArt.js';
import seals from './tellSeals.js';
import sealShapes from './sealShapes.js';
import dolphins from './tellDolphins.js';
import dolphinShapes from './dolphinShapes.js';
import whales from './tellWhales.js';
import whaleShapes from './whaleShapes.js';
import whaleShapesMore from './whaleShapesMore.js';
import shared from './tellShared.js';

const person = '<g fill="#a8452f"><circle cx="0" cy="-91.6" r="8.4"/><path d="M-12,-79.6 C-12,-83.4 12,-83.4 12,-79.6 L13.9,-40.7 L8.3,-40.7 L7.4,-64.8 L6.5,-1.9 C6.5,0.9 0.9,0.9 0.9,-1.9 L0,-37 L-0.9,-1.9 C-0.9,0.9 -6.5,0.9 -6.5,-1.9 L-7.4,-64.8 L-8.3,-40.7 L-13.9,-40.7 Z"/></g>';

// The coasts of an animal that two pickers share, in this picker's own coasts. Notes that meet on one coast are joined.
function sharedCoasts(id, map) {
  const own = (p) => (p in map ? map[p] : p), places = [], notes = {};
  for (const p of shared[id].places.split(' ')) {
    const to = own(p), note = shared[id].notes[p];
    if (!to) continue;
    if (!places.includes(to)) places.push(to);
    if (note && !(notes[to] || '').includes(note)) notes[to] = notes[to] ? `${notes[to]} ${note}` : note;
  }
  return { places: places.join(' '), notes, src: shared[id].src };
}

function build(name, t, shapes) {
  const fail = (m) => { throw new Error(`${name}: ${m}`); };
  const places = t.places.map((g) => ({ name: g.name, items: g.items.map(([id, label, note]) => ({ id, name: label, note })) }));
  const flat = places.flatMap((g) => g.items);
  const clues = t.clues.map((q) => ({ ...q, options: q.options.map(([id, label, pic]) => ({ id, name: label, svg: art[pic || id] || fail(`no picture for ${id}`) })) }));
  const animals = t.animals.map((given) => {
    let a = given;
    if (shared[a.id]) {
      if (a.places || a.notes || a.src) fail(`${a.id}: its coasts, notes and sources belong in tellShared.js`);
      a = { ...a, ...sharedCoasts(a.id, t.coastMap || {}) };
    }
    const s = shapes[a.art || a.id] || fail(`no drawing for ${a.id}`);
    const ids = a.places.split(' ');
    for (const p of [...ids, ...Object.keys(a.notes || {})]) if (!flat.some((f) => f.id === p)) fail(`${a.id}: unknown coast ${p}`);
    for (const p of Object.keys(a.notes || {})) if (!ids.includes(p)) fail(`${a.id}: a note for ${p}, which is not in its list`);
    for (const [k, v] of Object.entries(a.clues)) for (const o of v.split(' ')) if (!clues.find((q) => q.id === k)?.options.some((x) => x.id === o)) fail(`${a.id}: unknown clue ${k} ${o}`);
    if (!a.src?.length) fail(`${a.id}: no source`);
    const uid = `${name}-${a.id}`;
    // The blue whale is a macro in whale-art.njk, so the template draws it. "drop" takes one marking off a borrowed drawing.
    const pic = (s.svg || '').replace(a.drop ? /<path class="ws-band"[^>]*>/ : /$^/, '');
    return { ...a, w: Math.round(a.m * s.box[2]) / 100, placeIds: a.places, placeNames: flat.filter((f) => ids.includes(f.id)).map((f) => f.name).join('; '),
      svg: `<svg viewBox="${s.box.join(' ')}" role="img" aria-label="Drawing: ${a.name}">${s.macro ? '%MACRO%' : pic.replace(/(id="|url\(#)((?:ss|ds|df|ws)-)/g, `$1${uid}-$2`)}</svg>` };
  });
  return { ...t, places, clues, animals, person, max: Math.max(...animals.map((a) => a.w)) };
}

for (const a of dolphins.animals) if (whales.animals.some((w) => w.id === a.id) && !shared[a.id]) throw new Error(`${a.id} is on both pickers, so its coasts belong in tellShared.js`);

// Only a default export: a named one beside it would make Eleventy read this file as empty.
export default () => ({ seals: build('seals', seals, sealShapes), dolphins: build('dolphins', dolphins, dolphinShapes), whales: build('whales', whales, { ...dolphinShapes, ...whaleShapes, ...whaleShapesMore }) });
