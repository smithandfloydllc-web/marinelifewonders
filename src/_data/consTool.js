// What the conservation pages show, worked out when the site is built.
import fs from 'node:fs';
import { ph, phChart, phScale, steps } from '../_lib/oceanPh.js';
import { vaquita, rare, rareDefs, rareCrowd } from '../_lib/rareAnimals.js';
import { lands, say, firstCards, ukBars, world, worldFish, seas } from '../_lib/fishLook.js';

const read = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
// The Red List status an animal profile gives, so that the endangered page cannot say anything else.
const profiles = [...read('./species.json'), ...read('./turtles.json')];
const redList = (slug) => {
  const f = profiles.find((p) => p.slug === slug)?.facts.find((x) => x[0] === 'IUCN Red List');
  if (!f) throw new Error(`No Red List status in the profile of ${slug}`);
  return f[1];
};

export default () => ({ ph, phChart, phScale, steps, vaquita, rare, rareDefs, rareCrowd, redList, lands, say, firstCards, ukBars, world, worldFish, seas });
