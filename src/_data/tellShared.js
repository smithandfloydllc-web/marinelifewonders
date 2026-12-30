// Coasts, notes and sources for the four animals that are on both the dolphin picker and the whale picker. There is one
// list, here, so the two pages cannot disagree: tell.js stops the build if tellDolphins.js or tellWhales.js gives any of
// them its own coasts, and if an animal is on both pages but not in this file.
// Coasts are written in the finest split either page uses. "coastMap" in each picker file turns them into its own.
const N = (slug) => [`NOAA Fisheries, ${slug.replace(/-/g, ' ')}`, `https://www.fisheries.noaa.gov/species/${slug}`];
const IW = (slug) => ['Irish Whale and Dolphin Group', `https://iwdg.ie/${slug}/`];
const atl = ['NOAA, field guide for the western North Atlantic (1976)', 'https://gutenberg.org/cache/epub/33527/pg33527-images.html'];
const west = ['NOAA, marine mammals of the US West Coast (2025)', 'https://www.fisheries.noaa.gov/s3//2025-05/marine-mammals-us-west-coast-2025.pdf'];
const hi = ['Cascadia Research, Hawaii', 'https://cascadiaresearch.org/hawaii/hawaiian-odontocete-species/'];
const bc = ['Fisheries and Oceans Canada, British Columbia', 'https://www.pac.dfo-mpo.gc.ca/fm-gp/mammals-mammiferes/docs/cetaceans-poster-affiche-cetaces-eng.html'];
const aus = ['New South Wales government review (2001)', 'https://www2.environment.nsw.gov.au/sites/default/files/2024-09/review-of-the-conservation-status-of-marine-mammal-species.pdf'];
const pilots = ['New Zealand Department of Conservation, pilot whales', 'https://www.doc.govt.nz/nature/native-animals/marine-mammals/dolphins/pilot-whales/'];

export default {
  orca: {
    places: 'us-ne us-se us-ca us-nw us-ak us-hi ca-atl ca-bc ca-arc scotland ni ireland au-n au-s nz',
    notes: { 'us-nw': 'Lime Kiln Point in Washington, and Depoe Bay and Newport in Oregon in mid-April.', 'us-hi': 'Seen very few times.', 'ca-atl': 'Uncommon. Strait of Belle Isle, summer and fall.', scotland: 'Shetland and Orkney above all.', ni: 'Not often.', 'au-n': 'Off Queensland, when humpbacks pass.', 'au-s': 'Mostly offshore, and near seal colonies.', nz: 'Many parts of the coast. About 150 to 200 live here.' },
    src: [N('killer-whale'), west, atl, hi, ['Oregon Department of Fish and Wildlife', 'https://myodfw.com/wildlife-viewing/species/whales-dolphins-and-porpoises'], ['Washington State Parks, Lime Kiln Point', 'https://parks.wa.gov/find-parks/state-parks/lime-kiln-point-state-park'], ['Canadian Parks and Wilderness Society, Newfoundland and Labrador (2026)', 'https://cpawsnl.org/wp-content/uploads/2026/01/MarineIDGuide-compressed.pdf'], ['Nova Scotia Museum', 'https://bac-lac.wayback.archive-it.org/web/20061124062607/http:/museum.gov.ns.ca/mnh/nature/nhns/t11/t11-12.pdf'], bc, ['Government of Canada, Nunavut', 'https://www.canada.ca/en/environment-climate-change/services/species-risk-education-centre/species-risk-nunavut-2021.html'], ['Wildlife Trusts', 'https://www.wildlifetrusts.org/wildlife-explorer/marine/marine-mammals-and-sea-turtles/orca'], ['Hebridean Whale and Dolphin Trust', 'https://www.hwdt.org/news/scotlands-cetaceans'], ['Ulster Wildlife', 'https://www.ulsterwildlife.org/sites/default/files/2019-08/111085%20Ulster%20Wildlife%20-%20Ocean%20Giants.pdf'], IW('killer-whale'), ['Queensland Government', 'https://www.qld.gov.au/environment/plants-animals/animals/discovering-wildlife/watching-wildlife/watching-marine-mammals/marine-mammals-you-might-see'], aus, ['New Zealand Department of Conservation (2019)', 'https://www.doc.govt.nz/globalassets/documents/conservation/native-animals/marine-mammals/marine-mammals-count.pdf']],
  },
  'long-finned-pilot-whale': {
    places: 'us-ne us-se ca-atl wales scotland ireland au-s nz',
    notes: { 'us-ne': 'Offshore, nearer land in summer and autumn.', 'us-se': 'Offshore.', 'ca-atl': 'Common off Newfoundland in summer.', wales: 'Rare.', scotland: 'Offshore, in deep water.', ireland: 'Offshore. Rare inshore.', 'au-s': 'Offshore.', nz: 'Offshore, though large groups strand here.' },
    src: [N('long-finned-pilot-whale'), atl, ['Newfoundland and Labrador government', 'https://www.gov.nl.ca/eccc/files/env-assessment-projects-y2010-1407-marine-mammals-seaturtles-mammals-sea-birds.pdf'], ['Natural Resources Wales atlas (2023)', 'https://cdn.cyfoethnaturiol.cymru/ytclzl3g/welsh-cetacean-and-seabird-atlas-2023-accessible.pdf'], ['Scottish Government', 'https://www.gov.scot/publications/uk-cetacean-conservation-strategy-technical-report/pages/6/'], ['Joint Nature Conservation Committee atlas (2003)', 'https://data.jncc.gov.uk/data/a5a51895-50a1-4cd8-8f9d-8e2512345adf/atlas-cetacean-distribution-web.pdf'], IW('long-finned-pilot-whale'), aus, pilots],
  },
  'short-finned-pilot-whale': {
    places: 'us-ne us-se us-ca us-nw us-ak us-hi ca-bc au-n au-s',
    notes: { 'us-ne': 'Offshore.', 'us-se': 'Offshore.', 'us-ca': 'Offshore, and far fewer than before the 1980s.', 'us-hi': 'Offshore, and the toothed whale seen most on surveys.', 'au-n': 'Offshore.', 'au-s': 'Offshore.' },
    src: [N('short-finned-pilot-whale'), atl, west, hi, bc, aus, pilots],
  },
  'false-killer-whale': {
    places: 'us-se us-ca us-nw us-ak us-hi ca-bc au-n au-s nz',
    notes: { 'us-se': 'Warm water, offshore.', 'us-ca': 'Mostly when the sea is warmer than usual.', 'us-nw': 'Mostly when the sea is warmer than usual.', 'us-hi': 'One group rarely goes more than 45 miles (70 km) out.', 'ca-bc': 'Mostly when the sea is warmer than usual.', 'au-n': 'Offshore.', 'au-s': 'Offshore.' },
    src: [N('false-killer-whale'), atl, west, hi, bc, aus, ['New Zealand Department of Conservation, whale cards', 'https://www.doc.govt.nz/globalassets/documents/conservation/native-animals/marine-mammals/whale-id-flip-cards-web.pdf']],
  },
};
