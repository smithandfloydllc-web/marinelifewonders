// Which sea turtles nest where, and when. Used by the types page (the finder) and the identifier (tracks and hatchlings).
// A row with "from" takes its months from that place on the turtle's own profile (animalDisplays.json), so the two pages
// cannot disagree. Any other row has its own months ("on": twelve characters, January to December, 0 no, 1 laying,
// 2 most nests) and its own source in the region's src. A row whose months no source gives says so ("on": null).
// basis: said beside the months when they are not simply the months of laying (a patrol, an official season, a closure).
// rare: a count or a word in the source shows that few nest there. The page says "few".
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const RESCUE = '/conservation/stranded-or-nesting-sea-turtle/';
const S = {
  fwc: ['Florida wildlife agency', 'https://myfwc.com/news/all-news/sea-turtles-0326/'],
  cana: ['Canaveral National Seashore', 'https://www.nps.gov/cana/learn/nature/sea-turtle-monitoring.htm'],
  uf: ['University of Florida guide', 'https://repository.library.noaa.gov/view/noaa/48202/noaa_48202_DS1.pdf'],
  guis: ['Gulf Islands National Seashore', 'https://nps.gov/guis/learn/nature/seaturtle-reproduction.htm'],
  mexico: ['guide to the sea turtles of Mexico (Spanish)', 'https://defenders.org/sites/default/files/publications/sea-turtles-of-mexico-id-guide.pdf'],
  crica: ['Costa Rica Tourism Board', 'https://www.visitcostarica.com/sites/default/files/legacy/pdf/Turtles%20infographic.pdf'],
  aus: ['Australian recovery plan (2017)', 'https://www.legislation.gov.au/F2017L00641/asmade/2017-06-02/text/original/word'],
  kenya: ['nesting at Watamu, 20 years (Oryx)', 'https://www.cambridge.org/core/journals/oryx/article/two-decades-of-communitybased-conservation-yield-valuable-insights-into-marine-turtle-nesting-ecology/346CC5B5FFAFDFE65383F72CC16ECDE9'],
  brazil: ['Brazil\'s sea turtle manual (ICMBio, Portuguese)', 'https://www.gov.br/icmbio/pt-br/assuntos/centros-de-pesquisa/tartarugas-marinhas-e-biodiversidade-marinha-do-leste/Arquivos%20do%20Site/pdfs/ManualdeConservaodasTARTARUGASMARINHAS_VersoFinal_07.06.2023.pdf'],
  med: ['review of Mediterranean turtles (Casale and others, 2018)', 'https://www.int-res.com/articles/esr2018/36/n036p229.pdf'],
  noaa: ['NOAA Fisheries, sea turtle framework (2022)', 'https://media.fisheries.noaa.gov/2022-09/Sea-Turtle-Framework.pdf'],
  hawk: ['US hawksbill recovery plan (1993)', 'https://ecos.fws.gov/docs/recovery_plan/931110.pdf'],
  sea: ['SWOT Report, sea turtles of Southeast Asia (2024)', 'https://www.seaturtlestatus.org/articles/2024/2/14/sea-turtles-of-southeast-asia'],
  nwwt: ['North Wales Wildlife Trust', 'https://www.northwaleswildlifetrust.org.uk/blog/living-seas/our-turtle-visitors'],
  uk25: ['British and Irish turtle report, 2025', 'https://strandings.com/wp-content/uploads/simple-file-list/2025-Turtle-Annual-Strandings-Report.pdf'],
  ukgov: ['UK Government, marine reptiles (2022)', 'https://assets.publishing.service.gov.uk/media/623357f28fa8f504a6d54c7a/Appendix_1a_6_-_Marine_reptiles.pdf'],
};
const mexicoWatch = 'Go on foot with a guide, in a small group, and keep 30 feet (9 m) back until she is laying. No lights and no flash.';

