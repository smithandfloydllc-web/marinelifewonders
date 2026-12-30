// What the book pages show beside the plain fields in books.json: the drawings, the covers of related books, and the chooser and comparison on /books/.
// A drawing is named in books.json as one of these:
//   fauna:blue-whale   an animal from src/_data/fauna.js (/img/art/)
//   deep:copepod       a drawing from src/_data/deepShapes.js
//   rare:coral         a drawing from src/_lib/rareAnimals.js
//   gloss:fluke        a glossary drawing (src/_includes/gloss-art.njk)
//   tool               the small preview the tools page shows for the same address
import fs from 'node:fs';
import fauna from './fauna.js';
import deep from './deepShapes.js';
import toolsPage from './toolsPage.js';
import { ART as rare } from '../_lib/rareAnimals.js';

// The chooser: what you came for, the book, and its drawing.
const CHOOSE = [
  ['Whales and dolphins', 'marine-mammals', 'fauna:humpback-whale'],
  ['Sea turtles', 'sea-turtles', 'fauna:hawksbill'],
  ['Reefs', 'coral-reefs', 'rare:coral'],
  ['The deep', 'deep-sea-exploration', 'deep:anglerfish'],
  ['The smallest life', 'plankton', 'deep:copepod'],
  ['All of it', 'marine-biology', 'deep:moonJelly'],
  ['What can I do to help?', 'marine-conservation', 'deep:hand'],
];

// How the books with similar titles differ, shown on /books/.
const ALIKE = [
  ['marine-biology', 'The whole subject. This is the fullest introduction.'],
  ['ocean-life', 'Much the same ground as Marine Biology, in a shorter book.'],
  ['marine-ecosystems', 'One habitat at a time, from estuaries and kelp forests to the deep sea.'],
  ['marine-biodiversity', 'The variety of life in the sea, what is reducing it, and how it is protected.'],
  ['aquatic-life', 'Rivers, lakes and ponds as well as the sea.'],
  ['amazing-sea-animals', 'Record breakers and odd abilities, for beginners.'],
  ['marine-wildlife-wonders', 'The animals of the sea, group by group.'],
];

export default () => {
  const books = JSON.parse(fs.readFileSync(new URL('./books.json', import.meta.url), 'utf8'));
  const bySlug = Object.fromEntries(books.map((b) => [b.slug, b]));
  const box = Object.fromEntries(fauna().arts.map((a) => [a.key, a.box]));
  const tools = Object.fromEntries(toolsPage().groups.flatMap((g) => g.tools.map((t) => [t[1], t[3]])));
  const fail = (b, say) => { throw new Error(`books.json: ${b.slug} ${say}`); };
  const draw = (b, name, url) => {
    const [kind, key] = name.split(':');
    if (kind === 'fauna' && box[key]) return { html: `<img src="/img/art/${key}.svg" alt="" width="${Math.round(box[key][2] * 6)}" height="${Math.round(box[key][3] * 6)}">` };
    const s = kind === 'deep' ? deep[key] : kind === 'rare' ? rare[key] : null;
    if (s) return { html: `<svg viewBox="${s.box.join(' ')}" aria-hidden="true">${s.svg}</svg>` };
    if (kind === 'gloss') return { gloss: key };
    if (kind === 'tool' && tools[url] && !/data-month/.test(tools[url])) return { html: tools[url], tool: true };
    return fail(b, `asks for a drawing that does not exist (${name}, ${url})`);
  };
  const find = (b, slug) => bySlug[slug] || fail(b, `names a book that is not in the list (${slug})`);
  const href = (b) => (b.page ? `/books/${b.slug}/` : `/books/#${b.slug}`);

  for (const b of books) {
    if (b.pages !== null && !(Number.isInteger(b.pages) && b.pages > 0)) fail(b, '"pages" must be a whole number, or null');
    if (b.published !== null && !(/^\d{4}-\d{2}-\d{2}$/.test(b.published) && !Number.isNaN(Date.parse(b.published)))) fail(b, '"published" must be YYYY-MM-DD, or null');
    if (!b.summary) fail(b, 'needs a summary');
  }
  const pages = Object.fromEntries(books.filter((b) => b.page).map((b) => {
    if (!Array.isArray(b.chapters) || b.chapters.some((c) => !c || /^chapter\b/i.test(c))) fail(b, 'needs "chapters" as a list of titles, without the word "Chapter"');
    if (b.free.length < 3 || b.free.length > 6) fail(b, 'needs three to six free guides');
    if (b.related.length < 2 || b.related.length > 3 || b.related.some((r) => r[0] === b.slug)) fail(b, 'needs two or three related books, not itself');
    if (!b.right || b.right.other.length > 2) fail(b, 'needs "right", with one or two lines in "other"');
    return [b.slug, {
      count: b.chapters.length || b.chapterCount || 0,
      free: b.free.map(([name, url, line, d]) => ({ name, url, line, art: draw(b, d, url) })),
      related: b.related.map(([slug, line]) => ({ b: find(b, slug), url: href(find(b, slug)), line })),
      right: { this: b.right.this, other: b.right.other.map(([slugs, line]) => ({ books: slugs.map((s) => ({ title: find(b, s).title, url: href(find(b, s)) })), line })) },
    }];
  }));
  const choose = CHOOSE.map(([label, slug, d]) => ({ label, title: bySlug[slug].title, url: href(bySlug[slug]), art: draw(bySlug[slug], d, '') }));
  if (choose.length !== Object.keys(pages).length) throw new Error('bookPages: every book with a page belongs in the chooser');
  const alike = ALIKE.map(([slug, line]) => ({ title: find({ slug: 'ALIKE' }, slug).title, url: href(bySlug[slug]), pages: bySlug[slug].pages, line }));
  return { pages, choose, alike };
};
