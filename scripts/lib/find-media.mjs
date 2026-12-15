import { createProcessor } from '@mdx-js/mdx';
import { remarkGfm } from 'fumadocs-core/mdx-plugins/remark-gfm';
import { visit } from 'unist-util-visit';
import { remarkBlockDirectives } from '../../src/markdown/remark-callouts.mjs';
import { isUploaded, nameIn } from './media.mjs';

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
 * @typedef {Record<string, { width?: number, height?: number }>} MediaSizes
 * @typedef {import('../../src/media/types').Registry['files']} Files
 */

/**
 * Images and downloads in a page that aren't in our Blob store, or whose name isn't in the list.
 *
 * @param {string} page
 * @param {MediaSizes} media
 * @param {Files} [files]
 */
export const findStrayMedia = (page, media, files) => strayMedia(parse(page), media, files);

/**
 * Images and downloads in a page that were uploaded from the page builder.
 *
 * @param {string} page
 * @param {MediaSizes} media
 */
export const findUploadedMedia = (page, media) =>
  listMedia(parse(page)).filter(({ url }) => !Object.hasOwn(media, url) && isUploaded(url));

/**
 * The same as `findStrayMedia`, for a page that has already been parsed.
 *
 * @param {import('mdast').Root} tree
 * @param {MediaSizes} media
 * @param {Files} [files]
 */
export const strayMedia = (tree, media, files = {}) =>
  listMedia(tree).filter(({ url }) => {
    const name = nameIn(url);
    return name === undefined ? !Object.hasOwn(media, url) && !isUploaded(url) : !Object.hasOwn(files, name);
  });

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
