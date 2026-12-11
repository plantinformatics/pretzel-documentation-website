import { fromMarkdown } from 'mdast-util-from-markdown';
import { visit } from 'unist-util-visit';

const word = '[a-z0-9]+(?:-[a-z0-9]+)*';
const imageFile = `${word}\\.(?:png|jpg|jpeg|gif|svg|webp)`;

const schemes = [
  new RegExp(`^images/${word}/${word}/${imageFile}$`),
  new RegExp(`^images/(?:shared|home)/${imageFile}$`),
  new RegExp(`^downloads/workshops/\\d{4}-${word}/${word}\\.[a-z0-9]+$`),
  new RegExp(`^downloads/upload-templates/${word}\\.[a-z0-9]+$`),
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
      '  downloads/workshops/<year>-<event>/<file>.pdf',
      '  downloads/upload-templates/<file>.xlsx',
    ].join('\n');
  }
}

// our store, and the places files were kept before it
const fileHosts =
  /https:\/\/(?:[\w-]+\.public\.blob\.vercel-storage\.com|github\.com\/user-attachments|raw\.githubusercontent\.com|pretzel-images-public\.)[^\s)"'>\]]*/g;

/** Images and downloads in a page that aren't in our Blob store. */
export function findStrayMedia(page, media) {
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

  return [...new Set(found)].filter((url) => !(url in media));
}
