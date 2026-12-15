import { fromMarkdown } from 'mdast-util-from-markdown';
import { visit } from 'unist-util-visit';

export const storeHost = 'kyn4xxfhnpebbs3t.public.blob.vercel-storage.com';

/** A file's address, from its path in our store. */
export const storeAddress = (path) => `https://${storeHost}/${path}`;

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

// our store, and the places files were kept before it
const fileHosts =
  /https:\/\/(?:[\w-]+\.public\.blob\.vercel-storage\.com|github\.com\/user-attachments|raw\.githubusercontent\.com|pretzel-images-public\.)[^\s)"'>\]]*/g;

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

/** Images and downloads in a page that aren't in our Blob store. */
export function findStrayMedia(page, media) {
  return findMedia(page).filter((url) => !(url in media) && !isUploaded(url));
}

/** Images and downloads in a page that were uploaded from the page builder. */
export function findUploadedMedia(page, media) {
  return findMedia(page).filter((url) => !(url in media) && isUploaded(url));
}

function findMedia(page) {
  const found = [];

  visit(fromMarkdown(page), (node) => {
    if (node.type === 'image' || node.type === 'definition' || node.type === 'link') {
      const isImage = node.type === 'image' || /\.(?:png|jpe?g|gif|svg|webp)$/i.test(node.url);
      if (isImage || node.url.match(fileHosts)) found.push(node.url);
    }
    if (node.type === 'html') {
      const html = node.value.replace(/<!--[\s\S]*?-->/g, '');
      for (const [, quoted, bare] of html.matchAll(/<img\b[^>]*?\bsrc=(?:["']([^"']+)|([^\s"'>]+))/gi)) {
        found.push(quoted ?? bare);
      }
      found.push(...(html.match(fileHosts) ?? []));
    }
    if (node.type === 'text') found.push(...(node.value.match(fileHosts) ?? []));
  });

  return [...new Set(found)];
}
