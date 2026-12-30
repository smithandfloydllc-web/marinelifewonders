// "When and where to see marine animals": every season on that page, on one list.
// A row takes its months from the page that already gives them, so two pages cannot disagree:
//   p: [animal, list, place]     a row of that animal's profile (animalDisplays.json)
//   r: [region, turtle, ...]     the turtle nesting finder (src/_lib/turtleNesting.js)
//   t: [picker, animal, coast]   a coast note on "which seal, dolphin or whale" (tellSeals.js, tellDolphins.js, tellWhales.js), beside
//                                "say", the words that note must still hold
//   a: [entry]                   the rescue advice (rescueAdvice.json), beside "say"
//   s: [slug]                    the text of that animal's profile, beside "say"
//   g: [coast, taxon]            "What could I see?" (seenGuide.json), beside "say"
// Any other row has its own source in src. on: January to December, 0 no, 1 in season, 2 the best months a source names.
// It may be 24 long, two for each month, where a season starts or ends in mid-month. For a profile row, the halves are read
// from its own words ("Mid-July through August"). rare: a sighting is luck. stay: a key of STAY, the closest anyone may go.
import fs from 'node:fs';
import turtleGuides from './turtleGuides.js';
import seals from './tellSeals.js';
import dolphins from './tellDolphins.js';
import whales from './tellWhales.js';

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const COASTS = [
  ['United States', [['california', 'California'], ['pacific-nw', 'Oregon and Washington'], ['alaska', 'Alaska'], ['hawaii', 'Hawaii'], ['massachusetts', 'Massachusetts'], ['southeast', 'Georgia and the Carolinas'], ['florida', 'Florida'], ['texas', 'Texas']]],
  ['Canada', [['ca-bc', 'British Columbia'], ['ca-north', 'Manitoba and Nunavut'], ['ca-qc', 'Quebec'], ['ca-atl', 'Atlantic Canada']]],
  ['Britain and Ireland', [['england', 'England'], ['wales', 'Wales'], ['scotland', 'Scotland'], ['ni', 'Northern Ireland'], ['ireland', 'Ireland']]],
  ['Australia', [['au-nsw', 'New South Wales'], ['au-qld', 'Queensland'], ['au-vic', 'Victoria'], ['au-wa', 'Western Australia'], ['au-nt', 'Northern Territory']]],
];
const GROUPS = [['whales', 'Whales'], ['dolphins', 'Dolphins and porpoises'], ['seals', 'Seals and sea lions'], ['turtles', 'Sea turtles'], ['manatees', 'Manatees'], ['bears', 'Polar bears']];

const DFO = 'https://www.dfo-mpo.gc.ca/species-especes/mammals-mammiferes/watching-observation/index-eng.html';
const NSW = 'https://www.environment.nsw.gov.au/topics/animals-and-plants/native-animals/approaching-marine-mammals-in-nsw/';
const QLD = 'https://www.qld.gov.au/environment/plants-animals/animals/discovering-wildlife/watching-wildlife/watching-marine-mammals/rules-for-watching-marine-mammals';
const VIEW = 'https://www.fisheries.noaa.gov/topic/marine-life-viewing-guidelines';
const MMO = 'https://marinedevelopments.blog.gov.uk/2025/02/27/what-cornwalls-whale-sightings-mean-for-our-seas-and-how-to-watch-responsibly/';
const DAERA = 'https://www.daera-ni.gov.uk/sites/default/files/2026-08/Marine%20Disturbance%20Leaflet%20final.pdf';
const SMWWC = 'https://www.mygov.scot/scottish-marine-wildlife-watching-code';
const BDMLR = 'https://bdmlr.org.uk/what-to-do-if';
// [how close, whose rule, link]. The table on the page is built from these too.
const STAY = {
  'us-whale': ['100 yards (91 m)', 'NOAA\'s guideline', VIEW],
  'us-humpback': ['100 yards (91 m)', 'federal law', 'https://www.fisheries.noaa.gov/alaska/marine-life-viewing-guidelines/alaska-marine-mammal-viewing-guidelines-and-regulations'],
  'hi-humpback': ['100 yards (91 m)', 'federal law', 'https://hawaiihumpbackwhale.noaa.gov/protect/regulations.html'],
  glacier: ['A quarter of a nautical mile (463 m) for boats and kayaks', 'Glacier Bay park rules', 'https://www.nps.gov/glba/planyourvisit/boatregs.htm'],
  right: ['500 yards (457 m)', 'federal law', 'https://www.fisheries.noaa.gov/species/north-atlantic-right-whale'],
  'wa-orca': ['1,000 yards (914 m) from Southern Resident orcas, 200 yards (183 m) from others', 'Washington law', 'https://wdfw.wa.gov/species-habitats/at-risk/species-recovery/orca/regulations'],
  'us-seal': ['50 yards (46 m)', 'NOAA\'s guideline', VIEW],
  'fl-turtle': ['50 feet (15 m) from a nesting turtle, with every light off', 'the state\'s advice', 'https://myfwc.com/research/wildlife/sea-turtles/florida/faq/'],
  'nc-turtle': ['30 feet (9 m) from a nesting turtle, with no lights', 'Cape Hatteras park rule', 'https://www.nps.gov/caha/learn/nature/seaturtles.htm'],
  'tx-turtle': ['Behind the park\'s barriers, with no lights and no white clothes', 'park rule', 'https://www.nps.gov/pais/planyourvisit/hatchlingreleases.htm'],
  'hi-turtle': ['10 feet (3 m)', 'NOAA\'s advice for Hawaii', VIEW],
  'fl-manatee': ['Look, but do not touch', 'state law forbids disturbing one', 'https://myfwc.com/education/wildlife/manatee/viewing-guidelines/'],
  'ca-orca': ['1,094 yards (1,000 m) from Southern Resident orcas, 219 yards (200 m) from others', 'Canadian law', DFO],
  'ca-whale': ['109 yards (100 m), or 219 yards (200 m) if it is resting or has a calf', 'Canadian law', DFO],
  'ca-stl': ['437 yards (400 m)', 'the law in the marine park', 'https://parcmarin.qc.ca/?p=2733'],
  'ca-churchill': ['55 yards (50 m) in the narrow river, 109 yards (100 m) elsewhere', 'Canadian rules', DFO],
  'ca-turtle': ['55 yards (50 m)', 'the fisheries department\'s advice', DFO],
  'ca-seal': ['109 yards (100 m)', 'the fisheries department\'s advice', 'https://www.dfo-mpo.gc.ca/species-especes/mammals-mammiferes/report-rapport/pacific-pacifique-eng.html'],
  bear: ['Go with a guide', 'most people book a tour', 'https://www.travelmanitoba.com/blog/the-ultimate-guide-to-polar-bear-season-in-churchill-manitoba/'],
  'uk-whale': ['109 yards (100 m)', 'the government\'s advice', MMO],
  'sc-whale': ['109 yards (100 m), and more if it is feeding or has a calf', 'Scotland\'s watching code', SMWWC],
  'sc-dolphin': ['55 yards (50 m), and more if they are feeding or have calves', 'Scotland\'s watching code', SMWWC],
  'ni-whale': ['109 yards (100 m), at 6 knots or less, for 15 minutes', 'Northern Ireland\'s code', DAERA],
  'ie-whale': ['109 yards (100 m), below 7 knots, for no more than 30 minutes', 'Ireland\'s marine notice', 'https://iwdg.ie/?p=21950'],
  'uk-seal': ['109 yards (100 m), with your dog on a lead', 'rescuers\' advice', BDMLR],
  'ni-seal': ['109 yards (100 m), with your dog kept back', 'the department\'s advice', 'https://www.daera-ni.gov.uk/articles/seals'],
  'ie-seal': ['109 yards (100 m), with your dog on a lead', 'county council advice', 'https://www.louthcoco.ie/louth_county_council/public-news/louth-county-council-issue-warning-over-seal-disturbances/'],
  donna: ['Behind the fence, with no dogs', 'the reserve\'s rule', 'https://www.lincstrust.org.uk/node/1532'],
  'uk-turtle': ['Give it room, and send in your sighting', 'the UK and Irish turtle code', 'https://strandings.com/wp-content/uploads/2025/11/UK-Turtle-Code.pdf'],
  'nsw-whale': ['109 yards (100 m), or 328 yards (300 m) with a calf', 'state law', NSW + 'approach-distances-for-whales-dolphins-and-dugongs'],
  'qld-whale': ['109 yards (100 m), or 328 yards (300 m) in front of it or behind it', 'state law', QLD],
  'vic-whale': ['219 yards (200 m) by boat, 55 yards (50 m) if you are swimming or surfing', 'state law', 'https://www.vic.gov.au/whale-season-ahead-boat-care'],
  'qld-turtle': ['Join the rangers. On your own, use only a small, dim light', 'the state\'s advice', 'https://www.qld.gov.au/environment/plants-animals/conservation/threatened-species/featured-projects/loggerhead-turtles'],
  'wa-turtle': ['50 feet (15 m), with every light off, until she is laying', 'Western Australia\'s code', 'https://flatbacks.dbca.wa.gov.au/resources/code-of-conduct'],
};

