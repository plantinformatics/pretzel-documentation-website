import assert from 'node:assert/strict';
import { test } from 'node:test';
import { storeHost } from '../scripts/lib/media.mjs';
import { expiryNote, findExpiring } from '../src/media/expiry';
import { extend } from '../src/media/files';
import { keepFiles } from '../src/media/keep';
import { addFile, CannotSave, loadCurrentFiles, replaceFile, restoreVersion } from '../src/media/registry';
import type { Registry } from '../src/media/types';
import { createStores, file, in30Days, later, now, soon } from './stores';

const image = (name: string) => `https://${storeHost}/images/one/page/${name}.png`;
const [a, a2, a3, b] = ['a', 'a-v2', 'a-v3', 'b'].map(image);
const uploaded = '2026-12-15T01:00:00Z';
const in7Days = '2026-12-23T00:00:00.000Z';
const past = '2026-12-15T00:00:00.000Z';
const upload = { uploaded, expires: in7Days };

/** When each address will be deleted, or `undefined` for never. */
const dates = (stored: Record<string, { expires?: string }>) => Object.values(stored).map(({ expires }) => expires);

test('an upload is listed with the date that the store has for it', async () => {
  const { stores, listed } = createStores({ [a]: upload, [b]: { uploaded } }, {});
  assert.deepEqual(await addFile({ url: a, width: 4, height: 3 }, stores), { name: 'page/a', expires: in7Days });
  assert.deepEqual(await addFile({ url: b }, stores), { name: 'page/b', expires: undefined });
  assert.deepEqual(listed(), { 'page/a': { versions: [{ url: a, width: 4, height: 3 }], expires: in7Days }, 'page/b': file(undefined, b) });
});

test('adding a file again gives its current date, and changes nothing', async () => {
  const { stores, lists, changes } = createStores({ [a]: { uploaded, expires: in30Days }, [b]: { uploaded } }, { 'page/a': file(in30Days, a), 'page/b': file(undefined, b) });
  assert.deepEqual(await addFile({ url: a }, stores), { name: 'page/a', expires: in30Days });
  assert.deepEqual(await addFile({ url: b }, stores), { name: 'page/b', expires: undefined });
  assert.deepEqual([changes, lists.size], [[], 1]);
});

test('an upload to the address of a permanent file that was lost is permanent', async () => {
  const { stores, stored, listed } = createStores({ [a]: upload }, { 'page/a': file(undefined, a) });
  assert.deepEqual(await addFile({ url: a }, stores), { name: 'page/a', expires: undefined });
  assert.equal(stored[a].expires, undefined);
  assert.deepEqual(listed(), { 'page/a': file(undefined, a) });
});

test('a file that has gone, or is about to, can’t be used', async () => {
  const { stores, lists, changes } = createStores({ [a]: { uploaded: '2026-12-07T00:00:00Z', expires: past }, [b]: { uploaded } }, { 'page/b': file(undefined, b) });
  for (const url of [a, a2]) {
    await assert.rejects(addFile({ url }, stores), CannotSave);
    await assert.rejects(replaceFile('page/b', { url }, stores), CannotSave);
  }
  assert.deepEqual([changes, lists.size], [[], 1]);
});

test('replacing a permanent file adds a permanent version', async () => {
  const { stores, stored, listed } = createStores({ [a]: { uploaded }, [a2]: upload }, { 'page/a': file(undefined, a) });
  await replaceFile('page/a', { url: a2 }, stores);
  assert.deepEqual(dates(stored), [undefined, undefined]);
  assert.deepEqual(listed(), { 'page/a': file(undefined, a, a2) });
});

test('a replacement that is refused keeps its expiry', async () => {
  const { stores, stored, changes } = createStores({ [a]: { uploaded }, [a2]: upload }, { 'downloads/a': file(undefined, a.replace('images', 'downloads')) });
  await assert.rejects(replaceFile('downloads/a', { url: a2 }, stores), /can’t be replaced with an image/);
  await assert.rejects(replaceFile('page/other', { url: a2 }, stores), /no image or file/);
  assert.deepEqual([changes, stored[a2].expires], [[], in7Days]);
});

