// The 14 families of whales, dolphins and porpoises, for /marine-mammals/types-of-whales/ and its printed list.
// Species: the 94 on the Society for Marine Mammalogy's list, updated April 2026. The site's owner read that list and gave us
// the count, because the society's site refuses our tools. 93 of the names are as on the IUCN Cetacean Specialist Group's page.
// Sizes and marks: the sources linked under the list on that page. Drawings: Marine Life Wonders.
import whaleShapes from './whaleShapes.js';
import more from './whaleShapesMore.js';
import dolphins from './dolphinShapes.js';

const shapes = { ...dolphins, ...whaleShapes, ...more };
const list = [
  { group: 'baleen', name: 'Right whales and bowhead', sci: 'Balaenidae', art: 'right-whale', mark: 'A huge head, a strongly curved mouth and no fin.', size: 'North Atlantic right whale, up to 52 ft (16 m)', species: ['Bowhead whale', 'North Atlantic right whale', 'North Pacific right whale', 'Southern right whale'] },
  { group: 'baleen', name: 'Pygmy right whale', sci: 'Neobalaenidae', art: 'pygmy-right-whale', mark: 'The smallest baleen whale. Slim, with a fin.', size: 'Up to 21 ft (6.5 m)', species: ['Pygmy right whale'] },
  { group: 'baleen', name: 'Gray whale', sci: 'Eschrichtiidae', art: 'gray-whale', mark: 'Stays near the coast and sucks food from the sea floor.', size: 'Up to about 49 ft (15 m)', species: ['Gray whale'] },
  { group: 'baleen', name: 'Rorquals', sci: 'Balaenopteridae', art: 'blue-whale', mark: 'Streamlined, with throat pleats that open for a gulp.', size: 'Blue whale, up to about 110 ft (33.5 m)', species: ['Antarctic minke whale', 'Blue whale', "Bryde's whale", 'Common minke whale', 'Fin whale', 'Humpback whale', "Omura's whale", "Rice's whale", 'Sei whale'] },
  { group: 'toothed', name: 'Sperm whale', sci: 'Physeteridae', art: 'sperm-whale', mark: 'The largest toothed whale. A square head, with the blowhole at its front left.', size: 'Male about 52 ft (16 m)', species: ['Sperm whale'] },
  { group: 'toothed', name: 'Pygmy and dwarf sperm whales', sci: 'Kogiidae', art: 'dwarf-sperm-whale', mark: 'A blunt head with a small jaw slung underneath.', size: 'Dwarf sperm whale, up to about 9 ft (2.7 m)', species: ['Dwarf sperm whale', 'Pygmy sperm whale'] },
  { group: 'toothed', name: 'Beaked whales', sci: 'Ziphiidae', art: 'cuviers-beaked-whale', mark: 'A beak, a small fin set far back, and teeth that usually show only in males.', size: "Cuvier's beaked whale, up to about 23 ft (7 m)", species: ["Andrews' beaked whale", "Arnoux's beaked whale", "Baird's beaked whale", "Blainville's beaked whale", "Cuvier's beaked whale", "Deraniyagala's beaked whale", "Gervais' beaked whale", 'Ginkgo-toothed beaked whale', "Gray's beaked whale", "Hector's beaked whale", "Hubbs' beaked whale", "Longman's beaked whale", 'Northern bottlenose whale', "Perrin's beaked whale", 'Pygmy beaked whale', "Ramari's beaked whale", "Sato's beaked whale", "Shepherd's beaked whale", 'Southern bottlenose whale', "Sowerby's beaked whale", 'Spade-toothed whale', "Stejneger's beaked whale", 'Strap-toothed whale', "True's beaked whale"] },
  { group: 'toothed', name: 'South Asian river dolphins', sci: 'Platanistidae', art: 'ganges-river-dolphin', mark: 'Nearly blind, with a long narrow beak.', size: 'Ganges river dolphin, up to 8.5 ft (2.6 m)', species: ['Ganges river dolphin', 'Indus river dolphin'] },
  { group: 'toothed', name: 'Amazon river dolphin', sci: 'Iniidae', art: 'amazon-river-dolphin', mark: 'Many adults are nearly all pink.', size: 'Up to 9.2 ft (2.8 m)', species: ['Amazon river dolphin'] },
  { group: 'toothed', name: 'Franciscana', sci: 'Pontoporiidae', art: 'franciscana', mark: 'A very long, thin beak. Kin to river dolphins, but it lives in the sea.', size: 'Up to 5.8 ft (1.77 m)', species: ['Franciscana'] },
  { group: 'toothed', name: 'Baiji', sci: 'Lipotidae', art: 'baiji', mark: 'From the Yangtze River in China. Possibly extinct: not seen for certain since 2002.', size: 'Up to 8.5 ft (2.6 m)', species: ['Baiji'] },
  { group: 'toothed', name: 'Beluga and narwhal', sci: 'Monodontidae', art: 'beluga-whale', mark: 'Arctic whales with a blunt head and no fin.', size: 'Beluga, up to 16 ft (4.9 m)', species: ['Beluga whale', 'Narwhal'] },
  { group: 'toothed', name: 'Porpoises', sci: 'Phocoenidae', art: 'harbor-porpoise', mark: 'Small, with little or no beak and flat, spade-shaped teeth.', size: 'Harbor porpoise, 5 to 5.5 ft (1.5 to 1.7 m)', species: ["Burmeister's porpoise", "Dall's porpoise", 'Harbor porpoise', 'Indo-Pacific finless porpoise', 'Narrow-ridged finless porpoise', 'Spectacled porpoise', 'Vaquita'] },
  { group: 'toothed', name: 'Ocean dolphins', sci: 'Delphinidae', art: 'orca-male', mark: 'Cone-shaped teeth, usually a beak and a curved fin. The orca and the pilot whales belong here.', size: 'Orca, male about 23 ft (7.1 m)', species: ['Atlantic humpback dolphin', 'Atlantic spotted dolphin', 'Atlantic white-sided dolphin', 'Australian humpback dolphin', 'Australian snubfin dolphin', 'Chilean dolphin', 'Clymene dolphin', "Commerson's dolphin", 'Common bottlenose dolphin', 'Common dolphin', 'Dusky dolphin', 'False killer whale', "Fraser's dolphin", 'Guiana dolphin', "Heaviside's dolphin", "Hector's dolphin", 'Hourglass dolphin', 'Indian Ocean humpback dolphin', 'Indo-Pacific bottlenose dolphin', 'Indo-Pacific humpback dolphin', 'Irrawaddy dolphin', 'Long-finned pilot whale', 'Melon-headed whale', 'Northern right whale dolphin', 'Orca (killer whale)', 'Pacific white-sided dolphin', 'Pantropical spotted dolphin', "Peale's dolphin", 'Pygmy killer whale', "Risso's dolphin", 'Rough-toothed dolphin', 'Short-finned pilot whale', 'Southern right whale dolphin', 'Spinner dolphin', 'Striped dolphin', "Tamanend's bottlenose dolphin", 'Tucuxi', 'White-beaked dolphin'] },
];

export default () => {
  const families = list.map((f) => {
    const s = shapes[f.art];
    if (!s) throw new Error(`whaleFamilies.js: no drawing for ${f.art}`);
    return { ...f, box: s.box.join(' '), macro: s.macro, svg: (s.svg || '').replace(/(id="|url\(#)((?:ds|df|ws)-)/g, `$1fam-$2`) };
  });
  const total = (g) => families.filter((f) => !g || f.group === g).reduce((n, f) => n + f.species.length, 0);
  const size = (name) => families.find((f) => f.name === name).species.length, ocean = size('Ocean dolphins');
  const count = { all: total(), baleen: total('baleen'), toothed: total('toothed'), ocean, porpoises: size('Porpoises') };
  if (count.all !== 94 || count.baleen !== 15 || ocean !== 38) throw new Error(`whaleFamilies.js: ${count.all} species, ${count.baleen} baleen, ${ocean} ocean dolphins. The list has 94, 15 and 38.`);
  return { families, count, groups: [{ id: 'baleen', name: 'Baleen whales' }, { id: 'toothed', name: 'Toothed whales' }] };
};
