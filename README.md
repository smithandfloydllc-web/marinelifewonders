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

## "What could I see?" tool

`/tools/what-could-i-see/` is not yet approved for search engines. It is `noindex`, left out of `sitemap.xml`, the site search, the menus and the tools list. Keep it that way until it is approved.

A link can set the coast and the month: `/tools/what-could-i-see/?coast=salish-sea&month=9`. `coast` is an id from `src/_data/seen.json` (`salish-sea`, `monterey-bay`, `cape-cod`, `scotland`) and `month` is 1 to 12, or `all`. With no month in the link the page opens on the visitor's current month.

| What | Where |
| --- | --- |
| Monthly totals from iNaturalist (do not edit by hand) | `src/_data/seen.json`, written by `node scripts/fetch-seen.mjs` |
| Coasts and their map boxes | the `coasts` list in `scripts/fetch-seen.mjs` |
| Our notes on each animal and coast, with sources | `src/_data/seenGuide.json` |
| Sound clips (NOAA Fisheries, Northeast Fisheries Science Center, plus one National Park Service clip on the orca page) | `src/audio/` |

The script counts research-grade observations licensed CC0 or CC BY and follows iNaturalist's API recommended practices: about one request a second, 78 requests a run. Visitors' browsers never call iNaturalist. A new animal that reaches five records on a coast needs an entry in `seenGuide.json`, or the build stops and says which one.

## Commands

```
npm run start     # local preview
npm run check     # build + checks (one h1, title, description, valid JSON-LD, no broken internal links)
npm run deploy    # check + wrangler deploy, for a manual deploy
```

Cloudflare Workers Builds: build command `npm run check`, deploy command `npx wrangler deploy`.