const groups = [
  { name: 'United States', regions: [
    { id: 'us-fl-e', name: 'Florida, Atlantic coast', sea: 'us-e', nests: [
      { k: 'loggerhead', from: 'Florida' }, { k: 'green', from: 'Florida' }, { k: 'leatherback', from: 'Florida, Atlantic coast' }, { k: 'hawksbill', from: 'Florida', rare: 1 }, { k: 'kemps', from: 'Florida', rare: 1 }],
      watch: 'Join a permitted night walk in June or July. On your own, stay 50 feet (15 m) back and use no light. <a href="/sea-turtles/loggerhead-sea-turtle/">How the walks work</a>.', src: [S.fwc, S.cana] },
    { id: 'us-fl-w', name: 'Florida, Gulf coast', sea: 'us-e', nests: [
      { k: 'loggerhead', from: 'Florida' }, { k: 'green', from: 'Florida', rare: 1 }],
      watch: 'Stay 50 feet (15 m) back and use no light.', note: 'About 99% of Florida\'s green turtle nests are on the Atlantic side.', src: [S.fwc, S.uf] },
    { id: 'us-gulf', name: 'Florida Panhandle and Mississippi', sea: 'us-e', nests: [{ k: 'loggerhead', on: '000011111000', months: 'About May to September' }], src: [S.guis] },
    { id: 'us-al', name: 'Alabama', sea: 'us-e', nests: [
      { k: 'loggerhead', on: '000011111100', months: 'May to October', basis: 'May include hatching' }, { k: 'kemps', on: '000011111100', months: 'May to October', rare: 1, basis: 'May include hatching' }, { k: 'green', on: '000011111100', months: 'May to October', rare: 1, basis: 'May include hatching' }],
      note: 'Of 89 nests counted by August 2026, 85 were loggerheads\'. Seen a nesting or hurt turtle? <a href="' + RESCUE + '">Who to call</a>.', src: [['Orange Beach news, on the state\'s nest patrol (2026)', 'https://www.obawebsite.com/share-the-beach-confirms-89-sea-turtle-nests-on-alabama-shores-so-far-in-2026']] },
    { id: 'us-se', name: 'Georgia and the Carolinas', sea: 'us-e', nests: [
      { k: 'loggerhead', on: '000011110000', months: 'May to August' }, { k: 'green', on: '000011111100', months: 'May to October', rare: 1, basis: 'For the whole mainland US' }, { k: 'kemps', on: '000111100000', months: 'April to mid-July', rare: 1, basis: 'For the whole mainland US' }, { k: 'leatherback', on: '011111100000', months: 'February to July', rare: 1, basis: 'For the whole mainland US' }],
      src: [S.noaa, ['South Carolina', 'https://www.dnr.sc.gov/news/2025/Apr/apr29-seaturtle.php'], ['North Carolina', 'https://www.ncwildlife.gov/help-protect-sea-turtles/open'], ['Cumberland Island, Georgia', 'https://www.nps.gov/cuis/learn/nature/sea-turtles.htm']] },
    { id: 'us-tx', name: 'Texas', sea: 'us-e', nests: [
      { k: 'kemps', from: 'Texas', day: 1 }, { k: 'green', on: '000001111000', months: 'June to September', rare: 1, basis: 'For the whole US' }, { k: 'loggerhead', on: '000111111000', months: 'April to September', rare: 1, basis: 'For the whole US' }],
      watch: 'Padre Island National Seashore lets the public watch some hatchling releases. <a href="/sea-turtles/kemps-ridley-sea-turtle/">When, and who to call</a>.',
      src: [['Padre Island, green turtle', 'https://www.nps.gov/pais/learn/nature/green.htm'], ['Padre Island, loggerhead', 'https://www.nps.gov/pais/learn/nature/loggerhead.htm']] },
    { id: 'us-ca', name: 'California', sea: 'pac-e', nests: [{ k: 'olive', on: null, rare: 1 }],
      note: 'Three olive ridley nests in 2026 were the first ever recorded on the US West Coast. <a href="/sea-turtles/olive-ridley-sea-turtle/">What became of them</a>.', src: [] },
    { id: 'us-hi', name: 'Hawaii', sea: 'hawaii', nests: [
      { k: 'green', on: '000111111100', months: 'Late April to late October' }, { k: 'hawksbill', from: 'Hawaii', rare: 1 }],
      watch: 'Keep 10 feet (3 m) from a turtle resting on the sand, and at least 150 feet (46 m) from a nesting female.', src: [['Hawaii wildlife agency', 'https://dlnr.hawaii.gov/dar/species/sea-turtles/']] },
    { id: 'us-pr', name: 'Puerto Rico', sea: 'carib', nests: [
      { k: 'leatherback', on: '001111100000', months: 'March to July' }, { k: 'hawksbill', on: '000111122200', months: 'April to October, most from August to October' }, { k: 'green', on: '000001111100', months: 'June to October' }],
      note: 'The hawksbill\'s busiest months are from Mona Island, its main beach here.', src: [S.noaa, S.hawk] },
    { id: 'us-vi', name: 'US Virgin Islands', sea: 'carib', nests: [
      { k: 'leatherback', from: 'Sandy Point, St. Croix' }, { k: 'hawksbill', on: '000111222200', months: 'April to October, most from July to October' }, { k: 'green', on: '000000222200', months: 'Most from July to October' }, { k: 'loggerhead', on: '000000110000', months: 'July and August', rare: 1 }],
      watch: 'Sandy Point, the main leatherback beach, is closed to visitors from about mid-April to August.', note: 'The hawksbill\'s busiest months, and the loggerheads, are from Buck Island. A few green turtles nest outside the months shown.', src: [S.noaa, S.hawk, ['Buck Island Reef National Monument', 'https://nps.gov/buis/learn/nature/animals.htm']] },
  ] },
  { name: 'Mexico', regions: [
    { id: 'mx-e', name: 'Cancún, Tulum and the Yucatán', sea: 'carib', nests: [
      { k: 'green', on: '000011111100', months: 'May to October' }, { k: 'loggerhead', on: '000011111000', months: 'May to September' }, { k: 'hawksbill', from: 'Yucatán Peninsula' }], watch: mexicoWatch, src: [S.mexico] },
    { id: 'mx-gulf', name: 'Tamaulipas, Gulf coast', sea: 'us-e', nests: [{ k: 'kemps', from: 'Tamaulipas', day: 1 }], src: [] },
    { id: 'mx-w', name: 'Los Cabos, Puerto Vallarta and Oaxaca', sea: 'pac-e', nests: [
      { k: 'olive', on: '111111222211', months: 'All year, most from July to October' }, { k: 'green', on: '100000011111', months: 'August to January' }, { k: 'leatherback', on: '111100000111', months: 'October to April' }],
      watch: mexicoWatch, note: 'The green turtles here are the small, dark ones known as black turtles.', src: [S.mexico] },
  ] },
  { name: 'Central America and the Caribbean', regions: [
    { id: 'cr-e', name: 'Costa Rica, Caribbean coast', sea: 'carib', nests: [
      { k: 'green', from: 'Tortuguero' }, { k: 'leatherback', on: '011111110000', months: 'February to August' }, { k: 'hawksbill', on: '000011111110', months: 'May to November' }, { k: 'loggerhead', on: '000011110000', months: 'May to August' }],
      watch: 'At Tortuguero you must go with an authorized guide.', src: [S.crica] },
    { id: 'cr-w', name: 'Costa Rica, Pacific coast', sea: 'pac-e', nests: [
      { k: 'olive', from: 'Ostional' }, { k: 'green', on: '211000011122', months: 'August to March, most from November to January' }, { k: 'leatherback', on: '111000001111', months: 'September to March' }, { k: 'hawksbill', on: '100011111111', months: 'May to January' }],
      watch: 'At Ostional and Playa Grande, go with a local guide.', src: [S.crica, ['green turtles at San José Island', 'https://repository.library.noaa.gov/view/noaa/69460/noaa_69460_DS1.pdf']] },
    { id: 'nica', name: 'Nicaragua and Panama, Pacific coast', sea: 'pac-e', nests: [
      { k: 'olive', from: 'La Flor and Chacocente', at: 'Nicaragua' }, { k: 'olive', from: 'La Marinera and Isla Cañas', at: 'Panama' }, { k: 'hawksbill', from: 'Nicaragua and El Salvador', at: 'Nicaragua and El Salvador' }], src: [] },
    { id: 'bb', name: 'Barbados', sea: 'carib', nests: [
      { k: 'hawksbill', on: '000111111110', months: 'April to November' }, { k: 'leatherback', on: '011111100000', months: 'February to July' }], src: [['Visit Barbados', 'https://www.visitbarbados.org/the-barbados-sea-turtle']] },
    { id: 'tt', name: 'Trinidad', sea: 'carib', nests: [{ k: 'leatherback', from: 'Matura, Fishing Pond and Grande Riviere', basis: 'The government\'s official season' }],
      watch: 'You need a government permit to enter the three main beaches in the season.', src: [['Trinidad and Tobago Government', 'https://agriculture.gov.tt/media-releases/announcement-of-sea-turtle-nesting-season/']] },
    { id: 'ag', name: 'Antigua', sea: 'carib', nests: [{ k: 'hawksbill', from: 'Jumby Bay, Antigua', basis: 'The months the beach is patrolled' }], src: [] },
    { id: 'bq', name: 'Bonaire', sea: 'carib', nests: [
      { k: 'hawksbill', on: '000011111111', months: 'May to December', basis: 'The island\'s official season' }, { k: 'loggerhead', on: '000011111111', months: 'May to December', basis: 'The island\'s official season' }, { k: 'green', on: '000011111111', months: 'May to December', basis: 'The island\'s official season' }], note: 'One season is given for all three, with about 100 nests a year.', src: [['Nature Today', 'https://www.naturetoday.com/nl/en/nature-reports/message/?msg=25384']] },
  ] },
  { name: 'Europe and the Mediterranean', regions: [
    { id: 'uk-ie', name: 'Britain and Ireland', sea: 'europe', nests: [], nobody: 'No sea turtle nests on UK beaches, and Ireland\'s records are of turtles at sea or washed ashore. Six species have turned up. These are all the records for both countries from 1748 to the end of 2025; another 401 turtles were never identified.',
      visitors: [['leatherback', '2,197', 'A summer visitor, mainly from June to October'], ['loggerhead', '347', 'Young ones, mostly from November to March'], ['kemps', '96', 'Young ones, from October to February'], ['green', '17', ''], ['hawksbill', '1', 'Off Cork Harbour, 1983'], ['olive', '1', 'Anglesey, 2016']],
      note: `Found one on a beach? Do not put it back in the sea. <a href="${RESCUE}">Who to call in each country</a>.`, src: [S.nwwt, S.uk25, S.ukgov] },
    { id: 'gr', name: 'Greece', sea: 'med', nests: [{ k: 'loggerhead', from: 'Zakynthos' }],
      watch: 'The nesting beaches of Zakynthos close from sunset to 7 a.m., and Sekania is closed at all hours.', src: [['ARCHELON, Zakynthos', 'https://archelon.gr/en/project-areas/zakynthos-laganas-bay']] },
    { id: 'cy-tr', name: 'Cyprus and Turkey', sea: 'med', nests: [{ k: 'loggerhead', on: '000012210000', months: 'May to August, most in June and July' }, { k: 'green', from: 'Cyprus and Turkey' }],
      watch: 'At Lara and Toxeftra in Cyprus, nobody may stay from an hour before sunset, from June through September.', src: [S.med, ['Cyprus Mail, on the fisheries department\'s rules', 'https://cyprus-mail.com/2025/05/16/sea-turtles-nesting-public-urged-to-be-considerate']] },
    { id: 'it', name: 'Italy', sea: 'med', nests: [{ k: 'loggerhead', on: '000011210000', months: 'Late May to mid-August, most in mid-July' }], note: 'Dates from Sicily.', src: [['nests in Sicily (2022)', 'https://europepmc.org/article/PMC/PMC9101241']] },
    { id: 'es', name: 'Spain, Mediterranean coast', sea: 'med', nests: [{ k: 'loggerhead', on: '000011111000', months: 'Mid-May to mid-September', rare: 1 }], watch: 'If you see a turtle, a track or a nest, call 112.', src: [['Spanish Government (Spanish)', 'https://www.miteco.gob.es/content/dam/miteco/es/biodiversidad/temas/biodiversidad-marina/especies/protocolo-anidacion-tortugas-marinas-2024.pdf']] },
    { id: 'tn', name: 'Tunisia', sea: 'med', nests: [{ k: 'loggerhead', on: '000001110000', months: 'June to August' }], note: 'Dates from the Kuriat Islands.', src: [['SPA/RAC, Kuriat', 'https://www.rac-spa.org/sites/default/files/doc_kuriat/poster_turtle_eng.pdf']] },
  ] },
  { name: 'Africa, the Atlantic islands and Brazil', regions: [
    { id: 'cv', name: 'Cape Verde', sea: 'atl-s', nests: [{ k: 'loggerhead', from: 'Maio Island' }], watch: 'Go only with a certified guide.', src: [['Project Biodiversity', 'https://www.projectbiodiversity.org/cabo-verde-turtle-season']] },
    { id: 'asc', name: 'Ascension Island', sea: 'atl-s', nests: [{ k: 'green', from: 'Ascension Island' }], watch: 'Use only a red light, and no flash.', src: [['Ascension turtle guidelines', 'https://southatlanticnews.com/2024/12/28/ascension-island-turtle-guidelines/']] },
    { id: 'ga', name: 'Gabon', sea: 'atl-s', nests: [{ k: 'leatherback', from: 'Gabon' }, { k: 'olive', on: null }, { k: 'green', on: null }, { k: 'hawksbill', on: null }], src: [['Wildlife Conservation Society, Gabon', 'https://gabon.wcs.org/en-us/Wildlife/Marine-Turtles.aspx']] },
    { id: 'za', name: 'South Africa', sea: 'ind', nests: [{ k: 'loggerhead', from: 'Maputaland', basis: 'The nesting season, not the dates of laying' }, { k: 'leatherback', from: 'iSimangaliso Wetland Park', basis: 'The season of the beach patrols' }], src: [] },
    { id: 'ke', name: 'Kenya', sea: 'ind', nests: [{ k: 'green', on: '111222111111', months: 'All year, most from April to June' }, { k: 'olive', on: '022220000000', months: 'Most from February to May', rare: 1 }, { k: 'hawksbill', on: null, rare: 1 }], note: 'Dates from Watamu.', src: [S.kenya] },
    { id: 'sc', name: 'Seychelles', sea: 'ind', nests: [{ k: 'hawksbill', from: 'Cousin Island', day: 1 }, { k: 'green', on: '111222111111', months: 'All year, most from April to June' }], watch: 'Stay behind her and out of sight, and use no flash.', note: 'The green turtle\'s months are from Aldabra.',
      src: [['Nature Seychelles', 'https://natureseychelles.org/news/latest-news/hawksbill-turtles-essential-tips-and-need-to-know-for-the-nesting-season-in-seychelles/'], ['green turtles on Aldabra (2024)', 'https://www.int-res.com/articles/esr2024/55/n055p205.pdf']] },
    { id: 'br', name: 'Brazil, Bahia to Rio de Janeiro', sea: 'atl-s', nests: [{ k: 'loggerhead', from: 'Bahia and Espirito Santo' }, { k: 'olive', on: '111100001111', months: 'September to April', basis: 'One season for every turtle here' }, { k: 'hawksbill', on: '111100001111', months: 'September to April', basis: 'One season for every turtle here' }, { k: 'leatherback', on: '100000001122', months: 'September to January, most in November and December', rare: 1 }], src: [S.brazil] },
  ] },
  { name: 'Asia', regions: [
    { id: 'om', name: 'Oman', sea: 'ind', nests: [{ k: 'loggerhead', from: 'Masirah Island' }, { k: 'green', from: 'Ras al Hadd' }], src: [] },
    { id: 'in', name: 'India', sea: 'ind', nests: [{ k: 'olive', from: 'Gahirmatha and Rushikulya', at: 'Odisha' }, { k: 'olive', from: 'Velas', at: 'Maharashtra' }], watch: 'The great beaches of Odisha are closed to visitors. Velas holds a festival when the hatchlings leave.', src: [] },
    { id: 'lk', name: 'Sri Lanka', sea: 'ind', nests: [{ k: 'green', on: '122222111111', months: 'All year, most from February to June' }], note: 'Dates from Kosgoda.', src: [['green turtles at Kosgoda', 'https://dl.nsf.gov.lk/server/api/core/bitstreams/ba370e37-0ab3-4081-868b-89eb5deac883/content']] },
    { id: 'mv', name: 'Maldives', sea: 'ind', nests: [{ k: 'green', on: '111112221111', months: 'All year, most from June to August' }, { k: 'hawksbill', on: '111111111111', months: 'All year', rare: 1 }, { k: 'olive', on: '110000000001', months: 'December to February', rare: 1 }],
      note: 'Of 1,212 nests from 2018 to 2024, 1,086 were green turtles\'. All but one of the 14 olive ridley nests were laid in the months shown.', src: [['Between the Atolls: sea turtle nesting in the Maldives (2026)', 'https://europepmc.org/article/PMC/PMC12838077']] },
    { id: 'th', name: 'Thailand, Andaman coast', sea: 'ind', nests: [{ k: 'leatherback', on: '110000000111', months: 'October to February', rare: 1 }, { k: 'green', on: '001111100000', months: 'March to July', rare: 1 }, { k: 'olive', on: '110000000111', months: 'October to February', rare: 1 }], src: [S.sea] },
    { id: 'my', name: 'Malaysia, Redang Island', sea: 'pac-w', nests: [{ k: 'green', on: '000112221100', months: 'April to October, most from June to August' }, { k: 'hawksbill', on: null, rare: 1 }],
      note: 'The hawksbill\'s season is less clear, but mostly overlaps with the green turtle\'s.', src: [['The Star, quoting the turtle project on Redang (2025)', 'https://www.thestar.com.my/news/nation/2025/03/09/turtle-y-good-news-for-wildlife']] },
    { id: 'ph', name: 'Philippines, Turtle Islands', sea: 'pac-w', nests: [{ k: 'green', on: '111111112111', months: 'All year, most in September' }], src: [['Philippine government report (2024)', 'https://iosea-turtles.cms.int/sites/default/files/document/IOSEA_Turtles_NR_Philippines_2024_attachment_3.1.2-1.pdf']] },
    { id: 'id', name: 'Indonesia, Papua', sea: 'pac-w', nests: [{ k: 'leatherback', from: "Bird's Head Peninsula, Papua" }], src: [] },
    { id: 'jp', name: 'Japan', sea: 'pac-w', nests: [{ k: 'loggerhead', from: 'Japan' }], src: [] },
  ] },
  { name: 'Australia', regions: [
    { id: 'au-qs', name: 'Queensland, Bundaberg and Mon Repos', sea: 'aus', nests: [{ k: 'loggerhead', from: 'Southern Queensland' }, { k: 'flatback', on: '100000000122', months: 'October to January, most in late November and early December', rare: 1 }], watch: 'Rangers lead night tours at Mon Repos.', src: [S.aus] },
    { id: 'au-gbr', name: 'Great Barrier Reef, southern islands', sea: 'aus', nests: [{ k: 'green', from: 'Heron and Lady Elliot Islands' }, { k: 'flatback', on: '100000000122', months: 'October to January, most in late November and early December' }], src: [S.aus] },
    { id: 'au-qn', name: 'Great Barrier Reef, far north, and Cape York', sea: 'aus', nests: [{ k: 'green', on: '211000000112', months: 'October to March, most in late December and early January' }, { k: 'hawksbill', from: 'Milman Island, Great Barrier Reef' }, { k: 'olive', on: '001111121100', months: 'March to October, most in August' }], src: [S.aus] },
    { id: 'au-nt', name: 'Northern Territory', sea: 'aus', nests: [{ k: 'flatback', on: '111112221111', months: 'All year, most from June to August' }, { k: 'olive', on: '111222111111', months: 'All year, most from April to June' }, { k: 'green', on: '111112211111', months: 'All year, most in June and July' }, { k: 'hawksbill', on: '000011121110', months: 'May to November, most in August' }, { k: 'leatherback', on: '100000000001', months: 'December and January', rare: 1 }], watch: 'Boat trips from Darwin to Bare Sand Island run on set dates in the season. <a href="/sea-turtles/flatback-sea-turtle/">More on the flatback page</a>.', src: [S.aus] },
    { id: 'au-wa', name: 'Western Australia, Ningaloo to Broome', sea: 'aus', nests: [{ k: 'flatback', from: 'Port Hedland' }, { k: 'green', on: '221000000012', months: 'November to March, most from December to February' }, { k: 'loggerhead', on: '211000000011', months: 'November to March, most in January' }, { k: 'hawksbill', on: '211111111222', months: 'All year, most from October to January' }],
      watch: 'Stay 50 feet (15 m) back until she has found her spot, and use no light. <a href="/sea-turtles/flatback-sea-turtle/">The state\'s code, step by step</a>.', src: [S.aus, ['Western Australia\'s code', 'https://flatbacks.dbca.wa.gov.au/resources/code-of-conduct']] },
  ] },
];

