/** Check that every image and download in the pages is used by a name in our list. */
import { glob, readFile } from 'node:fs/promises';
import { fetchRegistry } from '../src/media/current.ts';
import { findStrayMedia, mediaProblem } from './lib/find-media.mjs';

const { files } = await fetchRegistry();
let count = 0;

for await (const file of glob('content/docs/**/*.{md,mdx}')) {
  const page = await readFile(file, 'utf8');
  try {
    for (const { url, line } of findStrayMedia(page, files)) {
      report(file, line, mediaProblem(url, files) ?? url);
    }
  } catch (error) {
    report(file, error.line, error.reason ?? error.message);
  }
}

if (count > 0) {
  console.error(`\n${count} problems. Images and downloads have to be in our store, and used by name.`);
  console.error('See "Images and downloads" in docs/writing-guide.md.');
  process.exitCode = 1;
} else {
  console.log('Every image and download is in our store.');
}

function report(file, line, message) {
  console.error(`${file}:${line ?? 1}: ${message}`);
  count++;
}
