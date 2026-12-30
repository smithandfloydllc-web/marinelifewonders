// The diet guide. What a grown turtle eats comes from its own profile: "proof" is the profile's wording, and the build
// stops if the profile no longer says it. The young at sea, the beaks, the enemies and the plastic have their own
// sources, listed on the page. foods: [drawing in turtle-food.njk, label].
const BEAKS = {
  leatherback: ['A leatherback\'s head from the side, with two points on the upper jaw', '<strong>For holding jelly.</strong> Two tooth-like points and sharp edges, with nothing to crush with. Spines up to 3 inches (8 cm) long line the throat and point backward.', 'backward-pointing spines up to 3 inches (8 cm) long'],
  green: ['A green turtle\'s head from the side, with a short, saw-edged beak', '<strong>For cutting plants.</strong> Short and blunt, with a saw-toothed edge.', 'a saw-toothed jaw'],
  loggerhead: ['A loggerhead\'s large head from the side, with a thick beak', '<strong>For crushing shells.</strong> A thick beak with a broad grinding surface inside, and big jaw muscles behind it.', 'the jaws behind it crack whelks and conch'],
  flatback: ['A flatback\'s head from the side', '<strong>No study we found says what it is for.</strong> The lower edge is a little saw-toothed.', ''],
  hawksbill: ['A hawksbill\'s narrow head from the side, with a hooked beak', '<strong>For reaching into cracks.</strong> Narrow and hooked, with a smooth edge.', 'The narrow head and pointed beak reach into holes and cracks in the reef'],
  olive: ['An olive ridley\'s head from the side', '<strong>Heavy, for a mixed menu.</strong> Pointed in front, with a wide plate inside. No study we found says what it is for.', ''],
  kemps: ['A Kemp\'s ridley\'s head from the side, with a slightly hooked beak', '<strong>For crushing crabs.</strong> Slightly hooked, with a wide crushing plate inside.', ''],
};

