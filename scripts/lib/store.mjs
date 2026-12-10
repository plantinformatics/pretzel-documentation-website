import { readFile, writeFile } from 'node:fs/promises';
import { put } from '@vercel/blob';
import { imageSize } from 'image-size';

const listFile = 'media.json';

/**
 * Put a file in the Blob store and add it to the media list.
 *
 * An existing file is never replaced, because browsers keep copies for 30 days.
 */
export async function store(path, content) {
  // measured first, so that a file which isn't an image is never uploaded
  const details = path.startsWith('images/') ? dimensions(content) : {};

  const { url } = await put(path, content, {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: false,
    multipart: content.length > 5_000_000,
  });

  const media = JSON.parse(await readFile(listFile, 'utf8'));
  media[url] = details;
  const sorted = Object.fromEntries(Object.entries(media).sort(([a], [b]) => (a < b ? -1 : 1)));
  await writeFile(listFile, `${JSON.stringify(sorted, null, 2)}\n`);

  return url;
}

function dimensions(content) {
  const { width, height } = imageSize(content);
  return { width: Math.round(width), height: Math.round(height) };
}
