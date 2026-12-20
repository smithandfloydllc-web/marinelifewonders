// Marine Life Wonders — Eleventy build.
//
// Book data lives in src/_data/books.json; site-wide settings in src/_data/site.json.
// Every page's JSON-LD is built here (schema filter) so the publisher, author and
// series entities are written the same way everywhere.
export default function (eleventyConfig) {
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
