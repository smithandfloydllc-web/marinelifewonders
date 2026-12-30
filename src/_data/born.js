// "Named the year you were born" on the marine biology page.
//
// The rows are in src/_lib/bornYears.json: one sea animal for each year, with its scientific name, who named it and its
// number in the World Register of Marine Species (WoRMS), read December 29, 2026. The register's text is CC BY. Its
// pictures are not free for a site that sells books, so every photo here comes from somewhere else (see `ph`).
// `bornCard` draws a row. It is used at build time and, as `source`, by the script on the page, so keep it plain.
import fs from 'node:fs';

const years = JSON.parse(fs.readFileSync(new URL('../_lib/bornYears.json', import.meta.url), 'utf8'));

function bornCard(r) {
  var link = 'https://www.marinespecies.org/aphia.php?p=taxdetails&id=' + r.id, lic = { 'CC0': 'publicdomain/zero/1.0', 'CC BY 4.0': 'licenses/by/4.0', 'CC BY 2.0': 'licenses/by/2.0' };
  var pic = r.ph ? '<div><img src="' + r.ph.src + '" width="600" height="400" alt="' + r.ph.alt + '"><span class="photo-credit">' + (r.ph.specimen ? 'A specimen, not a living animal. ' : '') + 'Photo: <a href="' + r.ph.page + '">' + r.ph.by + '</a>, ' + (lic[r.ph.lic] ? '<a href="https://creativecommons.org/' + lic[r.ph.lic] + '/">' + r.ph.lic + '</a>' : 'public domain') + ', cropped.</span></div>' : '';
  return '<div class="born-in' + (pic ? '' : ' born-in--plain') + '">' + pic + '<div><p class="born-y">' + r.y + '</p><h3>' + r.name + '</h3><p><i>' + r.sci + '</i>, ' + r.kind + '.</p><p>Named by ' + r.by + '.' + (r.note ? ' ' + r.note : '') + '</p><p><a href="' + link + '">See its entry in the register</a></p></div></div>';
}

export default {
  years,
  rows: years,
  first: years.find((r) => r.y === 1958),
  card: bornCard,
  link: (r) => `https://www.marinespecies.org/aphia.php?p=taxdetails&id=${r.id}`,
  source: bornCard.toString(),
};
