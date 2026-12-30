// The only way any script or helper here asks another site for anything.
//
//   node scripts/request.mjs URL FOLDER [NAME]      saves the answer in FOLDER, with a plain text copy of a page or PDF
//   import { request } from './request.mjs'         const { body, text, json, type, url } = await request(URL)
//
// Before every request, and before every redirect, it reads REFUSED-SITES.md. A site on the list is never asked. A refusal
// (401, 403, 405, 406, 418, 429, 451, 503, an empty 202, a bot check, or a connection that is dropped or never answers) puts the site on the
// list at once and stops. There is no retry. It says what it is, and asks any one site one thing at a time, across every
// script running on this computer. `npm run check` fails if another script makes a request of its own.
import { appendFileSync, mkdirSync, readFileSync, rmdirSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const LIST = fileURLToPath(new URL('../REFUSED-SITES.md', import.meta.url));
const WORK = join(tmpdir(), 'marine-life-requests');
const AGENT = 'marine-life-research-script/1.0 (an automated tool, one request at a time)';
const REFUSALS = new Set([401, 403, 405, 406, 418, 429, 451, 503]);
const BOT_CHECKS = ['just a moment', 'cf-chl', 'awswafcookie', 'awswafintegration', 'verify you are human', 'are you a robot', 'request rejected', 'incapsula incident', 'access denied', 'checking your browser', 'unusual traffic', '<title>browser verification', 'making sure you&#39;re not a bot', "making sure you're not a bot"];
const PAUSE = 1500, LIMIT = 90_000;

export class Refused extends Error {}
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

export const hostOf = (url) => new URL(url).hostname.toLowerCase().replace(/^www\./, '');

// Two addresses of one organization count as one site: api.obis.org and obis.org, a.gov.uk and b.a.gov.uk.
export function siteOf(host) {
  const p = host.split('.');
  return p.slice(p.length > 2 && p.at(-1).length === 2 && /^(co|gov|com|org|ac|net|edu)$/.test(p.at(-2)) ? -3 : -2).join('.');
}

export function refusedBy(host, list = LIST) {
  for (const line of readFileSync(list, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^- ([a-z0-9.-]+\.[a-z]{2,})/);
    if (m && (host === m[1] || host.endsWith(`.${m[1]}`))) return m[1];
  }
  return null;
}

function log(line) { mkdirSync(WORK, { recursive: true }); appendFileSync(join(WORK, 'requests.log'), `${new Date().toISOString()} ${line}\n`); }

function refuse(host, why, list) {
  const old = readFileSync(list, 'utf8'), day = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  appendFileSync(list, `${old.endsWith('\n') ? '' : '\n'}- ${host} (${why}, ${day})\n`);
  log(`REFUSED ${host} ${why}`);
  throw new Refused(`${host} refused (${why}). It is on the refused list now. Ask it nothing more, with any tool.`);
}

async function lock(site) {
  const dir = join(WORK, `lock-${site}`); mkdirSync(WORK, { recursive: true });
  for (let i = 0; i < 1200; i++) {
    try { mkdirSync(dir); return dir; } catch (e) {
      if (e.code !== 'EEXIST' && e.code !== 'EPERM') throw e;
      try { if (Date.now() - statSync(dir).mtimeMs > LIMIT + 30_000) rmdirSync(dir); } catch { /* another script has just let go */ }
      await wait(500);
    }
  }
  throw new Error(`Waited ten minutes for another script to finish with ${site}.`);
}

// `list` and `ask` are for the test only.
export async function request(url, { accept = '*/*', list = LIST, ask = fetch } = {}) {
  for (let hop = 0; hop < 6; hop++) {
    const host = hostOf(url), held = await lock(siteOf(host));
    try {
      const on = refusedBy(host, list);
      if (on) throw new Refused(`Not asked: ${on} is on the refused list. Use another source.`);
      let res, body;
      try {
        res = await ask(url, { redirect: 'manual', headers: { 'User-Agent': AGENT, Accept: accept }, signal: AbortSignal.timeout(LIMIT) });
        body = Buffer.from(await res.arrayBuffer());
      } catch (e) {
        const code = e.cause?.code || e.name;
        log(`${code} ${url}`);
        if (code === 'ENOTFOUND') throw new Error(`No such address: ${host}. Not a refusal.`);
        if (/CERT|SIGNATURE|ISSUER/.test(code)) throw new Error(`The certificate of ${host} could not be checked (${code}). Not a refusal, and not to be worked around.`);
        refuse(host, `dropped connection, ${code}`, list);
      } finally { await wait(PAUSE); }
      log(`${res.status} ${url}`);
      if (REFUSALS.has(res.status)) refuse(host, String(res.status), list);
      if (res.status === 202 && !body.length) refuse(host, '202 with an empty page', list);
      const to = res.status >= 300 && res.status < 400 && res.headers.get('location');
      if (to) { url = new URL(to, url).href; continue; }
      const type = res.headers.get('content-type') || '';
      if (!body.subarray(0, 4).equals(Buffer.from('%PDF'))) {
        const head = body.subarray(0, 60_000).toString('utf8').toLowerCase(), seen = BOT_CHECKS.find((w) => head.includes(w));
        if (seen && plain(head).length < 6000) refuse(host, `bot check: ${seen}`, list);
      }
      if (!res.ok) throw new Error(`${res.status} from ${url}. Not a refusal, but nothing here.`);
      return { url, type, body, get text() { return body.toString('utf8'); }, get json() { return JSON.parse(body.toString('utf8')); } };
    } finally { try { rmdirSync(held); } catch { /* already gone */ } }
  }
  throw new Error('Too many redirects.');
}

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '\u2013', mdash: '\u2014', rsquo: '\u2019', lsquo: '\u2018', ldquo: '\u201c', rdquo: '\u201d', deg: '\u00b0', eacute: '\u00e9' };
export const plain = (html) => html.replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<\/(p|li|tr|h[1-6]|div|td|th|dd|dt)>|<br[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&([a-z]+);/gi, (m, n) => NAMED[n] ?? m)
  .replace(/[ \t\u00a0]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [url, folder, name = createHash('md5').update(url || '').digest('hex').slice(0, 10)] = process.argv.slice(2);
  if (!url || !folder) { console.log('Usage: node scripts/request.mjs URL FOLDER [NAME]'); process.exit(1); }
  try {
    const r = await request(url); mkdirSync(folder, { recursive: true });
    const pdf = r.body.subarray(0, 4).equals(Buffer.from('%PDF')), html = /html|xml/.test(r.type);
    const ext = pdf ? 'pdf' : /json/.test(r.type) ? 'json' : /csv/.test(r.type) ? 'csv' : /spreadsheetml/.test(r.type) ? 'xlsx' : html ? 'html' : /plain/.test(r.type) ? 'txt' : 'raw';
    const file = join(folder, `${name}.${ext}`), txt = join(folder, `${name}.txt`);
    writeFileSync(file, r.body);
    if (pdf) execFileSync('pdftotext', ['-layout', file, txt]); else if (html) writeFileSync(txt, plain(r.text));
    console.log(`OK ${r.url}\n${pdf || html ? txt : file} (${statSync(pdf || html ? txt : file).size} bytes)`);
  } catch (e) { console.log(e.message); process.exit(e instanceof Refused ? 3 : 1); }
}
