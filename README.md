# marinelifewonders.com

Eleventy site for the Ocean Life Explained book series by Lucas S. Smith, published by
Smith and Floyd LLC. Served from Cloudflare Workers static assets (`worker.js` only
redirects www, http:// and deepseaguide.com).

## Content

| What | Where |
| --- | --- |
| Books (titles, summaries, chapter lists, free guides, related books; `page: true` gives a book its own page) | `src/_data/books.json` |
| Site name, publisher, topic cards, last-reviewed date (`updated`), last-changed date (`modified`) | `src/_data/site.json` |
| Pages | `src/*.njk`, `src/books/` |
| Structured data (JSON-LD) for every page | `schema` filter in `eleventy.config.js` |

## Dates: `updated` and `modified`

`src/_data/site.json` holds two dates. They mean different things.

- `updated` is the date of the last real content review. It drives the "Last reviewed" lines and the citations of pages without a date of their own. Change it only after a real review.
- `modified` is the date pages last changed. It is the `lastmod` of every page in `sitemap.xml`. Update it only when pages really change, not on every deploy.

A page can set its own `modified: YYYY-MM-DD` in its front matter. The sitemap then uses that date for the page in place of the site-wide one.

A page that was reviewed on its own date sets `reviewed: YYYY-MM-DD` as well, and `{% set pageReviewed = reviewed | isoDay %}` as its first line. Its "Last reviewed" line and citations then use that date.

**The date must move with the text.** `npm run check` keeps a fingerprint of each page's main text in `scripts/page-dates.json`, with the date the page showed. If the text changes and the date does not, the check fails. Review the page, set `reviewed` and `modified` to today, and commit the new `page-dates.json` with it. Links, drawings, the side column, the quiz and the citation box do not count as main text. An animal profile sets it with a `"modified"` field on its entry in `src/_data/species.json`.

## "What could I see?" tool

`/tools/what-could-i-see/` is public: it is in `sitemap.xml` and the site search, and it is linked from the tools page, the marine mammals page, the homepage and the orca page.

A link can set the coast and the month: `/tools/what-could-i-see/?coast=salish-sea&month=9`. `coast` is an id from `src/_data/seen.json` (`salish-sea`, `monterey-bay`, `cape-cod`, `scotland`) and `month` is 1 to 12, or `all`. With no month in the link the page opens on the visitor's current month.

| What | Where |
| --- | --- |
| Monthly totals from iNaturalist (do not edit by hand) | `src/_data/seen.json`, written by `node scripts/fetch-seen.mjs` |
| Coasts and their map boxes | the `coasts` list in `scripts/fetch-seen.mjs` |
| Our notes on each animal and coast, with sources | `src/_data/seenGuide.json` |
| Sound clips (NOAA Fisheries, Northeast Fisheries Science Center, which include the humpback song clip on the humpback page and in "What could I see?", `humpback-whale.mp3`, and since pair 4 the clips on the beluga page, `beluga-whale.mp3`, NOAA's file `Dele-multisound-NOAA-Castellote-01-beluga-clip.mp3`, and the sperm whale page, `sperm-whale.mp3`, NOAA's file `Phma-clicks-NOAA-PAGroup-01-sperm-clip.mp3`, all unedited and used under NOAA Fisheries' website policy; plus one National Park Service clip on the orca page, trimmed to its first 56 seconds with a one-second fade-out; the page says so; and one NOAA PMEL Acoustics Program clip on the blue whale page, `blue-whale-call.wav`, unedited, which NOAA sped up 10 times; the page says so and credits the program's page as it asks) | `src/audio/` |

The script counts research-grade observations licensed CC0 or CC BY and follows iNaturalist's API recommended practices: about one request a second, 78 requests a run. Visitors' browsers never call iNaturalist. A new animal that reaches five records on a coast needs an entry in `seenGuide.json`, or the build stops and says which one.

## Animal page recipe

Taken from the orca and blue whale pages. Later animal pages follow it. A page with `"custom": true` in `species.json` (marine mammals) or `turtles.json` (sea turtles) has its body in `src/_includes/species-{slug}.njk`. The leatherback is the first sea turtle page built this way.

**Order**

1. The lead, in one or two sentences: what the animal is and what it is known for. Do not describe the page. The scientific name is in italics. The species templates do that for the lead, wherever the name stands in brackets; in the body use `<em>` or `<i>`.
2. The "at a glance" band: four figures, each on one line.
3. The question people ask most, as the first heading, with the answer in its first sentence. For the blue whale that is size, with the height tool and the scale drawings. For the orca it is "whale or dolphin?".
4. What a visitor cannot get elsewhere, in this order: what you would see (drawings), a real recording, where and when to look (months by place, one sentence linking to the "What could I see?" tool, boat distances, who to report to), then one true, sourced story.
5. The common questions, each answered once with the answer first: what it is and its name, food, predators and lifespan, speed and diving, where it lives, how many are left, threats and what helps.
6. Quick facts (the printable sheet), then sources.

**Length**

About 4,000 words on show. `npm run build`, then `node scripts/words.mjs blue-whale` (or `leatherback-sea-turtle`) counts them: the page body with its folds closed, without the contents list, the drawings or the quiz. The blue whale page is 4,102 and the orca page 4,145. The leatherback page is 4,564: it also carries a Britain and Ireland section, beach tracks and a who-to-call table. The single letters in a month strip are not counted.

- Fold each section's sources behind its "Sources" link (`details.src-fold`), and the full list at the end.
- Fold long reference tables behind a label that says what is in them (`details.more-fold`, with a summary that starts "Table:"). The print script opens every fold.
- Keep details only a specialist would want in the research notes (`RESEARCH-NOTES.md`), not on the page.
- Keep research remarks off the page: "we could not open", "our source gives", "no source we read" and the like go in `RESEARCH-NOTES.md`. Keep a remark only when it helps the reader, such as "no verified record exists" or "you cannot be sure by eye". Where we have nothing useful to say, say nothing.
- State each fact once. A display may repeat a figure from the sentence beside it. Nothing else should.

**Sources**

- Open and read every source. Never cite from memory, a search result or a snippet.
- **Say what you are.** Never use a browser-like name, and never hide that a tool is asking.
- **A refusal ends it.** After a site refuses, make no more requests to that site, not even to another page. A bot check, a 403 and a 429 are all refusals.
- **The first refusal, block or dropped connection from a site ends all requests to that site, with any tool, for the rest of the batch.** Keep one shared list of refused sites, [REFUSED-SITES.md](REFUSED-SITES.md). Read it before every request, and add to it at once.
- **Every request goes through [scripts/request.mjs](scripts/request.mjs).** It reads the list first, stops at the first refusal and adds the site. By hand: `node scripts/request.mjs URL FOLDER NAME`. In a script: `import { request } from './request.mjs'`. No script, helper, browser or fetch tool asks a site any other way. `npm run check` fails if a script here does. Keep one-off scripts to the same rule.
- An official second copy of the same paper is fine: PubMed Central, Europe PMC, a university repository or the author's own page. Do not use a copy posted without permission.
- These rules bind every helper too. Put them, word for word, in every helper's instructions.
- Use a paper only where it adds something a reader would want.

**Displays**

Use a display where a figure is easier to see than to read: the glance band, bars to one scale, a row of figures, the to-scale dive, threats with what helps, and drawings to scale beside a person. They are described under "Data displays on animal pages" and "Size drawings and the height tool". Every number and label stays as real text, and nothing depends on color alone.

**Tone**

- Say who said it ("NOAA says", "the IUCN says") only when sources disagree or the claim is surprising. The Sources links cover the rest.
- When sources disagree, give both figures plainly. Which one the page follows, and why, goes in `RESEARCH-NOTES.md`, not on the page.
- When no source supports a popular claim, say so plainly.
- Before giving any legal penalty, check the current inflation-adjusted figure. US civil penalties are raised most years: 50 CFR 11.33 for the Fish and Wildlife Service and 15 CFR 6.3 for NOAA. Say which year's table the figure comes from, and do not give a ticket price or a fee, because those go out of date. Link to the park or agency instead.
- Check rescue advice, such as what to do with a stranded turtle, against the newest official version, and never copy it from an older page. Advice changes: British rescuers now ask for a dry towel, where older pages say wet cloth.
- No em dashes and no stock phrases.

**Units**

- Feet and meters for lengths, miles and kilometers for distances.
- Pounds and tonnes for weights. Add one sentence giving the animal's main weight in US tons, labeled as US tons, and use "tons" nowhere else. Before converting a source's "tons", check which ton it means: NOAA's are US tons of 2,000 pounds, and most journal papers mean metric tonnes even when they write "tons". If the source does not make it clear, leave the figure out.
- For an animal that weighs less than a tonne, use pounds and kilograms instead, as the leatherback page does. Its one US tons sentence says the record turtle was just over one ton.
- Say what every length measures. A turtle's length may be its shell or the whole animal, and sources often do not say which.
- A figure that appears on more than one page must be the same on each. The blue whale's food is about 16 tonnes (35,000 pounds) on a feeding day everywhere, and NOAA's lower figure is mentioned only on the blue whale page.

## Data displays on animal pages

The orca page shows its figures as displays: an "at a glance" band, types by ocean, a day's food, hunting methods, a to-scale dive, life stages, populations as dots, a row of figures, bars to one scale, and threats with what helps. They are reusable, so another animal can have them without new code.

| What | Where |
| --- | --- |
| The numbers and labels, keyed by the animal's slug | `src/_data/animalDisplays.json` |
| The same for a page that is not an animal (the ocean pollution page) | `src/_data/pageDisplays.json` |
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

The list of all sources at the foot of the blue whale and leatherback pages sits between two `all-sources` comments. Every link in a section's "Sources" line must also be in that list, and the number in "Show all N sources" must match.

## Whale size comparison tool

`/tools/whale-size-comparison/` draws whales to one scale beside a person, compares any two, and lists every figure in a table.

| What | Where |
| --- | --- |
| The figures and their sources, one entry for each animal | `src/_data/whaleSizes.json` |
| The new side-view drawings and each drawing's frame | `src/_data/whaleShapes.js` |
| The drawings as reusable `<use>` targets (the blue whale, orca and person come from the art includes) | `src/_includes/whale-shapes.njk` |
| The code that builds the chart rows and the comparison sentences | `src/_includes/ws-render.js` |
| The finished chart, first comparison and page data, built at build time | `src/_data/whaleTool.js` |
| The page, its text and its script | `src/tools/whale-size-comparison.njk` |
| Styles | the "Whale size comparison" block in `src/css/style.css` |

- The chart and the first comparison are finished pictures in the HTML, so the page works without JavaScript. The build and the browser run the same `ws-render.js`, so the two cannot differ.
- Every drawing is 100 units long, so `scale(length in meters / 100)` puts it to scale. Each row is its own SVG with the same width in meters, which keeps the rows to one scale and the names as real text.
- An animal has up to three figures: `typical` (a typical adult length), `max` (a maximum length) and `weight` (a maximum weight). Leave one out when no reliable source gives it, and the page says "No reliable figure". The page never compares a typical figure with a maximum: the chart draws one kind at a time (maximums to begin with, because every animal has one), and the comparison sentences set maximum against maximum, then typical adult against typical adult.
- `m` is the length the drawing uses. `text` replaces the printed figure when the source says "about" or "more than". A figure with `text` and no `m` is a range: it is printed, never drawn, and never used in a ratio. `who` says which adult a typical figure is for ("adult male"), and `note` is the small print under a maximum in the table. A maximum can carry a `who` too: the sperm whale's is "one whale caught in 1933", and it is printed beside the figure in the chart and in the comparison of two.
- Every animal carries its sources in `src`. A figure that is the top of a range NOAA prints says so in its `note`.
- A link can open a pair: `/tools/whale-size-comparison/?a=blue-whale&b=orca`. `a` and `b` are ids from `whaleSizes.json`. The canonical link stays on the plain address.
- Figures that also appear on an animal page must match it. The blue whale, orca, humpback, sperm whale, beluga and manatee pages are the reference.
- Fins and flippers are to scale as well as lengths. Each drawing's comment in `whaleShapes.js` gives the size it was drawn to and the source. The orca is the `longest` kind in `orca-art.njk`: its fin stays inside 6 feet (1.8 m) when the animal is drawn at 32 feet (9.8 m).
- The controls are open. On a phone only the list of animals is folded (`details.ws-fold`, closed by the page's script below 761 px), so the height boxes show without a tap. The chart uses the full width; the comparison of two keeps a 940 px limit, because two small animals at full width would each fill the screen.
- The dev server does not pick up a new data file until it is restarted.

## Turtle drawings, tracks and month strips

The leatherback page (`src/_includes/species-leatherback-sea-turtle.njk`) leads with size and reuses the blue whale and orca displays. Its own drawings are in `src/_includes/turtle-art.njk`, each drawn in real units so that they share one scale.

| What | Where |
| --- | --- |
| The leatherback and the six hard-shelled turtles seen from above (`leatherback`, `hardTurtle`) | `src/_includes/turtle-art.njk` |
| A leatherback at the surface (`leatherbackSurface`) and beach tracks (`track`, with a key for each of the seven) | `src/_includes/turtle-art.njk` |
| The turtle height tool (`youBesideTurtle`, `youTurtleScript`) | `src/_includes/turtle-art.njk` |
| Months by place (`monthRows`) | `src/_includes/displays.njk` |
| The numbers and labels (`you`, `sizes`, `heaviest`, `everShell`, `everWeight`, `nesting`, `feeding`, `britain`, `depth`, `regions`, `threats`) | `leatherback-sea-turtle` in `src/_data/animalDisplays.json` |
| Styles | the turtle, track and month blocks in `src/css/style.css` |

- The height tool shows a typical adult (2 m from nose to tail) with a dashed line at the longest on record. Like the blue whale tool, it is a finished picture in the HTML and works without JavaScript.
- `monthRows` takes rows of `{ place, country, on, months, note }`. `on` is twelve characters, January to December: `0` is out of season, `1` in season and `2` the peak. The months are also written out in words, so nothing depends on color.
- The Britain and Ireland strip is redrawn from Figure 3c of Botterell and others (2020), which is CC BY 4.0 and is credited under the strip. The paper prints each month as a share of records and gives no counts, so the strip shows the peak months without numbers.
- The seven-turtle drawing uses the top of each species' adult range as a shell length. NOAA does not say whether its lengths are shell or whole animal. The hawksbill is drawn at 3 feet, the top of the shell range NOAA gives; the 3.5 feet on its own page does not say what it measures, and that page gives the shell figure too. The flatback is drawn at 1 m, its largest shell; a typical one is about 0.9 m. The folded table under the drawing says both.
- The A to Z list, the sea turtles index and the compare tool read the largest "feet" figure from each animal's "Length" quick fact. The leatherback's is its typical adult length, 6.5 feet from nose to tail, and the record sits in a separate "Largest on record" fact, so that those pages compare ordinary adults. Its `lengthNote` in `turtles.json` ("typical adult, nose to tail") is shown beside the figure wherever it appears.
- A bar can carry a short outlined `tag` of one or two words, which never breaks across lines, or a longer `sub` line, shown in plain text under the name.
- Every phone number in the who-to-call table is a `tel:` link with the class `tel`, which also keeps the number on one line. The numbers come from `src/_data/rescue.json` (see Act now guides).
- The record turtle's weight is 2,016 pounds (914 kg) on every page, from the original report (Morgan, 1989). The deepest dive is 4,409 feet (1,344 m), from a tag, reported by The Nature Conservancy in 2024. The deepest in a scientific paper is 4,199 feet (1,280 m), from Doyle and others (2008). Give both, and say which is which. Never call the second one the deepest of any turtle or reptile.

### Hard-shelled turtle pages

The hawksbill and loggerhead pages (`src/_includes/species-hawksbill-sea-turtle.njk`, `species-loggerhead-sea-turtle.njk`) follow the same recipe with these additions. The plan for the remaining animal pages, and which are done, is in `ANIMAL-PLAN.md`.

| What | Where |
| --- | --- |
| The shell height tool (`youBesideShell`, `youShellScript`) | `src/_includes/turtle-art.njk` |
| Heads seen from the side (`headSide`: `hawksbill`, `green`, `loggerhead`) | `src/_includes/turtle-art.njk` |
| Shell plates cut lengthwise (`scuteEdge`: `overlap`, `meet`) and tortoiseshell under a magnifier (`lensView`: `real`, `plastic`) | `src/_includes/turtle-art.njk` |
| The numbers and labels (`you`, `sizes`, `nesting`, `breeding`, `depth`, `threats`, and per page `exporters`, `cousin`, `counts`, `counties`, `nests`, `life`) | the animal's slug in `src/_data/animalDisplays.json` |
| Styles | `.scale-art--s`, `.diagrams`, `.head-art`, `.scute-art` and `.lens-art` in `src/css/style.css` |

- `youBesideShell` compares a person with a shell, not a whole animal, because sources give shell lengths for these species. Its `you` entry takes `key`, `shellM`, `recordM`, their labels, and the default person. The turtle is turned head up with the rear tip of its shell level with the person's feet.
- A scale drawing that includes the standing person needs a viewBox that starts at about -1.85, because the person is 1.7 m tall.
- The head, plate and magnifier drawings are diagrams and say so in their captions. They are not to scale. They are drawn from written descriptions (NOAA Fisheries and the IUCN turtle specialists' manual), never traced. The plate paths in `scuteEdge` were generated so that every plate lies on the bone and touches its neighbours with no gap; change them as a set. Add `diagrams--stack` to a pair of diagrams that carry small labels, so that they stack on a phone.
- In a height drawing no label or line may cross the animal. In `youBesideShell` the dashed record line starts to the right of the head, its label sits at the right edge, and the shell's length is written under the turtle.
- Every height tool uses the same box as the whale size tool: a padded `div.you-form` with `role="group"` and its "Your height" label inside as `p.you-title`. Do not use a `fieldset` with a `legend`, which puts the label on the border.
- A glance band with a figure longer than nine characters, such as "100–150 lb", gets the class `oc-glance--tight` from the macro and is set slightly smaller on a phone, so that the figure and its unit stay inside the box.
- In the `life` display the `average` marker is optional. Leave it out when no source gives an average lifespan, as on the loggerhead page. A stage's `kind` is `g`, `c` or `l`.
- The loggerhead's Length quick fact repeats NOAA's 2.5 to 3.5 feet and says that NOAA does not say what it measures. The measured shell average, 3 feet (92 cm), is a separate fact, and the height tool uses it.
- The hawksbill page is 3,956 words on show and the loggerhead page 3,892.

### Manatee and humpback pages

The manatee and humpback pages (`src/_includes/species-manatee.njk`, `species-humpback-whale.njk`) reuse the outlines drawn for the whale size tool.

| What | Where |
| --- | --- |
| Any whale size tool outline at a chosen length (`wsShape(shape, uid, x, y, m)`) and the height tool that uses one (`youBesideShape(o, shape)`) | `src/_includes/whale-art.njk`, with the outlines in `src/_data/whaleShapes.js` |
| The numbers and labels | `manatee` and `humpback-whale` in `src/_data/animalDisplays.json` |
| The humpback's raised tail and its 1 to 5 color scale | drawn in the page itself, styled by `.fluke-art` |
| Styles | `.scale-art--auto` and `.fluke-art` in `src/css/style.css` |

- `wsShape` takes an outline's `box` as `[x, y, width, height]` in the outline's own units. To stand an animal on a ground line at 0, pass `y = -box[3] / 100 * m`.
- `youBesideShape` lays people head to toe under the animal, as on the humpback page. Add `"row": false` to the `you` entry for an animal too short for that, and it stands one person beside the animal and says how many times longer it is, as on the manatee page. The sentence under the head-to-toe drawing rounds down, so that it never says "8 of you" beside a row of seven.
- A scale drawing with the class `scale-art--auto` sets its label size with `--lab` in its own units (`style="--lab: .85px"`), because these drawings have different view boxes. Labels are set about a fifth larger on a phone.
- In the `life` display a stage too narrow for its label on a phone is given the class `tight` by the macro and its label is hidden there, not cut short. The list under the track still says what the stage is.
- The humpback page reuses the blue whale page's surface panels (`animalDisplays["blue-whale"].surface[2]`), so the blow height is the same on both.
- The manatee has no Britain and Ireland section, because it is not recorded there. Say nothing where there is nothing to say.
- The manatee page is 3,997 words on show and the humpback page 4,068.

### Beluga and sperm whale pages

The beluga and sperm whale pages (`src/_includes/species-beluga-whale.njk`, `species-sperm-whale.njk`) also reuse the size tool's outlines.

| What | Where |
| --- | --- |
| Ranges from several sources on one scale (`ranges`), for the age a beluga turns white | `src/_includes/displays.njk`, styled by `.oc-range` |
| The beluga's four color stages: one outline, filled a different color by the `.bl-` rules | the page and `src/css/style.css` |
| The sperm whale's surface panels (`surface`, key `sperm`) | `src/_includes/whale-art.njk` |
| The giant squid (`.sq-`), the head cutaway (`.spm-`), the dive to scale (`.sw-dive`) and ten seconds of clicking (`.sw-clicks`) | drawn in the sperm whale page itself |
| The numbers and labels | `beluga-whale` and `sperm-whale` in `src/_data/animalDisplays.json` |

- In a number box (`figureRow`), put a short figure in `value` and its unit in `unit`. The unit is set small on the same line. Never put a phrase such as "Up to 8 hours" in `value`: say "at most" in the label. For a rounded figure add `"about": true`, which sets a small "about" before the number. Never end a label with ", about". When a label also gives the metric figure, put it last, in brackets.
- `surface` takes an optional view box. A page about one whale zooms in to 40 feet of sea and leaves out the "Whale" column.
- In the sperm whale's dive drawing, 1 unit down is 30 m and 1.85 units across is one minute.
- Britain and Ireland sections cover England, Scotland, Wales, Northern Ireland and Ireland: the law, who to call for a live animal, and who to call for a dead one.
- The beluga page is 3,709 words on show and the sperm whale page 3,821.

### Green and Kemp's ridley pages

The green and Kemp's ridley pages (`src/_includes/species-green-sea-turtle.njk`, `species-kemps-ridley-sea-turtle.njk`) use the hard-shelled turtle parts above, plus these.

| What | Where |
| --- | --- |
| A year-by-year column chart (`columns`), for Kemp's ridley nests | `src/_includes/displays.njk` |
| A green turtle swimming, seen from the side (`greenSide`), and a snorkeler at the surface (`snorkeler`), both in centimeters | `src/_includes/turtle-art.njk` |
| The snorkeling scene, the four nesting females to one scale, the 100-dot grids and the regional status list | drawn in the green turtle page itself, styled by the `.gt-` rules |
| The numbers and labels | `green-sea-turtle` and `kemps-ridley-sea-turtle` in `src/_data/animalDisplays.json` |

- The snorkeling scene is to scale: 1 unit is 1 cm. If a drawing in it moves, move the 10-foot line with it. Its ends must stay 300 units apart, at the turtle's snout and the swimmer's mask.
- In the `life` display, a stage shorter than one twentieth of the bar hides its label at every width. The list under the bar explains it.
- When the IUCN changes a status, change it in `src/_data/turtles.json`, the A-Z list, the sea turtles hub and the conservation pages together.
- The green turtle page is 3,702 words on show and the Kemp's ridley page 3,345.

### Olive ridley and flatback pages

The olive ridley and flatback pages (`src/_includes/species-olive-ridley-sea-turtle.njk`, `species-flatback-sea-turtle.njk`) use the hard-shelled turtle parts above, plus these.

| What | Where |
| --- | --- |
| An olive ridley at the surface with a booby on its back (`ridleyPerch`), and one square meter of a crowded nesting beach (`squareMeter`) | `src/_includes/turtle-art.njk` |
| Young flatbacks on the shelf (`shelfLife`, a diagram), two shells seen from the front (`shellDomes`), and an egg and a hatchling of two species to one scale (`bigBabies`) | `src/_includes/turtle-art.njk` |
| Threat icons `light`, `people`, `hook`, `paw`, `car` and `eggs` | `icon` in `src/_includes/displays.njk` |
| The numbers and labels | `olive-ridley-sea-turtle` and `flatback-sea-turtle` in `src/_data/animalDisplays.json` |

- `hardTurtle` takes a fourth setting, the number of side plates on each side, such as `[7, 8]`. Leave it out for matching sides. The olive ridley drawing uses it, because uneven plates are how you tell one.
- In `squareMeter` 1 unit is 1 cm, and in `bigBabies` 1 mm. Keep the sizes true if either is changed.
- Tour dates, closed beaches and phone numbers on both pages go out of date. Check them each year, before October for Australia and before August for Costa Rica and Mexico.
- The olive ridley page is 3,639 words on show and the flatback page 3,019.

## Act now guides

The hub (`src/conservation/found-a-stranded-animal.njk`) and the five guides under it (`src/conservation/help.njk`, one page for each entry in `src/_data/helpGuides.json`). They are read on a beach, on a phone, with a weak signal.

| What | Where |
| --- | --- |
| Every rescue number and address on the site, with its source page, the date on that page, and who answers for which animal in which place | `src/_data/rescue.json` |
| Each organization's own steps, one entry for each animal and place | `src/_data/rescueAdvice.json` |
| "Where are you?", the place cards and the printed beach card | `src/_includes/rescue-finder.njk` |
| The rest of each guide | `src/_includes/help-whale.njk`, `help-seal.njk`, `help-turtle.njk`, `help-entangled.njk`, `help-manatee.njk` |
| What the rescuers will ask, as a form to fill in and read out | `src/_includes/call-sheet.njk` |
| Drawings | `src/_includes/help-art.njk` |

- **Numbers.** Never type a phone number into a page. Add it to `contacts` in `rescue.json` with the page it was read on, then write `{{ rescue.contacts["bdmlr"] | contact | safe }}`. `npm run check` stops the build if a phone link is not in the file, if a contact has no source, or if the number shown is not the number dialed.
- **Local-form numbers.** Australian 13, 1300 and 1800 numbers and New Zealand 0800 numbers dial as written, such as `tel:1300130372`, with no country code (Australian Government [Style Manual](https://stylemanual.gov.au/node/137)). Other Australian and New Zealand numbers keep +61 and +64.
- **Key presses.** Where a hotline needs a key press, put it in the contact's `press`. The finder, the hub and the `contact` filter all show it after the number, and the check fails if a page leaves it out.
- **Checking the numbers.** Open each `url`, compare the number, then set `checked`, which is the date printed on the cards. **Every rescue number is checked again by June 30, 2027.** After that, do it at least twice a year, and before the seal pup and cold-stun seasons in autumn.
- **Never blend advice.** Each place has its own entry, because the official steps disagree. British Divers Marine Life Rescue says to pour water over a stranded dolphin, IFAW on Cape Cod says not to, and NOAA says not to touch it. Do not copy a step from one place to another.
- `basic: true` marks a place whose agency gives a number but no steps. The card then says the steps are general safety advice.
- If no number could be confirmed for an animal in a place, say so on the card. Give the card an `unsure` text (and a short `unsureHub` for the hub), general safety steps, and the closest agency's number. Sea turtles in South Australia, Nunavut and the Northwest Territories work this way.
- **No JavaScript needed.** Each place is a link to a card on the same page, shown by the CSS `:target` rule. The same rule prints the chosen card alone. With nothing chosen, the guide prints one page for each place.
- **Page weight.** `light: true` in the front matter leaves out the web fonts. With its styles, a guide is about 45 KB compressed, before the two small pictures.
- **People first.** Every card has a safety line and the emergency number. Never tell anyone to enter the water, or to cut rope off a whale.
- Length: 400 to 700 words, counting one place card.

## Deep-sea tools and guides

Seven pages share one set of drawings and figures. Each answers its own question and links to the others instead of repeating them.

| Page | Its question |
|---|---|
| `/tools/ocean-depth-explorer/` | How deep is the ocean: average, deepest, in miles and feet |
| `/tools/ocean-pressure-calculator/` | The pressure at any depth |
| `/ocean-zones/` | The five layers, their light and who lives there |
| `/deep-sea/challenger-deep/` | How deep it is, how we know, and who has been |
| `/deep-sea/mariana-trench-animals/` | What lives at the bottom |
| `/deep-sea/` | Ten deep-sea animals that are not fish: how big and how deep |
| `/deep-sea/deep-sea-fish/` | Nine fish at life size, on the screen and on paper |

| What | Where |
|---|---|
| The drawings a visitor can change: depth column, hanging building, balloon, color test | `src/_includes/sea-render.js`, used by the build and the browser, so the two cannot differ |
| The finished drawings in the HTML, the trench at true proportions, the size line-up | `src/_data/seaTool.js` |
| Our own animal drawings, 100 units long | `src/_data/deepShapes.js` |
| Depth landmarks and things to hang, with sources | `src/_data/landmarks.json` |
| Real cross-sections of the trench and of Everest | `src/_data/trenchShape.json` |
| The descent, the measurements and every crewed dive | `src/_data/challengerDeep.json` |
| The animals, with real sizes and sources | `src/_data/trenchAnimals.json`, `src/_data/zoneAnimals.json`, `src/_data/deepSea.json` (`creatures` and `fish`) |
| Recorded depths of the ten creatures, and the data sets to credit (do not edit by hand) | `src/_data/deepDepths.json`, made by `node scripts/fetch-depths.mjs`, drawn by `src/_lib/deepDepths.js` |
| Life sizes, the print sheet and its ruler | `src/_lib/deepFish.js` |

- **One figure for each depth.** The Challenger Deep is about 10,935 meters (35,876 feet) and the average depth 3,682 meters (12,080 feet), as NOAA gives them. Only the Challenger Deep page compares other measurements. `npm run check` stops the build if another page gives a different figure.
- **Pressure** rises one atmosphere for every 10.06 meters (33 feet) on every page: use the `atm` filter.
- **A new dive to the Challenger Deep** goes in `challengerDeep.json` with its source. Then change "at least 29 people" in the first paragraph. A dive known only from the diver's own account or company goes in on that basis, and the page says so.
- **A new animal** needs a published size and depth. Without both, leave it out.
- **Fish go on the fish page only.** The creatures page links to them. Old links to a fish on `/deep-sea/` still land on that link.
- **A life-size fish** (`life` in `deepSea.json`) has a length in millimeters. Add `sl: true` when the source measured it without the tail fin. Say which sex was measured when the source does. On the page, the variable `--mm` holds how many CSS pixels make a millimeter; the bank-card match sets it, and print uses true millimeters. After any change, print to PDF and measure the ruler. Where the screen is too narrow, the fish slides sideways in its box, by swipe or arrow keys, and the frame on the small whole fish follows.
- **The depth chart** shows records, not where an animal lives, and says so. The counts are stored in the site, so the page never calls the Ocean Biodiversity Information System. `scripts/fetch-depths.mjs` holds the rules for which records count, and RESEARCH-NOTES.md the reasons. Leave out a record only when it is clearly a mistake, and note why. Keep one that is only odd, and say so under the table. After a new run, check the order of `creatures` in `deepSea.json` (shallowest middle record first), the notes under the table and the notes file.
- **Where an animal lives.** A missing record does not mean an animal is absent. Say "at least", and never list one as "not recorded".
- The 1960 descent counts from the moment the page opens and runs in the page only. Nothing is sent or stored.
- When a photo is not at the top of the page, name it as `shareImage` in the front matter so shared links still show it.

## Conservation pages

| What | Where |
|---|---|
| Everything the pages draw or look up | `src/_data/consTool.js`, from `src/_lib/oceanPh.js`, `src/_lib/fishLook.js` and `src/_lib/rareAnimals.js` |
| The Hawaii pH record (do not edit by hand) | `src/_data/oceanPh.json`, made by `node scripts/fetch-ph.mjs` |
| US fish (do not edit by hand) | `src/_data/stocksUs.json`, made by `node scripts/read-noaa-stocks.mjs` from a PDF you save yourself |
| UK, Irish, Canadian and Australian fish | `src/_data/stocksOther.json`, by hand |
| Counts, surveys and beach cleans | `src/_data/joinIn.json`, by hand |

- **Two findings for each fish.** `fast` is the catch and `small` is the population: `yes`, `no` or `unknown`. Never work one out from the other. `unknown` shows as "Not known" and is the official answer, not a gap. Say why in `fastNote` or `smallNote` when the source does.
- **When to look again.** NOAA's tables: every three months (put its new totals in the script first). ICES: after its advice in June and October. Canada and Australia: once a year. The pH file: each January. The list of things to join: every three months, and change `checked`.
- **Hawaii's citation is set by the University of Hawaii.** Keep its wording, "Adapted from", and the National Science Foundation award number.
- **The things to join stay hidden until a visitor picks a place or a month.** Without JavaScript each country folds. On paper they all print.
- **Things to join** need an official page that shows they still run. `months` is twelve digits, January first. Give `next` only when the organizer has announced the day.
- **The rarest animals** are drawn one by one: `low` in full color, up to `high` in pale. Give the date, the source and the range of every count. If the source gives no range, the page says so. A Red List status for an animal with a profile comes from the profile, through `consTool.redList()`.
- **The contact page** (`src/contact.njk`) gives the email address only. The street address stays off the site.

## Tell apart guides

Four pages share one picker: `/compare/dolphin-vs-porpoise/`, `/compare/seal-vs-sea-lion/`, `/marine-mammals/types-of-whales/` and, with a map in place of the picker, `/compare/manatee-vs-dugong/`.

| What | Where |
|---|---|
| The picker: coast, clue drawings, cards to one scale | `src/_includes/tell.njk` |
| Species, coasts, clues and sources | `src/_data/tellDolphins.js`, `tellSeals.js`, `tellWhales.js`, joined with the drawings by `tell.js` |
| Our own drawings | `src/_data/dolphinShapes.js`, `sealShapes.js`, `seacowShapes.js`, `whaleShapesMore.js`, and `tellArt.js` for the clue pictures |
| The world map of manatees and dugongs | `src/_data/seacowMap.js`, `src/_includes/compare/seacow-map.njk` |
| The page text under each picker | `src/_includes/compare/` |
| The 14 families and 94 species, for the page and the printed list | `src/_data/whaleFamilies.js` |
| The family tree on "Are orcas dolphins?" | `src/_data/whaleTree.js` |
| The whale quiz, for the page and the printed question sheet | `src/_data/whaleQuiz.json` |

- **A coast goes on an animal only when a source linked on its card records it there.** The build stops on an unknown coast, an unknown clue, a missing drawing or a card with no source.
- **Leave a clue out when no source gives it.** An animal with an unknown clue is not a match and not a miss: the picker lists it under "Can't be ruled out". Never fill the gap by guessing.
- **The number of species** (94, of which 38 are ocean dolphins) follows the Society for Marine Mammalogy's list, updated April 2026. It is on three pages: types of whales, dolphin vs porpoise and the marine mammals page. Change `whaleFamilies.js` and `marine-mammals/index.njk` together. The build stops if the family list does not add up.
- **An animal on two pickers has one set of coasts,** in `src/_data/tellShared.js`: the orca, both pilot whales and the false killer whale. Each picker turns them into its own coasts with `coastMap`. The build stops if either file gives them coasts of its own.
- **The map is ours**, drawn from written ranges over public domain coastlines (Natural Earth). Do not replace it with Red List range data: that is for non-commercial use, and this site earns money.
- **Without JavaScript** every card shows, and the coasts are written on it. What a visitor picks stays in the page: nothing is sent or stored.
- **To print one part of a page,** give a button `data-print-part="id"`, with the id of that part.

## Sea turtle guides

Four pages share one set of facts, so that they cannot disagree: `/sea-turtles/`, `/sea-turtles/life-cycle/`, `/sea-turtles/what-do-sea-turtles-eat/` and `/tools/sea-turtle-identifier/`.

| What | Where |
|---|---|
| The seven species, with sizes and links taken from `turtles.json`, and the other four files joined | `src/_data/turtleGuides.js` |
| Which turtles nest where, by month | `src/_lib/turtleNesting.js` |
| Days to hatching, years at sea, first nests and nest warmth | `src/_lib/turtleLife.js` |
| Menus by species and age, beaks, what eats turtles, plastic | `src/_lib/turtleDiet.js` |
| The identifier's clues, tracks, hatchlings and seas | `src/_lib/turtleKeys.js` |
| The tools on the pages | `src/_includes/turtle-tools.njk` |
| The date sums for "follow one egg", used by the build and by the browser | `src/_includes/egg-render.js` |
| Drawings | `src/_includes/turtle-art.njk`, `src/_includes/turtle-food.njk` |

- **Helper files that need to be given something live in `src/_lib/`.** Eleventy runs everything in `src/_data/` as page data.
- **The profiles come first.** Each fact a profile gives is listed as a proof: words that must be in that profile. The build stops when they are not. Change the profile and the guide together.
- **Every answer in "follow one egg" is a range, or "not known".** The build stops on a single date.
- **A nesting row needs a source for its months.** With no months, set `on: null`: the finder says "Can't be ruled out". Never guess a month. A beach closure, a patrol or an "official season" is not a laying date: find the laying dates, or say what the months are in `basis`.
- **The identifier lists an animal under "Can't be ruled out"** when a clue isn't known for it.
- **A turtle on a beach by day, or one that looks hurt,** goes to the turtle rescue guide before any clue. Keep that first.
- **Buttons that need JavaScript** in a `sheet-actions` line are hidden without it.

## When and where, compare, marine mammals and the A to Z

| What | Where |
|---|---|
| Every season on the when and where page | `src/_data/seasons.js` |
| The 77 animals in the finder and the compare tool | `src/_data/fauna.js` |
| Our own polar bear, sea otter and person drawings | `src/_data/otherShapes.js` |
| The compare picture and its words, for the build and the browser | `src/_includes/pair-render.js` |
| The first pair, the marine mammal line-up and the tool's data | `src/_data/pairTool.js` |
| One small picture file for each drawing (`/img/art/`) | `src/tools/animal-art.njk` |

- **Seasons are read, not typed.** `seasons.js` takes its months from the animal pages, the turtle map, the pickers and the rescue pages. Change the month there and this page follows. Where a season is only in words, `say` holds the words it was read from, and the build stops if they change.
- **Two pages, two jobs.** When and where gives the seasons that parks, agencies and wildlife groups publish. "What could I see?" counts photographs. Each says so in one line and links to the other. Do not mix their data.
- **Never promise a sighting.** "Best months" needs a source that names a peak. "Luck needed" marks an animal that is rarely seen even in season.
- **The calendar file** is made in the browser. Dates, coast and height are never sent, stored or put in a link.
- **Sizes have a kind.** In `fauna.js`, `cls` is `usual` or `most`. The compare tool starts with two of the same kind where it can, and warns when they differ. Never add a figure without its label, or a record as a usual size.
- **Every figure in `fauna.js` comes from a page or data file already on the site**, except the sea otter, the polar bear and the dugong's usual size, whose sources are in the entry.
- **A pair link** is `/tools/compare-animals/?a=orca&b=walrus`, with `as` and `bs` for a size other than the first shown. Do not rename an animal's id: links that people have shared would break.
- **The finder rules out, it does not identify.** An animal with no note for a clue stays in the list.
- `js-print` marks something a script fills in that should also print.

## Book pages

Everything on a book page comes from its entry in `src/_data/books.json`. The layout is `src/books/book.njk`. `src/_data/bookPages.js` adds the drawings, holds the chooser on `/books/`, and stops the build when an entry is wrong.

- **A new edition** needs a change to `books.json` only: `chapters`, `pages` and `published`.
- `chapters`: the chapter titles from the book's own contents page, in order, without the word "Chapter". The page counts them. Copy no other text from a book. An empty list hides the section.
- `chapterCount`: the number of chapters, used only while `chapters` is empty.
- `pages` (a whole number) and `published` (`YYYY-MM-DD`), from the book's Amazon listing: `null` until known, and nothing shows until then. The page gives the month and year.
- `right`: "Is this the right book?" `this` finishes "Choose this one if". `other` has one or two lines, and each names one or more books and finishes "Choose it if". Base it on the chapter lists and the books' own listings.
- `series`: `true` for Ocean Life Explained, `false` for Protecting Our Oceans. The names are in `site.json`.
- The comparison of similar titles on `/books/` is the `ALIKE` list in `bookPages.js`.
- `free`: three to six of our guides or tools: name, address, the question it answers, drawing. The drawings are listed at the top of `bookPages.js`.
- `related`: two or three books that fit, each with its reason.
- Say what a reader will learn. No sales talk, and nothing about accuracy, reviews, prices or ratings. Set `reviewed` and `modified` in `book.njk` when the text changes.

## Marine biology, careers, books and start here

| What | Where |
|---|---|
| The 101 animals in "Named the year you were born" | `src/_lib/bornYears.json` |
| The card that shows one, for the build and the browser | `src/_data/born.js` |
| Their photos, one for each year, 600 by 400 | `src/img/named/` |
| Every plan, job title and pay figure in the career planner | `src/_data/careers.json` |
| The rest of the careers page | `src/_includes/careers-body.njk` |
| The three questions and the 30 books | `src/_data/bookPicks.json` |
| The eight steps, and the script that saves ticks | `src/start-here.njk` |

- **Named the year you were born** comes from the World Register of Marine Species. Its text is CC BY, so keep the credit. Its pictures are not free for this site. Each photo is CC0, CC BY or public domain, with its owner and page in the row. A year without one has no picture. Add a row for the new year each January, once the register has an animal for it. Never copy the register as a whole.
- **Careers.** `when` gives the month a program opens or closes, from its own page. Read every page again once a year, in December. `npm run check` lists any full date there that has passed, as a warning. Every pay figure carries its date and says which group it covers. Give no fees. Each plan must print on one page.
- **Books.** Say what a book is for, who wrote it and which edition. Never say or hint that we read or tested one, and quote no reviews. Our own book may be the answer to one set of answers at most, and its card must name another publisher's book. `npm run check` stops the build if not. Every other book has a library link (WorldCat, by ISBN) and an Amazon search by ISBN with our tag.
- **Start here** is the only page that saves anything. It keeps the names of the ticked steps under `mlw-start-here` in the browser's local storage. Nothing is sent. Never rename a step's id, or people lose their ticks. If this changes, change `/privacy/#saved` with it.

## Records, glossary and tools

| What | Where |
|---|---|
| Every record, in five groups | `src/_data/records.json` |
| The bars, and the sums for "You against the records", for the build and the browser | `src/_data/recordTool.js` |
| Every glossary word | `src/_data/glossary.json` |
| The small glossary drawings | `src/_includes/gloss-art.njk` |
| The code that puts the dotted line under a word | `glossaryLinks` in `eleventy.config.js` |
| The pop-up that shows a meaning | the script in `src/_includes/base.njk` |
| The list of tools, and the numbers in their previews | `src/_data/toolsPage.js` |

- **Records.** `n` is the number the bar is drawn from, in the group's own unit. It must match `figure`. Keep the words "Never try this in water", the reason and its two sources above the Start button. The timer stops itself at 2 minutes and says "Time to breathe." Never show a longer result. Nothing typed there is sent or saved.
- **A glossary word** needs `id`, `term`, `def`, `src` and `kind`. `match` lists the forms to look for in the guides. The first one on each page gets a dotted line, in paragraphs and lists only. Without JavaScript the dotted word is a plain link to the glossary.
- **`also`** is a second source, where one does not cover the whole meaning.
- **`lookup: true`** marks a word that no guide uses. `npm run check` fails if a word is neither linked nor marked, or is both. If you change a guide's text and the check complains, add or remove the mark.
- **`near`, `notBefore` and `notAfter`** stop a wrong meaning. "Endangered" shows the Red List's meaning, so it is never dotted where the page means a country's own law. Test a new word that has two meanings the same way.
- **`say`** is how to say the word, with the loud part in capitals. Give it only when a dictionary we have read shows it, and name that page in `saySrc`. Otherwise leave it out.
- **Emergency pages have no dotted words**: Found a stranded animal and the six guides under it. Nor has any paragraph with a phone number.
- **A new tool** goes in `src/_data/toolsPage.js`, under the question a visitor would ask.

## When a page moves

Add the old and new address to `MOVED` in `worker.js`. The old address then answers with a permanent redirect (301), with or without its last slash. `npm run check` fails if the old page is still built, if its new address does not exist, or if a page or the sitemap still names it. Test it with `npm run dev`, which runs on this computer only.

## Commands

```
npm run start     # local preview
npm run check     # build + checks (rescue numbers against rescue.json, one figure for each ocean depth, every drawing has its colors, one h1, title, description, valid JSON-LD, no broken internal links, no structured data naming a page or id that was not built)
npm run check:sheets  # build + print all 13 animal fact sheets, on Letter and A4: each must be one page
npm run check:hover   # build + open every page in a real browser: the text of every link and button must be readable when hovered, focused and tapped
npm run push:main     # the only way to push to main: runs all three checks on the exact commit, then pushes it
npm run deploy    # check + wrangler deploy, for a manual deploy
```

Cloudflare Workers Builds: build command `npm run check`, deploy command `npx wrangler deploy`.

## Merging to main

**Never push to `main` unless `npm run check` has just passed on exactly what is being pushed.** A push to `main` goes live.

1. Stop any preview server first (`npm run start`). It rebuilds `_site` while the check reads it, and the check then fails, or passes, on the wrong files.
2. Merge the branch into `main` on this computer.
3. Run `npm run push:main`. It stops if the preview server is running, if anything is not committed, or if GitHub has commits you do not have. It then runs `npm run check`, the fact sheet test and the hover test, and pushes that one commit only if all three pass. Add `-- --dry-run` to do everything but push.

By hand, join the commands so that a failed check blocks the push: `npm run check && git push origin main`. Never send the check through another command (`npm run check | tail`): that hides the failure and the push goes ahead.

## Hover and focus colors

`npm run check:hover` opens every page in a real browser, at phone and desktop width, and fails if the text of a link or button has less than 4.5 to 1 contrast with what is behind it when it is hovered, focused by keyboard or tapped. It opens every fold, clicks every glossary word and button, and makes every choice in the tools, so results and pop-ups are tested too. It fails as well if a link never shows, because then it was not tested. It takes about 45 seconds and needs Edge or Chrome on this computer, so it is not part of `npm run check`.

The usual cause of a failure: `a:hover` in `src/css/style.css` outweighs a single class such as `.door`, so a link with its own background needs its own `:hover` color.

A link over a photo has no single color behind it. Those are named in `ON_PHOTO` in `scripts/check-hover.mjs` and checked by eye when the photo or the color changes: `node scripts/check-hover.mjs --photos` lists them. A link over a photo that is not named there fails the test.

## Printed fact sheets

Each animal page has a "Print fact sheet" button. The sheet is the introduction, our drawing, the quick facts, the sources and the footer, and it must be **one page on Letter and A4**. The `body.print-sheet` rules in `src/css/style.css` set its layout. Keep the table at 9.5pt or more and the sources at 8pt or more. The drawings are `/img/art/sheet-{slug}.svg`, made by `src/tools/animal-art.njk`.

`npm run check:sheets` prints every sheet and fails if one runs past a page, has text cut off or too small, or lacks its drawing, sources or footer. It takes about ten seconds and needs Edge or Chrome on this computer. Cloudflare's build has no browser, so it is not part of `npm run check`. It prints with half-inch margins and keeps another half inch free at the foot, because browsers differ. If a new fact makes a sheet fail, tighten the layout before you cut a fact or a source.

A new animal page joins the test by itself. It needs a drawing in `src/_data/fauna.js`, or the build stops and says so.
