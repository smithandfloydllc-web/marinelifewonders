// Books that have their own page on the site (page: true in books.json).
import fs from 'node:fs';

export default function () {
  const books = JSON.parse(fs.readFileSync(new URL('./books.json', import.meta.url), 'utf8'));
  return books.filter((b) => b.page);
}
