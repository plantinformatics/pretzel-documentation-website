/** Check that every image and download in the pages is in our Blob store, and every name is in its list. */
import { glob, readFile } from 'node:fs/promises';
import { fetchRegistry } from '../src/media/current.ts';
import { findStrayMedia, findUploadedMedia } from './lib/find-media.mjs';
import { nameIn } from './lib/media.mjs';

const media = JSON.parse(await readFile('media.json', 'utf8'));
const { files } = await fetchRegistry();
let count = 0;

for await (const file of glob('content/docs/**/*.{md,mdx}')) {
  const page = await readFile(file, 'utf8');
  try {
    for (const { url, line } of findStrayMedia(page, media, files)) {
      report(file, line, nameIn(url) === undefined ? url : `There’s no image or file called “${nameIn(url)}”`);
    }
    // these aren't in media.json, so ask the store
    for (const { url, line } of findUploadedMedia(page, media)) {
      const { ok, status } = await fetch(url, { method: 'HEAD' });
      if (!ok) report(file, line, `${url} (not found in the store: ${status})`);
    }
  } catch (error) {
    report(file, error.line, error.reason ?? error.message);
  }
}

if (count > 0) {
  console.error(`\n${count} problems. Images and downloads have to be in our store.`);
  console.error('See "Images and downloads" in docs/writing-guide.md.');
  process.exitCode = 1;
} else {
  console.log('Every image and download is in our store.');
}

function report(file, line, message) {
  console.error(`${file}:${line ?? 1}: ${message}`);
  count++;
}