export default ({ by, fail }) => {
  const ids = new Set();
  const built = groups.map((g) => ({ name: g.name, regions: g.regions.map((r) => {
    if (ids.has(r.id)) fail(`two nesting regions called ${r.id}`); ids.add(r.id);
    const profiles = [];
    const nests = r.nests.map((n) => {
      const k = by[n.k] || fail(`${r.id}: unknown turtle ${n.k}`);
      let row = { on: n.on, months: n.months };
      if (n.from) {
        const p = [...(k.show.nesting || []), ...(k.show.year || [])].find((x) => x.place === n.from) || fail(`${r.id}: the ${k.short} profile has no "${n.from}"`);
        row = { on: p.on, months: p.months };
        if (!profiles.some((x) => x[1] === k.url)) profiles.push([`${k.short} profile`, k.url]);
      }
      if (row.on && !/^[012]{12}$/.test(row.on)) fail(`${r.id} ${n.k}: months must be twelve of 0, 1 and 2`);
      return { id: n.k, short: k.short, url: k.url, on: row.on || '', months: row.on ? row.months : 'Months not known', rare: !!n.rare, day: !!n.day, at: n.at || '', basis: n.basis || '' };
    });
    if (!nests.length && !r.nobody) fail(`${r.id}: no turtles and no note`);
    const visitors = (r.visitors || []).map(([id, count, note]) => ({ id, short: by[id].short, url: by[id].url, count, note }));
    const src = [...r.src, ...profiles];
    if (!src.length && !r.note) fail(`${r.id}: no source`);
    if (!src.length) src.push([`${by[r.nests[0].k].short} profile`, by[r.nests[0].k].url]);
    return { ...r, nests, visitors, src };
  }) }));
  return { months: MONTHS, groups: built, regions: built.flatMap((g) => g.regions) };
};
