// Every animal on the compare tool, the animal finder (A to Z) and the marine mammal line-up, on one list, with its sizes,
// its coasts, what a visitor may have seen, and its drawing. Almost nothing is typed here: the figures come from
// whaleSizes.json, the pickers (tellSeals.js, tellDolphins.js, tellWhales.js, joined by tell.js), animalDisplays.json and
// the profiles, so pages cannot disagree. Drawings are served as small files, /img/art/ID.svg (src/tools/animal-art.njk).
//
// A figure (figs) says what kind it is, because a record must never be set against a usual size without a word:
//   cls 'usual'  an adult's usual length. sex: 'male', 'female' or ''. A range is drawn at its middle, and says so.
//   cls 'most'   the longest. rec: true when one animal was measured or reported at that length; else a source's upper limit.
// part 'shell': the length is the shell alone. Every drawing spans "ref" units over that length.
import fs from 'node:fs';
import tellAll from './tell.js';
import seals from './sealShapes.js';
import dolphins from './dolphinShapes.js';
import whales from './whaleShapes.js';
import whalesMore from './whaleShapesMore.js';
import seacows from './seacowShapes.js';
import other from './otherShapes.js';

const json = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const GROUPS = ['Whales', 'Dolphins', 'Porpoises', 'Seals', 'Sea lions and fur seals', 'Walrus', 'Manatee and dugong', 'Sea otter', 'Polar bear', 'Sea turtles'];
const COASTS = [
  ['United States', [['us-ne', 'New England and Mid-Atlantic'], ['us-se', 'Southeast, Florida and Gulf'], ['us-ca', 'California'], ['us-nw', 'Oregon and Washington'], ['us-ak', 'Alaska'], ['us-hi', 'Hawaii']]],
  ['Canada', [['ca-atl', 'Atlantic Canada'], ['ca-bc', 'British Columbia'], ['ca-arc', 'Arctic Canada']]],
  ['Britain and Ireland', [['england', 'England'], ['wales', 'Wales'], ['scotland', 'Scotland'], ['ni', 'Northern Ireland'], ['ireland', 'Ireland']]],
  ['Australia and New Zealand', [['au', 'Australia'], ['nz', 'New Zealand']]],
];
// The pickers split some coasts another way.
const COAST = { 'us-w': ['us-ca', 'us-nw'], 'au-n': ['au'], 'au-s': ['au'] };
// What a visitor may have seen. "test" says which animals fit, from the clues on the picker pages, or by group.
const G = (...g) => (a) => g.includes(a.group);
// An animal whose page gives no such clue cannot be ruled out, so it stays in.
const clue = (k, vals, ...g) => (a) => (a.clues?.[k] ? a.clues[k].split(' ').some((v) => vals.includes(v)) : g.includes(a.group));
const either = (...f) => (a) => f.some((t) => t(a));
const SAW = [
  ['fin', 'A back with a fin on it', either(clue('fin', ['tri', 'hook', 'tall', 'round'], 'Dolphins', 'Porpoises'), clue('back', ['tinyfin', 'farfin', 'midfin', 'hump']))],
  ['nofin', 'A back with no fin', either(clue('fin', ['none']), clue('back', ['smooth', 'white', 'knuckles']), G('Manatee and dugong'))],
  ['blow', 'A puff of breath, like steam', clue('blow', ['column', 'bushy', 'vee', 'slant'], 'Whales')],
  ['tail', 'A tail lifted out of the water', clue('tail', ['high'], 'Whales')],
  ['leap', 'Small whales or dolphins leaping', clue('surf', ['leap'], 'Dolphins')],
  ['head', 'A furry head looking around', G('Seals', 'Sea lions and fur seals', 'Walrus', 'Sea otter', 'Polar bear')],
  ['land', 'An animal on a beach, rocks or ice', G('Seals', 'Sea lions and fur seals', 'Walrus', 'Polar bear', 'Sea turtles')],
  ['shell', 'A shell', G('Sea turtles')],
];
const SIZES = [['s', 'Up to 6 ft (1.8 m), about a person', 0, 1.8], ['m', '6 to 13 ft (1.8 to 4 m), up to a car', 1.8, 4], ['l', '13 to 33 ft (4 to 10 m), up to a bus', 4, 10], ['x', 'Over 33 ft (10 m)', 10, 99]];
const DASH = 'https://www.adfg.alaska.gov/index.cfm?adfg=';
// The animals that are on no picker. Turtle coasts: where they nest or feed, by the turtle finder and the profiles.
const EXTRA = [
  { id: 'manatee', group: 'Manatee and dugong', name: 'West Indian manatee', sci: 'Trichechus manatus', places: 'us-se' },
  { id: 'dugong', group: 'Manatee and dugong', name: 'Dugong', sci: 'Dugong dugon', places: 'au', size: 'About 10 ft (3 m), up to about 10.8 ft (3.3 m)', src: [['Queensland Government', 'https://www.qld.gov.au/environment/plants-animals/conservation/threatened-species/featured-projects/dugongs'], ['FAO, Marine Mammals of the World', 'https://www.fao.org/docrep/pdf/009/t0725e/t0725e32.pdf']] },
  { id: 'sea-otter', group: 'Sea otter', name: 'Sea otter', sci: 'Enhydra lutris', places: 'us-ca us-nw us-ak ca-bc', size: 'Female 3.3 to 4.6 ft (1 to 1.4 m), male 3.9 to 4.9 ft (1.2 to 1.5 m)', src: [['University of Michigan Museum of Zoology', 'https://animaldiversity.org/accounts/Enhydra_lutris/'], ['Alaska Department of Fish and Game', DASH + 'seaotter.main']] },
  { id: 'polar-bear', group: 'Polar bear', name: 'Polar bear', sci: 'Ursus maritimus', places: 'us-ak ca-arc', size: 'Female 5.9 to 6.6 ft (1.8 to 2 m), male 8 to 10 ft (2.4 to 3 m)', src: [['Alaska Department of Fish and Game', DASH + 'polarbear.main'], ['University of Michigan Museum of Zoology', 'https://animaldiversity.org/accounts/Ursus_maritimus/']] },
  { id: 'green-sea-turtle', places: 'us-ne us-se us-ca us-hi au' }, { id: 'loggerhead-sea-turtle', places: 'us-ne us-se au' },
  { id: 'leatherback-sea-turtle', places: 'us-se us-ca ca-atl england wales scotland ni ireland au' }, { id: 'hawksbill-sea-turtle', places: 'us-se us-hi au' },
  { id: 'kemps-ridley-sea-turtle', places: 'us-ne us-se ca-atl' }, { id: 'olive-ridley-sea-turtle', places: 'us-ca au' }, { id: 'flatback-sea-turtle', places: 'au' },
];
const SIZE_ID = { 'north-atlantic-right-whale': 'right-whale', 'long-finned-pilot-whale': 'pilot-whale' };
// One whale caught or measured at that length, not a guide's upper limit.
const RECORD = ['blue-whale', 'orca', 'sperm-whale'];
const LONG = { 'blue-whale': 'Largest reported', orca: 'Largest reported', 'sperm-whale': 'Largest caught, 1933' };
// The one length on the pickers that is not written as a plain figure. Its source gives both ends of what is reported.
const PLAIN = { 'indo-pacific-bottlenose-dolphin': '5.7 to 13 ft (1.75 to 4 m)' };
const DRAW = { orca: { '': 'orca-male', female: 'orca-female', most: 'orca-longest' }, 'gray-seal': { '': 'gray-seal-male', female: 'gray-seal-female' } };

