// The identifier. Each animal's "clues" say which options fit it; a clue left out is "not known", and the page then
// lists that turtle under "Can't be ruled out" instead of calling it a match. Where good sources differ, both options
// are given. Main sources, listed on the page: the IUCN turtle specialists' manual (1999), Wyneken (2001), Florida's
// handbook (2016) and Western Australia's field guide (2023). "proof" is wording from the turtle's own profile.
const starts = [
  { id: 'above', name: 'A view from above', art: { t: 'above', k: 'green' }, clues: [
    { id: 'shell', ask: 'What is its back like?', big: 1, options: [
      { id: 'ridges', name: 'Leathery, with long ridges', art: { t: 'shell', k: 'ridges' } }, { id: 'shingles', name: 'Plates that overlap', art: { t: 'shell', k: 'shingles' } }, { id: 'smooth', name: 'Plates edge to edge', art: { t: 'shell', k: 'smooth' } }, { id: 'flat', name: 'Flat, with turned-up edges', art: { t: 'shell', k: 'flat' } }] },
    { id: 'plates', ask: 'How many large plates down one side?', big: 1, options: [
      { id: '0', name: 'None', art: { t: 'plates', k: 0 } }, { id: '4', name: 'Four', art: { t: 'plates', k: 4 } }, { id: '5', name: 'Five', art: { t: 'plates', k: 5 } }, { id: '6', name: 'Six or more', art: { t: 'plates', k: 6 } }] },
    { id: 'outline', ask: 'What shape is the shell?', big: 1, options: [
      { id: 'long', name: 'Clearly longer than wide', art: { t: 'above', k: 'loggerhead' } }, { id: 'round', name: 'Almost as wide as long', art: { t: 'above', k: 'kemps' } }] }] },
  { id: 'head', name: 'A head', art: { t: 'head', k: 'loggerhead' }, clues: [
    { id: 'beak', ask: 'Which head is most like it?', big: 1, options: [
      { id: 'cusps', name: 'Two points on the upper jaw', art: { t: 'head', k: 'leatherback' } }, { id: 'blunt', name: 'Short and round', art: { t: 'head', k: 'green' } }, { id: 'hooked', name: 'Narrow, with a hooked beak', art: { t: 'head', k: 'hawksbill' } }, { id: 'huge', name: 'Very big, with a thick beak', art: { t: 'head', k: 'loggerhead' } }, { id: 'wedge', name: 'Wedge-shaped, middling size', art: { t: 'head', k: 'ridley' } }] },
    { id: 'scales', ask: 'How many long scales lie between the eyes?', big: 1, options: [
      { id: '0', name: 'None', art: { t: 'scales', k: 0 } }, { id: '1', name: 'One pair', art: { t: 'scales', k: 1 } }, { id: '2', name: 'Two pairs', art: { t: 'scales', k: 2 } }] }] },
  { id: 'track', name: 'A track', art: { t: 'track', k: 'loggerhead' }, clues: [
    { id: 'gait', ask: 'How do the flipper marks sit?', big: 1, options: [
      { id: 'pair', name: 'Side by side, in pairs', art: { t: 'track', k: 'green' } }, { id: 'alt', name: 'Left, then right', art: { t: 'track', k: 'loggerhead' } }] },
    { id: 'width', ask: 'How wide is it, edge to edge?', big: 1, options: [
      { id: 'narrow', name: 'Under 3 ft (90 cm)', art: { t: 'track', k: 'kemps' } }, { id: 'mid', name: '3 to 5 ft (90 to 150 cm)', art: { t: 'track', k: 'green' } }, { id: 'wide', name: 'Over 5 ft (1.5 m)', art: { t: 'track', k: 'leatherback' } }] },
    { id: 'tail', ask: 'Is there a straight line down the middle?', big: 1, options: [
      { id: 'yes', name: 'Yes, from the tail', art: { t: 'track', k: 'green' } }, { id: 'no', name: 'No, or a wavy one', art: { t: 'track', k: 'hawksbill' } }] }] },
  { id: 'hatchling', name: 'A hatchling', art: { t: 'baby', k: 'green' }, clues: [
    { id: 'back', ask: 'Which back is most like it?', big: 1, options: [
      { id: 'lines', name: 'Black with white lines', art: { t: 'baby', k: 'leatherback' } }, { id: 'edged', name: 'Black with a white edge', art: { t: 'baby', k: 'green' } }, { id: 'net', name: 'Olive with a dark net', art: { t: 'baby', k: 'flatback' } }, { id: 'brown', name: 'Plain brown', art: { t: 'baby', k: 'loggerhead' } }, { id: 'dark', name: 'Plain dark gray or black', art: { t: 'baby', k: 'ridley' } }] },
    { id: 'belly', ask: 'If you can see it, what color is the belly?', big: 1, options: [
      { id: 'white', name: 'White or cream', art: { t: 'belly', k: 'white' } }, { id: 'patchy', name: 'Black and white', art: { t: 'belly', k: 'patchy' } }, { id: 'tan', name: 'Yellowish or tan', art: { t: 'belly', k: 'tan' } }, { id: 'dark', name: 'Brown or black', art: { t: 'belly', k: 'dark' } }] },
    { id: 'babyplates', ask: 'How many plates down one side?', big: 1, options: [
      { id: '0', name: 'None', art: { t: 'plates', k: 0 } }, { id: '4', name: 'Four', art: { t: 'plates', k: 4 } }, { id: '5', name: 'Five', art: { t: 'plates', k: 5 } }, { id: '6', name: 'Six or more', art: { t: 'plates', k: 6 } }] }] },
];

