// Marine Life Wonders — Eleventy build.
//
// Book data lives in src/_data/books.json; site-wide settings in src/_data/site.json.
// Every page's JSON-LD is built here (schema filter) so the publisher, author and
// series entities are written the same way everywhere.
import fs from 'node:fs';

const siteData = JSON.parse(fs.readFileSync(new URL('./src/_data/site.json', import.meta.url), 'utf8'));
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ 'src/og.png': 'og.png' });
  eleventyConfig.addPassthroughCopy({ 'src/_headers': '_headers' });
  // Changes on every build, so the stylesheet can be cached for a year (see src/_headers).
  eleventyConfig.addGlobalData('buildId', () => Date.now().toString(36));
  eleventyConfig.addFilter('longDate', (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }));

  // BreadcrumbList JSON-LD, read from the visible breadcrumb so the two can never disagree.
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

  eleventyConfig.addPassthroughCopy({ 'src/css': 'css' });
  eleventyConfig.addPassthroughCopy({ 'src/favicon.svg': 'favicon.svg' });
  eleventyConfig.addPassthroughCopy({ 'src/robots.txt': 'robots.txt' });

  const amazon = (asin) => `https://www.amazon.com/dp/${asin}`;
  eleventyConfig.addFilter('amazon', amazon);
  eleventyConfig.addFilter('bookBySlug', (books, slug) => books.find((b) => b.slug === slug));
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
    const website = {
      '@type': 'WebSite', '@id': `${site.url}/#website`,
      name: site.name, alternateName: site.tagline, url: `${site.url}/`,
      publisher: { '@id': org['@id'] }, inLanguage: 'en-US',
    };
    const bookNode = (b) => ({
      '@type': 'Book', '@id': `${site.url}/books/${b.slug}/#book`,
      name: `${b.title}: ${b.subtitle}`, author: { '@id': author['@id'] },
      publisher: { '@id': org['@id'] },
      ...(b.series ? { isPartOf: { '@id': series['@id'] } } : {}),
      ...(b.page ? { url: `${site.url}/books/${b.slug}/` } : {}),
      workExample: [
        { '@type': 'Book', bookFormat: 'https://schema.org/Paperback', url: amazon(b.paperback) },
        { '@type': 'Book', bookFormat: 'https://schema.org/EBook', url: amazon(b.kindle) },
      ],
    });
    const webpage = {
      '@type': data.pageType || 'WebPage', '@id': `${url}#webpage`, url,
      name: data.title, description: data.description,
      isPartOf: { '@id': website['@id'] }, inLanguage: 'en-US',
      dateModified: site.updated,
      primaryImageOfPage: { '@type': 'ImageObject', url: `${site.url}/og.png`, width: 1200, height: 630 },
    };
    const graph = [webpage, website, org];
    if (data.kind === 'home') {
      webpage.about = { '@type': 'Thing', name: 'Marine life', sameAs: 'https://en.wikipedia.org/wiki/Marine_life' };
      graph.push(author, series);
    }
    if (data.kind === 'author') { webpage.mainEntity = { '@id': author['@id'] }; graph.push(author); }
    if (data.kind === 'about') { webpage.mainEntity = { '@id': org['@id'] }; }
    if (data.kind === 'series') {
      series.hasPart = books.filter((b) => b.series).map((b) => ({ '@id': `${site.url}/books/${b.slug}/#book` }));
      webpage.mainEntity = { '@id': series['@id'] };
      graph.push(author, series, ...books.map(bookNode));
    }
    if (data.kind === 'species' && data.species) {
      const s = data.species;
      webpage['@type'] = 'Article';
      webpage.headline = data.title;
      webpage.image = `${site.url}/og.png`;
      webpage.author = { '@id': author['@id'] };
      webpage.publisher = { '@id': org['@id'] };
      webpage.about = { '@type': 'Thing', name: s.name, alternateName: s.sci, sameAs: s.wiki };
      webpage.citation = [s.noaa];
      graph.push(author, {
        '@type': 'FAQPage', '@id': `${url}#faq`, isPartOf: { '@id': webpage['@id'] },
        mainEntity: s.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      });
    }
    if (data.kind === 'article') {
      webpage['@type'] = 'Article';
      webpage.headline = data.title;
      webpage.image = `${site.url}/og.png`;
      webpage.author = { '@id': author['@id'] };
      webpage.publisher = { '@id': org['@id'] };
      if (data.aboutWiki) webpage.about = { '@type': 'Thing', name: data.aboutName, sameAs: data.aboutWiki };
      if (data.faq) graph.push(author, {
        '@type': 'FAQPage', '@id': `${url}#faq`, isPartOf: { '@id': webpage['@id'] },
        mainEntity: data.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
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
      webpage.mainEntity = { '@id': `${site.url}/books/${data.book.slug}/#book` };
      graph.push(author, bookNode(data.book));
      if (data.book.series) graph.push(series);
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
