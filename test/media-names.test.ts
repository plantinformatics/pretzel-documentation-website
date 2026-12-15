import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compilePage } from '../src/builder/compile';
import { pageComponents } from '../src/components/mdx';
import { findStrayMedia } from '../scripts/lib/find-media.mjs';
import { storeHost } from '../scripts/lib/media.mjs';
import { recentRegistry } from '../src/media/current';
import { listFiles } from '../src/media/list-files';
import type { Registry } from '../src/media/types';

const photo = 'https://store.example/images/photo-v2.png';
const manual = 'https://store.example/downloads/manual.pdf';
const registry: Registry = {
  files: {
    'page/photo': { versions: [{ url: 'https://store.example/images/photo.png', width: 1, height: 1 }, { url: photo, width: 40, height: 30 }] },
    'page/manual': { versions: [{ url: manual }] },
  },
};
const check = (body: string, list: Registry | undefined = registry) =>
  compilePage({ title: 'Test', body }, Object.keys(pageComponents), list);

async function problems(body: string, list?: Registry) {
  return (await check(body, list)).problems.map(({ line, message }) => `${line}: ${message}`).join('\n');
}

test('a name becomes the current address, and an image keeps its size', async () => {
  const { code, problems } = await check('![A](media:page/photo)');
  assert.deepEqual(problems, []);
  assert.match(code!, /src: "https:\/\/store\.example\/images\/photo-v2\.png"/);
  assert.match(code!, /width: "?40"?,\s*height: "?30"?/);
});

test('names work wherever a page can use an image or file', async () => {
  for (const [body, address] of [
    ['[Manual](media:page/manual)', manual],
    ['![A][a]\n\n[a]: media:page/photo', photo],
    ['<Card title="Manual" href="media:page/manual" />', manual],
    ['<Tool name="A" image="media:page/photo" />', photo],
    ['<Logos src={"media:page/photo"} alt="A" />', photo],
    ['<Tool items={[{ image: "media:page/photo" }]} />', photo],
    ['<img srcSet="media:page/photo 1x, media:page/photo 2x" />', `${photo} 1x, ${photo} 2x`],
    ['| A |\n| --- |\n| ![A](media:page/photo) |', photo],
  ]) {
    const { code, problems } = await check(body);
    assert.deepEqual(problems, [], body);
    assert.ok(code!.includes(address), body);
    assert.ok(!code!.includes('media:'), body);
  }
});

test('a name in ordinary text or code is left alone', async () => {
  const { code } = await check('Type `media:page/photo` or media:page/other.');
  assert.ok(code!.includes('media:page/photo'));
});

test('a name that does not exist is explained, with its line', async () => {
  const message = /^3: There’s no image or file called “page\/phto”/;
  assert.match(await problems('Text\n\n![A](media:page/phto)'), message);
  assert.match(await problems('Text\n\n[A](media:page/phto)'), message);
  assert.match(await problems('Text\n\n<Tool name="A" image="media:page/phto" />'), message);
  assert.match(await problems('![A](media:constructor)'), /no image or file/);
});

test('an address in our store is refused, with the name to use', async () => {
  const address = (path: string) => `https://${storeHost}/images/shared/${path}`;
  const list: Registry = { files: { 'shared/results': { versions: [{ url: address('results.png') }, { url: address('results-v2.png') }] } } };

  for (const url of [address('results-v2.png'), address('results.png'), address('results.png#1200x800'), `${address('results.png')}?download=1`]) {
    const message = `3: Use media:shared/results instead of this address: ${url}`;
    assert.equal(await problems(`Text\n\n![A](${url})`, list), message);
    assert.equal(await problems(`Text\n\n[A](${url})`, list), message);
    assert.equal(await problems(`Text\n\n<Tool name="A" image="${url}" />`, list), message);
  }
  assert.match(await problems(`![A](${address('other.png')}#4x3)`, list), /^1: This address isn’t in our list.*upload it.*or choose one/);
});

test('the GitHub check finds names that do not exist', () => {
  const found = findStrayMedia('![A](media:page/photo) ![B](media:page/b)', registry.files);
  assert.deepEqual(found.map(({ url }) => url), ['media:page/b']);
});

test('without the list, only pages that use our files have a problem', async () => {
  const offline = (body: string) => compilePage({ title: 'Test', body }, Object.keys(pageComponents));
  assert.deepEqual((await offline('Text')).problems, []);
  for (const image of ['media:page/photo', `https://${storeHost}/images/shared/a.png`]) {
    assert.match((await offline(`Text\n\n![A](${image})`)).problems[0].message, /list of images and files couldn’t be loaded/);
  }
});

test('a file uploaded a moment after the list was loaded is found', async (context) => {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  const realFetch = globalThis.fetch;
  delete process.env.BLOB_READ_WRITE_TOKEN;
  context.after(() => {
    if (token) process.env.BLOB_READ_WRITE_TOKEN = token;
    globalThis.fetch = realFetch;
  });
  const files: Registry['files'] = { 'page/old': { versions: [{ url: manual }] } };
  let loads = 0;
  globalThis.fetch = Object.assign(async () => (loads++, Response.json({ files })), { preconnect() {} });

  await recentRegistry(['page/old']);
  await recentRegistry(['page/old']);
  assert.equal(loads, 1);

  files['page/new'] = { versions: [{ url: photo }] };
  assert.ok((await recentRegistry(['page/new'])).files['page/new']);
  assert.equal(loads, 2);
});

test('a file that has expired since the list was loaded can’t be used, and the message says why', async (context) => {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  const realFetch = globalThis.fetch;
  delete process.env.BLOB_READ_WRITE_TOKEN;
  context.after(() => {
    if (token) process.env.BLOB_READ_WRITE_TOKEN = token;
    globalThis.fetch = realFetch;
    context.mock.timers.reset();
  });
  context.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-22T23:59:50Z') });
  const files: Registry['files'] = { 'page/draft': { versions: [{ url: photo }], expires: '2026-12-23T00:00:00.000Z' } };
  globalThis.fetch = Object.assign(async () => Response.json({ files }), { preconnect() {} });
  assert.equal(await problems('![A](media:page/draft)', await recentRegistry(['page/draft'])), '');

  // the live site no longer lists it
  delete files['page/draft'];
  context.mock.timers.setTime(Date.parse('2026-12-23T00:00:05Z'));
  const list = await recentRegistry(['page/draft']);
  assert.match(await problems('Text\n\n![A](media:page/draft)', list), /^3: .*“page\/draft”.*no pull request used it in time.*upload it again/);
});

test('the files to choose from have a name, their current address and whether they have other versions', () => {
  const files = listFiles(registry);
  assert.deepEqual(files, [
    { name: 'page/manual', url: manual, path: 'downloads/manual.pdf', hasOthers: false, expires: undefined },
    { name: 'page/photo', url: photo, path: 'images/photo-v2.png', hasOthers: true, expires: undefined },
  ]);
});
