// The rarest animals, drawn one by one. Counts, dates and sources were read on December 29, 2026 (RESEARCH-NOTES.md, batch 6).
// low: drawn in full. high: drawn pale from low to high, because there may be that many. No range in the source: low only.
import dolphins from '../_data/dolphinShapes.js';
import whales from '../_data/whaleShapes.js';

const coral = { box: [0, 0, 40, 40], svg: '<path d="M1,40 C0,36 3,34 5,34 L5,18 C5,14.5 10,14.5 10,18 L10,30 L13,30 L13,6 C13,1.5 19,1.5 19,6 L19,28 L22,28 L22,12 C22,8 27.4,8 27.4,12 L27.4,31 L30,31 L30,21 C30,17.6 35,17.6 35,21 L35,34 C38,34 40,36 39,40 Z" fill="#8a5a2b"/>' };
// A right whale small enough to draw 393 times: the outline only.
const plain = (s) => ({ box: s.box, svg: (s.svg.match(/<path class="ws-b" d="[^"]+"/) || [''])[0].replace(' class="ws-b"', ' fill="#27313a"') + '/>' });
export const ART = { vaquita: dolphins.vaquita, orca: dolphins['orca-male'], coral, right: plain(whales['right-whale']), sei: whales['sei-whale'], maui: dolphins['hectors-dolphin'] };

export const vaquita = { id: 'vaquita', art: 'vaquita', w: 58, low: 7, high: 10, unit: 'vaquitas' };
export const rare = [
  { name: 'West Coast Community orcas', art: 'orca', w: 60, low: 2, unit: 'orcas', count: '2 known', when: '2025', where: 'West of Scotland and Ireland', statusLabel: 'Status', status: 'No Red List entry of their own', why: 'No calf has been seen in 30 years, and their bodies hold high levels of old industrial chemicals.', note: 'A charity’s sighting record, not an official count.', url: 'https://nbn.org.uk/news/a-record-breaking-year-for-marine-mammal-monitoring/', source: 'Hebridean Whale and Dolphin Trust' },
  { name: 'Pillar coral in Florida', art: 'coral', w: 28, low: 23, unit: 'coral colonies', count: '23 colonies', when: 'Early 2025', where: 'Florida reefs', status: 'Critically Endangered', why: 'Florida has lost at least 99.7% of its living pillar coral since 2013, mostly to one coral disease.', url: 'https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2025.1650422/full', source: 'Frontiers in Marine Science, 2025' },
  { name: 'North Pacific right whales, eastern group', art: 'right', w: 40, low: 23, high: 54, unit: 'whales', count: 'About 31', range: '23 to 54', when: '2008', where: 'Bering Sea and Gulf of Alaska', status: 'Critically Endangered', why: 'Whalers killed nearly all of them. There is no reliable newer estimate.', url: 'https://www.fisheries.noaa.gov/s3/2024-12/2023_SAR_North_Pacific_Right_Whale_Eastern_NP_Stock.pdf', source: 'NOAA Fisheries (PDF)' },
  { name: 'Iberian orcas', art: 'orca', w: 46, low: 37, unit: 'orcas', count: 'About 37', range: 'none given', when: '2023', where: 'Strait of Gibraltar, Spain and Portugal', status: 'Critically Endangered', why: 'There are few of them, many calves die, and they depend on bluefin tuna.', url: 'https://biblio.naturalsciences.be/library-1/rbins-staff-publications-2025/esteban_demographic_2026', source: 'Esteban and others, 2026' },
  { name: 'Rice’s whale', art: 'sei', w: 46, low: 51, unit: 'whales', count: 'About 51', range: 'none given', when: '2017 to 2018', where: 'Gulf of Mexico', status: 'Critically Endangered (2022)', why: 'Ships, noise, and oil and gas work. A newer estimate is due.', url: 'https://www.everycrsreport.com/files/2026-11-17_IF12835_a1d0ab3f4a824f93c4fd92fd21b8941c3cc4b761.html', source: 'Congressional Research Service, 2026' },
  { name: 'Māui dolphin', art: 'maui', w: 40, low: 48, high: 66, unit: 'dolphins', count: 'About 54', range: '48 to 66', when: '2020 to 2021', where: 'West coast of New Zealand’s North Island', status: 'Critically Endangered', why: 'Fishing nets, and a disease called toxoplasmosis.', note: 'Counts dolphins over one year old. The government has promised a new figure.', url: 'https://www.doc.govt.nz/our-work/protecting-species/protecting-marine-species/our-work-with-maui-dolphin/maui-dolphin-abundance-estimate/', source: 'New Zealand Department of Conservation' },
  { name: 'Southern Resident orcas', art: 'orca', w: 40, low: 76, unit: 'orcas', count: '76', when: 'July 1, 2026', where: 'Washington State and British Columbia', statusLabel: 'Status', status: 'Endangered under US and Canadian law', why: 'Too few salmon, noise from boats, and pollution.', note: 'Every whale is known by sight, so this is a full count.', url: 'https://vitalsigns.pugetsoundinfo.wa.gov/VitalSignIndicator/Detail/32', source: 'Puget Sound Partnership' },
  { name: 'North Atlantic right whale', art: 'right', w: 22, low: 371, high: 393, unit: 'whales', count: 'About 382', range: '371 to 393', when: 'Start of 2025', where: 'East coasts of the US and Canada', status: 'Critically Endangered (2020)', why: 'Fishing rope and ships. There were about 483 in 2011, and 389 a year before this count.', url: 'https://repository.library.noaa.gov/view/noaa/77603/noaa_77603_DS1.pdf', source: 'NOAA, October 2026 (PDF)' },
];

// The drawings, once, for every <use> on the page.
export const rareDefs = () => `<svg width="0" height="0" class="rare-defs" aria-hidden="true" focusable="false"><defs>${Object.entries(ART).map(([k, a]) => `<symbol id="ra-${k}" viewBox="${a.box.join(' ')}">${a.svg}</symbol>`).join('')}</defs></svg>`;
export const rareCrowd = (r) => {
  const b = ART[r.art].box, h = Math.round(r.w * b[3] / b[2] * 10) / 10, one = (c) => `<svg${c} width="${r.w}" height="${h}"><use href="#ra-${r.art}"/></svg>`;
  const say = r.high ? `${r.low} ${r.unit} in full color and ${r.high - r.low} pale ones, for a count of ${r.low} to ${r.high}` : `${r.low} ${r.unit}`;
  return `<div class="crowd" role="img" aria-label="Drawing: ${say}.">${one('').repeat(r.low)}${r.high ? one(' class="pale"').repeat(r.high - r.low) : ''}</div>`;
};
