import type { FileVersion, Registry } from './types';

export interface ListedFile {
  /** its permanent name, such as `search-tab/search-results` */
  name: string;
  /** the address of its current version */
  url: string;
  /** where it is in the store, such as `images/shared/example.png` */
  path: string;
}

/** The current version of each file, for choosing from. */
export function listFiles({ files }: Registry): ListedFile[] {
  return Object.entries(files)
    .map(([name, { versions }]) => {
      const { url } = versions.at(-1)!;
      return { name, url, path: new URL(url).pathname.slice(1) };
    })
    .sort((a, b) => (a.path < b.path ? -1 : 1));
}

/** An address for a file that has no name yet, with an image's size at the end so the page can leave room for it. */
export function addressOf({ url, width, height }: FileVersion) {
  return width && height ? `${url}#${width}x${height}` : url;
}