test('all versions of a file that can expire go together, at the latest date', async () => {
  for (const [old, expected] of [[soon, in7Days], [in30Days, in30Days]]) {
    const { stores, stored, listed } = createStores({ [a]: { uploaded, expires: old }, [a2]: upload }, { 'page/a': file(old, a) });
    await replaceFile('page/a', { url: a2 }, stores);
    assert.deepEqual(dates(stored), [expected, expected]);
    assert.deepEqual(listed(), { 'page/a': file(expected, a, a2) });
  }
});

test('a version that is put back lasts as long as the one it replaces', async () => {
  const { stores, stored, listed } = createStores({ [a]: { uploaded, expires: soon }, [a2]: upload }, { 'page/a': file(in7Days, a, a2) });
  await restoreVersion('page/a', a, stores);
  assert.deepEqual(dates(stored), [in7Days, in7Days]);
  assert.deepEqual(listed(), { 'page/a': file(in7Days, a2, a) });

  const permanent = createStores({ [a]: upload, [a2]: { uploaded } }, { 'page/a': file(undefined, a, a2) });
  await restoreVersion('page/a', a, permanent.stores);
  assert.deepEqual(dates(permanent.stored), [undefined, undefined]);
});

test('an old version that has gone doesn’t stop a file being replaced, but can’t be put back', async () => {
  const { stores, listed } = createStores({ [a2]: upload, [a3]: upload }, { 'page/a': file(in7Days, a, a2) });
  await replaceFile('page/a', { url: a3 }, stores);
  assert.deepEqual(listed(), { 'page/a': file(in7Days, a, a2, a3) });
  await assert.rejects(restoreVersion('page/a', a, stores), CannotSave);
});

for (const change of ['replaced', 'put back'] as const) {
  test(`a file that is ${change} stays permanent, and isn’t lost, whatever builds are running`, async () => {
    for (let run = 0; run < 1000; run++) {
      // each step waits its turn, and the next is picked at random
      const waiting: (() => void)[] = [];
      const turn = () => new Promise<void>((done) => waiting.push(done));
      const isLive = run % 2 === 0;
      const versions = change === 'replaced' ? [a] : [a2, a];
      const all = createStores({ [a]: { uploaded, expires: soon }, [a2]: upload }, { 'page/a': file(soon, ...versions) }, { find: turn, setDays: turn, load: turn, create: turn });

      let finished = false;
      const order: number[] = [];
      const jobs = Promise.all([
        change === 'replaced' ? replaceFile('page/a', { url: a2 }, all.stores) : restoreVersion('page/a', a2, all.stores),
        keepFiles('preview', ['media:page/a'], all.stores),
        isLive && keepFiles('production', ['media:page/a'], all.stores),
      ]).finally(() => (finished = true));
      while (!finished) {
        const next = Math.floor(Math.random() * waiting.length);
        if (waiting.length > 1) order.push(next);
        waiting.splice(next, 1)[0]?.();
        await new Promise((done) => setImmediate(done));
      }
      await jobs;

      const listed = all.listed()['page/a'];
      assert.equal(listed.versions.at(-1)!.url, a2);
      assert.equal(listed.expires, isLive ? undefined : all.stored[a2].expires, `order ${order}`);
      if (isLive) assert.deepEqual(dates(all.stored), [undefined, undefined], `order ${order}`);
      // whichever finishes first, the new version lasts as long as the preview promised
      else assert.ok(all.stored[a2].expires! >= in30Days, `order ${order}`);
    }
  });
}

