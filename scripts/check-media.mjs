/** Check that every image and download in the pages is in our Blob store. */
import { glob, readFile } from 'node:fs/promises';
import { findStrayMedia } from './lib/media.mjs';

const media = JSON.parse(await readFile('media.json', 'utf8'));
let count = 0;

for await (const file of glob('content/docs/**/*.{md,mdx}')) {
  for (const url of findStrayMedia(await readFile(file, 'utf8'), media)) {
    console.error(`${file}: ${url}`);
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
