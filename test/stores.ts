import type { FileStore } from '../src/media/files';
import type { RegistryStore } from '../src/media/registry';
import type { Registry } from '../src/media/types';

const day = 24 * 60 * 60 * 1000;
export const now = new Date('2026-12-15T05:30:00Z');
export const in30Days = '2027-01-15T00:00:00.000Z';
export const soon = '2026-12-20T00:00:00.000Z';
export const later = '2027-03-01T00:00:00.000Z';

export interface Stored {
  uploaded: string;
  expires?: string;
}
type Hooks = Partial<Record<'find' | 'setDays' | 'load' | 'create', (url: string) => unknown>>;

/** A file store and list that work like the real ones. Hooks run before a step, to let something else happen first. */
export function createStores(uploads: Record<string, Stored>, files: Registry['files'], hooks: Hooks = {}) {
  const stored = structuredClone(uploads);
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

/** A file in the list. */
export const file = (expires: string | undefined, ...urls: string[]) => ({ versions: urls.map((url) => ({ url })), ...(expires && { expires }) });
