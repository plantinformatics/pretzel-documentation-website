/**
 * The list of images and downloads, kept in our Blob store. See `docs/adr/0003-media-list-in-blob.md`.
 *
 * Each save is a new numbered file, such as `registry/000042.json`, and the highest number is the
 * current list. A numbered file never changes, so a cached copy is never wrong.
 */
import { BlobNotFoundError, head, list, put } from '@vercel/blob';
import media from '../../media.json';
import { storeAddress } from '../../scripts/lib/media.mjs';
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
export async function addFile(file: FileVersion, store: RegistryStore = blobStore): Promise<string> {
  let name!: string;
  await save(({ files }) => {
    const existing = Object.entries(files).find(([, { versions }]) => versions.some(({ url }) => url === file.url));
    name = existing?.[0] ?? nameFor(file.url, files);
    return existing ? files : { ...files, [name]: { versions: [file] } };
  }, store);
  return name;
}

/**
 * Note when files will be deleted, or that they won't be if there's no date. A file that's
 * already permanent stays permanent. Nothing is saved if nothing changed.
 *
 * @returns the current list
 */
export function setExpiries(expiries: Map<string, string | undefined>, store: RegistryStore = blobStore): Promise<Registry> {
  return save(({ files }) => {
    const changed = [...expiries].filter(([name, date]) => files[name]?.expires && files[name].expires !== date);
    if (changed.length === 0) return files;
    // JSON leaves out an expiry that's undefined
    return { ...files, ...Object.fromEntries(changed.map(([name, expires]) => [name, { ...files[name], expires }])) };
  }, store);
}

/** Save a change to the list, unless it gives back the same files. */
async function save(change: (registry: Registry) => Registry['files'], store: RegistryStore): Promise<Registry> {
  for (let attempt = 0; attempt < attempts; attempt++) {
    const { number, registry } = await loadLatest(store);
    const files = change(registry);
    if (files === registry.files) return registry;

    const changed = { ...registry, files };
    const path = `${folder}${String(number + 1).padStart(6, '0')}.json`;
    if (await store.create(path, JSON.stringify(changed))) return changed;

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
  if (numbered.length === 0) return { number: 0, registry: firstRegistry() };

  const { path, number } = numbered.reduce((a, b) => (b.number > a.number ? b : a));
  return { number, registry: JSON.parse(await store.read(path)) };
}

/** The files from before there was a list in the store. */
function firstRegistry(): Registry {
  const files: Registry['files'] = {};
  for (const [url, size] of Object.entries(media)) files[nameFor(url, files)] = { versions: [{ url, ...size }] };
  return { files };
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
export async function exists(path: string) {
  try {
    await head(path);
    return true;
  } catch (error) {
    if (error instanceof BlobNotFoundError) return false;
    throw error;
  }
}
