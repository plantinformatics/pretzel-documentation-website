/**
 * The list of images and downloads, kept in our Blob store. See `docs/adr/0003-media-list-in-blob.md`.
 *
 * Each save is a new numbered file, such as `registry/000042.json`, and the highest number is the
 * current list. A numbered file never changes, so a cached copy is never wrong.
 */
import { isDeepStrictEqual } from 'node:util';
import { list, put } from '@vercel/blob';
import { storeAddress } from '../../scripts/lib/media.mjs';
import { kindOf } from '../builder/upload';
import { blobFiles, extend, type FileStore, hasPassed, makePermanent } from './files';
import type { FileVersion, MediaFile, Registry } from './types';

/** Where the numbered files are kept. */
export interface RegistryStore {
  /** the paths of all the numbered files */
  list(): Promise<string[]>;
  read(path: string): Promise<string>;
  /** Add a file, or give `false` if there's already one there. */
  create(path: string, text: string): Promise<boolean>;
}

export interface Stores {
  list?: RegistryStore;
  files?: FileStore;
  now?: Date;
}

const folder = 'registry/';
const attempts = 20;

/** Everything that's saved in the list, including files that have expired. Most code needs `loadCurrentFiles`. */
export async function loadRegistry(store: RegistryStore = blobStore): Promise<Registry> {
  return (await loadLatest(store)).registry;
}

/** The current list of images and downloads, without any that have expired. */
export async function loadCurrentFiles(stores: Stores = {}): Promise<Registry> {
  const registry = await loadRegistry(stores.list);
  return { ...registry, files: await withoutExpired(registry.files, stores) };
}

/**
 * A build may have kept a file for longer without being able to save that in the list. So a date that has
 * passed is checked in the store, and a file is only left out if they agree.
 */
async function withoutExpired(listed: Registry['files'], { files = blobFiles, now = new Date() }: Stores): Promise<Registry['files']> {
  const current = await Promise.all(
    Object.entries(listed).map(async ([name, file]): Promise<[string, MediaFile][]> => {
      if (!hasPassed(file.expires, now)) return [[name, file]];
      const stored = await files.find(file.versions.at(-1)!.url);
      if (!stored || hasPassed(stored.expires, now)) return [];
      return [[name, { ...file, expires: stored.expires?.toISOString() }]];
    }),
  );
  return Object.fromEntries(current.flat());
}

/** A change to the list that isn't possible, with a message for the person who asked. */
export class CannotSave extends Error {}

/** A name, and all the versions it should have. The last is the current one. */
type Plan = Pick<MediaFile, 'versions'> & { name: string };

/** Add an uploaded file to the list, and give its permanent name and when it will be deleted. */
export function addFile(file: FileVersion, stores: Stores = {}): Promise<{ name: string; expires?: string }> {
  return saveVersions(file.url, stores, (files) => {
    const existing = Object.entries(files).find(([, { versions }]) => hasVersion(versions, file));
    if (!existing) return { name: nameFor(file.url, files), versions: [file] };
    // its size may be different, if an expired file's address is being used again
    return { name: existing[0], versions: existing[1].versions.map((version) => (version.url === file.url ? { ...version, ...file } : version)) };
  });
}

/** Make an uploaded file the current version of a name. The earlier versions are kept, and a permanent file stays permanent. */
export async function replaceFile(name: string, file: FileVersion, stores: Stores = {}): Promise<void> {
  await saveVersions(file.url, stores, (files) => {
    const { versions } = findFile(name, files);
    const kind = kindAt(versions.at(-1)!.url);
    // the type can change, such as PNG to JPG or XLS to XLSX, as a page shows or links to either in the same way
    if (kindAt(file.url) !== kind) {
      throw new CannotSave(kind === 'image' ? 'An image can only be replaced with an image.' : 'A file can’t be replaced with an image.');
    }
    // it can be asked for again, if the first answer was lost
    return { name, versions: hasVersion(versions, file) ? versions : [...versions, file] };
  });
}

/** Make an earlier version of a file the current one again, by moving it to the end. Every version is kept, so this can be undone too. */
export async function restoreVersion(name: string, url: string, stores: Stores = {}): Promise<void> {
  await saveVersions(url, stores, (files) => {
    const { versions } = findFile(name, files);
    const version = versions.find((version) => version.url === url);
    if (!version) throw new CannotSave(`That isn’t a version of “${name}”.`);
    return { name, versions: [...versions.filter((other) => other !== version), version] };
  });
}

/**
 * Save the versions of a name, after making sure that they'll all last as long as each other, and for good
 * if the name is permanent. The list is only saved if the name hasn't changed since, as a build may be
 * keeping it for longer. Otherwise this starts again.
 *
 * @param url the version that has to be in the store
 * @param plan what to save. It can be asked more than once, so it mustn't change anything.
 */
async function saveVersions(url: string, stores: Stores, plan: (files: Registry['files']) => Plan): Promise<{ name: string; expires?: string }> {
  const { list, files = blobFiles, now = new Date() } = stores;
  for (let attempt = 0; attempt < attempts; attempt++) {
    const stored = await files.find(url);
    if (!stored || hasPassed(stored.expires, now)) throw new CannotSave('That file is no longer in our file store.');

    const { files: before } = await loadCurrentFiles(stores);
    const planned = plan(before);
    const { name, versions } = planned;
    const listed = Object.hasOwn(before, name) ? before[name] : undefined;
    const expires = await keepTogether(versions, listed, files);

    const saved = await save(list, async (files) => {
      const latest = await withoutExpired(files, stores);
      if (!isDeepStrictEqual(plan(latest), planned) || latest[name]?.expires !== listed?.expires) return { result: false };

      const file = { ...latest[name], versions, expires };
      if (JSON.stringify(file) === JSON.stringify(files[name])) return { result: true };
      // JSON leaves out files that are undefined, so the names of those that have expired can be used again
      const expired = Object.fromEntries(Object.keys(files).flatMap((name) => (Object.hasOwn(latest, name) ? [] : [[name, undefined]])));
      return { result: true, changed: { ...expired, [name]: file } };
    });
    if (saved) return { name, expires };
  }
  throw new Error('The list of files is too busy to save');
}