const animals = [
  { id: 'leatherback', clues: { shell: 'ridges', plates: '0', outline: 'long', beak: 'cusps', scales: '0', gait: 'pair', width: 'wide', tail: 'yes', back: 'lines', belly: 'patchy', babyplates: '0' },
    above: 'Dark, leathery skin with long ridges and no plates.', headText: 'Large and dark, with no scales. Two tooth-like points on the upper jaw.', trackText: 'About 6 and a half feet (2 m) wide, with paired marks and a deep line from the tail.', babyText: 'Black with white lines down the back. Flippers almost as long as the shell.', where: 'Atlantic, Pacific and Indian oceans, into cool water.',
    row: ['None', 'None', 'Over 5 ft, in pairs', 'White lines'], proof: ['No other sea turtle has ridges in place of shell plates', "about 6 and a half feet (2 m) wide"] },
  { id: 'green', clues: { shell: 'smooth', plates: '4', outline: 'long', beak: 'blunt', scales: '1', gait: 'pair', width: 'narrow mid', tail: 'yes', back: 'edged dark', belly: 'white', babyplates: '4' },
    above: 'Smooth and heart-shaped, with four plates a side.', headText: 'Small and blunt. One pair of long scales between the eyes, and usually four behind each eye.', trackText: 'About 3 to 4 ft 9 in (95 to 144 cm), with paired marks and a line from the tail. The small eastern Pacific kind leaves 28 to 35 in (70 to 90 cm).', babyText: 'Black with a white edge to the shell and flippers, and a white belly.', where: 'Warm seas worldwide.',
    row: ['4', '1 pair', '3 to 5 ft, in pairs', 'White edge, white belly'], proof: ['Smooth and heart-shaped, with four large plates down each side', 'one pair of long scales between the eyes'] },
  { id: 'loggerhead', clues: { shell: 'smooth', plates: '5', outline: 'long', beak: 'huge', scales: '2', gait: 'alt', width: 'narrow mid', tail: 'no', back: 'brown', belly: 'tan dark', babyplates: '5' },
    above: 'Reddish-brown, with five plates a side.', headText: 'Very big, up to 11 inches (28 cm) across. Two pairs of scales between the eyes, often with an extra one in the middle.', trackText: 'About 2 ft 4 in to 4 ft (70 to 124 cm), with marks left, then right, and no straight line.', babyText: 'Brown above, with five plates a side. Guides differ on the belly: brown, tan or yellowish.', where: 'Atlantic, Pacific and Indian oceans and the Mediterranean.',
    row: ['5', '2 pairs', '2 to 4 ft, left then right', 'Brown, 5 plates'], proof: ['Reddish-brown, with five large plates down each side', "can be 11 inches (28 cm) across"] },
  { id: 'flatback', clues: { shell: 'flat smooth', plates: '4', outline: 'long', beak: 'wedge blunt', scales: '1', gait: 'pair alt', width: 'narrow mid', tail: 'yes no', back: 'net', belly: 'white', babyplates: '4' },
    above: 'Flat and gray-green, with turned-up edges and four plates a side under a thin skin.', headText: 'Broad and flat on top. One pair of scales between the eyes, and usually three behind each eye.', trackText: 'Usually 35 to 39 in (90 to 100 cm) and shallow. Marks in pairs, left then right, or a mix.', babyText: 'Large and olive, with a dark net pattern and a pale belly.', where: 'Northern Australia, reaching Papua New Guinea and Indonesia.',
    row: ['4', '1 pair', 'About 3 ft, either way', 'Olive with a dark net'], proof: ['Usually 35 to 39 inches (90 to 100 cm) wide and shallow', 'Four large ones down each side'] },
  { id: 'hawksbill', clues: { shell: 'shingles smooth', plates: '4', outline: 'long', beak: 'hooked', scales: '2', gait: 'alt', width: 'narrow', tail: 'yes no', back: 'brown dark', belly: 'dark', babyplates: '4' },
    above: 'Mottled amber and brown, with four plates a side that overlap like shingles. In some old adults they no longer do.', headText: 'Long and narrow, with a hooked beak. Two pairs of scales between the eyes.', trackText: 'About 2 ft 4 in to 2 ft 9 in (70 to 85 cm) and shallow. Marks left, then right, often with a wavy line from the tail.', babyText: 'Brown to black above and below, with four plates a side.', where: 'Warm seas worldwide, mainly on coral reefs.',
    row: ['4, overlapping', '2 pairs', 'Under 3 ft, left then right', 'Brown, 4 plates'], proof: ['2 feet 4 inches to 2 feet 9 inches (70 to 85 cm) wide', 'plain brown to black', 'In some old adults the overlap is lost again'] },
  { id: 'olive', clues: { shell: 'smooth', plates: '5 6', outline: 'round long', beak: 'wedge', scales: '2', gait: 'alt', width: 'narrow', tail: 'no', back: 'dark', belly: 'dark', babyplates: '5 6' },
    above: 'Small and olive, usually with six to eight plates a side. The two sides often do not match.', headText: 'Wedge-shaped. Two pairs of scales between the eyes, like a Kemp\'s.', trackText: 'About 28 to 31 in (70 to 80 cm) and faint. Marks left, then right.', babyText: 'Dark gray to black above and below, usually with six or more plates a side.', where: 'Warm Pacific, Indian and South Atlantic waters.',
    row: ['6 to 8 (5 to 9)', '2 pairs', 'Under 3 ft, left then right', 'Dark, 6 or more plates'], proof: ['An olive ridley usually has six to eight', 'Five to nine plates a side'] },
  { id: 'kemps', clues: { shell: 'smooth', plates: '5', outline: 'round', beak: 'wedge', scales: '2', gait: 'alt', width: 'narrow', tail: 'no', back: 'dark', belly: 'dark', babyplates: '5' },
    above: 'Small, gray-green and nearly round, with five plates a side.', headText: 'Wedge-shaped, with a slightly hooked beak. Two pairs of scales between the eyes.', trackText: 'About 28 to 31 in (70 to 80 cm) and so light that wind soon wipes it out. Marks left, then right.', babyText: 'Dark gray to black above and below, usually with five plates a side.', where: 'Gulf of Mexico and the North Atlantic.',
    row: ['5', '2 pairs', 'Under 3 ft, left then right', 'Dark, 5 plates'], proof: ['Hatchlings are gray-black above and below'] },
];