test('files that have expired aren’t listed, unless a build has kept them', async () => {
  const { stores } = createStores(
    { [a]: { uploaded, expires: past }, [a2]: { uploaded, expires: later }, [a3]: { uploaded }, [b]: { uploaded, expires: soon } },
    { 'page/waiting': file(past, a), 'page/gone': file(past, image('gone')), 'page/kept': file(past, a2), 'page/permanent': file(past, a3), 'page/b': file(soon, b) },
  );
  assert.deepEqual((await loadCurrentFiles(stores)).files, {
    'page/kept': file(later, a2),
    'page/permanent': { ...file(undefined, a3), expires: undefined },
    'page/b': file(soon, b),
  });
});

test('a file goes at its date, not before', async () => {
  const names = async (time: string) => Object.keys((await loadCurrentFiles({ ...stores, now: new Date(time) })).files);
  const { stores } = createStores({ [a]: upload }, { 'page/a': file(in7Days, a) });
  assert.deepEqual(await names('2026-12-22T23:59:59.999Z'), ['page/a']);
  assert.deepEqual(await names(in7Days), []);
});

test('a permanent file isn’t checked, so it’s listed even if the store has a problem', async () => {
  const { stores } = createStores({}, { 'page/a': file(undefined, a) }, { find: () => Promise.reject(new Error('offline')) });
  assert.ok((await loadCurrentFiles(stores)).files['page/a']);
});

test('the name and address of an expired file can be used again', async () => {
  const expired: Registry['files'] = { 'page/a': file(past, a), 'page/b': file(past, b), 'page/kept': file(past, a2) };
  const jpg = a.replace('.png', '.jpg');

  // the store has deleted it, so the same address is free
  const same = createStores({ [a]: upload, [a2]: { uploaded, expires: later } }, expired);
  assert.deepEqual(await addFile({ url: a, width: 9, height: 9 }, same.stores), { name: 'page/a', expires: in7Days });
  assert.deepEqual(same.listed(), { 'page/a': { versions: [{ url: a, width: 9, height: 9 }], expires: in7Days }, 'page/kept': file(past, a2) });

  // the store hasn't deleted it yet, so this has another address
  const other = createStores({ [a]: { uploaded, expires: past }, [jpg]: upload, [a2]: { uploaded, expires: later } }, expired);
  assert.deepEqual(await addFile({ url: jpg }, other.stores), { name: 'page/a', expires: in7Days });
  assert.deepEqual(other.listed()['page/a'], file(in7Days, jpg));
});

test('extending a file gives whole days, and never shortens or limits one that lasts longer', async () => {
  const { stores, stored, changes } = createStores({ [a]: { uploaded: '2026-11-20T23:00:00Z', expires: soon }, [a2]: { uploaded, expires: later }, [b]: { uploaded } }, {});
  for (const url of [a, a2, b]) await extend(url, new Date(in7Days), stores.files);
  assert.deepEqual([dates(stored), changes.length], [[in7Days, later, undefined], 1]);
});

test('dates are in Melbourne', () => {
  assert.equal(expiryNote('2026-12-23T00:00:00.000Z'), 'Deleted on 23 December unless you open a pull request');
  assert.equal(expiryNote('2026-12-23T13:30:00.000Z'), 'Deleted on 24 December unless you open a pull request');
});

test('a page is warned about files that go within 2 days, even if it has a mistake in it', () => {
  const at = (time: string) => file(time, a);
  const files = { 'page/a': at('2026-12-17T00:00:00.000Z'), 'page/edge': at('2026-12-17T05:30:00.000Z'), 'page/later': at('2026-12-18T00:00:00.000Z'), 'page/b': file(undefined, b) };
  const page = 'Text <\n\n![A](media:page/a) ![B](media:page/b)\n![A](media:page/a)\n<Card href="media:page/edge" />\n[L](media:page/later) [?](media:page/other) media:constructor';
  assert.deepEqual(findExpiring(page, { files }, now), [
    { line: 3, message: '“page/a” will be deleted on 17 December unless you open a pull request.' },
    { line: 5, message: '“page/edge” will be deleted on 17 December unless you open a pull request.' },
  ]);
});