const HUMP = '/marine-mammals/humpback-whale/', ORCA = '/marine-mammals/orca/', BLUE = '/marine-mammals/blue-whale/', BEL = '/marine-mammals/beluga-whale/', MAN = '/marine-mammals/manatee/';
const nps = (n, p) => [`National Park Service, ${n}`, `https://www.nps.gov/${p}`];
const ADV = '/conservation/found-a-stranded-animal/';
// The first rows of a coast are the ones its source is surest of. That order holds when two seasons are equally good.
const ROWS = [
  { id: 'gray-whales-california', c: 'california', g: 'whales', a: 'Gray whales', w: 'California, from shore', on: '221111000000000000000001', when: 'Mid-December to March. Peak in January',
    see: 'Point Reyes Lighthouse and the Tomales Point Trail in the north; Cabrillo National Monument in San Diego. They head south in December and January, and north from March.', stay: 'us-whale',
    src: [nps('Point Reyes', 'pore/learn/nature/gray_whales.htm'), nps('Cabrillo', 'cabr/learn/nature/whale-watching.htm')] },
  { id: 'elephant-seals-california', c: 'california', g: 'seals', a: 'Northern elephant seals', w: 'California, from overlooks', on: '111100000001', when: 'December to April',
    see: 'Males fight and pups are born from December to March. Año Nuevo has guided walks only, December 15 to March 31. Point Reyes and Piedras Blancas have overlooks.', stay: 'us-seal',
    src: [['California State Parks, Año Nuevo', 'https://www.parks.ca.gov/?page_id=523'], nps('Point Reyes', 'pore/planyourvisit/wildlife_viewing_elephantseals.htm'), ['California State Parks, Hearst San Simeon', 'https://www.parks.ca.gov/?page_id=590']] },
  { id: 'humpback-whales-monterey', c: 'california', g: 'whales', a: 'Humpback whales', w: 'Monterey Bay', p: ['humpback-whale', 'watching', 'Monterey Bay, California'], see: 'They come to feed on anchovies and krill.', url: HUMP, stay: 'us-whale', src: [['Monterey Bay National Marine Sanctuary', 'https://montereybay.noaa.gov/visitor/whalewatching/welcome.html']] },
  { id: 'blue-whales-california', c: 'california', g: 'whales', a: 'Blue whales', w: 'California, by boat', p: ['blue-whale', 'where', 'California: Monterey Bay, the Gulf of the Farallones, the Channel Islands'], on: '000001222210', when: 'June to November. Most from July to October',
    see: 'The largest animal on Earth, feeding off the Channel Islands, the Farallones and Monterey.', url: BLUE, stay: 'us-whale', src: [nps('Channel Islands', 'chis/learn/nature/blue-whale.htm'), ['Channel Islands National Marine Sanctuary', 'https://channelislands.noaa.gov/visit/what-will-i-see.html']] },
  { id: 'gray-whales-oregon', c: 'pacific-nw', g: 'whales', a: 'Gray whales', w: 'Oregon, from shore', on: '100001111111111111111001', when: 'Mid-December to mid-January, then late March to mid-November',
    see: 'Thousands pass south in winter and north in spring. About 200 stay to feed near the central coast. The Whale Watching Center is in Depoe Bay.', stay: 'us-whale', src: [['Oregon State Parks', 'https://stateparks.oregon.gov/index.cfm?do=thingstodo.dsp_whaleWatching']] },
  { id: 'orcas-washington', c: 'pacific-nw', g: 'whales', a: 'Orcas', w: 'Washington, from shore', on: '001111111110', when: 'Spring through fall',
    see: 'Lime Kiln Point State Park, on San Juan Island. They follow the salmon, so they are less predictable than they used to be.', url: ORCA, stay: 'wa-orca', src: [['Washington State Parks', 'https://parks.wa.gov/find-parks/state-parks/lime-kiln-point-state-park'], ['Washington Department of Fish and Wildlife', 'https://wdfw.wa.gov/species-habitats/species/orcinus-orca']] },
  { id: 'humpback-whales-alaska', c: 'alaska', g: 'whales', a: 'Humpback whales', w: 'Glacier Bay, by boat', p: ['humpback-whale', 'watching', 'Glacier Bay, Alaska'], see: 'Numbers climb from mid-June as the whales come to feed.', url: HUMP, stay: 'glacier', src: [nps('Glacier Bay', 'glba/learn/nature/whales.htm')] },
  { id: 'humpback-whales-kenai', c: 'alaska', g: 'whales', a: 'Humpback whales', w: 'Kenai Fjords, by boat', on: '000000011111111111111100', when: 'Mid-April to November', see: 'Resurrection Bay, and the water near the Chiswell Islands.', url: HUMP, stay: 'us-humpback', src: [nps('Kenai Fjords', 'kefj/learn/nature/humpback-whale.htm')] },
  { id: 'belugas-cook-inlet', c: 'alaska', g: 'whales', a: 'Beluga whales', w: 'Beluga Point, from the roadside', p: ['beluga-whale', 'watching', 'Beluga Point, near Anchorage'], see: 'Milepost 110.5 on the Seward Highway, south of Anchorage. White backs, following the salmon up the inlet.', url: BEL, stay: 'us-whale', src: [['Alaska Department of Fish and Game', 'https://www.adfg.alaska.gov/index.cfm?adfg=viewinglocations.belugapoint']] },
  { id: 'belugas-kenai-river', c: 'alaska', g: 'whales', a: 'Beluga whales', w: 'Kenai River mouth, from the bluffs', p: ['beluga-whale', 'watching', 'Kenai River mouth'], see: 'Scarce in the busy summer salmon season.', url: BEL, stay: 'us-whale', src: [['The beluga profile', BEL + '#see']] },
  { id: 'humpback-whales-hawaii', c: 'hawaii', g: 'whales', a: 'Humpback whales', w: 'Hawaii, from shore or by boat', p: ['humpback-whale', 'watching', 'Hawaii'], see: 'They come to breed and give birth.', url: HUMP, stay: 'hi-humpback', src: [['Hawaiian Islands Humpback Whale National Marine Sanctuary', 'https://hawaiihumpbackwhale.noaa.gov/']] },
  { id: 'green-turtles-oahu', c: 'hawaii', g: 'turtles', a: 'Green turtles', w: 'Laniakea Beach, Oahu', p: ['green-sea-turtle', 'year', 'Oahu'], see: 'They come ashore to rest in the sun, four a day at most as a rule. Volunteers are there from 10 a.m. to sunset.', url: '/sea-turtles/green-sea-turtle/', stay: 'hi-turtle', src: [['The green turtle profile', '/sea-turtles/green-sea-turtle/']] },
  { id: 'whales-stellwagen-bank', c: 'massachusetts', g: 'whales', a: 'Humpback, fin and minke whales', w: 'Stellwagen Bank, by boat', p: ['humpback-whale', 'watching', 'Stellwagen Bank, Massachusetts'], see: 'Boats leave from ports between Newburyport and Provincetown. Most run from May to October.', url: HUMP, stay: 'us-whale', src: [['Stellwagen Bank National Marine Sanctuary', 'https://stellwagen.noaa.gov/visit/whalewatching/']] },
  { id: 'loggerhead-nesting-southeast', c: 'southeast', g: 'turtles', a: 'Loggerhead turtles', w: 'Georgia and the Carolinas, at night', r: ['us-se', 'loggerhead'], see: 'Cape Hatteras, the barrier islands of South Carolina, and the Georgia coast. Hatchlings follow, from July to October.', url: '/sea-turtles/loggerhead-sea-turtle/', stay: 'nc-turtle', src: [['South Carolina Department of Natural Resources', 'https://www.dnr.sc.gov/marine/turtles/cc.htm'], nps('Cape Hatteras', 'caha/learn/nature/seaturtles.htm')] },
  { id: 'manatees-crystal-river', c: 'florida', g: 'manatees', a: 'Manatees', w: 'Crystal River, from a boardwalk', p: ['manatee', 'watching', 'Crystal River refuge and Three Sisters Springs'], see: 'More than 600 crowd into the warm springs, and the coldest days bring the most.', url: MAN, stay: 'fl-manatee', src: [['US Fish and Wildlife Service, Crystal River', 'https://www.fws.gov/refuge/crystal-river']] },
  { id: 'manatees-blue-spring', c: 'florida', g: 'manatees', a: 'Manatees', w: 'Blue Spring State Park, from a boardwalk', p: ['manatee', 'watching', 'Blue Spring State Park'], see: 'A spring that stays at 72°F (22°C). The record for one day is 859.', url: MAN, stay: 'fl-manatee', src: [['The manatee profile', MAN + '#see']] },
  { id: 'sea-turtle-nesting-florida', c: 'florida', g: 'turtles', a: 'Nesting sea turtles', w: 'Florida\'s Atlantic coast, at night', r: ['us-fl-e', 'loggerhead', 'green', 'leatherback'], see: 'Mostly loggerheads. The way to watch is a permitted night walk, in June and July. <a href="/sea-turtles/loggerhead-sea-turtle/#walks">How the walks work</a>.', url: '/sea-turtles/', stay: 'fl-turtle', src: [['Florida Fish and Wildlife Conservation Commission', 'https://myfwc.com/wildlifehabitats/wildlife/sea-turtle/where-to-view/']] },
  { id: 'manatees-haulover', c: 'florida', g: 'manatees', a: 'Manatees', w: 'Haulover Canal, from a deck', p: ['manatee', 'watching', 'Haulover Canal'], on: '001111110000', see: 'On Merritt Island. The warm-season place, when the springs have emptied.', url: MAN, stay: 'fl-manatee', src: [['The manatee profile', MAN + '#see']] },
  { id: 'right-whales-southeast', c: 'florida southeast', g: 'whales', a: 'North Atlantic right whales', w: 'Georgia and north Florida', on: '111111100000000000000111', when: 'Mid-November to mid-April', rare: 1, see: 'Mothers come here to give birth. It is one of the rarest large whales. There is no official viewing place.', stay: 'right', src: [['Florida Fish and Wildlife Conservation Commission', 'https://myfwc.com/research/wildlife/right-whales/'], ['Georgia Department of Natural Resources', 'https://georgiawildlife.com/conservation/rightwhales']] },
  { id: 'kemps-ridley-texas', c: 'texas', g: 'turtles', a: 'Kemp\'s ridley hatchlings', w: 'Padre Island, at dawn', p: ['kemps-ridley-sea-turtle', 'year', 'Padre Island'], see: 'The park lets the public watch hatchlings go, mostly at 6:45 a.m. on Malaquite Beach. Dates are short notice, so check with the park.', url: '/sea-turtles/kemps-ridley-sea-turtle/', stay: 'tx-turtle', src: [nps('Padre Island', 'pais/planyourvisit/hatchlingreleases.htm')] },

  { id: 'orcas-johnstone-strait', c: 'ca-bc', g: 'whales', a: 'Orcas', w: 'Johnstone Strait, Vancouver Island', on: '000001111100', when: 'Mainly June to October', see: 'Northern Residents follow the salmon through the strait near Telegraph Cove. Robson Bight, where they rub on the beaches, is closed to boats and walkers.', url: ORCA, stay: 'ca-orca', src: [['BC Parks, Robson Bight in detail', 'https://nrs.objectstore.gov.bc.ca/kuwyyf/robson_bight_detailed_description_bef8c35b72.pdf'], ['BC Parks, Robson Bight', 'https://bcparks.ca/robson-bight-michael-bigg-ecological-reserve/']] },
  { id: 'orcas-saturna', c: 'ca-bc', g: 'whales', a: 'Orcas', w: 'East Point, Saturna Island, from shore', on: '001111110000', when: 'Spring and summer', see: 'In Gulf Islands National Park, a good place to watch from land. Seals, sea lions and porpoises pass too.', url: ORCA, stay: 'ca-orca', src: [['Parks Canada, Gulf Islands', 'https://parks.canada.ca/pn-np/bc/gulf/activ/faune-wildlife']] },
  { id: 'sea-lions-saturna', c: 'ca-bc', g: 'seals', a: 'Steller sea lions', w: 'East Point, Saturna Island, from shore', on: '110000001111', when: 'Fall and winter', see: 'They climb onto small reefs in the middle of the day to sleep.', stay: 'ca-seal', src: [['Parks Canada, Gulf Islands', 'https://parks.canada.ca/pn-np/bc/gulf/activ/faune-wildlife']] },
  { id: 'polar-bears-churchill', c: 'ca-north', g: 'bears', a: 'Polar bears', w: 'Churchill, Manitoba', on: '000000111220', when: 'July to November. Peak October and November', see: 'They gather on the shore of Hudson Bay and wait for it to freeze. Travel Manitoba says to book a year ahead.', stay: 'bear', src: [['Travel Manitoba', 'https://www.travelmanitoba.com/blog/the-ultimate-guide-to-polar-bear-season-in-churchill-manitoba/']] },
  { id: 'belugas-churchill', c: 'ca-north', g: 'whales', a: 'Beluga whales', w: 'Churchill River, Manitoba', p: ['beluga-whale', 'watching', 'Churchill River'], see: 'From shore, boat or kayak. About 3,000 use the river mouth, and they often swim up to boats.', url: BEL, stay: 'ca-churchill', src: [['The beluga profile', BEL + '#see']] },
  { id: 'belugas-cunningham', c: 'ca-north', g: 'whales', a: 'Beluga whales', w: 'Cunningham Inlet, Nunavut', p: ['beluga-whale', 'watching', 'Cunningham Inlet, Somerset Island'], see: 'A very remote bay in the high Arctic.', url: BEL, stay: 'ca-whale', src: [['The beluga profile', BEL + '#see']] },
  { id: 'belugas-saguenay', c: 'ca-qc', g: 'whales', a: 'Beluga whales', w: 'Baie Sainte-Marguerite, from a lookout', p: ['beluga-whale', 'watching', 'Baie Sainte-Marguerite, Saguenay'], see: 'Just over 1.2 miles (2 km) on foot to the lookout. The bay is closed to boats from June 21 to September 21.', url: BEL, stay: 'ca-stl', src: [['Saguenay-St. Lawrence Marine Park', 'https://parcmarin.qc.ca/visiter-visit/en/quoi-faire-what-to-do/parc-national-du-fjord-du-saguenay-baie-sainte-marguerite-2/']] },
  { id: 'belugas-st-lawrence', c: 'ca-qc', g: 'whales', a: 'Beluga whales', w: 'St. Lawrence Estuary', p: ['beluga-whale', 'watching', 'St. Lawrence Estuary'], see: 'They live here. Calves come mostly in July and August.', url: BEL, stay: 'ca-stl', src: [['The beluga profile', BEL + '#see']] },
  { id: 'blue-whales-st-lawrence', c: 'ca-qc', g: 'whales', a: 'Blue whales', w: 'Gulf of St. Lawrence and its estuary', p: ['blue-whale', 'where', 'Canada: Gulf of St. Lawrence and its estuary'], on: '000011111111', see: 'On the north shore they sometimes pass very close to the rocks. Sources differ on the best months: June to August, or August and September.', url: BLUE, stay: 'ca-stl', src: [['The blue whale profile', BLUE + '#watching']] },
  { id: 'humpback-whales-newfoundland', c: 'ca-atl', g: 'whales', a: 'Humpback whales', w: 'Newfoundland, from land or by boat', t: ['whales', 'humpback-whale', 'ca-atl'], say: 'May to September off Newfoundland, also from land.', on: '000011111000', when: 'May to September', see: 'They come to feed near the coast.', url: HUMP, stay: 'ca-whale', src: [['Newfoundland and Labrador Tourism', 'https://www.newfoundlandlabrador.com/thingstodo/whalewatching']] },
  { id: 'minke-whales-newfoundland', c: 'ca-atl', g: 'whales', a: 'Minke whales', w: 'Newfoundland\'s bays', t: ['whales', 'minke-whale', 'ca-atl'], say: 'Summer, in the bays.', on: '000001110000', when: 'Summer', see: 'Small and quick, and often seen with no blow at all.', stay: 'ca-whale', src: [['Newfoundland and Labrador Tourism', 'https://www.newfoundlandlabrador.com/thingstodo/whalewatching']] },
  { id: 'leatherbacks-canada', c: 'ca-atl', g: 'turtles', a: 'Leatherback turtles', w: 'Off Nova Scotia', p: ['leatherback-sea-turtle', 'feeding', 'Nova Scotia and Atlantic Canada'], rare: 1, see: 'They come to eat jellyfish.', url: '/sea-turtles/leatherback-sea-turtle/', stay: 'ca-turtle', src: [['COSEWIC (2022)', 'https://www.canada.ca/en/environment-climate-change/services/species-risk-public-registry/cosewic-assessments-status-reports/leatherback-sea-turtle-atlantic-2022.html']] },

  { id: 'gray-seals-donna-nook', c: 'england', g: 'seals', a: 'Gray seals and pups', w: 'Donna Nook, Lincolnshire', on: '100000000000000000012222', when: 'Late October to early January. Most in November and December', see: 'White pups are born beside the sand dunes. A fenced viewing area opens at dawn. Weekdays are quieter.', stay: 'donna', src: [['Lincolnshire Wildlife Trust', 'https://www.lincstrust.org.uk/node/1532']] },
  { id: 'humpback-whales-cornwall', c: 'england', g: 'whales', a: 'Humpback whales', w: 'Cornwall and Scilly', p: ['humpback-whale', 'watching', 'Cornwall and Scilly'], see: 'They feed close to the coast.', url: HUMP, stay: 'uk-whale', src: [['Cornwall Wildlife Trust', 'https://www.cornwallwildlifetrust.org.uk/node/4566']] },
  { id: 'minke-whales-england', c: 'england', g: 'whales', a: 'Minke whales', w: 'The northeast coast', t: ['whales', 'minke-whale', 'england'], say: 'Northeast coast, July to October.', on: '000000111100', when: 'July to October', see: 'Small and quick, with a white band on each flipper.', stay: 'uk-whale', src: [['Northumberland Wildlife Trust', 'https://www.nwt.org.uk/blog/martin-kitching/cetaceans-north-sea-who-swimming-north-east-coast']] },
  { id: 'white-beaked-dolphins-england', c: 'england', g: 'dolphins', a: 'White-beaked dolphins', w: 'Northumberland', t: ['dolphins', 'white-beaked-dolphin', 'england'], say: 'Northumberland in summer.', on: '000001110000', when: 'Summer', see: 'A tall, curved fin with a pale patch behind it. Lyme Bay in the southwest has them all year.', stay: 'uk-whale', src: [['Wildlife Trusts', 'https://www.wildlifetrusts.org/wildlife-explorer/marine/marine-mammals-and-sea-turtles/white-beaked-dolphin']] },
  { id: 'bottlenose-dolphins-wales', c: 'wales', g: 'dolphins', a: 'Bottlenose dolphins', w: 'Cardigan Bay', t: ['dolphins', 'bottlenose-dolphin', 'wales'], say: 'Cardigan Bay in summer.', on: '000001110000', when: 'Summer', see: 'Gray, with a clear beak.', stay: 'uk-whale', src: [['Natural Resources Wales atlas (2023)', 'https://cdn.cyfoethnaturiol.cymru/ytclzl3g/welsh-cetacean-and-seabird-atlas-2023-accessible.pdf']] },
  { id: 'rissos-dolphins-wales', c: 'wales', g: 'dolphins', a: 'Risso\'s dolphins', w: 'Bardsey, Anglesey and Pembrokeshire', t: ['dolphins', 'rissos-dolphin', 'wales'], say: 'June to October, off Bardsey, Anglesey and Pembrokeshire.', on: '000001111100', when: 'June to October', see: 'Pale and covered in scratches, with a blunt head.', stay: 'uk-whale', src: [['Natural Resources Wales atlas (2023)', 'https://cdn.cyfoethnaturiol.cymru/ytclzl3g/welsh-cetacean-and-seabird-atlas-2023-accessible.pdf']] },
  { id: 'gray-seals-wales', c: 'wales', g: 'seals', a: 'Gray seals and pups', w: 'Around the coast', a2: ['s-wa'], say: 'Gray seals have white-coated pups in autumn.', on: '000000001110', when: 'Fall', see: 'The pups are white. <a href="' + ADV + '">If a pup looks alone</a>, leave it where it is.', stay: 'uk-seal', src: [['RSPCA, seals', 'https://www.rspca.org.uk/adviceandwelfare/wildlife/seals/help']] },
  { id: 'bottlenose-dolphins-moray', c: 'scotland', g: 'dolphins', a: 'Bottlenose dolphins', w: 'Moray Firth, from shore', gd: ['scotland', '41482'], say: 'with peak numbers from July to October', on: '111111222211', when: 'All year. Peak July to October', see: 'Chanonry Point, near Inverness. A rising tide is best.', stay: 'sc-dolphin', src: [['Sea Watch Foundation', 'https://www.seawatchfoundation.org.uk/wp-content/uploads/2025/12/EasternScotland.pdf'], ['Fernandez-Betelu and others (2019)', 'https://www.nature.com/articles/s41598-019-38900-4']] },
  { id: 'orcas-shetland', c: 'scotland', g: 'whales', a: 'Orcas', w: 'Orkney and Shetland, from shore', s: ['orca'], say: 'orcas come closer to shore between May and August', on: '000011110000', when: 'May to August', see: 'They come in close to hunt seals. Orca Watch, nine days of shore watching at John o\' Groats, runs May 29 to June 6, 2027.', url: ORCA, stay: 'sc-whale', src: [['Sea Watch Foundation, Orca Watch', 'https://www.seawatchfoundation.org.uk/orca-watch/']] },
  { id: 'minke-whales-scotland', c: 'scotland', g: 'whales', a: 'Minke whales', w: 'The west coast', t: ['whales', 'minke-whale', 'scotland'], say: 'April to October, close to the coast.', on: '000111111100', when: 'April to October', see: 'Watch for a pointed head, then a long back with a small fin.', stay: 'sc-whale', src: [['Hebridean Whale and Dolphin Trust', 'https://www.hwdt.org/news/scotlands-cetaceans']] },
  { id: 'common-dolphins-hebrides', c: 'scotland', g: 'dolphins', a: 'Common dolphins', w: 'The Hebrides, often from shore', t: ['dolphins', 'common-dolphin', 'scotland'], say: 'most from April to October', on: '000111111100', when: 'Most from April to October', see: 'Fast, leaping groups with a tan hourglass on the side.', stay: 'sc-dolphin', src: [['Hebridean Whale and Dolphin Trust atlas', 'https://static1.squarespace.com/static/595bcd2e86e6c029dc28ac1d/t/641c5cd3eb3aa1122201b0dd/1679580397423/HWDT+Hebridean+Marine+Mammal+Atlas%2C+Part+1.pdf']] },
  { id: 'gray-seals-scotland', c: 'scotland', g: 'seals', a: 'Gray seals and pups', w: 'Around the coast', a2: ['s-sc'], say: 'gray seals from October to December', on: '000000000111', when: 'October to December', see: 'Harbor seals have theirs in June and July. <a href="' + ADV + '">If a pup looks alone</a>, leave it where it is.', stay: 'uk-seal', src: [['Scottish SPCA, seals', 'https://www.scottishspca.org/advice/seal/']] },
  { id: 'minke-whales-ni', c: 'ni', g: 'whales', a: 'Minke whales', w: 'Ramore Head, Black Head and St. John\'s Point', t: ['whales', 'minke-whale', 'ni'], say: 'Spring and summer. Try Ramore Head, Black Head or St. John\'s Point.', on: '001111110000', when: 'Spring and summer', see: 'Three headlands to watch from.', stay: 'ni-whale', src: [['Ulster Wildlife', 'https://www.ulsterwildlife.org/sites/default/files/2019-08/111085%20Ulster%20Wildlife%20-%20Ocean%20Giants.pdf']] },
  { id: 'bottlenose-dolphins-ni', c: 'ni', g: 'dolphins', a: 'Bottlenose dolphins', w: 'The north and northeast coast', t: ['dolphins', 'bottlenose-dolphin', 'ni'], say: 'All year, mostly off the north and northeast.', on: '111111111111', when: 'All year', see: 'Harbor porpoises live here all year too, off every coast.', stay: 'ni-whale', src: [['Ulster Wildlife', 'https://www.ulsterwildlife.org/sites/default/files/2019-08/111085%20Ulster%20Wildlife%20-%20Ocean%20Giants.pdf']] },
  { id: 'harbor-seals-ni', c: 'ni', g: 'seals', a: 'Harbor seals and pups', w: 'Around the coast', a2: ['s-ni'], say: 'Harbor seals have pups around May and June.', on: '000011000000', when: 'May and June', see: 'Called common seals here. <a href="' + ADV + '">If a pup looks alone</a>, leave it where it is.', stay: 'ni-seal', src: [['Northern Ireland, seals', 'https://www.daera-ni.gov.uk/articles/seals']] },
  { id: 'humpback-whales-ireland', c: 'ireland', g: 'whales', a: 'Humpback whales', w: 'West Kerry and Donegal Bay', p: ['humpback-whale', 'watching', 'Ireland'], see: 'West Kerry is a good area in summer.', url: HUMP, stay: 'ie-whale', src: [['Irish Whale and Dolphin Group', 'https://iwdg.ie/humpback-whale/']] },
  { id: 'common-dolphins-ireland', c: 'ireland', g: 'dolphins', a: 'Common dolphins', w: 'The south coast', t: ['dolphins', 'common-dolphin', 'ireland'], say: 'All year. The south coast is the best place.', on: '111111111111', when: 'All year', see: 'They leap, and ride the waves of boats.', stay: 'ie-whale', src: [['Irish Whale and Dolphin Group', 'https://iwdg.ie/common-dolphin/']] },
  { id: 'bottlenose-dolphins-shannon', c: 'ireland', g: 'dolphins', a: 'Bottlenose dolphins', w: 'Shannon Estuary', t: ['dolphins', 'bottlenose-dolphin', 'ireland'], say: 'All year. About 140 live in the Shannon Estuary.', on: '111111111111', when: 'All year', see: 'About 140 live here.', stay: 'ie-whale', src: [['Irish Whale and Dolphin Group', 'https://iwdg.ie/bottlenose-dolphin/']] },
  { id: 'rissos-dolphins-ireland', c: 'ireland', g: 'dolphins', a: 'Risso\'s dolphins', w: 'The Saltees, Cork and the Blaskets', t: ['dolphins', 'rissos-dolphin', 'ireland'], say: 'Close in, in summer: the Saltees, Cork and the Blaskets.', on: '000001110000', when: 'Summer', see: 'They come close to land then.', stay: 'ie-whale', src: [['Irish Whale and Dolphin Group', 'https://iwdg.ie/rissos-dolphin/']] },
  { id: 'gray-seals-ireland', c: 'ireland', g: 'seals', a: 'Gray seals and pups', w: 'Around the coast', a2: ['s-ie'], say: 'Gray seals breed from September to December, and their pups are white.', on: '000000001111', when: 'September to December', see: '<a href="' + ADV + '">If a pup looks alone</a>, leave it where it is.', stay: 'ie-seal', src: [['Louth County Council', 'https://www.louthcoco.ie/louth_county_council/public-news/louth-county-council-issue-warning-over-seal-disturbances/']] },
  { id: 'leatherbacks-britain', c: 'england wales scotland ni ireland', g: 'turtles', a: 'Leatherback turtles', w: 'West-facing coasts and the Irish Sea', p: ['leatherback-sea-turtle', 'britain', 'Seen alive'], on: '000012222210', on2: '000011111110', when: 'May to November. Mainly June to October', rare: 1, see: 'The largest turtle on Earth, following the jellyfish.', url: '/sea-turtles/leatherback-sea-turtle/', stay: 'uk-turtle', src: [['The leatherback profile', '/sea-turtles/leatherback-sea-turtle/#britain']] },

  { id: 'humpback-whales-nsw', c: 'au-nsw', g: 'whales', a: 'Humpback whales', w: 'New South Wales, from headlands', p: ['humpback-whale', 'watching', 'New South Wales'], see: 'North past the headlands first, then south from August.', url: HUMP, stay: 'nsw-whale', src: [['New South Wales National Parks', 'https://www.nationalparks.nsw.gov.au/get-inspired/stories/whale-migration-the-facts']] },
  { id: 'humpback-whales-hervey-bay', c: 'au-qld', g: 'whales', a: 'Humpback whales', w: 'Hervey Bay, by boat', p: ['humpback-whale', 'watching', 'Hervey Bay, Queensland'], see: 'About a quarter of the southbound whales turn into the bay.', url: HUMP, stay: 'qld-whale', src: [['Queensland Government', 'https://www.qld.gov.au/environment/plants-animals/animals/discovering-wildlife/marine-wildlife/whale-watching']] },
  { id: 'loggerheads-mon-repos', c: 'au-qld', g: 'turtles', a: 'Loggerhead turtles', w: 'Mon Repos, at night with a ranger', r: ['au-qs', 'loggerhead'], see: 'Nesting is best from November to January, and hatchlings from mid-January to late March.', url: '/sea-turtles/loggerhead-sea-turtle/', stay: 'qld-turtle', src: [['Queensland Government, Mon Repos tours', 'https://statements.qld.gov.au/statements/103445']] },
  { id: 'green-turtles-heron', c: 'au-qld', g: 'turtles', a: 'Green turtles', w: 'Heron and Lady Elliot Islands', p: ['green-sea-turtle', 'year', 'Heron and Lady Elliot Islands'], see: 'Nesting after dark, on the southern Great Barrier Reef.', url: '/sea-turtles/green-sea-turtle/', stay: 'qld-turtle', src: [['Australian recovery plan (2017)', 'https://www.legislation.gov.au/F2017L00641/asmade/2017-06-02/text/original/word']] },
  { id: 'dwarf-minke-whales', c: 'au-qld', g: 'whales', a: 'Dwarf minke whales', w: 'Great Barrier Reef, by boat', t: ['whales', 'minke-whale', 'au'], say: 'The dwarf form, in winter on the Great Barrier Reef.', on: '000001110000', when: 'Winter, June to August', see: 'A small form of the common minke.', stay: 'qld-whale', src: [['Queensland Government', 'https://www.qld.gov.au/environment/plants-animals/animals/discovering-wildlife/watching-wildlife/watching-marine-mammals/marine-mammals-you-might-see']] },
  { id: 'southern-right-whales', c: 'au-vic', g: 'whales', a: 'Southern right whales', w: 'Logans Beach, Warrnambool, from a platform', on: '000011111100', when: 'May to October. At Logans Beach, June to September', see: 'Mothers raise calves here, often within 110 yards (100 m) of the sand.', stay: 'vic-whale', src: [['Victorian Government', 'https://www.vic.gov.au/whale-season-ahead-boat-care'], ['Visit Great Ocean Road', 'https://visitgreatoceanroad.org.au/?p=37088']] },
  { id: 'blue-whales-bonney', c: 'au-vic', g: 'whales', a: 'Blue whales', w: 'Off Portland', p: ['blue-whale', 'where', 'Southern Australia: the Bonney Upwelling, off Portland in Victoria'], on: '121110000011', when: 'November to May. Most in February', see: 'They feed on krill where cold water wells up offshore.', url: BLUE, stay: 'vic-whale', src: [['The blue whale profile', BLUE + '#watching']] },
  { id: 'flatbacks-port-hedland', c: 'au-wa', g: 'turtles', a: 'Flatback turtles', w: 'Port Hedland, at night', r: ['au-wa', 'flatback'], see: 'They nest on the town\'s own beaches, mostly from November to January.', url: '/sea-turtles/flatback-sea-turtle/', stay: 'wa-turtle', src: [['Town of Port Hedland', 'https://porthedland.wa.gov.au/planning-building-and-environment/environment/flatback-turtle-season.aspx']] },
  { id: 'green-turtles-ningaloo', c: 'au-wa', g: 'turtles', a: 'Green turtles', w: 'Ningaloo and the northwest, at night', r: ['au-wa', 'green'], see: 'Loggerheads and hawksbills nest on this coast as well.', url: '/sea-turtles/green-sea-turtle/', stay: 'wa-turtle', src: [['Australian recovery plan (2017)', 'https://www.legislation.gov.au/F2017L00641/asmade/2017-06-02/text/original/word']] },
  { id: 'flatbacks-darwin', c: 'au-nt', g: 'turtles', a: 'Flatback turtles', w: 'Bare Sand Island, by boat from Darwin', p: ['flatback-sea-turtle', 'year', 'Bare Sand Island'], see: 'Most from June to August. Trips run on set dates in the season. The operator lists no more for 2026, so check its 2027 dates.', url: '/sea-turtles/flatback-sea-turtle/', stay: 'wa-turtle', src: [['Sea Darwin, turtle trips', 'https://seadarwin.rezdy.com/158305/turtle-tracks'], ['The flatback profile', '/sea-turtles/flatback-sea-turtle/#see']] },
];