// swim: the profiles' ranges. Nesting comes from turtleNesting.js; "also" adds turtles that nest in that sea at places
// the list does not cover, so that a track is never ruled out by a gap in our list.
const ALL5 = 'leatherback green loggerhead hawksbill olive';
const seas = [
  { id: 'us-e', name: 'US East and Gulf coasts', swim: 'leatherback green loggerhead hawksbill kemps' },
  { id: 'carib', name: 'Caribbean', swim: ALL5, also: 'olive' },
  { id: 'pac-e', name: 'Pacific coast, US to South America', swim: ALL5 },
  { id: 'hawaii', name: 'Hawaii', swim: ALL5, also: ALL5 },
  { id: 'europe', name: 'Britain, Ireland and northwest Europe', swim: ALL5 + ' kemps', note: 'No sea turtle nests in the UK, and none is known to nest in Ireland. Any turtle on the shore there needs help. Nearly all of those named so far were leatherbacks or loggerheads.' },
  { id: 'med', name: 'Mediterranean', swim: 'loggerhead green leatherback' },
  { id: 'atl-s', name: 'West Africa, Brazil and the Atlantic islands', swim: ALL5 },
  { id: 'ind', name: 'Indian Ocean', swim: ALL5, also: ALL5 },
  { id: 'pac-w', name: 'Southeast Asia, Japan and the Pacific islands', swim: ALL5 + ' flatback', also: ALL5 },
  { id: 'aus', name: 'Australia', swim: ALL5 + ' flatback' },
];

