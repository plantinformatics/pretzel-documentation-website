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
  if (/\/(?:image|img|step|screenshot)-?\d*\.[a-z]+$/.test(path)) {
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

const oldHosts =
  /https:\/\/(?:github\.com\/user-attachments|raw\.githubusercontent\.com|pretzel-images-public\.)[^\s)"'>\]]*/g;

/** Images and downloads in a page that aren't in our Blob store. */
export function findStrayMedia(page, media) {
  const text = page.replace(/<!--[\s\S]*?-->/g, '').replace(/^( *)```[\s\S]*?^ *```/gm, '');

  const found = [
    ...[...text.matchAll(/!\[[^\]]*\]\(\s*<?([^\s)>]+)/g)].map((match) => match[1]),
    ...[...text.matchAll(/<img\b[^>]*?\bsrc=["']([^"']+)/gi)].map((match) => match[1]),
    ...[...text.matchAll(oldHosts)].map((match) => match[0]),
  ];
  return [...new Set(found)].filter((url) => !(url in media));
}