const MEALS = [
  { id: 'leatherback', age: 'young', foods: [['jellyfish', 'Moon jellies and comb jellies']], plain: 'Moon jellies, comb jellies and jelly-like eggs, in trials with young turtles raised by people',
    text: 'Soft jelly from the start. No one has reported on the stomachs of wild ones this small. Young raised by people and let out for short trials off Florida ate moon jellies, comb jellies and jelly-like eggs, and nothing else.' },
  { id: 'leatherback', age: 'adult', foods: [['jellyfish', 'Jellyfish'], ['salps', 'Salps']], plain: 'Jellyfish, salps and other soft animals of the open sea',
    text: 'Jellyfish, almost entirely. Around Britain and Ireland that means barrel, lion\'s mane and compass jellyfish.', proof: ['Jellyfish, almost entirely', "barrel, lion's mane and compass jellyfish"] },
  { id: 'green', age: 'young', foods: [['raft', 'Small animals in drifting seaweed'], ['jellyfish', 'Comb jellies']], plain: 'Mostly small animals, many of them living in drifting seaweed',
    text: 'Mostly small animals, for its first few years. The taste for plants comes later, when it moves to the shallows and its gut changes to suit.', proof: 'a young green turtle eats mostly small animals' },
  { id: 'green', age: 'adult', foods: [['seagrass', 'Seagrass'], ['algae', 'Seaweed']], plain: 'Mostly seagrass and seaweed; more animals in cool water and the eastern Pacific',
    text: 'Seagrass and seaweed, for the most part. <a href="#green">How strict is it?</a>', proof: 'Seagrass and seaweed, for the most part' },
  { id: 'loggerhead', age: 'young', foods: [['drift', 'Floating snails and small crabs'], ['jellyfish', 'Jellyfish'], ['salps', 'Salps']], plain: 'Jellyfish, salps, floating snails, small crabs and goose barnacles',
    text: 'Whatever floats. In 52 young loggerheads from the central North Pacific, the commonest item was a floating sea snail, found in three out of four.', proof: 'a floating sea snail, found in 75%' },
  { id: 'loggerhead', age: 'adult', foods: [['whelk', 'Whelks and conch'], ['crab', 'Crabs'], ['horseshoe', 'Horseshoe crabs']], plain: 'Whelks, conch, crabs and horseshoe crabs',
    text: 'Animals with shells, taken from the seabed. It eats plants only now and then.', proof: ['Animals with shells, for most of its life', 'plants only now and then'] },
  { id: 'flatback', age: 'young', title: 'Flatback, young and over the shelf', foods: [['jellyfish', 'Jellyfish'], ['whelk', 'Snails and clams']], plain: 'Little known. Two young ones held jellyfish, snails, clams and relatives of the squid',
    text: 'Nearly unknown. The one list we found is from two young turtles, which held jellyfish, snails, clams and relatives of the squid. Flatbacks never go through an open-ocean stage, so all of it came from shallow seas.' },
  { id: 'flatback', age: 'adult', foods: [['cucumber', 'Sea cucumbers'], ['softcoral', 'Soft corals'], ['jellyfish', 'Jellyfish']], plain: 'Sea cucumbers, soft corals, jellyfish, cuttlefish and feather stars',
    text: 'Soft animals from the seabed and the water above it. Cuttlefish and feather stars are on the list too.', proof: 'sea cucumbers, soft corals, jellyfish, cuttlefish and feather stars' },
  { id: 'hawksbill', age: 'young', foods: [['raft', 'Plants and animals in drifting seaweed'], ['drift', 'Floating animals']], plain: 'Little known. Thought to be a mix of floating plants and animals',
    text: 'Little known. A US review says they are thought to eat a mix of plants and animals at the surface. Once they reach the coast, small ones in the Caribbean take goose barnacles and algae.' },
  { id: 'hawksbill', age: 'adult', foods: [['sponge', 'Sponges'], ['softcoral', 'Soft corals'], ['algae', 'Algae']], plain: 'Mostly sponges in the Caribbean; algae, soft corals and other animals elsewhere',
    text: 'It depends on the sea. In the Caribbean it eats almost nothing but sponges. In one study on the northern Great Barrier Reef it was mostly algae.', proof: ['Almost nothing but sponges', 'Mostly algae'] },
  { id: 'olive', age: 'young', foods: [['salps', 'Salps (older young ones)'], ['crab', 'Hermit crabs']], plain: 'Unknown at first. Older young ones off Brazil ate mostly hermit crabs, with some salps',
    text: 'For the first years, nobody knows. Older young ones examined off southern Brazil had eaten mostly hermit crabs, with some salps.' },
  { id: 'olive', age: 'adult', foods: [['salps', 'Salps'], ['shrimp', 'Shrimp and crabs'], ['whelk', 'Snails and clams'], ['algae', 'Some algae']], plain: 'Salps, fish, crabs, shrimp, snails, jellyfish and some algae',
    text: 'Almost anything soft or slow. In 115 females from Mexico\'s Pacific coast, salps made up 58% of the food and fish 13%.', proof: ['Almost anything soft or slow enough to catch', 'the stomachs of 115 females'] },
  { id: 'kemps', age: 'young', foods: [['raft', 'Small animals and plants in drifting seaweed']], plain: 'Small animals and plants in drifting seaweed',
    text: 'For its first year or two it floats among mats of <em>Sargassum</em> seaweed, picking off small animals and plants.', proof: 'For their first year or two they float among drifting mats of Sargassum seaweed' },
  { id: 'kemps', age: 'adult', foods: [['crab', 'Crabs'], ['shrimp', 'Shrimp'], ['whelk', 'Snails and clams']], plain: 'Crabs above all; also shrimp, snails, clams, jellyfish, sea stars and fish',
    text: 'Crabs, above all. In Virginia they were mostly blue crabs and spider crabs.', proof: ['Crabs, above all', 'mostly blue crabs and spider crabs'] },
];