export default () => {
  const fail = (m) => { throw new Error(`seasons: ${m}`); };
  const show = JSON.parse(read('./animalDisplays.json')), advice = JSON.parse(read('./rescueAdvice.json')), guide = JSON.parse(read('./seenGuide.json'));
  // The words of a link to a profile name the animal, so they make sense read on their own.
  const pages = [...JSON.parse(read('./species.json')).map((s) => [`/marine-mammals/${s.slug}/`, s.name]), ...JSON.parse(read('./turtles.json')).map((s) => [`/sea-turtles/${s.slug}/`, s.name])];
  const named = (url) => (url === '/sea-turtles/' ? 'All seven sea turtles' : `${(pages.find((x) => x[0] === url) || fail(`no page ${url}`))[1]} profile`);
  const nest = turtleGuides().nesting.regions, pickers = { seals, dolphins, whales };
  const flat = (t) => t.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
  const twice = (on) => on.replace(/./g, '$&$&');
  // "Mid-July through August": the first half of July is not yet the season.
  const halves = (on, months) => {
    const h = [...twice(on)], q = '(mid-|late |early )?';
    const m = months.match(new RegExp(`${q}(${MONTHS.join('|')})(?: (\\d+))?,? (?:to|through) (?:the end of )?${q}(${MONTHS.join('|')})(?: (\\d+))?`, 'i'));
    if (!m) return h.join('');
    const at = (n) => MONTHS.findIndex((x) => x.toLowerCase() === n.toLowerCase()), s = at(m[2]), e = at(m[5]);
    if (on[s] === '0' || on[e] === '0') fail(`"${months}" does not fit ${on}`);
    if ((/mid|late/i.test(m[1] || '') || m[3] >= 15) && on[(s + 11) % 12] === '0') h[s * 2] = '0';
    if ((/mid|early/i.test(m[4] || '') || (m[6] && m[6] <= 16)) && on[(e + 1) % 12] === '0') h[e * 2 + 1] = '0';
    return h.join('');
  };
  const spans = (on) => {
    if (!on.includes('0')) return 'All year';
    const s = [...on].findIndex((x, i) => x !== '0' && on[(i + 11) % 12] === '0'); let e = s; while (on[(e + 1) % 12] !== '0') e = (e + 1) % 12;
    const best = [...on].map((x, i) => (x === '2' ? MONTHS[i] : '')).filter(Boolean);
    return `${MONTHS[s]} to ${MONTHS[e]}${best.length ? `. Most from ${best[0]} to ${best.at(-1)}` : ''}`;
  };
  const coasts = COASTS.map(([name, items]) => ({ name, items: items.map(([id, n]) => ({ id, name: n })) })), all = coasts.flatMap((c) => c.items);
  const items = ROWS.map((r) => {
    let on = r.on, when = r.when, from = null;
    const says = (text, where) => { if (!r.say || !flat(text || '').includes(r.say)) fail(`${r.id}: ${where} no longer says "${r.say}"`); };
    if (r.p) {
      const [slug, list, place] = r.p, row = (show[slug]?.[list] || []).find((x) => x.place === place) || fail(`${r.id}: ${slug} has no "${place}"`);
      if (row.on && r.on2 && row.on !== r.on2) fail(`${r.id}: the profile now says ${row.on}`);
      if (row.on && r.on && !r.on2 && row.on !== r.on) fail(`${r.id}: ${r.on} is not the profile's ${row.on}`);
      on = r.on2 ? r.on : row.on || r.on || fail(`${r.id}: no months`); from = row.months;
      if (when && !row.on && !when.startsWith(row.months)) fail(`${r.id}: the profile says "${row.months}"`);
      when ||= row.months.replace(/, most /, '. Most '); on = halves(on, row.months.includes(' to ') || row.months.includes('through') ? row.months : when);
    }
    if (r.r) {
      const reg = nest.find((x) => x.id === r.r[0]) || fail(`${r.id}: no region ${r.r[0]}`);
      const rows = r.r.slice(1).map((k) => reg.nests.find((n) => n.id === k) || fail(`${r.id}: ${r.r[0]} has no ${k}`));
      const max = [...rows[0].on].map((_, i) => String(Math.max(...rows.map((n) => +n.on[i])))).join('');
      when ||= rows.length === 1 ? rows[0].months.replace(', most ', '. Most ') : spans(max); on = rows.length === 1 ? halves(max, rows[0].months) : twice(max);
    }
    if (r.t) { const a = pickers[r.t[0]].animals.find((x) => x.id === r.t[1]); says(a?.notes?.[r.t[2]], r.t.join(' ')); }
    if (r.a2) says(JSON.stringify(advice[r.a2[0]].more), r.a2[0]);
    if (r.s) says(read(`../_includes/species-${r.s[0]}.njk`), r.s[0]);
    if (r.gd) says(guide.animals[r.gd[1]].local[r.gd[0]], 'the seen guide');
    if (on?.length === 12) on = twice(on);
    // Where a source gives a season and not months, the months it is counted as are printed beside it.
    when = when.replace(/^(Summer|Spring and summer|Fall and winter|Fall|Spring through fall)$/, (x) => `${x} (${{ Summer: 'June to August', 'Spring and summer': 'March to August', 'Fall and winter': 'September to February', Fall: 'September to November', 'Spring through fall': 'March to November' }[x]})`);
    if (!/^[012]{24}$/.test(on || '') || !when) fail(`${r.id}: months`);
    const strip = MONTHS.map((_, i) => String(Math.max(+on[i * 2], +on[i * 2 + 1]))).join('');
    const c = r.c.split(' '), stay = STAY[r.stay] || fail(`${r.id}: no distance ${r.stay}`);
    for (const x of c) if (!all.some((y) => y.id === x)) fail(`${r.id}: no coast ${x}`);
    if (!GROUPS.some((x) => x[0] === r.g)) fail(`${r.id}: no group ${r.g}`);
    const where = flat(r.see);
    return { id: r.id, coasts: c, group: r.g, animal: r.a, where: r.w, on, strip, when, rare: !!r.rare, see: r.see, plain: where, url: r.url || '', link: r.url ? named(r.url) : '', stay, src: r.src, from };
  });
  for (const k of Object.keys(STAY)) if (!ROWS.some((r) => r.stay === k)) fail(`nothing uses the distance ${k}`);
  for (const x of all) if (!items.some((i) => i.coasts.includes(x.id))) fail(`no season for ${x.id}`);
  if (new Set(items.map((i) => i.id)).size !== items.length) fail('two rows with one id');
  return { months: MONTHS, coasts, groups: GROUPS.map(([id, name]) => ({ id, name })), items, count: items.length };
};
