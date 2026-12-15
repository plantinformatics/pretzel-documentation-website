import assert from 'node:assert/strict';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { test } from 'node:test';
import { pathProblem } from '../scripts/lib/media.mjs';
import { replacementPath } from '../src/builder/upload';
import { startRebuild } from '../src/lib/rebuild';
import { listUses } from '../src/media/uses';

test('a new version goes beside the old one, in a different place every time', () => {
  const path = replacementPath('images/search-tab/markers/search-results.png', 'jpg');
  assert.match(path, /^images\/search-tab\/markers\/search-results-[0-9a-f]{8}\.jpg$/);
  assert.equal(pathProblem(path), undefined);
  assert.notEqual(replacementPath('images/shared/a.png', 'png'), replacementPath('images/shared/a.png', 'png'));
});

test('replacing a file many times does not make its address longer', () => {
  const second = replacementPath('downloads/shared/manual.pdf', 'pdf');
  assert.match(replacementPath(second, 'xlsx'), /^downloads\/shared\/manual-[0-9a-f]{8}\.xlsx$/);
});

test('every page that uses a file is listed once, however it uses it', () => {
  const page = (title: string, text: string) => ({ title, url: `/${title}/`, text });
  const uses = listUses([
    page('image', '---\ntitle: A\n---\n\n![A](media:page/a) and again ![A](media:page/a)'),
    page('link', '[A](media:page/a)'),
    page('setting', '<Tool items={[{ image: "media:page/a" }]} />'),
    page('reference', '![A][a]\n\n[a]: media:page/a'),
    page('code', 'Type `![A](media:page/a)`.'),
    page('other', '![B](media:page/b)'),
  ]);
  assert.deepEqual(uses['page/a'].pages.map(({ title }) => title), ['image', 'link', 'setting', 'reference']);
  assert.deepEqual(uses['page/b'], { pages: [{ title: 'other', url: '/other/' }] });
});

test('a file used in the site’s own code has a note about it', () => {
  const uses = listUses([{ title: 'Partnership', url: '/p/', text: '<Banner image="media:home/wheat-field" />' }]);
  assert.equal(uses['home/wheat-field'].pages.length, 1);
  assert.match(uses['home/wheat-field'].note!, /changes too/);
  assert.match(uses['home/agriculture-victoria-and-grdc-logos'].note!, /won’t change/);
});

test('a rebuild has only started if the deploy hook says so, and its address is never logged', async (context) => {
  const logged: unknown[] = [];
  const log = console.error;
  const before = process.env.DEPLOY_HOOK_URL;
  console.error = (...parts) => void logged.push(...parts);
  let status = 201;
  const methods: (string | undefined)[] = [];
  const server: Server = createServer((request, response) => {
    methods.push(request.method);
    response.writeHead(status).end('{"job":{"id":"secret"}}');
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  context.after(() => {
    console.error = log;
    server.close();
    if (before === undefined) delete process.env.DEPLOY_HOOK_URL;
    else process.env.DEPLOY_HOOK_URL = before;
  });

  delete process.env.DEPLOY_HOOK_URL;
  assert.equal(await startRebuild(), false);

  process.env.DEPLOY_HOOK_URL = `http://127.0.0.1:${(server.address() as AddressInfo).port}/secret`;
  assert.equal(await startRebuild(), true);
  assert.deepEqual(methods, ['POST']);
  status = 404;
  assert.equal(await startRebuild(), false);

  for (const address of ['http://127.0.0.1:1/secret', 'not an address secret']) {
    process.env.DEPLOY_HOOK_URL = address;
    assert.equal(await startRebuild(), false);
  }
  assert.equal(logged.length, 4);
  assert.doesNotMatch(logged.join('\n'), /secret/);
});