// What eats them, by stage. art: a drawing the page makes.
const ENEMIES = [
  { id: 'eggs', stage: 'Eggs', who: 'Raccoons, wild pigs, foxes, coyotes, dogs, mongooses, ghost crabs, monitor lizards and ants', note: 'On a beach with no protection, raccoons can destroy up to 96% of loggerhead nests.', proof: ['loggerhead', 'raccoons can destroy up to 96% of nests'] },
  { id: 'sand', stage: 'Hatchlings on the sand', who: 'The same animals, with night herons, crows and frigatebirds', note: 'Loggerhead hatchlings come out almost always at night. Birds take those that come out by day: in western Mexico one frigatebird can swallow six in a morning.', proof: ['loggerhead', 'Hatchlings come out almost always at night'] },
  { id: 'sea', stage: 'Hatchlings in the sea', who: 'Seabirds from above; snappers, groupers, jacks, tunas and small sharks from below', note: 'Green turtle hatchlings have been found in the stomach of a dolphinfish.' },
  { id: 'young', stage: 'Young turtles', who: 'Large fish and sharks', note: 'A big grouper can swallow a young green turtle whole.' },
  { id: 'adult', stage: 'Adults at sea', who: 'Tiger sharks above all; bull and white sharks; orcas', note: 'At St. Croix, up to 70% of nesting leatherbacks carry injuries, many of them like shark bites.', proof: ['leatherback', 'up to 70% of nesting females carry injuries'] },
  { id: 'ashore', stage: 'Adults on the beach', who: 'Jaguars in Central America; saltwater crocodiles in Australia', note: 'At Cape Domett crocodiles take about one nesting flatback a week.', proof: ['flatback', 'take about one nesting adult a week'] },
];

// How often plastic or other trash was found inside. Different years, places and methods, so not a ranking.
const PLASTIC = [
  { id: 'green', pct: 91, n: 22, what: 'Caught on Pacific longlines, 1993 to 2011', src: 'wede' },
  { id: 'olive', pct: 82, n: 45, what: 'Caught on Pacific longlines, 1993 to 2011', src: 'wede' },
  { id: 'flatback', pct: 80, n: 10, what: 'Small young ones, Queensland', src: 'duncan' },
  { id: 'loggerhead', pct: 35, n: 52, what: 'Young ones, central North Pacific', proof: '35% of 52 examined' },
  { id: 'leatherback', pct: 34, n: 408, what: 'Autopsies worldwide, 1885 to 2007', proof: '34% of 408 leatherback autopsies' },
  { id: 'kemps', pct: 29, n: 101, what: 'Texas, 1983 to 1989', src: 'schuyler' },
  { id: 'hawksbill', pct: 0, n: 7, what: 'Small young ones, Australia', src: 'duncan' },
];

export default ({ by, prove, fail }) => {
  const meals = MEALS.map((m) => {
    const k = by[m.id], [beakAlt, beak, beakProof] = BEAKS[m.id];
    prove(m.id, m.proof, `diet, ${m.id} ${m.age}`); prove(m.id, beakProof || [], `beak, ${m.id}`);
    return { ...m, title: m.title || `${k.short}, ${m.age === 'young' ? 'young and out at sea' : 'growing up or adult'}`, head: k.head, short: k.short, url: k.url, beakAlt, beak };
  });
  if (meals.length !== 14) fail('the diet guide needs two meals for each species');
  for (const e of ENEMIES) if (e.proof) prove(e.proof[0], e.proof[1], `enemies, ${e.id}`);
  const plastic = PLASTIC.map((p) => { prove(p.id, p.proof, `plastic, ${p.id}`); return { ...p, short: by[p.id].short }; });
  prove('green', 'Nearly half of 464 stranded green turtles', 'plastic, Texas');
  prove('leatherback', ['about 261 jellyfish a day, weighing 728 pounds (330 kg)', 'about two hours of video per turtle'], 'daily food');
  return { meals, enemies: ENEMIES, plastic };
};
