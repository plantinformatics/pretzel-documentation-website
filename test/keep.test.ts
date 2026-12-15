import assert from 'node:assert/strict';
import { glob, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { storeAddress } from '../scripts/lib/media.mjs';
import { type FileStore, findBuild, keepFiles } from '../src/media/keep';
import type { RegistryStore } from '../src/media/registry';
import { siteMedia } from '../src/media/site-media';
import type { Registry } from '../src/media/types';

const day = 24 * 60 * 60 * 1000;
const now = new Date('2026-12-15T05:30:00Z');
const in30Days = '2027-01-15T00:00:00.000Z';
const soon = '2026-12-20T00:00:00.000Z';
const later = '2027-03-01T00:00:00.000Z';

interface Stored {
  uploaded: string;
  expires?: string;
}
type Hooks = Partial<Record<'find' | 'setDays' | 'load' | 'create', (url: string) => unknown>>;

/** A file store and list that work like the real ones. Hooks run before a step, to let something else happen first. */
function createStores(stored: Record<string, Stored>, files: Registry['files'], hooks: Hooks = {}) {
  const changes: string[] = [];
  const lists = new Map([['registry/000001.json', JSON.stringify({ files })]]);

  const fileStore: FileStore = {
    async find(url) {
      await hooks.find?.(url);
      const file = stored[url];
      return file && { uploaded: new Date(file.uploaded), expires: file.expires ? new Date(file.expires) : undefined };
    },
    async setDays(url, days) {
      await hooks.setDays?.(url);
      if (!stored[url]) throw new Error('The requested blob does not exist');
      if (days !== null && !(Number.isInteger(days) && days >= 1 && days <= 730)) throw new Error('ttlDays must be between 1 and 730');
      changes.push(`${url} ${days}`);
      const uploaded = Math.floor(Date.parse(stored[url].uploaded) / day);
      stored[url].expires = days === null ? undefined : new Date((uploaded + days + 1) * day).toISOString();
    },
  };
  const list: RegistryStore = {
    async list() {
      await hooks.load?.('');
      return [...lists.keys()];
    },
    read: async (path) => lists.get(path)!,
    async create(path, text) {
      await hooks.create?.(path);
      if (lists.has(path)) return false;
      lists.set(path, text);
      return true;
    },
  };
  return {
    stored,
    changes,
    lists,
    stores: { files: fileStore, list, now, wait: 0 },
    listed: (): Registry['files'] => JSON.parse([...lists.values()].at(-1)!).files,
  };
}

const file = (expires: string | undefined, ...urls: string[]) => ({ versions: urls.map((url) => ({ url })), ...(expires && { expires }) });

test('only builds on Vercel change files', () => {
  assert.equal(findBuild({}), undefined);
  assert.equal(findBuild({ CI: '1' }), undefined);
  assert.equal(findBuild({ VERCEL: '1', VERCEL_ENV: 'development', VERCEL_URL: '' }), undefined);
  assert.equal(findBuild({ VERCEL: '1', VERCEL_ENV: 'preview', VERCEL_URL: 'a.vercel.app' }), 'preview');
  assert.equal(findBuild({ VERCEL: '1', VERCEL_ENV: 'production', VERCEL_URL: 'a.vercel.app' }), 'production');
});

test('settings copied from Vercel do not make a local build change files', () => {
  // what `vercel env pull --environment=production` gives
  assert.throws(() => findBuild({ VERCEL: '1', VERCEL_ENV: 'production', VERCEL_URL: '' }), /isn’t running on Vercel/);
  assert.throws(() => findBuild({ VERCEL_ENV: 'preview' }), /isn’t running on Vercel/);
});

test('a preview build gives an expiring file 30 days from now, however old it is', async () => {
  const { stores, stored, listed, changes, lists } = createStores(
    { a: { uploaded: '2026-12-15T01:00:00Z', expires: soon }, b: { uploaded: '2026-11-20T23:00:00Z', expires: soon }, c: { uploaded: '2026-12-14T00:00:00Z', expires: soon } },
    { 'page/a': file(soon, 'a'), 'page/b': file(soon, 'b'), 'page/unused': file(soon, 'c') },
  );
  assert.deepEqual(await keepFiles('preview', ['media:page/a', 'media:page/b'], stores), ['page/a', 'page/b']);
  assert.deepEqual([stored.a.expires, stored.b.expires, stored.c.expires], [in30Days, in30Days, soon]);
  assert.deepEqual(Object.values(listed()).map(({ expires }) => expires), [in30Days, in30Days, soon]);
  assert.equal(lists.size, 2, 'one save for the whole build');

  await keepFiles('preview', ['media:page/a', 'media:page/b'], stores);
  assert.equal(changes.length, 2, 'building again changes nothing');
  assert.equal(lists.size, 2);
});

test('a preview build never gives a permanent file an expiry', async () => {
  const { stores, stored, changes, lists, listed } = createStores(
    { a: { uploaded: '2020-01-01T00:00:00Z' }, b: { uploaded: '2020-01-01T00:00:00Z' } },
    { 'page/a': file(undefined, 'a'), 'page/wrong-in-list': file(soon, 'b') },
  );
  await keepFiles('preview', ['media:page/a', 'b'], stores);
  assert.deepEqual(changes, []);
  assert.equal(stored.b.expires, undefined);
  assert.equal(listed()['page/wrong-in-list'].expires, undefined, 'the list says what the store does');
  assert.equal(lists.size, 2);
});

test('a preview build never shortens an expiry, but corrects the list', async () => {
  const { stores, changes, listed } = createStores({ a: { uploaded: '2026-12-14T00:00:00Z', expires: later } }, { 'page/a': file(soon, 'a') });
  await keepFiles('preview', ['media:page/a'], stores);
  assert.deepEqual(changes, []);
  assert.equal(listed()['page/a'].expires, later);
});

test('a live build makes every version of the files it uses permanent', async () => {
  const { stores, stored, listed, lists, changes } = createStores(
    {
      a1: { uploaded: '2026-12-01T00:00:00Z', expires: soon },
      a2: { uploaded: '2026-12-14T00:00:00Z', expires: later },
      b1: { uploaded: '2026-12-01T00:00:00Z', expires: soon },
      b2: { uploaded: '2026-12-01T00:00:00Z' },
      c: { uploaded: '2026-12-14T00:00:00Z', expires: soon },
    },
    { 'page/a': file(soon, 'a1', 'a2'), 'page/b': file(undefined, 'b1', 'b2'), 'page/unused': file(soon, 'c') },
  );
  assert.deepEqual(await keepFiles('production', ['media:page/a', 'media:page/b'], stores), ['page/a', 'page/b']);
  assert.deepEqual(Object.values(stored).map(({ expires }) => expires), [undefined, undefined, undefined, undefined, soon]);
  assert.deepEqual(Object.values(listed()).map(({ expires }) => expires), [undefined, undefined, soon]);
  assert.ok(!('expires' in listed()['page/a']));
  assert.equal(lists.size, 2, 'one save for the whole build');

  const before = changes.length;
  assert.deepEqual(await keepFiles('production', ['media:page/a', 'media:page/b'], stores), []);
  assert.equal(changes.length, before, 'building again changes nothing');
  assert.equal(lists.size, 2);
});

for (const build of ['production', 'preview'] as const) {
  test(`a ${build} build fails if a file it uses is missing, and changes nothing`, async () => {
    const { stores, changes, lists } = createStores(
      { a: { uploaded: '2026-12-14T00:00:00Z', expires: soon } },
      { 'page/a': file(soon, 'a'), 'page/gone': file(undefined, 'gone') },
    );
    await assert.rejects(keepFiles(build, ['media:page/a', 'media:page/gone'], stores), /page\/gone.*isn’t in our file store/);
    await assert.rejects(keepFiles(build, ['media:page/a', 'media:page/other'], stores), /media:page\/other.*isn’t in the list/);
    await assert.rejects(keepFiles(build, ['media:constructor'], stores), /isn’t in the list/);
    await assert.rejects(keepFiles(build, ['https://example.org/a.png'], stores), /isn’t in the list/);
    assert.deepEqual(changes, []);
    assert.equal(lists.size, 1);
  });

  test(`a ${build} build fails if the store does`, async () => {
    const broken = { setDays: () => Promise.reject(new Error('offline')) };
    const { stores, listed } = createStores({ a: { uploaded: '2026-12-14T00:00:00Z', expires: soon } }, { 'page/a': file(soon, 'a') }, broken);
    await assert.rejects(keepFiles(build, ['media:page/a'], stores), /offline/);
    if (build === 'preview') assert.equal(listed()['page/a'].expires, soon);

    const unreadable = { find: () => Promise.reject(new Error('offline')) };
    await assert.rejects(keepFiles(build, ['media:page/a'], createStores({}, { 'page/a': file(soon, 'a') }, unreadable).stores), /offline/);
  });
}

test('an old version that has gone does not stop the site being published', async () => {
  const { stores, stored } = createStores({ a2: { uploaded: '2026-12-14T00:00:00Z', expires: soon } }, { 'page/a': file(soon, 'gone', 'a2') });
  await keepFiles('production', ['media:page/a'], stores);
  assert.equal(stored.a2.expires, undefined);
  await assert.rejects(keepFiles('production', ['gone'], stores), /isn’t in our file store/);
});

test('a file that a change did not work on fails the build', async () => {
  for (const build of ['production', 'preview'] as const) {
    const { stores } = createStores({ a: { uploaded: '2026-12-14T00:00:00Z', expires: soon } }, { 'page/a': file(soon, 'a') });
    await assert.rejects(keepFiles(build, ['media:page/a'], { ...stores, files: { ...stores.files, setDays: async () => {} } }), /couldn’t be kept/);
  }
});

test('a file stays permanent if a live build finishes at any point during a preview build', async () => {
  // run a whole live build before each step of the preview build in turn
  for (let step = 1; ; step++) {
    let steps = 0;
    let live = false;
    const hook = async () => {
      if (live || ++steps !== step) return;
      live = true;
      await keepFiles('production', ['media:page/a'], all.stores);
    };
    const all = createStores(
      { a1: { uploaded: '2026-12-01T00:00:00Z', expires: soon }, a2: { uploaded: '2026-12-14T00:00:00Z', expires: soon } },
      { 'page/a': file(soon, 'a1', 'a2') },
      { find: hook, setDays: hook, create: hook },
    );
    await keepFiles('preview', ['media:page/a'], all.stores);
    if (!live) {
      assert.ok(step > 6);
      break;
    }
    assert.deepEqual([all.stored.a1.expires, all.stored.a2.expires], [undefined, undefined], `step ${step}`);
    assert.equal(all.listed()['page/a'].expires, undefined, `step ${step}`);
  }
});

test('a file stays permanent if a preview build finishes at any point during a live build', async () => {
  for (let step = 1; ; step++) {
    let steps = 0;
    let preview = false;
    const hook = async () => {
      if (preview || ++steps !== step) return;
      preview = true;
      await keepFiles('preview', ['media:page/a'], all.stores);
    };
    const all = createStores({ a: { uploaded: '2026-12-01T00:00:00Z', expires: soon } }, { 'page/a': file(soon, 'a') }, { find: hook, setDays: hook, create: hook });
    await keepFiles('production', ['media:page/a'], all.stores);
    if (!preview) break;
    assert.equal(all.stored.a.expires, undefined, `step ${step}`);
    assert.equal(all.listed()['page/a'].expires, undefined, `step ${step}`);
  }
});

test('a file stays permanent if live and preview builds overlap in any order', async () => {
  for (let run = 0; run < 1000; run++) {
    // each step waits its turn, and the next is picked at random
    const waiting: (() => void)[] = [];
    const turn = () => new Promise<void>((done) => waiting.push(done));
    const all = createStores({ a: { uploaded: '2026-12-01T00:00:00Z', expires: soon } }, { 'page/a': file(soon, 'a') }, { find: turn, setDays: turn, load: turn, create: turn });

    let finished = false;
    const order: number[] = [];
    const builds = Promise.all((['production', 'preview', 'preview'] as const).map((build) => keepFiles(build, ['media:page/a'], all.stores))).finally(() => (finished = true));
    while (!finished) {
      const next = Math.floor(Math.random() * waiting.length);
      order.push(next);
      waiting.splice(next, 1)[0]?.();
      await new Promise((done) => setImmediate(done));
    }
    await builds;
    assert.equal(all.stored.a.expires, undefined, `order ${order}`);
    assert.equal(all.listed()['page/a'].expires, undefined, `order ${order}`);
  }
});

test('a preview build undoes its change even if its check afterwards fails', async () => {
  let failed = false;
  const all = createStores({ a: { uploaded: '2026-12-01T00:00:00Z', expires: soon } }, { 'page/a': file(soon, 'a') }, {
    async find() {
      // the preview's change has landed, a live build has finished, and then the store has a problem
      if (failed || all.changes.length === 0) return;
      failed = true;
      all.lists.set('registry/000002.json', JSON.stringify({ files: { 'page/a': file(undefined, 'a') } }));
      throw new Error('offline');
    },
  });
  await assert.rejects(keepFiles('preview', ['media:page/a'], all.stores), /offline/);
  assert.equal(all.stored.a.expires, undefined);
});

test('changes that others make to the list are kept', async () => {
  const all = createStores({ a: { uploaded: '2026-12-14T00:00:00Z', expires: soon } }, { 'page/a': file(soon, 'a') }, {
    create() {
      if (all.lists.size > 1) return;
      all.lists.set('registry/000002.json', JSON.stringify({ files: { 'page/a': file(soon, 'a', 'a2'), 'page/new': file(undefined, 'new') } }));
    },
  });
  await keepFiles('preview', ['media:page/a'], all.stores);
  assert.deepEqual(all.listed(), { 'page/a': file(in30Days, 'a', 'a2'), 'page/new': file(undefined, 'new') });
});

test('every file that the site’s own code uses is kept', async () => {
  const found = new Set<string>();
  for await (const path of glob('src/{app,components,lib}/**/*.{ts,tsx,css}')) {
    const code = await readFile(path, 'utf8');
    for (const [address] of code.matchAll(/\b(?:images|downloads)\/[\w/.-]+\.[a-z0-9]+/g)) found.add(storeAddress(address));
    if (path.includes('components/builder/')) continue; // has example names in its messages
    for (const [name] of code.matchAll(/\bmedia:[\w-]+\/[\w/-]+/g)) found.add(name);
  }
  assert.ok(found.size > 0);
  assert.deepEqual([...found].filter((used) => !siteMedia.includes(used)), []);
});
