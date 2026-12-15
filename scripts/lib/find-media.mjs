import { createProcessor } from '@mdx-js/mdx';
import { remarkGfm } from 'fumadocs-core/mdx-plugins/remark-gfm';
import { visit } from 'unist-util-visit';
import { remarkBlockDirectives } from '../../src/markdown/remark-callouts.mjs';
import { isUploaded } from './media.mjs';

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
 */

/**
 * Images and downloads in a page that aren't in our Blob store.
 *
 * @param {string} page
 * @param {MediaSizes} media
 */
export const findStrayMedia = (page, media) => strayMedia(parse(page), media);

/**
 * Images and downloads in a page that were uploaded from the page builder.
 *
 * @param {string} page
 * @param {MediaSizes} media
 */
export const findUploadedMedia = (page, media) =>
  findMedia(parse(page)).filter(({ url }) => !Object.hasOwn(media, url) && isUploaded(url));

/**
 * The same as `findStrayMedia`, for a page that has already been parsed.
 *
 * @param {import('mdast').Root} tree
 * @param {MediaSizes} media
 */
export const strayMedia = (tree, media) =>
  findMedia(tree).filter(({ url }) => !Object.hasOwn(media, url) && !isUploaded(url));

function parse(page) {
  // the settings at the top aren't Markdown, but their lines still count
  return parser.parse(page.replace(/^---\r?\n[\s\S]*?\r?\n---(?=\r?\n)/, (top) => top.replace(/[^\n]+/g, '')));
}

/** @returns {Media[]} */
function findMedia(tree) {
  const found = new Map();
  const add = (url, line, isImage) => found.set(`${line} ${url}`, { url, line, isImage });

  const addLink = (url, line) => {
    const isImage = imageName.test(url);
    // an image on another site can be linked to, as it isn't shown on the page
    if (url.match(fileHosts) || (isImage && !/^(?:https?:)?\/\//i.test(url))) add(url, line, isImage);
  };

  const pictured = new Set();
  visit(tree, 'imageReference', ({ identifier }) => void pictured.add(identifier));

  visit(tree, (node) => {
    const line = node.position?.start.line;

    if (node.type === 'image') add(node.url, line, true);
    if (node.type === 'link') addLink(node.url, line);
    if (node.type === 'definition') {
      if (pictured.has(node.identifier)) add(node.url, line, true);
      else addLink(node.url, line);
    }
    if (node.type === 'text') {
      for (const { 0: url, index } of node.value.matchAll(fileHosts)) {
        add(url, line + node.value.slice(0, index).split('\n').length - 1, imageName.test(url));
      }
    }
    if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
      for (const attribute of node.attributes) {
        const line = attribute.position?.start.line ?? node.position?.start.line;
        for (const [name, value] of settings(attribute)) {
          if (imageSettings.includes(name.toLowerCase())) {
            for (const url of name.toLowerCase() === 'srcset' ? addresses(value) : [value]) add(url, line, true);
          } else if (name === 'href') {
            addLink(value, line);
          } else if (value.match(fileHosts) || /^(?:(?:\w+:)?\/\/|\.{0,2}\/)\S*$/.test(value) && imageName.test(value)) {
            add(value, line, imageName.test(value));
          }
        }
      }
    }
  });

  return [...found.values()];
}

/** The text in a component's setting, with the name of what it's for. */
function settings({ type, name, value }) {
  if (type !== 'mdxJsxAttribute' || !value) return [];
  if (typeof value === 'string') return [[name, value]];

  const inside = (name, node) => {
    switch (node?.type) {
      case 'Literal':
        return typeof node.value === 'string' ? [[name, node.value]] : [];
      case 'TemplateLiteral':
        return node.quasis.map(({ value }) => [name, value.cooked]);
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

/** The addresses in a `srcset`, such as `small.png 1x, large.png 2x`. */
const addresses = (srcset) => srcset.split(',').map((part) => part.trim().split(/\s+/)[0]).filter(Boolean);
