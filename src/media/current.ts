import { loadRegistry } from './registry';
import type { Registry } from './types';

const site = 'https://docs.plantinformatics.io/api/media/';

/** The current list: from the store if we have its token, or else from the live site, which needs no secrets. */
export async function fetchRegistry(): Promise<Registry> {
  try {
    if (process.env.BLOB_READ_WRITE_TOKEN) return await loadRegistry();

    const response = await fetch(site, { cache: 'no-store' });
    if (!response.ok) throw new Error(`${site} answered ${response.status}`);
    return await response.json();
  } catch (error) {
    const reason = error instanceof Error ? error.message : error;
    throw new Error(`The list of images and files couldn’t be loaded, so names such as media:search-tab/search-results can’t be looked up. ${reason}`, {
      cause: error,
    });
  }
}

const keepFor = 30_000;
let kept: { registry: Promise<Registry>; at: number } | undefined;

/** A list from the last 30 seconds, or a newer one if any of these names isn't in it. */
export async function recentRegistry(names: string[]): Promise<Registry> {
  if (kept && Date.now() - kept.at < keepFor) {
    const { registry, at } = kept;
    const { files } = await registry;
    // a name that's still missing a moment later doesn't exist, so don't ask each time
    if (Date.now() - at < 2_000 || names.every((name) => Object.hasOwn(files, name))) return registry;
  }

  const latest = { registry: fetchRegistry(), at: Date.now() };
  kept = latest;
  latest.registry.catch(() => {
    if (kept === latest) kept = undefined;
  });
  return latest.registry;
}
