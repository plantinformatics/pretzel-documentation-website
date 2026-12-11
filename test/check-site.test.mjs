import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { checkSite } from '../scripts/lib/check-site.mjs';

const site = {
  '/': '<a href="/Guide/#setup">ok</a><a href="https://elsewhere.org/nope">external</a>',
  '/Guide/': '<h1 id="guide">Guide</h1><h2 id="setup">Setup</h2><a href="#setup">ok</a>',
  '/Bad/': '<a href="/Missing/">x</a><a href="/Guide/#gone">y</a><a href="../Guide/">ok</a>',
  '/Odd/': '<a href="http://">x</a><a href="#100%">y</a>',
  '/Hub/': '<a href="/Moved/">x</a>',
  '/Moved-here/': '<a href="/Missing/">x</a>',
};
let server, origin;

before(async () => {
  server = createServer((req, res) => {
    if (req.url === '/Old/') return res.writeHead(308, { location: '/Guide/' }).end();
    if (req.url === '/Moved/') return res.writeHead(308, { location: '/Moved-here/' }).end();
    const html = site[req.url];
    res.writeHead(html ? 200 : 404, { 'content-type': 'text/html' }).end(html);
  });
  await new Promise((done) => server.listen(0, done));
  origin = `http://localhost:${server.address().port}`;
});
after(() => server.close());

test('a site that keeps every old address and heading has no problems', async () => {
  assert.deepEqual(await checkSite(origin, { '/': [], '/Guide/': ['guide', 'setup'], '/Old/': '/Guide/' }), []);
});

test('an old address that no longer exists is reported', async () => {
  assert.deepEqual(await checkSite(origin, { '/Gone/': [] }), ['Old address is broken: /Gone/ (404)']);
});

test('an old heading link that no longer exists is reported', async () => {
  assert.deepEqual(await checkSite(origin, { '/Guide/': ['removed'] }), [
    'Old heading link is broken: /Guide/#removed',
  ]);
});

test('links between pages are followed, and broken ones are reported with their page', async () => {
  assert.deepEqual(await checkSite(origin, { '/Bad/': [] }), [
    'Broken link on /Bad/: /Missing/ (404)',
    'Broken link on /Bad/: /Guide/#gone (no such heading)',
  ]);
});

test('an old address that now leads to the wrong page is reported', async () => {
  assert.deepEqual(await checkSite(origin, { '/Old/': '/Elsewhere/' }), [
    'Old address leads to the wrong page: /Old/ goes to /Guide/, not /Elsewhere/',
  ]);
});

test('a malformed link is reported without stopping the check', async () => {
  assert.deepEqual(await checkSite(origin, { '/Odd/': [], '/Gone/': [] }), [
    'Old address is broken: /Gone/ (404)',
    'Broken link on /Odd/: http:// (not a valid address)',
    'Broken link on /Odd/: /Odd/#100% (no such heading)',
  ]);
});

test('pages reached through a redirect are checked too', async () => {
  assert.deepEqual(await checkSite(origin, { '/Hub/': [] }), [
    'Broken link on /Moved-here/: /Missing/ (404)',
  ]);
});