const round = (n) => Math.round(n * 100) / 100;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const css = fs.readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');

export default () => {
  const fail = (m) => { throw new Error(`fauna: ${m}`); };
  const tell = tellAll(), sizes = json('./whaleSizes.json').animals, show = json('./animalDisplays.json');
  const profiles = [...json('./species.json').map((s) => ({ ...s, url: `/marine-mammals/${s.slug}/` })), ...json('./turtles.json').map((s) => ({ ...s, url: `/sea-turtles/${s.slug}/`, turtle: true }))];
  const shapes = { ...whalesMore, ...whales, ...dolphins, ...seals, ...seacows, ...other };

  // "Female 6 ft (1.8 m), male up to 8.2 ft (2.5 m)", as the pickers print it, taken apart.
  const parse = (id, text) => {
    const figs = [], re = /(\b(?:pacific )?(?:female|male)s? )?(average )?(up to about |up to |about |over )?([\d.]+)(?: to ([\d.]+))? ft \(([\d.]+)(?: to ([\d.]+))? m\)/gi; let m;
    while ((m = re.exec(text))) {
      const sex = /female/i.test(m[1] || '') ? 'female' : /male/i.test(m[1] || '') ? 'male' : '', most = /^up to/i.test(m[3] || '');
      const lo = +m[6], hi = +(m[7] || m[6]);
      figs.push({ cls: most ? 'most' : 'usual', sex, m: round((lo + hi) / 2), hi, text: `${/about|over/i.test(m[3] || '') ? `${/over/i.test(m[3]) ? 'over' : 'about'} ` : ''}${m[4]}${m[5] ? ` to ${m[5]}` : ''} ft (${m[6]}${m[7] ? ` to ${m[7]}` : ''} m)`, ...(m[7] ? { mid: true } : {}) });
    }
    return figs.length ? figs : fail(`${id}: no length in "${text}"`);
  };
  const fromWhale = (id, w) => {
    const figs = [], sexOf = (o) => (/female/.test(o.who || '') ? 'female' : /male/.test(o.who || '') ? 'male' : '');
    if (w.typical) figs.push(w.typical.m ? { cls: 'usual', sex: sexOf(w.typical), m: w.typical.m, hi: w.typical.m, text: w.typical.text || `${w.typical.ft} ft (${w.typical.m} m)` } : parse(id, w.typical.text)[0]);
    if (w.max) figs.push({ cls: 'most', sex: '', m: w.max.m, hi: w.max.m, text: w.max.text || `${w.max.ft} ft (${w.max.m} m)`, ...(RECORD.includes(id) ? { rec: true, name: LONG[id] } : {}) });
    return figs;
  };
  const fromTurtle = (y) => (y.totalM ? [{ cls: 'usual', sex: '', m: y.totalM, hi: y.totalM, text: `about ${y.totalFt} (${y.totalM} m)` }, { cls: 'most', sex: '', m: y.recordM, hi: y.recordM, rec: true, name: 'Record', text: `${y.recordFt} (${y.recordM} m)` }]
    : [{ cls: 'usual', sex: '', m: y.shellM, hi: y.shellM, part: 'shell', text: `shell ${y.shellFt} (${y.shellText})` }, { cls: 'most', sex: '', m: y.recordM, hi: y.recordM, rec: true, name: y.recordLab, part: 'shell', text: `shell ${y.recordFt} (${y.recordText})` }]);
  const label = (f) => f.name || (f.cls === 'most' ? (f.sex ? `Largest ${f.sex}` : 'Can reach') : `Usual adult${f.sex ? ` ${f.sex}` : ''}`);

  const list = new Map();
  for (const a of [...tell.dolphins.animals, ...tell.whales.animals, ...tell.seals.animals]) {
    const old = list.get(a.id);
    if (old) { old.clues = { ...a.clues, ...old.clues }; continue; }
    const group = { Porpoise: 'Porpoises', Dolphin: 'Dolphins', 'True seal': 'Seals', 'Eared seal': 'Sea lions and fur seals', Walrus: 'Walrus' }[a.kind] || 'Whales';
    list.set(a.id, { id: a.id, name: a.name, sci: a.sci, aka: a.aka || '', group, places: a.placeIds, clues: a.clues, size: a.size, look: a.look, src: a.src, art: a.drop ? a.id : a.art, drop: a.drop });
  }
  for (const x of EXTRA) list.set(x.id, { ...x });

  const arts = {};
  const art = (key, uid) => {
    if (arts[key]) return key;
    const turtle = { green: 39, loggerhead: 38, hawksbill: 34, kemps: 49, olive: 45, flatback: 40 }[key];
    if (key === 'leatherback') arts[key] = { key, kind: 'leatherback', box: [-27, -83, 136, 166], ref: 133 };
    else if (turtle) arts[key] = { key, kind: 'turtle', box: [-29, -(turtle + 34), 138, 2 * (turtle + 34)], ref: 100 };
    else if (key === 'orca-longest') arts[key] = { key, kind: 'orca', box: whales.orca.box, ref: 100 };
    else if (key === 'blue-whale') arts[key] = { key, kind: 'blue', box: whales['blue-whale'].box, ref: 100 };
    else { const s = shapes[key] || fail(`${uid}: no drawing "${key}"`); arts[key] = { key, kind: 'svg', box: s.box, ref: key === 'person' ? 0 : 100, svg: s.svg || fail(`${key}: drawn by a macro`) }; }
    return key;
  };
  const items = [...list.values()].map((a) => {
    const p = profiles.find((x) => x.slug === a.id), t = p?.turtle, y = t && show[a.id].you, w = sizes.find((x) => x.id === (SIZE_ID[a.id] || a.id));
    if (t) Object.assign(a, { name: p.name, sci: p.sci, group: 'Sea turtles' });
    // The pickers give both sexes, and the whale size page gives the longest: take each from where it is.
    let figs = t ? fromTurtle(y) : w && a.id !== 'manatee' ? fromWhale(a.id, w) : a.id === 'manatee' ? fromWhale(a.id, w) : parse(a.id, PLAIN[a.id] || a.size);
    if (!t && w && a.size) for (const f of parse(a.id, a.size)) if (f.cls === 'usual' && f.sex && !figs.some((x) => x.cls === 'usual' && x.sex === f.sex)) figs.push(f);
    if (a.drop) shapes[a.id] = { box: shapes['minke-whale'].box, svg: shapes['minke-whale'].svg.replace(/<path class="ws-band"[^>]*>/, '') };
    figs = figs.sort((x, z) => (x.cls === z.cls ? 0 : x.cls === 'usual' ? -1 : 1));
    // The same length twice ("75 to 85 ft", then "85 ft") stays, because one is usual and one is a limit.
    const draw = DRAW[a.id] || {}, base = t ? (a.id === 'leatherback-sea-turtle' ? 'leatherback' : y.key) : a.art || a.id;
    figs = figs.map((f) => ({ ...f, id: (f.cls === 'most' ? 'longest' : 'usual') + (f.sex ? `-${f.sex}` : ''), label: PLAIN[a.id] ? 'Reported adults' : label(f), art: art(draw[f.cls] || draw[f.sex] || draw[''] || base, a.id) }));
    if (new Set(figs.map((f) => f.id)).size !== figs.length) fail(`${a.id}: two figures of one kind`);
    const coasts = [...new Set(a.places.split(' ').flatMap((c) => COAST[c] || [c]))];
    const all = COASTS.flatMap((c) => c[1]);
    for (const c of coasts) if (!all.some((x) => x[0] === c)) fail(`${a.id}: unknown coast ${c}`);
    if (!GROUPS.includes(a.group)) fail(`${a.id}: unknown group ${a.group}`);
    const usual = figs.filter((f) => f.cls === 'usual'), most = figs.filter((f) => f.cls === 'most');
    // Where a source gives only the longest, a usual animal is taken to be a quarter shorter, for the size filter alone.
    const lo = Math.min(...(usual.length ? usual : most).map((f) => (f.cls === 'most' ? f.m * 0.75 : f.mid ? 2 * f.m - f.hi : f.m))), hi = Math.max(...(usual.length ? usual : most).map((f) => f.hi));
    const src = a.src || w?.src || [];
    return { id: a.id, name: a.name, aka: a.aka || '', sci: a.sci, group: a.group, url: p?.url || (a.id === 'dugong' ? '/compare/manatee-vs-dugong/' : ''), page: !!p, coasts, where: all.filter((x) => coasts.includes(x[0])).map((x) => x[1]).join('; '),
      saw: SAW.filter((s) => s[2](a)).map((s) => s[0]), sizes: SIZES.filter((s) => lo < s[3] && (hi > s[2] || (s[0] === 's'))).map((s) => s[0]), figs, facts: p?.facts || null, status: p ? (p.facts.find((f) => f[0] === 'IUCN Red List') || [, ''])[1].split(' (')[0] : '', src, look: a.look || '' };
  }).sort((x, z) => x.name.localeCompare(z.name));
  art('person');
  for (const s of SAW) if (!items.some((i) => i.saw.includes(s[0]))) fail(`nothing fits "${s[1]}"`);
  for (const i of items) if (!i.saw.length) fail(`${i.id}: fits none of the things seen`);

  // The colors of the drawings live in style.css. A file of its own needs its own copy of the rules it uses.
  const rulesOf = (re) => [...css.matchAll(re)].flatMap((m) => m[1].split(',').map((s) => [s.trim().replace(/^\.(scale-art|orca-art) /, ''), m[2].trim()]));
  const styleWith = (rules) => (svg) => { const have = new Set([...svg.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/))); return [...new Set(rules.filter(([s]) => (s.match(/\.[\w-]+/g) || []).every((c) => have.has(c.slice(1)))).map(([s, b]) => `${s}{${b}}`))].join(''); };
  // Reads the first rule of each line only, so a color that stands second on its line is missing from these files.
  const used = styleWith(rulesOf(/^((?:\.(?:scale-art|orca-art) )?\.(?:ws|tu|bw|o)-[^{]*)\{([^}]*)\}/gm));
  // The printed fact sheets have copies of their own (/img/art/sheet-{slug}.svg), with every color, and room around the outline.
  const sheetStyle = styleWith(rulesOf(/(?<=^|\} )((?:\.(?:scale-art|orca-art) )?\.(?:ws|tu|bw|o)-[^{}]*)\{([^}]*)\}/gm));
  const sheetKey = { orca: 'orca-male', 'kemps-ridley-sea-turtle': 'kemps', 'olive-ridley-sea-turtle': 'olive' };
  const sheetArts = profiles.map(({ slug }) => {
    const a = arts[sheetKey[slug] || slug.replace('-sea-turtle', '')]; if (!a) fail(`${slug}: no drawing for its fact sheet`);
    const [x, y, w, h] = a.box, pad = w * 0.015; return { ...a, file: `sheet-${slug}`, sheet: true, box: [x - pad, y - pad, w + 2 * pad, h + 2 * pad].map(round) };
  });
  return { items, groups: GROUPS, coasts: COASTS.map(([name, list]) => ({ name, items: list.map(([id, n]) => ({ id, name: n })) })), saw: SAW.map(([id, name]) => ({ id, name })), sizes: SIZES.map(([id, name]) => ({ id, name })), arts: Object.values(arts), files: [...Object.values(arts), ...sheetArts], art: arts, byId: Object.fromEntries(items.map((i) => [i.id, i])), style: used, sheetStyle, cap };
};
