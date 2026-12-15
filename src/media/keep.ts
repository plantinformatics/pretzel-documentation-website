/**
 * Keep the files that pages use. New uploads are deleted after a while, and builds stop that happening
 * to the ones in use. See `docs/adr/0003-media-list-in-blob.md`.
 *
 * A mistake here deletes images from the live site, and they can't be brought back. If in doubt, a file is kept.
 */
import { BlobNotFoundError, head, setTtl } from '@vercel/blob';
import { nameIn } from '../../scripts/lib/media.mjs';
import { loadRegistry, type RegistryStore, setExpiries } from './registry';
import type { Registry } from './types';

/** The files themselves. The list is kept separately. */
export interface FileStore {
  /** When a file was uploaded and when it will be deleted, or `undefined` if it isn't there. */
  find(url: string): Promise<{ uploaded: Date; expires?: Date } | undefined>;
  /** Delete a file this many days after its upload, or never if it's `null`. */
  setDays(url: string, days: number | null): Promise<void>;
}

interface Stores {
  files?: FileStore;
  list?: RegistryStore;
  now?: Date;
  /** how long to wait between requests, in milliseconds */
  wait?: number;
}

type Build = 'production' | 'preview';

const day = 24 * 60 * 60 * 1000;
const previewDays = 30;

/**
 * Which kind of Vercel build this is, or `undefined` for a build anywhere else, which mustn't change files.
 * Local builds have the live site's token, so that doesn't tell us.
 */
export function findBuild({ VERCEL, VERCEL_ENV, VERCEL_URL }: Record<string, string | undefined>): Build | undefined {
  if (VERCEL_ENV !== 'production' && VERCEL_ENV !== 'preview') return;
  // `vercel env pull` can copy the others to a computer, but leaves the address empty
  if (VERCEL && VERCEL_URL) return VERCEL_ENV;
  throw new Error(
    `VERCEL_ENV is “${VERCEL_ENV}”, but this isn’t running on Vercel. On your own computer, run: bunx vercel env pull .env.local --environment=development`,
  );
}

/**
 * Keep the files that a build uses: for good if it's the live site, or for 30 days if it's a preview.
 *
 * @param used names such as `media:search-tab/search-results`, or addresses in our store
 * @returns the names of the files it changed
 */
export async function keepFiles(build: Build, used: string[], { files = blobFiles, list, now = new Date(), wait = 200 }: Stores = {}) {
  const { files: listed } = await loadRegistry(list);
  const problems: string[] = [];

  const names = new Set<string>();
  const needed = new Set<string>();
  for (const media of new Set(used)) {
    const name = nameIn(media) ?? Object.keys(listed).find((name) => listed[name].versions.some(({ url }) => url === media));
    if (name === undefined || !Object.hasOwn(listed, name)) {
      problems.push(`${media} isn’t in the list of images and files`);
    } else {
      names.add(name);
      needed.add(nameIn(media) === undefined ? media : listed[name].versions.at(-1)!.url);
    }
  }

  const expiring = new Set([...names].filter((name) => listed[name].expires));
  const gone = new Set<string>();
  const versions = [...names].flatMap((name) => listed[name].versions.map(({ url }) => ({ name, url })));
  await eachSlowly(versions, wait, async ({ name, url }) => {
    const file = await retry(wait, () => files.find(url));
    if (file?.expires) expiring.add(name);
    if (file) return;
    gone.add(url);
    if (needed.has(url)) problems.push(`${name} isn’t in our file store: ${url}`);
    else console.warn(`An old version of ${name} isn’t in our file store: ${url}`);
  });
  if (problems.length > 0) throw new Error(`Some images or files can’t be kept:\n${problems.join('\n')}`);

  const changing = [...expiring];
  const urlsIn = (from: Registry['files'], names: string[]) =>
    names.flatMap((name) => (from[name] ?? listed[name]).versions.map(({ url }) => url)).filter((url) => !gone.has(url));
  const keepForGood = (urls: string[]) => eachSlowly(urls, wait, (url) => retry(wait, () => makePermanent(url, files)));

  if (build === 'production') {
    // the list first, so that a preview build running at the same time can see it and undo its own change
    const { files: latest } = await setExpiries(new Map(changing.map((name) => [name, undefined])), list);
    await keepForGood(urlsIn(latest, changing));
    return changing;
  }

  const temporary = changing.filter((name) => listed[name].expires);
  const failure = await eachSlowly(urlsIn(listed, temporary), wait, (url) => extend(url, files, now)).then(
    () => undefined,
    (error) => ({ error }),
  );

  // The store would give an expiry to a file that has just become permanent. So look at the list again
  // and undo that, even if something above went wrong.
  const { files: latest } = await retry(wait, () => loadRegistry(list));
  await keepForGood(urlsIn(latest, changing.filter((name) => !latest[name]?.expires)));
  if (failure) throw failure.error;

  const expiries = new Map<string, string | undefined>();
  await eachSlowly(changing.filter((name) => latest[name]?.expires), wait, async (name) => {
    const dates = await Promise.all(urlsIn(latest, [name]).map(async (url) => (await files.find(url))?.expires));
    // only permanent if every version is
    expiries.set(name, (dates.at(-1) ?? dates.find(Boolean))?.toISOString());
  });
  await setExpiries(expiries, list);
  return changing.filter((name) => !expiries.has(name) || expiries.get(name) !== listed[name].expires);
}

/** Make a file last at least 30 more days, unless it's permanent or already will. */
async function extend(url: string, files: FileStore, now: Date) {
  const enough = new Date(now.getTime() + previewDays * day);
  const isKept = (file: { expires?: Date } | undefined) => file && (!file.expires || file.expires >= enough);

  const before = await files.find(url);
  if (isKept(before)) return;
  if (before) {
    // the store counts whole days from the upload, not from now
    const age = Math.floor(now.getTime() / day) - Math.floor(before.uploaded.getTime() / day);
    await files.setDays(url, age + previewDays);
  }
  if (!isKept(await files.find(url))) throw new Error(`This file couldn’t be kept for ${previewDays} days: ${url}`);
}

async function makePermanent(url: string, files: FileStore) {
  if ((await files.find(url))?.expires) await files.setDays(url, null);
  const after = await files.find(url);
  if (!after || after.expires) throw new Error(`This file couldn’t be kept for good: ${url}`);
}

async function retry<T>(wait: number, action: () => Promise<T>) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await action();
    } catch (error) {
      if (attempt === 5) throw error;
      await sleep(wait * 2 ** attempt);
    }
  }
}

/**
 * Do something for every item, a few at a time because the store limits requests each second.
 * An error is thrown only once they've all finished, so that none is still changing a file.
 */
async function eachSlowly<T>(items: T[], wait: number, action: (item: T) => Promise<void>) {
  const errors: unknown[] = [];
  for (let start = 0; start < items.length; start += 10) {
    if (start > 0) await sleep(wait);
    await Promise.all(items.slice(start, start + 10).map((item) => action(item).catch((error) => errors.push(error))));
  }
  if (errors.length > 0) throw errors[0];
}

const sleep = (time: number) => new Promise((done) => setTimeout(done, time));

const blobFiles: FileStore = {
  async find(url) {
    try {
      const { uploadedAt, expiresAt } = await head(url);
      return { uploaded: uploadedAt, expires: expiresAt };
    } catch (error) {
      if (error instanceof BlobNotFoundError) return;
      throw error;
    }
  },
  async setDays(url, days) {
    await setTtl(url, { ttlDays: days });
  },
};
