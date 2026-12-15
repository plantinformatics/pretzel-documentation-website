/** The uploaded files themselves, and when they'll be deleted. The list of them is in `registry.ts`. */
import { BlobNotFoundError, head, setTtl } from '@vercel/blob';

export interface StoredFile {
  uploaded: Date;
  /** when it will be deleted. Permanent files don't have one. */
  expires?: Date;
}

/** Where the files are kept. */
export interface FileStore {
  /** `undefined` if it isn't there */
  find(url: string): Promise<StoredFile | undefined>;
  /** Delete a file this many days after its upload, or never if it's `null`. */
  setDays(url: string, days: number | null): Promise<void>;
}

export const day = 24 * 60 * 60 * 1000;

/** Whether a date has passed. The store can take another day to delete the file, but it can't be relied on. */
export const hasPassed = (expires: Date | string | undefined, now: Date) => !!expires && new Date(expires) <= now;

/** Make a file last until a date, unless it's permanent or already will. */
export const extend = (url: string, until: Date, files: FileStore) =>
  keep(url, files, (expires) => expires >= until, ({ uploaded }) =>
    // the store counts whole days from the upload, not from now, and deletes files at the end of the last one
    Math.ceil(until.getTime() / day) - Math.floor(uploaded.getTime() / day) - 1);

export const makePermanent = (url: string, files: FileStore) => keep(url, files, () => false, () => null);

/**
 * Change when a file will be deleted, unless it's permanent or its date is already good enough, and check that it worked.
 * Someone replacing a file and a build can do this at once, and the store keeps the last date it's given, so it may take more than one try.
 */
async function keep(url: string, files: FileStore, isEnough: (expires: Date) => boolean, daysFor: (file: StoredFile) => number | null) {
  for (let attempt = 1; ; attempt++) {
    const file = await files.find(url);
    if (file && (!file.expires || isEnough(file.expires))) return;
    if (!file || attempt === 5) throw new Error(`This file couldn’t be kept, so it may have been deleted: ${url}`);
    await files.setDays(url, daysFor(file));
  }
}

export const blobFiles: FileStore = {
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
    try {
      await setTtl(url, { ttlDays: days });
    } catch (error) {
      // whoever asked looks at the file again, and explains that it has gone
      if (!(error instanceof BlobNotFoundError)) throw error;
    }
  },
};
