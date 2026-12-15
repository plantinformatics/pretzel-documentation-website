/**
 * Stop the files that the site uses from being deleted. This runs before each build, and does nothing
 * unless it's on Vercel. If it fails, so does the build, and the live site stays as it was.
 */
import { glob, readFile } from 'node:fs/promises';
import { findBuild, keepFiles } from '../src/media/keep.ts';
import { usedInCode } from '../src/media/uses.ts';
import { findNames } from './lib/find-media.mjs';
import { mediaAddress } from './lib/media.mjs';

const build = findBuild(process.env);
if (build) {
  const used = [...usedInCode];
  for await (const file of glob('content/docs/**/*.{md,mdx}')) {
    used.push(...findNames(await readFile(file, 'utf8')).map(mediaAddress));
  }

  const changed = await keepFiles(build, used);
  const result = build === 'production' ? 'Now permanent' : 'Kept for another 30 days';
  console.log(changed.length > 0 ? `${result}: ${changed.join(', ')}` : 'Every image and file that’s used is already being kept.');
}
