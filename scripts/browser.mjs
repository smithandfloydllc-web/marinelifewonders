// A real browser for the tests that need one: check-sheets.mjs and check-hover.mjs. It is Edge or Chrome from this
// computer, with no window. There is no server: the browser asks for a file, and this hands it over from the build.
// Every other address leads nowhere, so a test can never reach the internet.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, normalize, resolve } from 'node:path';

export const ROOT = resolve(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
export const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : ''; };
/** The build to test: _site, or the folder after --site. */
export const SITE = resolve(arg('--site') || join(ROOT, '_site'));

const BROWSERS = [process.env.BROWSER_PATH, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png' };

const fileFor = (url, base) => {
  const u = new URL(url); let f = join(SITE, normalize(decodeURIComponent(u.pathname)));
  if (u.origin !== base || !f.startsWith(SITE) || !existsSync(f)) return '';
  if (statSync(f).isDirectory()) f = join(f, 'index.html');
  return existsSync(f) ? f : '';
};

/**
 * Starts the browser. `change(file, bytes)` may alter a file on its way to the browser.
 * Returns tab() for a new tab, { send, run, go }, and close().
 */
export async function openBrowser(change = (file, bytes) => bytes) {
  const exe = BROWSERS.find((p) => p && existsSync(p));
  if (!exe) throw new Error('no Edge or Chrome found. Set BROWSER_PATH to one.');
  const profile = mkdtempSync(join(tmpdir(), 'mlw-test-'));
  const browser = spawn(exe, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', '--host-resolver-rules=MAP * ~NOTFOUND', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((ok, no) => {
    let out = ''; const late = setTimeout(() => no(new Error('the browser did not start')), 20000);
    browser.stderr.on('data', (d) => { out += d; const m = /DevTools listening on (ws:\S+)/.exec(out); if (m) { clearTimeout(late); ok(m[1]); } });
  });
  const ws = new WebSocket(wsUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let id = 0; const waiting = new Map(), events = new Set();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); if (m.error) w.no(new Error(m.error.message)); else w.ok(m.result); } else for (const f of [...events]) f(m);
  };
  const call = (method, params = {}, sessionId) => new Promise((ok, no) => { waiting.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId })); });

  let tabs = 0;
  const tab = async () => {
    // Not a real address. It is https because a page may use the clipboard only there. Tabs with the same address would
    // share one processor, so each has its own.
    const base = `https://tab${++tabs}.test`;
    const { targetId } = await call('Target.createTarget', { url: 'about:blank' });
    const { sessionId: s } = await call('Target.attachToTarget', { targetId, flatten: true });
    const send = (method, params) => call(method, params, s);
    await send('Page.enable'); await send('Fetch.enable');
    events.add((m) => {
      if (m.sessionId !== s || m.method !== 'Fetch.requestPaused') return;
      const { requestId, request } = m.params, f = fileFor(request.url, base);
      (f ? send('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [{ name: 'content-type', value: TYPES[extname(f)] || 'application/octet-stream' }], body: Buffer.from(change(f, readFileSync(f))).toString('base64') })
        : send('Fetch.failRequest', { requestId, errorReason: 'NameNotResolved' })).catch(() => {});
    });
    /** Runs code in the page and gives back what it returns. */
    const run = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    /** Opens a page of the build, such as /books/, and waits until it has loaded. */
    const go = async (page) => {
      const loaded = new Promise((ok) => { const f = (m) => { if (m.sessionId === s && m.method === 'Page.loadEventFired') { events.delete(f); ok(); } }; events.add(f); });
      await send('Page.navigate', { url: base + page }); await loaded;
    };
    return { send, run, go };
  };
  const close = async () => {
    const gone = new Promise((ok) => browser.once('exit', ok)); call('Browser.close').catch(() => {}); await Promise.race([gone, new Promise((ok) => setTimeout(ok, 4000))]);
    ws.close(); try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* The system clears its temporary folder. */ }
  };
  return { tab, close };
}
