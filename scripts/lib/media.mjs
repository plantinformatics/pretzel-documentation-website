export const storeHost = 'kyn4xxfhnpebbs3t.public.blob.vercel-storage.com';

/** A file's address, from its path in our store. */
export const storeAddress = (path) => `https://${storeHost}/${path}`;

/** What to put in a page to use a file, from its name in the list. */
export const mediaAddress = (name) => `media:${name}`;

/** The name in an address such as `media:search-tab/search-results`. Other addresses don't have one. */
export const nameIn = (url) => (url.startsWith('media:') ? url.slice('media:'.length) : undefined);

const word = '[a-z0-9]+(?:-[a-z0-9]+)*';
const imageFile = `${word}\\.(?:png|jpg|jpeg|gif|svg|webp)`;

const schemes = [
  new RegExp(`^images/${word}/${word}/${imageFile}$`),
  new RegExp(`^images/(?:shared|home)/${imageFile}$`),
  new RegExp(`^downloads/workshops/\\d{4}-${word}/${word}\\.[a-z0-9]+$`),
  new RegExp(`^downloads/upload-templates/${word}\\.[a-z0-9]+$`),
  new RegExp(`^downloads/shared/${word}\\.[a-z0-9]+$`),
  new RegExp(`^downloads/(?!workshops/|upload-templates/|shared/)${word}/${word}/${word}\\.[a-z0-9]+$`),
];

/** Why a path in Blob doesn't follow the naming scheme, or `undefined` if it does. */
export function pathProblem(path) {
  if (/\/(?:\d+|(?:image|img|step|figure|fig|screenshot)(?:-?\d+)?)(?:-[^/]*)?\.[a-z]+$/.test(path)) {
    return 'Name the file after what it shows, such as "search-results.png".';
  }
  if (!schemes.some((scheme) => scheme.test(path))) {
    return [
      'The path must be in lowercase, with words joined by hyphens, and look like one of:',
      '  images/<section>/<page>/<what-it-shows>.png',
      '  images/shared/<what-it-shows>.png',
      '  images/home/<what-it-shows>.png',
      '  downloads/<section>/<page>/<file>.pdf',
      '  downloads/shared/<file>.pdf',
      '  downloads/workshops/<year>-<event>/<file>.pdf',
      '  downloads/upload-templates/<file>.xlsx',
    ].join('\n');
  }
}

/**
 * Whether an address is for a file the page builder could have uploaded. These aren't in
 * media.json, so an image has its size at the end of its address, such as `#1200x800`.
 */
export function isUploaded(url) {
  if (!URL.canParse(url)) return false;
  const { protocol, host, pathname } = new URL(url);
  return protocol === 'https:' && host === storeHost && !pathProblem(pathname.slice(1));
}

/** The size at the end of an uploaded image's address. */
export function sizeInAddress(url) {
  const [, width, height] = /#(\d+)x(\d+)$/.exec(url) ?? [];
  return width && isUploaded(url) ? { width: Number(width), height: Number(height) } : undefined;
}
