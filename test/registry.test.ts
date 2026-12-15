import assert from 'node:assert/strict';
import { test } from 'node:test';
import media from '../media.json';
import { storeHost } from '../scripts/lib/media.mjs';
import { addFile, loadRegistry, type RegistryStore } from '../src/media/registry';

const address = (path: string) => `https://${storeHost}/${path}`;

/** A store that's slow enough for two people to save at once. */
function createStore() {
  const files = new Map<string, string>();
  const pause = () => new Promise((done) => setTimeout(done, 1));
  const store: RegistryStore = {
    async list() {
      await pause();
      return [...files.keys()];
    },
    async read(path) {
      await pause();
      return files.get(path)!;
    },
    async create(path, text) {
      await pause();
      if (files.has(path)) return false;
      files.set(path, text);
      return true;
    },
  };
  return { files, store };
}

test('the first list has every file in media.json, each with its own name', async () => {
  const { files } = await loadRegistry(createStore().store);
  const versions = Object.values(files).map(({ versions }) => versions[0]);
  assert.equal(versions.length, Object.keys(media).length);
  assert.deepEqual(Object.fromEntries(versions.map(({ url, ...size }) => [url, size])), media);
});

test('an uploaded file is in the list, named after its page and what it shows', async () => {
  const { files, store } = createStore();
  const name = await addFile({ url: address('images/a-section/new-page/new-results.png'), width: 4, height: 3 }, store);
  assert.equal(name, 'new-page/new-results');
  assert.deepEqual([...files.keys()], ['registry/000001.json']);
  assert.deepEqual((await loadRegistry(store)).files[name].versions, [
    { url: address('images/a-section/new-page/new-results.png'), width: 4, height: 3 },
  ]);
});

test('files that would have the same name get different ones', async () => {
  const { store } = createStore();
  const add = (path: string) => addFile({ url: address(path) }, store);
  assert.equal(await add('images/one/new-page/a.png'), 'new-page/a');
  assert.equal(await add('images/two/new-page/a.png'), 'two/new-page/a');
  assert.equal(await add('images/two/new-page/a.gif'), 'two/new-page/a-2');
  assert.equal(await add('downloads/two/new-page/a.pdf'), 'two/new-page/a-3');
});

test('adding the same file again changes nothing', async () => {
  const { files, store } = createStore();
  const file = { url: address('images/one/new-page/a.png') };
  assert.equal(await addFile(file, store), await addFile(file, store));
  assert.equal(files.size, 1);
});

test('files saved at the same time are all kept', async () => {
  const { files, store } = createStore();
  const names = await Promise.all(
    ['a', 'b', 'c', 'd', 'e'].map((file) => addFile({ url: address(`images/one/new-page/${file}.png`) }, store)),
  );
  const list = await loadRegistry(store);
  for (const name of names) assert.ok(list.files[name], name);
  assert.equal(new Set(names).size, 5);
  assert.equal(files.size, 5);
});

test('the highest number is the current list, and saving keeps what it does not know about', async () => {
  const { files, store } = createStore();
  const list = (name: string) => JSON.stringify({ files: { [name]: { versions: [{ url: address('a.png') }], expires: '2027-01-01' } } });
  files.set('registry/000010.json', list('page/new'));
  files.set('registry/000009.json', list('page/old'));
  files.set('registry/notes.json', '{}');
  assert.deepEqual(Object.keys((await loadRegistry(store)).files), ['page/new']);

  await addFile({ url: address('images/one/new-page/a.png') }, store);
  assert.ok(files.has('registry/000011.json'));
  assert.equal((await loadRegistry(store)).files['page/new'].expires, '2027-01-01');
});

test('a list that cannot be loaded is an error, not an empty list', async () => {
  const { files, store } = createStore();
  const broken = { ...store, list: () => Promise.reject(new Error('offline')) };
  await assert.rejects(loadRegistry(broken), /offline/);
  await assert.rejects(addFile({ url: address('images/one/new-page/a.png') }, broken), /offline/);
  assert.equal(files.size, 0);
});
