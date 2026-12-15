/**
 * The list of images and downloads, kept in our Blob store. See `docs/adr/0003-media-list-in-blob.md`.
 *
 * Each save is a new numbered file, such as `registry/000042.json`, and the highest number is the
 * current list. A numbered file never changes, so a cached copy is never wrong.
 */
import { BlobNotFoundError, head, list, put } from '@vercel/blob';
import { storeAddress } from '../../scripts/lib/media.mjs';
import { kindOf } from '../builder/upload';
import type { FileVersion, Registry } from './types';

/** Where the numbered files are kept. */
export interface RegistryStore {
  /** the paths of all the numbered files */
  list(): Promise<string[]>;
  read(path: string): Promise<string>;
  /** Add a file, or give `false` if there's already one there. */
  create(path: string, text: string): Promise<boolean>;
}

const folder = 'registry/';
const attempts = 20;

/** The current list of images and downloads. */
export async function loadRegistry(store: RegistryStore = blobStore): Promise<Registry> {
  return (await loadLatest(store)).registry;
}

/** Add an uploaded file to the list, and give its permanent name. */
export function addFile(file: FileVersion, store: RegistryStore = blobStore): Promise<string> {
  return save(store, (files) => {
    const existing = Object.entries(files).find(([, { versions }]) => hasVersion(versions, file));
    if (existing) return { result: existing[0] };

    const name = nameFor(file.url, files);
    return { result: name, changed: { [name]: { versions: [file] } } };
  });
}

/** A change to a file's versions that isn't possible, with a message for the person who asked. */
export class CannotReplace extends Error {}

/** Make an uploaded file the current version of a name. The earlier versions are kept, and so is when it expires. */
export function replaceFile(name: string, file: FileVersion, store: RegistryStore = blobStore): Promise<void> {
  return save(store, (files) => {
    const { versions } = findFile(name, files);
    const kind = kindAt(versions.at(-1)!.url);
    // the type can change, such as PNG to JPG or XLS to XLSX, as a page shows or links to either in the same way
    if (kindAt(file.url) !== kind) {
      throw new CannotReplace(kind === 'image' ? 'An image can only be replaced with an image.' : 'A file can’t be replaced with an image.');
    }
    // asked again, because the first answer was lost
    if (hasVersion(versions, file)) return { result: undefined };

    return { result: undefined, changed: { [name]: { ...files[name], versions: [...versions, file] } } };
  });
}

/** Make an earlier version of a file the current one again, by moving it to the end. Every version is kept, so this can be undone too. */
export function restoreVersion(name: string, url: string, store: RegistryStore = blobStore): Promise<void> {
  return save(store, (files) => {
    const { versions } = findFile(name, files);
    const version = versions.find((version) => version.url === url);
    if (!version) throw new CannotReplace(`That isn’t a version of “${name}”.`);
    // asked twice, or someone else has already put it back
    if (version === versions.at(-1)) return { result: undefined };

    const others = versions.filter((other) => other !== version);
    return { result: undefined, changed: { [name]: { ...files[name], versions: [...others, version] } } };
  });
}

function findFile(name: string, files: Registry['files']) {
  if (!Object.hasOwn(files, name)) throw new CannotReplace(`There’s no image or file called “${name}”.`);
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

/** Save a change to some files, keeping what others save at the same time. Nothing is saved if nothing changed. */
async function save<Result>(
  store: RegistryStore,
  change: (files: Registry['files']) => { result: Result; changed?: Registry['files'] },
): Promise<Result> {
  for (let attempt = 0; attempt < attempts; attempt++) {
    const { number, registry } = await loadLatest(store);
    const { result, changed } = change(registry.files);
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
      if (await exists(path)) return false;
      throw error;
    }
  },
};

/** Whether a file is in our store. */
export const exists = async (path: string) => !!(await uploadedAt(path));

/** When a file reached our store, or `undefined` if it isn't there. */
export async function uploadedAt(path: string): Promise<Date | undefined> {
  try {
    return (await head(path)).uploadedAt;
  } catch (error) {
    if (error instanceof BlobNotFoundError) return undefined;
    throw error;
  }
}
