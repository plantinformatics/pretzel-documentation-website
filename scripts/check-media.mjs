/** Check that every image and download in the pages is in our Blob store. */
import { glob, readFile } from 'node:fs/promises';
import { findStrayMedia, findUploadedMedia } from './lib/media.mjs';

const media = JSON.parse(await readFile('media.json', 'utf8'));
let count = 0;

for await (const file of glob('content/docs/**/*.{md,mdx}')) {
  const page = await readFile(file, 'utf8');
  for (const url of findStrayMedia(page, media)) {
    console.error(`${file}: ${url}`);
    count++;
  }
  // these aren't in media.json, so ask the store
  for (const url of findUploadedMedia(page, media)) {
    const { ok, status } = await fetch(url, { method: 'HEAD' });
    if (ok) continue;
    console.error(`${file}: ${url} (not found in the store: ${status})`);
    count++;
  }
}

if (count > 0) {
  console.error(`\n${count} images or downloads need moving to our image store.`);
  console.error('See "For whoever uploads images" in docs/writing-guide.md.');
  process.exitCode = 1;
} else {
  console.log('Every image and download is in our image store.');
}
