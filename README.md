# marinelifewonders.com

Eleventy site for the Ocean Life Explained book series by Lucas S. Smith, published by
Smith and Floyd LLC. Served from Cloudflare Workers static assets (`worker.js` only
redirects www, http:// and deepseaguide.com).

## Content

| What | Where |
| --- | --- |
| Books (titles, ASINs, summaries; `page: true` gives a book its own page) | `src/_data/books.json` |
| Site name, publisher, topic cards, last-updated date | `src/_data/site.json` |
| Pages | `src/*.njk`, `src/books/` |
| Structured data (JSON-LD) for every page | `schema` filter in `eleventy.config.js` |

## Commands

```
npm run start     # local preview
npm run check     # build + checks (one h1, title, description, valid JSON-LD, no broken internal links)
npm run deploy    # check + wrangler deploy, for a manual deploy
```

Cloudflare Workers Builds: build command `npm run check`, deploy command `npx wrangler deploy`.
