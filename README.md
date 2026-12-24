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

`/tools/what-could-i-see/` is public: it is in `sitemap.xml` and the site search, and it is linked from the tools page, the marine mammals page, the homepage and the orca page.

A link can set the coast and the month: `/tools/what-could-i-see/?coast=salish-sea&month=9`. `coast` is an id from `src/_data/seen.json` (`salish-sea`, `monterey-bay`, `cape-cod`, `scotland`) and `month` is 1 to 12, or `all`. With no month in the link the page opens on the visitor's current month.

| What | Where |
| --- | --- |
| Monthly totals from iNaturalist (do not edit by hand) | `src/_data/seen.json`, written by `node scripts/fetch-seen.mjs` |
| Coasts and their map boxes | the `coasts` list in `scripts/fetch-seen.mjs` |
| Our notes on each animal and coast, with sources | `src/_data/seenGuide.json` |
| Sound clips (NOAA Fisheries, Northeast Fisheries Science Center, plus one National Park Service clip on the orca page, trimmed to its first 56 seconds with a one-second fade-out; the page says so; and one NOAA PMEL Acoustics Program clip on the blue whale page, `blue-whale-call.wav`, unedited, which NOAA sped up 10 times; the page says so and credits the program's page as it asks) | `src/audio/` |

The script counts research-grade observations licensed CC0 or CC BY and follows iNaturalist's API recommended practices: about one request a second, 78 requests a run. Visitors' browsers never call iNaturalist. A new animal that reaches five records on a coast needs an entry in `seenGuide.json`, or the build stops and says which one.

## Animal page recipe

Taken from the orca and blue whale pages. Later animal pages follow it. A page with `"custom": true` in `species.json` has its body in `src/_includes/species-{slug}.njk`.

**Order**

1. The lead, in one or two sentences: what the animal is and what it is known for. Do not describe the page.
2. The "at a glance" band: four figures, each on one line.
3. The question people ask most, as the first heading, with the answer in its first sentence. For the blue whale that is size, with the height tool and the scale drawings. For the orca it is "whale or dolphin?".
4. What a visitor cannot get elsewhere, in this order: what you would see (drawings), a real recording, where and when to look (months by place, one sentence linking to the "What could I see?" tool, boat distances, who to report to), then one true, sourced story.
5. The common questions, each answered once with the answer first: what it is and its name, food, predators and lifespan, speed and diving, where it lives, how many are left, threats and what helps.
6. Quick facts (the printable sheet), then sources.

**Length**

About 4,000 words on show. `npm run build`, then `node scripts/words.mjs blue-whale` counts them: the page body with its folds closed, without the contents list, the drawings or the quiz. The blue whale page is 4,077 and the orca page 4,145.

- Fold each section's sources behind its "Sources" link (`details.src-fold`), and the full list at the end.
- Fold long reference tables behind a label that says what is in them (`details.more-fold`, with a summary that starts "Table:"). The print script opens every fold.
- Keep details only a specialist would want in the research notes, not on the page.
- State each fact once. A display may repeat a figure from the sentence beside it. Nothing else should.

**Displays**

Use a display where a figure is easier to see than to read: the glance band, bars to one scale, a row of figures, the to-scale dive, threats with what helps, and drawings to scale beside a person. They are described under "Data displays on animal pages" and "Size drawings and the height tool". Every number and label stays as real text, and nothing depends on color alone.

**Tone**

- Say who said it ("NOAA says", "the IUCN says") only when sources disagree or the claim is surprising. The Sources links cover the rest.
- When sources disagree, give both figures and say which the page follows.
- When no source supports a popular claim, say so plainly.
- No em dashes and no stock phrases.

**Units**

- Feet and meters for lengths, miles and kilometers for distances.
- Pounds and tonnes for weights. Add one sentence giving the animal's main weight in US tons, labeled as US tons, and use "tons" nowhere else. Before converting a source's "tons", check which ton it means: NOAA's are US tons of 2,000 pounds, and most journal papers mean metric tonnes even when they write "tons". If the source does not make it clear, leave the figure out.
- A figure that appears on more than one page must be the same on each. The blue whale's food is about 16 tonnes (35,000 pounds) on a feeding day everywhere, and NOAA's lower figure is mentioned only on the blue whale page.

## Data displays on animal pages

The orca page shows its figures as displays: an "at a glance" band, types by ocean, a day's food, hunting methods, a to-scale dive, life stages, populations as dots, a row of figures, bars to one scale, and threats with what helps. They are reusable, so another animal can have them without new code.

| What | Where |
| --- | --- |
| The numbers and labels, keyed by the animal's slug | `src/_data/animalDisplays.json` |
| The displays (Nunjucks macros, one for each kind) | `src/_includes/displays.njk` |
| Their styles | the "Data displays" block in `src/css/style.css` |
| The orca drawing (male, female, calf) | `src/_includes/orca-art.njk` |

An animal with a `glance` entry shows that band under its photo in place of the three key figures, with no other change. The other displays are placed by hand in a custom page body such as `src/_includes/species-orca.njk`: `{% from "displays.njk" import bars %}` then `{{ bars(animalDisplays[sp.slug].distances) }}`. Check every number against the page's sources before adding it. Every figure is real text, and the bars and dots only repeat it, so keep the text when changing a display.

## Fin guide

"How to tell what you saw" on the orca page is a set of drawings of what shows above the water: five animals to one scale, and the resident and Bigg's fins next to each other.

| What | Where |
| --- | --- |
| The drawings (one for each key) and the card layouts | `src/_includes/fin-art.njk` |
| The words for each drawing, with its iNaturalist taxon id | `src/_data/finGuide.json` |
| Styles | the "Fin guide" block in `src/css/style.css` |

A strip above the cards shows all five on one water line, and each animal in it links to its card. The "What could I see?" tool shows the same drawings for the orca, Risso's dolphin and Dall's porpoise: `finGuide.byTaxon[id]` gives the drawing keys for a taxon id from `seen.json`, and `{{ finArt(key, "a-unique-id", finGuide.animals[key].alt) }}` draws one. Every surfacing drawing is 440 units wide at 100 units to the meter, so drawings shown at the same width are to the same scale. Orca fin heights are NOAA's. For the other animals no source gave a fin height, so they are sized from adult length and the fin is an estimate from NOAA's descriptions; the page says so.

## Size drawings and the height tool

The blue whale page (`src/_includes/species-blue-whale.njk`) leads with size. Its drawings are in `src/_includes/whale-art.njk`, each drawn in real units so that they can share one scale: a blue whale, an elephant, a long-necked dinosaur, a bus, a standing person, a heart, and the surface views (blow, back, dive) of the blue, fin and humpback whales.

| What | Where |
| --- | --- |
| The drawings and the height tool (`youBeside`, `youScript`) | `src/_includes/whale-art.njk` |
| The numbers and labels (`you`, the rankings, the tables, the surface guide) | `blue-whale` in `src/_data/animalDisplays.json` |
| Styles | the "Scale drawings", "Surface panels" and "Size section" blocks in `src/css/style.css` |

"You beside a blue whale" is a finished picture in the HTML, for a person 5 ft 7 in (170 cm) tall. The script only shows the height boxes and redraws the picture, so the page works without JavaScript. Nothing a visitor types is sent or stored. To give another animal the tool, add a `you` entry (`m`, `ft`, `name` and the default height) and call `{{ youBeside(d.you) }}{{ youScript() }}`; `blueWhale()` is the only animal it draws so far.

The list of all sources at the foot of the blue whale page sits between two `all-sources` comments. Every link in a section's "Sources" line must also be in that list, and the number in "Show all N sources" must match.

## Commands

```
npm run start     # local preview
npm run check     # build + checks (one h1, title, description, valid JSON-LD, no broken internal links)
npm run deploy    # check + wrangler deploy, for a manual deploy
```

Cloudflare Workers Builds: build command `npm run check`, deploy command `npx wrangler deploy`.
