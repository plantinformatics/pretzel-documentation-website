import { createProcessor } from '@mdx-js/mdx';
import { remarkGfm } from 'fumadocs-core/mdx-plugins/remark-gfm';
import { visit } from 'unist-util-visit';
import { remarkBlockDirectives } from '../../src/markdown/remark-callouts.mjs';
import { isInStore, mediaAddress, nameIn, storeAddress } from './media.mjs';

// any Blob store, as well as the places files were kept before ours
const fileHosts =
  /(?:https?:)?\/\/(?:[\w-]+\.(?:public|private)\.blob\.vercel-storage\.com|(?:www\.)?github\.com\/user-attachments|(?:[\w-]+\.)?githubusercontent\.com|pretzel-images-public\.)[^\s)"'>\]]*/gi;
// more types than can be uploaded, to notice the others too
const imageName = /\.(?:png|jpe?g|gif|svg|webp|avif)(?:[?#]\S*)?$/i;
const imageSettings = ['image', 'poster', 'src', 'srcset'];

// reads the same Markdown as the site
const parser = createProcessor({ remarkPlugins: [remarkGfm, remarkBlockDirectives] });

/**
 * @typedef {{ url: string, line?: number, isImage: boolean }} Media
 * @typedef {import('../../src/media/types').Registry['files']} Files
 */

/**
 * Images and downloads in a page that aren't used by a name in the list.
 *
 * @param {string} page
 * @param {Files} files
 */
export const findStrayMedia = (page, files) => strayMedia(parse(page), files);

/**
 * The same as `findStrayMedia`, for a page that has already been parsed.
 *
 * @param {import('mdast').Root} tree
 * @param {Files} files
 */
export const strayMedia = (tree, files) =>
  listMedia(tree).filter(({ url }) => !Object.hasOwn(files, nameIn(url) ?? ''));

/**
 * Why a page can't use a name, or an address in our store. It's `undefined` if the name is in the list,
 * or the address is for another site.
 *
 * @param {string} url
 * @param {Files} files
 */
export function mediaProblem(url, files) {
  const name = nameIn(url);
  if (name !== undefined) {
    return Object.hasOwn(files, name)
      ? undefined
      : `There’s no image or file called “${name}”. Check its spelling. If it was uploaded but no pull request used it in time, it has been deleted, so upload it again with the Image or Download button in the page builder.`;
  }
  if (!isInStore(url)) return;

  // without endings such as an image's size, which some older drafts have
  const address = storeAddress(new URL(url, 'https://example.org').pathname.slice(1));
  const listed = Object.keys(files).find((name) => files[name].versions.some((version) => version.url === address));
  return listed === undefined
    ? `This address isn’t in our list of images and files: ${url} – upload it with the Image or Download button in the page builder, or choose one there.`
    : `Use ${mediaAddress(listed)} instead of this address: ${url}`;
}

/**
 * The names of the images and downloads that a page uses, each once.
 *
 * @param {string} page
 */
export const findNames = (page) => [...new Set(findMedia(parse(page)).flatMap(({ url }) => nameIn(url) ?? []))];

function parse(page) {
  // the settings at the top aren't Markdown, but their lines still count
  return parser.parse(page.replace(/^---\r?\n[\s\S]*?\r?\n---(?=\r?\n)/, (top) => top.replace(/[^\n]+/g, '')));
}

/** Each address once for each line it's on. @returns {Media[]} */
function listMedia(tree) {
  return [...new Map(findMedia(tree).map(({ url, line, isImage }) => [`${line} ${url}`, { url, line, isImage }])).values()];
}

/**
 * Everywhere that a page uses an image or download, with a way to change its address.
 *
 * @param {import('mdast').Root} tree
 * @returns {(Media & { replace: (url: string) => void })[]}
 */
export function findMedia(tree) {
  const found = [];
  const add = (url, line, isImage, replace) => found.push({ url, line, isImage, replace });

  const addLink = (url, line, replace) => {
    const isImage = imageName.test(url);
    // an image on another site can be linked to, as it isn't shown on the page
    if (nameIn(url) !== undefined || url.match(fileHosts) || (isImage && !/^(?:https?:)?\/\//i.test(url))) add(url, line, isImage, replace);
  };

  // each part is changed separately, so the others have to be kept
  const addSet = (srcset, line, replace) => {
    const parts = srcset.split(',').map((part) => part.trim().split(/\s+/));
    for (const part of parts) {
      if (part[0]) add(part[0], line, true, (address) => replace(((part[0] = address), parts.map((part) => part.join(' ')).join(', '))));
    }
  };

  const pictured = new Set();
  visit(tree, 'imageReference', ({ identifier }) => void pictured.add(identifier));

  visit(tree, (node) => {
    const line = node.position?.start.line;
    const replace = (url) => void (node.url = url);

    if (node.type === 'image') add(node.url, line, true, replace);
    if (node.type === 'link') addLink(node.url, line, replace);
    if (node.type === 'definition') {
      if (pictured.has(node.identifier)) add(node.url, line, true, replace);
      else addLink(node.url, line, replace);
    }
    if (node.type === 'text') {
      for (const { 0: url, index } of node.value.matchAll(fileHosts)) {
        add(url, line + node.value.slice(0, index).split('\n').length - 1, imageName.test(url), (address) => void (node.value = node.value.replace(url, () => address)));
      }
    }
    if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
      for (const attribute of node.attributes) {
        const line = attribute.position?.start.line ?? node.position?.start.line;
        for (const [name, value, replace] of settings(attribute)) {
          if (imageSettings.includes(name.toLowerCase())) {
            if (name.toLowerCase() !== 'srcset') add(value, line, true, replace);
            else addSet(value, line, replace);
          } else if (name === 'href') {
            addLink(value, line, replace);
          } else if (/^media:\S+$/.test(value) || value.match(fileHosts) || /^(?:(?:\w+:)?\/\/|\.{0,2}\/)\S*$/.test(value) && imageName.test(value)) {
            add(value, line, imageName.test(value), replace);
          }
        }
      }
    }
  });

  return found;
}

/** The text in a component's setting, with the name of what it's for and a way to change it. */
function settings(attribute) {
  const { type, name, value } = attribute;
  if (type !== 'mdxJsxAttribute' || !value) return [];
  if (typeof value === 'string') return [[name, value, (text) => void (attribute.value = text)]];

  const inside = (name, node) => {
    switch (node?.type) {
      case 'Literal':
        return typeof node.value === 'string' ? [[name, node.value, (text) => void Object.assign(node, { value: text, raw: JSON.stringify(text) })]] : [];
      case 'TemplateLiteral':
        return node.quasis.map((quasi) => [name, quasi.value.cooked, (text) => void (quasi.value = { cooked: text, raw: text })]);
      case 'ArrayExpression':
        return node.elements.flatMap((item) => inside(name, item));
      case 'ObjectExpression':
        return node.properties.flatMap(({ key, value }) => inside(String(key?.name ?? key?.value), value));
      default:
        return []; // anything else is refused by the page builder
    }
  };
  return inside(name, value.data?.estree?.body[0]?.expression);
}
