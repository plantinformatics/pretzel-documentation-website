import assert from 'node:assert/strict';
import { test } from 'node:test';
import { storeHost } from '../scripts/lib/media.mjs';
import { addFile, CannotReplace, loadRegistry, type RegistryStore, replaceFile } from '../src/media/registry';

const address = (path: string) => `https://${storeHost}/${path}`;

/** A store with an empty list, that's slow enough for two people to save at once. */
function createStore() {
  const files = new Map([['registry/000001.json', '{"files":{}}']]);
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

test('an uploaded file is in the list, named after its page and what it shows', async () => {
  const { files, store } = createStore();
  const name = await addFile({ url: address('images/a-section/new-page/new-results.png'), width: 4, height: 3 }, store);
  assert.equal(name, 'new-page/new-results');
  assert.deepEqual([...files.keys()], ['registry/000001.json', 'registry/000002.json']);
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
  assert.equal(files.size, 2);
});

test('files saved at the same time are all kept', async () => {
  const { files, store } = createStore();
  const names = await Promise.all(
    ['a', 'b', 'c', 'd', 'e'].map((file) => addFile({ url: address(`images/one/new-page/${file}.png`) }, store)),
  );
  const list = await loadRegistry(store);
  for (const name of names) assert.ok(list.files[name], name);
  assert.equal(new Set(names).size, 5);
  assert.equal(files.size, 6);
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
  assert.equal(files.size, 1);
});

test('a store with no list is an error, as saving an empty one would lose every name', async () => {
  const { files, store } = createStore();
  files.clear();
  await assert.rejects(loadRegistry(store), /no list/);
  await assert.rejects(addFile({ url: address('images/one/new-page/a.png') }, store), /no list/);
  assert.equal(files.size, 0);
});

const photo = (version: string) => ({ url: address(`images/one/new-page/photo${version}.png`), width: 4, height: 3 });

test('a replacement becomes the last version of the same name, and the old file is kept', async () => {
  const { store } = createStore();
  const name = await addFile(photo(''), store);
  const before = await loadRegistry(store);
  const jpg = { url: address('images/one/new-page/photo-v2.jpg'), width: 8, height: 6 };
  await replaceFile(name, jpg, store);
  assert.deepEqual(await loadRegistry(store), { files: { ...before.files, [name]: { versions: [photo(''), jpg] } } });
});

test('a replacement keeps what it does not know about', async () => {
  const { files, store } = createStore();
  files.set('registry/000001.json', JSON.stringify({ extra: 1, files: { 'page/a': { versions: [photo('')], expires: '2027-01-01' } } }));
  await replaceFile('page/a', photo('-v2'), store);
  assert.deepEqual(JSON.parse(files.get('registry/000002.json')!), {
    extra: 1,
    files: { 'page/a': { versions: [photo(''), photo('-v2')], expires: '2027-01-01' } },
  });
});

test('replacements and uploads saved at the same time are all kept', async () => {
  const { store } = createStore();
  const name = await addFile(photo(''), store);
  const other = await addFile({ url: address('images/one/new-page/other.png') }, store);
  const replacements = ['-v2', '-v3', '-v4'].map(photo);
  const [added] = await Promise.all([
    addFile({ url: address('images/one/new-page/new.png') }, store),
    replaceFile(other, { url: address('images/one/new-page/other-v2.png') }, store),
    ...replacements.map((file) => replaceFile(name, file, store)),
  ]);

  const { files } = await loadRegistry(store);
  const urls = (name: string) => files[name].versions.map(({ url }) => url);
  assert.equal(urls(name)[0], photo('').url);
  assert.deepEqual(urls(name).slice(1).sort(), replacements.map(({ url }) => url));
  assert.deepEqual(urls(other), [address('images/one/new-page/other.png'), address('images/one/new-page/other-v2.png')]);
  assert.ok(files[added]);
});

test('asking for the same replacement again changes nothing', async () => {
  const { files, store } = createStore();
  const name = await addFile(photo(''), store);
  const saved = files.size;
  await replaceFile(name, photo('-v2'), store);
  await replaceFile(name, photo('-v2'), store);
  assert.equal(files.size, saved + 1);
});

test('a replacement needs a name that exists and the same kind of file', async () => {
  const { files, store } = createStore();
  const image = await addFile(photo(''), store);
  const manual = await addFile({ url: address('downloads/one/new-page/manual.pdf') }, store);
  const saved = files.size;

  for (const name of ['new-page/phto', 'constructor']) {
    await assert.rejects(replaceFile(name, photo('-v2'), store), (error) => error instanceof CannotReplace && error.message.includes(`“${name}”`));
  }
  const sheet = { url: address('downloads/one/new-page/manual.xlsx') };
  await assert.rejects(replaceFile(image, sheet, store), /only be replaced with an image/);
  await assert.rejects(replaceFile(manual, photo('-v2'), store), /can’t be replaced with an image/);
  assert.equal(files.size, saved);

  await replaceFile(manual, sheet, store);
  assert.equal((await loadRegistry(store)).files[manual].versions.length, 2);
});
