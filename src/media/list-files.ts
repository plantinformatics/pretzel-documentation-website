import type { FileVersion, Registry } from './types';

export interface ListedFile {
  /** what to put in a page */
  address: string;
  /** where it is in the store, such as `images/shared/example.png` */
  path: string;
}

/** The current version of each file, for choosing from. */
export function listFiles({ files }: Registry): ListedFile[] {
  return Object.values(files)
    .map(({ versions }) => versions.at(-1)!)
    .map((version) => ({ address: addressOf(version), path: new URL(version.url).pathname.slice(1) }))
    .sort((a, b) => (a.path < b.path ? -1 : 1));
}

/** An address for a page, with an image's size at the end so the page can leave room for it. */
export function addressOf({ url, width, height }: FileVersion) {
  return width && height ? `${url}#${width}x${height}` : url;
}