/**
 * Make all the versions of a file last as long as the one that lasts longest, so that an earlier one can be put back.
 *
 * @param listed what the list says about the file, if it's there
 * @returns when they'll be deleted, or `undefined` if they're permanent
 */
async function keepTogether(versions: FileVersion[], listed: MediaFile | undefined, files: FileStore) {
  const found = await Promise.all(versions.map(async ({ url }) => ({ url, stored: await files.find(url) })));
  // an old version may already have gone
  const here = found.flatMap(({ url, stored }) => (stored ? [{ url, expires: stored.expires?.toISOString() }] : []));
  const dates = [listed?.expires, ...here.map(({ expires }) => expires)].filter((date) => date !== undefined);

  if (dates.length === 0 || (listed && !listed.expires)) {
    await Promise.all(here.map(({ url }) => makePermanent(url, files)));
    return undefined;
  }
  const last = dates.sort().at(-1)!;
  await Promise.all(here.map(({ url }) => extend(url, new Date(last), files)));
  return last;
}

function findFile(name: string, files: Registry['files']) {
  if (!Object.hasOwn(files, name)) throw new CannotSave(`There’s no image or file called “${name}”.`);
  return files[name];
}

/**
 * Note when files will be deleted, or that they won't be if there's no date. A file that's
 * already permanent stays permanent.
 *
 * @returns the current files in the list
 */
export function setExpiries(expiries: Map<string, string | undefined>, store: RegistryStore = blobStore): Promise<Registry['files']> {
  return save(store, (files) => {
    const different = [...expiries].filter(([name, date]) => files[name]?.expires && files[name].expires !== date);
    if (different.length === 0) return { result: files };

    // JSON leaves out an expiry that's undefined
    const changed = Object.fromEntries(different.map(([name, expires]) => [name, { ...files[name], expires }]));
    return { result: { ...files, ...changed }, changed };
  });
}

const hasVersion = (versions: FileVersion[], file: FileVersion) => versions.some(({ url }) => url === file.url);
const kindAt = (url: string) => kindOf(new URL(url).pathname.slice(1));

interface Change<Result> {
  result: Result;
  /** files to add or change, or to take out if they're undefined */
  changed?: Record<string, MediaFile | undefined>;
}

/** Save a change to some files, keeping what others save at the same time. Nothing is saved if nothing changed. */
async function save<Result>(
  store: RegistryStore = blobStore,
  change: (files: Registry['files']) => Change<Result> | Promise<Change<Result>>,
): Promise<Result> {
  for (let attempt = 0; attempt < attempts; attempt++) {
    const { number, registry } = await loadLatest(store);
    const { result, changed } = await change(registry.files);
    if (!changed) return result;

    const files = { ...registry.files, ...changed };
    const path = `${folder}${String(number + 1).padStart(6, '0')}.json`;
    if (await store.create(path, JSON.stringify({ ...registry, files }))) return result;

    // someone else saved first, so make the change again to their list
    await new Promise((done) => setTimeout(done, Math.random() * 50 * attempt));
  }
  throw new Error('The list of files is too busy to save');
}

async function loadLatest(store: RegistryStore): Promise<{ number: number; registry: Registry }> {
  const numbered = (await store.list()).flatMap((path) => {
    const number = /^registry\/(\d+)\.json$/.exec(path)?.[1];
    return number ? [{ path, number: Number(number) }] : [];
  });
  // never an empty list, as saving it would lose every name
  if (numbered.length === 0) throw new Error('There’s no list of files in the store');

  const { path, number } = numbered.reduce((a, b) => (b.number > a.number ? b : a));
  return { number, registry: JSON.parse(await store.read(path)) };
}

/** A name that isn't taken, such as `search-tab/search-results`. */
function nameFor(url: string, files: Registry['files']) {
  const parts = new URL(url).pathname.replace(/\.[^./]+$/, '').split('/').slice(2);
  const short = parts.slice(-2).join('/');
  const long = parts.join('/');
  if (!(short in files)) return short;

  let name = long;
  for (let count = 2; name in files; count++) name = `${long}-${count}`;
  return name;
}

const blobStore: RegistryStore = {
  async list() {
    const paths: string[] = [];
    let cursor: string | undefined;
    do {
      const page = await list({ prefix: folder, cursor });
      paths.push(...page.blobs.map(({ pathname }) => pathname));
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return paths;
  },

  async read(path) {
    const response = await fetch(storeAddress(path));
    if (!response.ok) throw new Error(`Could not load ${path} (${response.status})`);
    return response.text();
  },

  async create(path, text) {
    try {
      await put(path, text, {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: false,
        contentType: 'application/json',
        cacheControlMaxAge: 365 * 24 * 60 * 60,
      });
      return true;
    } catch (error) {
      if (await blobFiles.find(path)) return false;
      throw error;
    }
  },
};
