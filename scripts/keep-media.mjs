/**
 * Stop the files that the site uses from being deleted. This runs before each build, and does nothing
 * unless it's on Vercel. If it fails, so does the build, and the live site stays as it was.
 */
import { glob, readFile } from 'node:fs/promises';
import { findBuild, keepFiles } from '../src/media/keep.ts';
import { siteMedia } from '../src/media/site-media.ts';
import { findPageMedia } from './lib/find-media.mjs';
import { nameIn, storeHost } from './lib/media.mjs';

const build = findBuild(process.env);
if (build) {
  const used = [...siteMedia];
  for await (const file of glob('content/docs/**/*.{md,mdx}')) {
    for (const { url } of findPageMedia(await readFile(file, 'utf8'))) {
      // anything else is another site's, which the build refuses
      if (nameIn(url) !== undefined || url.includes(storeHost)) used.push(url.split(/[?#]/)[0]);
    }
  }

  const changed = await keepFiles(build, used);
  const result = build === 'production' ? 'Now permanent' : 'Kept for another 30 days';
  console.log(changed.length > 0 ? `${result}: ${changed.join(', ')}` : 'Every image and file that’s used is already being kept.');
}
