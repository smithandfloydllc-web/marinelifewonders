# marinelifewonders.com

Eleventy site for the Ocean Life Explained book series by Lucas S. Smith, published by
Smith and Floyd LLC. Served from Cloudflare Workers static assets (`worker.js` only
redirects www, http:// and deepseaguide.com).

## Content

| What | Where |
| --- | --- |
| Books (titles, ASINs, summaries; `page: true` gives a book its own page) | `src/_data/books.json` |
| Site name, publisher, topic cards, last-reviewed date (`updated`), last-changed date (`modified`) | `src/_data/site.json` |
| Pages | `src/*.njk`, `src/books/` |
| Structured data (JSON-LD) for every page | `schema` filter in `eleventy.config.js` |

## Dates: `updated` and `modified`

`src/_data/site.json` holds two dates. They mean different things.

- `updated` is the date of the last real content review. It drives the "Last reviewed" lines and the citations. Change it only after a real review.
- `modified` is the date pages last changed. It is the `lastmod` of every page in `sitemap.xml`. Update it only when pages really change, not on every deploy.

A page can set its own `modified: YYYY-MM-DD` in its front matter. The sitemap then uses that date for the page in place of the site-wide one. An animal profile sets it with a `"modified"` field on its entry in `src/_data/species.json`.

## Commands

```
npm run start     # local preview
npm run check     # build + checks (one h1, title, description, valid JSON-LD, no broken internal links)
npm run deploy    # check + wrangler deploy, for a manual deploy
```

Cloudflare Workers Builds: build command `npm run check`, deploy command `npx wrangler deploy`.