export default ({ by, prove, fail }, regions) => {
  const known = Object.fromEntries(starts.flatMap((s) => s.clues.map((c) => [c.id, new Set(c.options.map((o) => o.id))])));
  const cards = animals.map((a) => {
    prove(a.id, a.proof, `identifier, ${a.id}`);
    for (const [q, v] of Object.entries(a.clues)) for (const x of v.split(' ')) if (!known[q] || !known[q].has(x)) fail(`identifier: ${a.id} has no option ${q}=${x}`);
    const k = by[a.id];
    return { ...a, short: k.short, name: k.name, url: k.url, head: k.head, baby: k.baby };
  });
  const places = seas.map((s) => ({ ...s, nest: [...new Set([...(s.also || '').split(' ').filter(Boolean), ...regions.filter((r) => r.sea === s.id).flatMap((r) => r.nests.map((n) => n.id))])].join(' ') }));
  for (const r of regions) if (!seas.some((s) => s.id === r.sea)) fail(`identifier: no sea called ${r.sea}`);
  return {
    starts, animals: cards, seas: places,
    states: [['sea', 'In the water'], ['day', 'On a beach by day'], ['night', 'On a beach at night'], ['hurt', 'Hurt, tangled or not moving']],
    stateWords: {
      day: "A turtle ashore by day may be ill or cold. It may also be a Kemp's ridley or a Seychelles hawksbill come to nest, or a Hawaiian green turtle asleep in the sun. Keep back and let the local team decide.",
      night: 'She has probably come to nest. Stay well back, use no light and do not get in front of her. The guide gives the distance for each place.',
      hurt: 'Do not put it back in the sea or pull at a hook or line. Call first.',
    },
    leaveTrack: 'Take a photo with something beside it for scale, then leave the track as it is. Survey teams read them, and there may be a nest.',
    leaveBaby: 'Do not pick it up or carry it to the sea. If it is heading away from the water, or it is day, <a href="/conservation/stranded-or-nesting-sea-turtle/">call the local number</a>.',
  };
};
