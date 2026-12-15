import { pathProblem } from '../../scripts/lib/media.mjs';

export type UploadKind = 'image' | 'file';

export const uploadTypes: Record<UploadKind, string[]> = {
  image: ['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'],
  file: ['pdf', 'xlsx', 'xls', 'csv', 'tsv', 'txt', 'docx', 'pptx', 'zip', 'gz', 'json', 'vcf'],
};

/** in megabytes */
export const uploadLimits: Record<UploadKind, number> = { image: 20, file: 200 };

/** how long a new upload is kept, unless a pull request uses it */
export const uploadDays = 7;

const slug = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/[̀-ͯ'’]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export function extensionOf(fileName: string) {
  return /\.([^./]+)$/.exec(fileName)?.[1].toLowerCase() ?? '';
}

/** Where to keep a file for a page, such as `images/basic-functions/search-tab/results.png`. */
export function uploadPath(kind: UploadKind, page: string, name: string, extension: string) {
  const root = kind === 'image' ? 'images' : 'downloads';
  const file = `${slug(name)}.${extension}`;
  const parts = page.replace(/(\/?index)?\.mdx$/, '').split('/').map(slug).filter(Boolean);
  // the product is part of the section, as two products can have a user guide. Pretzel's sections came first, without it.
  if (parts.length > 2 && parts[0] === 'pretzel') parts.shift();
  const folder = [root, parts.slice(0, -1).join('-'), ...parts.slice(-1)].join('/');
  // some pages, such as the home page, have no folder of their own
  return pathProblem(`${folder}/a.${extension}`) ? `${root}/shared/${file}` : `${folder}/${file}`;
}

/** A name to start from, or nothing if the file's own name doesn't say what it is. */
export function suggestUploadName(fileName: string) {
  const name = slug(fileName.replace(/\.[^.]*$/, ''));
  return pathProblem(`images/shared/${name}.png`) ? '' : name;
}

/**
 * A new place for a new version of a file, beside the old one, such as `results-3f9a2c1b.png` for `results.png`.
 * It's different every time, as two people may replace a file at once.
 */
export function replacementPath(path: string, extension: string) {
  const unique = crypto.randomUUID().slice(0, 8);
  return path.replace(/(?:-[0-9a-f]{8})?\.[^./]+$/, `-${unique}.${extension}`);
}

/** What kind of file is at a path in our store. */
export const kindOf = (path: string): UploadKind => (path.startsWith('images/') ? 'image' : 'file');

/** What kind of upload a path is for, or `undefined` if it isn't allowed. */
export function uploadKind(path: string): UploadKind | undefined {
  const kind = kindOf(path);
  return !pathProblem(path) && uploadTypes[kind].includes(extensionOf(path)) ? kind : undefined;
}
