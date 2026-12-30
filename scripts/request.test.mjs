// node --test scripts/request.test.mjs
// Runs against a small server on this computer. No other site is asked anything.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { refusedBy, request, siteOf, Refused } from './request.mjs';

const list = join(mkdtempSync(join(tmpdir(), 'refused-')), 'list.md');
const asked = [];
const server = createServer((q, s) => {
  asked.push(q.headers['x-site'] + q.url);
  if (q.url === '/no') { s.writeHead(403); s.end(); } else if (q.url === '/slow-down') { s.writeHead(429); s.end(); } else if (q.url === '/drop') q.socket.destroy(); else if (q.url === '/empty') { s.writeHead(202); s.end(); }
  else if (q.url === '/robot') { s.writeHead(200, { 'Content-Type': 'text/html' }); s.end('<title>Just a moment...</title>'); } else if (q.url === '/move') { s.writeHead(302, { Location: 'http://refused.test/ok' }); s.end(); } else { s.writeHead(200, { 'Content-Type': 'text/plain' }); s.end('hello'); }
});
await new Promise((r) => { server.listen(0, r); });
// Any made-up address goes to the server on this computer.
const ask = (u, o) => { const a = new URL(u); return fetch(`http://127.0.0.1:${server.address().port}${a.pathname}`, { ...o, headers: { ...o.headers, 'X-Site': a.hostname } }); };
const at = (host, path) => `http://${host}.test${path}`;
const reset = (text = '# list\n') => { writeFileSync(list, text); asked.length = 0; };
test.after(() => server.close());

test('a good answer comes back and the list is unchanged', async () => {
  reset(); assert.equal((await request(at('fine', '/ok'), { list, ask })).text, 'hello'); assert.equal(readFileSync(list, 'utf8'), '# list\n');
});
for (const path of ['/no', '/slow-down', '/drop', '/robot', '/empty']) {
  test(`${path} is a refusal, asked once, and ends all requests to that site`, async () => {
    reset(); await assert.rejects(request(at('one', path), { list, ask }), Refused); assert.equal(asked.length, 1);
    assert.equal(refusedBy('one.test', list), 'one.test');
    await assert.rejects(request(at('one', '/ok'), { list, ask }), Refused); assert.equal(asked.length, 1);
  });
}
test('a redirect to a refused site is not followed', async () => {
  reset('- refused.test (403)\n'); await assert.rejects(request(at('fine', '/move'), { list, ask }), Refused); assert.deepEqual(asked, ['fine.test/move']);
});
test('sites and lists', () => {
  assert.equal(siteOf('api.obis.org'), 'obis.org'); assert.equal(siteOf('www.gov.uk'), 'www.gov.uk'); assert.equal(siteOf('data.marine.gov.scot'), 'gov.scot');
  reset('- nature.scot (403)\n'); assert.equal(refusedBy('www2.nature.scot', list), 'nature.scot'); assert.equal(refusedBy('denature.scot', list), null);
});
