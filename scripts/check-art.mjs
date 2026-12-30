// Part of npm run check. Every drawing in _site/img/art carries its own copy of the colors it needs from style.css.
// A color left out does not break the page: the shape just turns black, or loses a marking. So this looks at every shape, and says so.
import fs from 'node:fs';
import path from 'node:path';

const SHAPES = new Set(['path', 'circle', 'ellipse', 'rect', 'polygon', 'polyline', 'line', 'text']);
const classesOf = (s) => (s.match(/\.[\w-]+/g) || []).map((c) => c.slice(1));

// The rules of a stylesheet that stand on their own, not inside @media or the like: [[selector, declarations], ...]
export function rulesIn(css) {
  const out = []; let depth = 0, from = 0, head = '';
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (let i = 0; i < css.length; i++) {
    if (css[i] === '{') { if (!depth++) head = css.slice(from, i).trim(); from = i + 1; }
    else if (css[i] === '}') { if (!--depth && !head.startsWith('@')) for (const s of head.split(',')) out.push([s.trim().replace(/\s+/g, ' '), css.slice(from, i).trim()]); from = i + 1; }
  }
  return out;
}

// What is wrong with one drawing. `sheet` is rulesIn(style.css).
export function artProblems(svg, sheet) {
  const bad = new Set(), own = rulesIn((svg.match(/<style>([\s\S]*?)<\/style>/) || [, ''])[1]), body = svg.replace(/<style>[\s\S]*?<\/style>/, '');
  const used = new Set([...body.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/).filter(Boolean)));

  // 1. A rule in style.css that fits this drawing must be in its file.
  const has = new Set(own.map(([s, d]) => `${s}|${d}`));
  for (const [selector, d] of sheet) {
    const s = selector.replace(/^\.(scale-art|orca-art) /, '');
    if (!/^\.(ws|tu|bw|o)-/.test(s) || !classesOf(s).every((c) => used.has(c))) continue;
    if (!has.has(`${s}|${d}`)) bad.add(`the rule for ${s} is not in its file`);
  }

  // 2. Every shape must have a rule for its class, and be painted by something other than the browser's plain black.
  const open = [];
  const fits = (s, chain) => { const parts = s.split(' ').map(classesOf); let i = parts.length - 1; if (!parts[i].every((c) => chain.at(-1).cls.includes(c))) return false; i--; for (let k = chain.length - 2; k >= 0 && i >= 0; k--) if (parts[i].every((c) => chain[k].cls.includes(c))) i--; return i < 0; };
  const paint = (prop, chain) => { // the element's own color, or the one it takes from the group it is in
    for (let n = chain.length; n; n--) {
      const here = chain.slice(0, n), re = new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([^;]+)`); let v = here.at(-1).attr(prop);
      for (const [s, d] of own) { const m = re.exec(d); if (m && fits(s, here)) v = m[1].trim(); }
      v = re.exec(here.at(-1).attr('style') || '')?.[1].trim() || v; if (v) return v;
    }
    return '';
  };
  for (const m of body.matchAll(/<(\/?)([a-zA-Z]+)\b([^>]*?)(\/?)>/g)) {
    if (m[1]) { open.pop(); continue; }
    const el = { tag: m[2], attr: (n) => (new RegExp(`(?:^|\\s)${n}="([^"]*)"`).exec(m[3]) || [])[1] }; el.cls = (el.attr('class') || '').split(/\s+/).filter(Boolean);
    const chain = [...open, el]; if (!m[4]) open.push(el);
    if (!SHAPES.has(el.tag) || chain.some((e) => ['defs', 'clipPath', 'mask'].includes(e.tag))) continue;
    const name = el.cls.length ? `.${el.cls.join('.')}` : `<${el.tag}>`;
    for (const c of el.cls) if (!own.some(([s]) => classesOf(s.split(' ').at(-1)).includes(c))) bad.add(`.${c} has no rule in its file`);
    const fill = paint('fill', chain), stroke = paint('stroke', chain);
    // A claw or a whisker is one straight stroke, with no inside to fill.
    const lines = el.tag === 'line' || (el.tag === 'path' && /^\s*([Mm][^a-zA-Z]+[LlHhVv]\s*-?[\d.]+([\s,]*-?[\d.]+)?\s*)+$/.test(el.attr('d') || ''));
    if (!fill && !(lines && stroke)) bad.add(`${name} has no fill color, so it is black`);
    else if ((!fill || fill === 'none') && (!stroke || stroke === 'none')) bad.add(`${name} has no color at all, so it cannot be seen`);
  }
  return [...bad];
}

export function checkArt(dir, cssFile) {
  const sheet = rulesIn(fs.readFileSync(cssFile, 'utf8')), files = fs.readdirSync(dir).filter((f) => f.endsWith('.svg'));
  return { count: files.length, errors: files.flatMap((f) => artProblems(fs.readFileSync(path.join(dir, f), 'utf8'), sheet).map((e) => `/img/art/${f}: ${e}`)) };
}
