// Marine Life Wonders — Eleventy build.
//
// Book data lives in src/_data/books.json; site-wide settings in src/_data/site.json.
// Every page's JSON-LD is built here (schema filter) so the publisher, author and
// series entities are written the same way everywhere.
import fs from 'node:fs';
import crypto from 'node:crypto';

const siteData = JSON.parse(fs.readFileSync(new URL('./src/_data/site.json', import.meta.url), 'utf8'));
const glossary = JSON.parse(fs.readFileSync(new URL('./src/_data/glossary.json', import.meta.url), 'utf8'));
// Longest phrases first, so "baleen whale" wins over "baleen".
// `nolink` words are everyday ones (species, calf, flipper): in the glossary, but not dotted on every page.
const glossaryMatchers = glossary.filter((g) => !g.nolink)
  .flatMap((g) => (g.match || [g.term]).map((m) => ({ g, m })))
  .sort((a, b) => b.m.length - a.m.length)
  .map(({ g, m }) => ({ g, re: new RegExp(`${g.notAfter ? `(?<!${g.notAfter})` : ''}\\b(${m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\b${g.notBefore ? `(?!${g.notBefore})` : ''}`, /[A-Z]/.test(m) ? '' : 'i'), near: g.near && new RegExp(g.near) }));
// A phrase with a capital, such as "Vulnerable", matches only with it. `near` is what the same paragraph must also say, and
// `notBefore` and `notAfter` what must not stand next to it, so that "Endangered under US law" never shows the Red List's meaning.
// Every guide, hub and tool. Not the legal, book and about pages, and not the glossary itself.
const GLOSSARY_SECTIONS = ['/marine-mammals/', '/sea-turtles/', '/deep-sea/', '/marine-biology/', '/compare/', '/ocean-zones/', '/conservation/', '/tools/', '/ocean-animal-records/', '/start-here/'];
// Never on the pages people open with an animal in trouble in front of them.
const GLOSSARY_NEVER = new Set(['/conservation/found-a-stranded-animal/', ...JSON.parse(fs.readFileSync(new URL('./src/_data/helpGuides.json', import.meta.url), 'utf8')).map((h) => `/conservation/${h.slug}/`)]);
const GLOSSARY_MAX_LINKS = 30;
const photos = JSON.parse(fs.readFileSync(new URL('./src/_data/photos.json', import.meta.url), 'utf8'));
const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ 'src/og.jpg': 'og.jpg' });
  eleventyConfig.addPassthroughCopy({ 'src/_headers': '_headers' });
  // The stylesheet is published as /css/style.<hash of its contents>.css, so its address changes
  // only when the CSS does and it can be cached for a year (see src/_headers).
  const cssHash = crypto.createHash('sha256').update(fs.readFileSync(new URL('./src/css/style.css', import.meta.url))).digest('hex').slice(0, 10);
  const cssFile = `style.${cssHash}.css`;
  eleventyConfig.addGlobalData('cssFile', cssFile);
  eleventyConfig.addPassthroughCopy({ 'src/css/style.css': `css/${cssFile}` });
  // A front-matter date without quotes arrives as a Date; a quoted one as a string. Either way: YYYY-MM-DD in UTC.
  const isoDay = (v) => {
    const dt = v instanceof Date ? v : new Date(/^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? `${v}T00:00:00Z` : v);
    if (Number.isNaN(dt.getTime())) throw new Error(`Not a valid date: ${v}`);
    return dt.toISOString().slice(0, 10);
  };
  eleventyConfig.addFilter('isoDay', isoDay);
  eleventyConfig.addFilter('monthYear', (iso) => new Date(`${isoDay(iso)}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', timeZone: 'UTC' }));
  eleventyConfig.addFilter('longDate', (iso) => new Date(`${isoDay(iso)}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }));

  // Glossary terms: the first mention of each term in a guide's body text becomes a link to its definition. The script in
  // base.njk opens the definition right there, from the link's own attributes. Without JavaScript it is a plain link.
  // Only <p>, <li> and <dd> text is touched, never headings, tables, leads, sources, scripts, drawings or existing links.
  eleventyConfig.addTransform('glossaryLinks', function (content) {
    const url = this.page.url || '';
    if (!(this.page.outputPath || '').endsWith('.html') || !GLOSSARY_SECTIONS.some((s) => url.startsWith(s)) || GLOSSARY_NEVER.has(url)) return content;
    const start = content.indexOf('<main'), end = content.indexOf('</main>');
    if (start < 0 || end < 0) return content;
    const used = new Set();
    const links = [];
    const link = (whole, tag, attrs, inner) => {
      // Not in leads, source lines and small print, and never beside a phone number: a tap there should call.
      if (links.length >= GLOSSARY_MAX_LINKS || /href="tel:/.test(inner) || /class="[^"]*(lead|quiz|source|src|note|credit|updated|eyebrow|label|disclosure|go-deeper|-warn)/.test(attrs)) return whole;
      let inLink = 0;
      const tokens = inner.split(/(<[^>]+>)/).map((t) => {
        if (t.startsWith('<')) { if (/^<(a|button|label|select|cite|svg|script|style|template)[\s>]/.test(t)) inLink++; else if (/^<\/(a|button|label|select|cite|svg|script|style|template)>/.test(t)) inLink--; return t; }
        if (inLink > 0) return t;
        for (const { g, re, near } of glossaryMatchers) {
          if (links.length >= GLOSSARY_MAX_LINKS) break;
          if (used.has(g.id) || (near && !near.test(inner))) continue;
          const m = re.exec(t);
          if (!m) continue;
          used.add(g.id);
          links.push(`<a class="term" href="/glossary/#${g.id}" data-term="${attr(g.term)}"${g.say ? ` data-say="${attr(g.say)}"` : ''} title="${attr(g.def.replace(/<[^>]+>/g, ''))}">${m[1]}</a>`);
          t = `${t.slice(0, m.index)}\u0000${links.length - 1}\u0000${t.slice(m.index + m[1].length)}`;
        }
        return t;
      });
      return `<${tag}${attrs}>${tokens.join('')}</${tag}>`;
    };
    // The first two alternatives are stepped over whole; the third is a block of text to look through.
    const body = content.slice(start, end)
      .replace(/<(script|style|svg|template|select|aside|nav)\b[\s\S]*?<\/\1>|<ul class="sources">[\s\S]*?<\/ul>|<(p|li|dd)( [^>]*)?>((?:(?!<(?:p|li|dd|ul|ol|div|table|h\d|dl|details|aside|nav)[\s>]|<\/(?:p|li|dd)>)[\s\S])*)<\/\2>/g,
        (whole, skip, tag, attrs, inner) => (tag ? link(whole, tag, attrs || '', inner) : whole))
      .replace(/\u0000(\d+)\u0000/g, (_, i) => links[Number(i)]);
    return content.slice(0, start) + body + content.slice(end);
  });

  // BreadcrumbList JSON-LD, read from the visible breadcrumb so the two can never disagree.
  // Sharing image: a page with a photo header shares that photo (src/img/og/, made by
  // scripts/make-og.py) in og:image, twitter:image and its JSON-LD. Other pages keep /og.jpg.
  eleventyConfig.addTransform('shareImage', function (content) {
    if (!(this.page.outputPath || '').endsWith('.html')) return content;
    const slugsIn = (html) => [...html.matchAll(/\/img\/animals\/([a-z0-9-]+)-1200\.jpg"/g)].map((m) => m[1]);
    const duo = content.match(/<div class="duo(?: duo--page)?">[\s\S]*?<\/div>/);
    const head = content.match(/<figure class="head-photo">[\s\S]*?<\/figure>/);
    let name, alt;
    const named = content.match(/<!-- share: ([a-z0-9-]+) -->/);
    if (named) {
      // A guide whose photo is further down names it in its front matter: shareImage: trieste-1960
      [, name] = named;
      alt = photos[name].alt;
    } else if (duo) {
      const [a, b] = slugsIn(duo[0]);
      name = `${a}--${b}`;
      alt = `Left: ${photos[a].alt}. Right: ${photos[b].alt}.`;
    } else if (head) {
      [name] = slugsIn(head[0]);
      alt = photos[name].alt;
    }
    if (!name) return content;
    if (!fs.existsSync(new URL(`./src/img/og/${name}.jpg`, import.meta.url))) {
      throw new Error(`No sharing image for ${name} (${this.page.url}). Run: python scripts/make-og.py`);
    }
    return content
      .replaceAll(`${siteData.url}/og.jpg`, `${siteData.url}/img/og/${name}.jpg`)
      .replace(/(<meta property="og:image:alt" content=")[^"]*(">)/, (m, a, b) => a + attr(alt) + b);
  });

  eleventyConfig.addTransform('breadcrumbs', function (content) {
    if (!(this.page.outputPath || '').endsWith('.html')) return content;
    const m = content.match(/<nav class="crumbs"[^>]*>([\s\S]*?)<\/nav>/);
    if (!m) return content;
    const items = m[1].split('›').map((part, i) => {
      const a = part.match(/<a href="([^"]+)">([\s\S]*?)<\/a>/);
      return {
        '@type': 'ListItem', position: i + 1,
        name: decode((a ? a[2] : part).replace(/<[^>]+>/g, '').trim()),
        item: siteData.url + (a ? a[1] : this.page.url),
      };
    });
    const json = JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items });
    return content.replace('</head>', `<script type="application/ld+json">${json}</script>\n</head>`);
  });

  eleventyConfig.addPassthroughCopy({ 'src/fonts': 'fonts' });
  eleventyConfig.addPassthroughCopy({ 'src/img': 'img' });
  eleventyConfig.addPassthroughCopy({ 'src/audio': 'audio' });
  eleventyConfig.addPassthroughCopy({ 'src/favicon.ico': 'favicon.ico', 'src/favicon.png': 'favicon.png', 'src/apple-touch-icon.png': 'apple-touch-icon.png' });
  eleventyConfig.addPassthroughCopy({ 'src/robots.txt': 'robots.txt' });

  // Citation helpers for the "Cite this page" box.
  const d = (iso) => new Date(`${isoDay(iso)}T12:00:00Z`);
  const month = (iso, style) => d(iso).toLocaleDateString('en-US', { month: style, timeZone: 'UTC' });
  eleventyConfig.addFilter('apaDate', (iso) => `${d(iso).getUTCFullYear()}, ${month(iso, 'long')} ${d(iso).getUTCDate()}`);
  eleventyConfig.addFilter('mlaDate', (iso) => {
    const m = month(iso, 'long');
    return `${d(iso).getUTCDate()} ${m.length > 4 ? `${m.slice(0, m === 'September' ? 4 : 3)}.` : m} ${d(iso).getUTCFullYear()}`;
  });
  eleventyConfig.addFilter('apaName', (name) => {
    const parts = name.split(' ');
    return `${parts.pop()}, ${parts.map((p) => `${p[0]}.`).join(' ')}`;
  });
  eleventyConfig.addFilter('mlaName', (name) => {
    const parts = name.split(' ');
    return `${parts.pop()}, ${parts.join(' ')}`;
  });
  eleventyConfig.addFilter('uniqueBy', (arr, key) => [...new Set(arr.map((x) => x[key]))]);
  eleventyConfig.addFilter('num', (n, digits = 0) => Number(n).toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: digits }));
  // NOAA's rule of thumb: one more atmosphere for every 33 feet (10.06 m) of seawater.
  eleventyConfig.addFilter('atm', (meters) => 1 + meters / 10.06);

  // One list of every animal profile, for the species finder and the comparison tool.
  // Maximum length and status are read from each profile's quick facts, so they cannot drift.
  const factOf = (facts, key) => (facts.find((f) => f[0] === key) || [])[1];
  const maxFeet = (facts) => {
    const n = [...(factOf(facts, 'Length') || '').matchAll(/([\d.]+)\s*(?:feet|foot)/g)].map((m) => parseFloat(m[1]));
    return n.length ? Math.max(...n) : null;
  };
  // "IUCN: Vulnerable", or the US listing where the profile has no IUCN status.
  const statusLabel = (facts) => {
    const iucn = factOf(facts, 'IUCN Red List'), us = factOf(facts, 'US Endangered Species Act');
    return iucn ? `IUCN: ${iucn.split(' (')[0]}` : us ? `US: ${us.split(' (')[0]}` : '';
  };
  // The headline figures at the top of a profile, read from the same quick facts.
  eleventyConfig.addFilter('keyStats', (facts) => {
    const out = [];
    const ft = maxFeet(facts), length = factOf(facts, 'Length') || '';
    if (ft) out.push({ label: /^Shell/.test(length) ? 'Shell length' : 'Length', value: `${ft} ft`, note: /^(About|Shell)/.test(length) && !/ to /.test(length) ? 'about' : 'maximum' });
    const weight = factOf(facts, 'Weight') || '';
    const w = [...weight.matchAll(/([\d.,]+)\s*(?:\([a-z]+\)\s*)?(tons|pounds)/g)].map((m) => ({ text: m[1], n: parseFloat(m[1].replace(/,/g, '')), unit: m[2] }));
    if (w.length) {
      const top = w.reduce((a, b) => (b.n > a.n ? b : a));
      out.push({ label: 'Weight', value: `${top.text} ${top.unit === 'pounds' ? 'lb' : top.unit}`, note: /^Average/.test(weight) ? 'average' : 'maximum' });
    }
    const life = factOf(facts, 'Lifespan') || '', y = life.match(/(\d+)(?: to (\d+))? years( or more)?/);
    if (y && !/average/i.test(life)) out.push({ label: 'Lifespan', value: `${y[1]}${y[2] ? `–${y[2]}` : ''} years`, note: y[3] ? 'or more, estimated' : /estimated/i.test(life) ? 'estimated' : /^Up to/.test(life) ? 'maximum' : 'about' });
    const [body, status] = statusLabel(facts).split(': ');
    if (status && status.length < 24) out.push({ label: body === 'IUCN' ? 'IUCN Red List' : 'US status', value: status, note: ((factOf(facts, body === 'IUCN' ? 'IUCN Red List' : 'US Endangered Species Act') || '').match(/\((.*)\)/) || [])[1] || '' });
    return out;
  });
  eleventyConfig.addFilter('animalList', (species, turtles) => [
    ...species.map((s) => ({ s, url: `/marine-mammals/${s.slug}/`, type: 'Marine mammal' })),
    ...turtles.map((s) => ({ s, url: `/sea-turtles/${s.slug}/`, type: 'Sea turtle' })),
  ].map(({ s, url, type }) => {
    const iucn = factOf(s.facts, 'IUCN Red List');
    return {
      slug: s.slug, name: s.name, sci: s.sci, group: s.group, url, type, facts: s.facts,
      maxFt: maxFeet(s.facts),
      // Set where the length is not a maximum, or is measured another way: "typical adult, nose to tail".
      ftNote: s.lengthNote || '',
      status: iucn ? iucn.split(' (')[0] : 'Not assessed here',
      statusLabel: statusLabel(s.facts),
    };
  }).sort((a, b) => a.name.localeCompare(b.name)));

  eleventyConfig.addFilter('photosFirst', (animals, photos) => [...animals].sort((a, b) => Boolean(photos[b.slug]) - Boolean(photos[a.slug])));

  const amazon = (asin) => `https://www.amazon.com/dp/${asin}`;
  eleventyConfig.addFilter('amazon', amazon);
  // Visible book links carry the Amazon Associates ID (site.json: amazonTag). Structured data keeps the plain
  // `amazon` URL above, and scripts/check.mjs fails the build if the two are mixed up.
  eleventyConfig.addFilter('amazonLink', (asin) => `${amazon(asin)}?tag=${siteData.amazonTag}`);
  // Other publishers' books are looked up by ISBN: a search page never breaks, and finds every format on sale.
  eleventyConfig.addFilter('amazonFind', (isbn) => `https://www.amazon.com/s?k=${isbn}&i=stripbooks&tag=${siteData.amazonTag}`);
  eleventyConfig.addFilter('bookBySlug', (books, slug) => books.find((b) => b.slug === slug));
  // A rescue number or address from src/_data/rescue.json, as a link to tap, followed by its "press" text if it has one: {{ rescue.contacts["bdmlr"] | contact | safe }}.
  eleventyConfig.addFilter('contact', (c) => (c.tel ? `<a class="tel" href="tel:${c.tel}">${c.show}</a>${c.press ? `, <span class="tel-press">${c.press.charAt(0).toLowerCase()}${c.press.slice(1)}</span>` : ''}` : `<a class="tel" href="mailto:${c.email}">${c.email}</a>`));
  eleventyConfig.addFilter('contains', (s, x) => String(s).includes(x));
  eleventyConfig.addFilter('where', (arr, key, val) => arr.filter((x) => x[key] === val));

  // One JSON-LD graph per page. `kind` comes from the page's front matter.
  eleventyConfig.addFilter('schema', function (page, site, books, data = {}) {
    const url = site.url + page.url;
    const org = {
      '@type': 'Organization', '@id': `${site.url}/#publisher`,
      name: site.publisher, url: `${site.url}/about/`,
    };
    const author = {
      '@type': 'Person', '@id': `${site.url}/lucas-s-smith/#person`,
      name: site.author, url: `${site.url}/lucas-s-smith/`,
    };
    const series = {
      '@type': 'BookSeries', '@id': `${site.url}/books/#series`,
      name: site.series, url: `${site.url}/books/`, author: { '@id': author['@id'] },
      publisher: { '@id': org['@id'] },
    };
    // Books with "series": false in books.json belong to the second series.
    const protect = { ...series, '@id': `${site.url}/books/#protecting-our-oceans`, name: site.seriesProtect, url: `${site.url}/books/#protecting-our-oceans` };
    const website = {
      '@type': 'WebSite', '@id': `${site.url}/#website`,
      name: site.name, alternateName: site.tagline, url: `${site.url}/`,
      publisher: { '@id': org['@id'] }, inLanguage: 'en-US',
    };
    // A book with its own page is identified there. One without is identified by its entry on
    // /books/, which carries the matching id, so no structured data names a page that does not exist.
    const bookId = (b) => (b.page ? `${site.url}/books/${b.slug}/#book` : `${site.url}/books/#${b.slug}`);
    const bookNode = (b) => ({
      '@type': 'Book', '@id': bookId(b),
      name: `${b.title}: ${b.subtitle}`, author: { '@id': author['@id'] },
      publisher: { '@id': org['@id'] },
      isPartOf: { '@id': (b.series ? series : protect)['@id'] },
      ...(b.page ? { url: `${site.url}/books/${b.slug}/` } : {}),
      ...(b.published ? { datePublished: b.published } : {}),
      workExample: [
        { '@type': 'Book', bookFormat: 'https://schema.org/Paperback', url: amazon(b.paperback), ...(b.pages ? { numberOfPages: b.pages } : {}) },
        { '@type': 'Book', bookFormat: 'https://schema.org/EBook', url: amazon(b.kindle) },
      ],
    });
    const webpage = {
      '@type': data.pageType || 'WebPage', '@id': `${url}#webpage`, url,
      name: data.title, description: data.description,
      isPartOf: { '@id': website['@id'] }, inLanguage: 'en-US',
      dateModified: `${isoDay(data.modified || site.modified)}T00:00:00+00:00`,
      primaryImageOfPage: { '@type': 'ImageObject', url: `${site.url}/og.jpg`, width: 1200, height: 630 },
    };
    const graph = [webpage, website, org];
    if (data.kind === 'home') {
      webpage.about = { '@type': 'Thing', name: 'Marine life', sameAs: 'https://en.wikipedia.org/wiki/Marine_life' };
      graph.push(author, series);
    }
    if (data.kind === 'author') { webpage.mainEntity = { '@id': author['@id'] }; graph.push(author); }
    if (data.kind === 'about') { webpage.mainEntity = { '@id': org['@id'] }; }
    if (data.kind === 'series') {
      series.hasPart = books.filter((b) => b.series).map((b) => ({ '@id': bookId(b) }));
      protect.hasPart = books.filter((b) => !b.series).map((b) => ({ '@id': bookId(b) }));
      webpage.mainEntity = { '@id': series['@id'] };
      graph.push(author, series, protect, ...books.map(bookNode));
    }
    if (data.kind === 'species' && data.species) {
      const s = data.species;
      webpage['@type'] = 'Article';
      webpage.headline = data.title;
      webpage.image = `${site.url}/og.jpg`;
      webpage.author = { '@id': author['@id'] };
      webpage.publisher = { '@id': org['@id'] };
      webpage.about = { '@type': 'Thing', name: s.name, alternateName: s.sci, sameAs: s.wiki };
      webpage.citation = [s.noaa];
      graph.push(author);
      // A profile without a visible FAQ list must not claim one in its structured data.
      if (s.faq && s.faq.length) graph.push({
        '@type': 'FAQPage', '@id': `${url}#faq`, isPartOf: { '@id': webpage['@id'] },
        mainEntity: s.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      });
    }
    if (data.kind === 'article') {
      webpage['@type'] = 'Article';
      webpage.headline = data.title;
      webpage.image = `${site.url}/og.jpg`;
      webpage.author = { '@id': author['@id'] };
      webpage.publisher = { '@id': org['@id'] };
      if (data.aboutWiki) webpage.about = { '@type': 'Thing', name: data.aboutName, sameAs: data.aboutWiki };
      const faqList = data.faq;
      if (faqList) graph.push(author, {
        '@type': 'FAQPage', '@id': `${url}#faq`, isPartOf: { '@id': webpage['@id'] },
        mainEntity: faqList.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      }); else graph.push(author);
    }
    if (data.kind === 'pillar' && data.items) {
      webpage.about = { '@type': 'Thing', name: data.aboutName, sameAs: data.aboutWiki };
      webpage.mainEntity = {
        '@type': 'ItemList',
        itemListElement: data.items.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: `${site.url}${data.base}${s.slug}/` })),
      };
      if (data.faq) graph.push({
        '@type': 'FAQPage', '@id': `${url}#faq`, isPartOf: { '@id': webpage['@id'] },
        mainEntity: data.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      });
    }
    if (data.kind === 'book' && data.book) {
      webpage.mainEntity = { '@id': bookId(data.book) };
      graph.push(author, bookNode(data.book));
      graph.push(data.book.series ? series : protect);
    }
    return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
  });

  return {
    dir: { input: 'src', output: '_site', includes: '_includes', data: '_data' },
    templateFormats: ['njk', 'md'],
    markdownTemplateEngine: 'njk',
    htmlTemplateEngine: 'njk',
  };
}
