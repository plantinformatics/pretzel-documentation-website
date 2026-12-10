/**
 * Check that old addresses and links between pages work.
 *
 *   npm run build && npm run check:urls            starts the built site and checks it
 *   npm run check:urls -- https://example.com      checks a site that is already running
 */
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { checkSite } from './lib/check-site.mjs';

const previous = JSON.parse(
  await readFile(new URL('../test/previous-site.json', import.meta.url), 'utf8'),
);
const given = process.argv[2];
const port = 3999;
const origin = given ? new URL(given).origin : `http://localhost:${port}`;
const server = given
  ? undefined
  : spawn('node_modules/.bin/next', ['start', '-p', String(port)], { stdio: 'inherit' });

try {
  if (server) {
    // give up if something else is already using the port
    await new Promise((done) => setTimeout(done, 1500));
    await waitFor(origin);
  }
  const problems = await checkSite(origin, previous);

  for (const problem of problems) console.error(problem);
  console.log(`${Object.keys(previous).length} old addresses checked, ${problems.length} problems`);
  process.exitCode = problems.length > 0 ? 1 : 0;
} finally {
  server?.kill();
}

async function waitFor(url) {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server.exitCode !== null) throw new Error('The site did not start');
    try {
      await fetch(url);
      return;
    } catch {
      await new Promise((done) => setTimeout(done, 500));
    }
  }
  throw new Error(`Nothing answered at ${url}`);
}
