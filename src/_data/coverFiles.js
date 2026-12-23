// Real book covers: save one as src/img/covers/{book slug}.jpg (or .webp / .png) and every
// place that shows that book uses it. Books without a file keep the drawn cover.
import fs from 'node:fs';

const dir = new URL('../img/covers/', import.meta.url);

export default () => {
  if (!fs.existsSync(dir)) return {};
  return Object.fromEntries(
    fs.readdirSync(dir).filter((f) => /\.(jpe?g|webp|png)$/i.test(f)).map((f) => [f.replace(/\.[^.]+$/, ''), `/img/covers/${f}`]),
  );
};
