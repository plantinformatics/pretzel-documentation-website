import type { Registry } from './types';

export interface ListedFile {
  /** its permanent name, such as `search-tab/search-results` */
  name: string;
  /** the address of its current version */
  url: string;
  /** where it is in the store, such as `images/shared/example.png` */
  path: string;
  /** whether it has versions that aren't in use */
  hasOthers: boolean;
  /** when it will be deleted, unless it's permanent */
  expires?: string;
}

/** The current version of each file, for choosing from. */
export function listFiles({ files }: Registry): ListedFile[] {
  return Object.entries(files)
    .map(([name, { versions, expires }]) => {
      const { url } = versions.at(-1)!;
      return { name, url, path: new URL(url).pathname.slice(1), hasOthers: versions.length > 1, expires };
    })
    .sort((a, b) => (a.path < b.path ? -1 : 1));
}
