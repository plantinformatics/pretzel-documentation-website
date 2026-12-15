/**
 * Put an image or download in our Blob store.
 *
 *   bun run upload <file or web address> <path in the store>
 */
import { readFile } from 'node:fs/promises';
import { expiryNote } from '../src/media/expiry.ts';
import { mediaAddress, pathProblem } from './lib/media.mjs';
import { store } from './lib/store.mjs';

const [from, path] = process.argv.slice(2);

if (!from || !path) {
  fail('Usage: bun run upload <file or web address> <path in the store>');
}
const problem = pathProblem(path);
if (problem) fail(problem);
if (!process.env.BLOB_READ_WRITE_TOKEN) {
  fail('Not connected to Vercel. Run: bunx vercel link, then: bunx vercel env pull .env.local');
}

const content = await read(from);
const { name, expires } = await store(path, content).catch((error) => {
  if (!/already exists/.test(error.message)) throw error;
  fail('There is already a file with that name. Add "-v2" to the name, and use the new one in the page.');
});

if (expires) console.log(`\nThis was already uploaded in the page builder. ${expiryNote(expires)}.`);
console.log('\nUploaded. Paste this into the page:\n');
console.log(path.startsWith('images/') ? `![Describe what it shows](${mediaAddress(name)})` : `[Link text](${mediaAddress(name)})`);

async function read(location) {
  if (!/^https?:/.test(location)) return readFile(location);

  const response = await fetch(location);
  if (!response.ok) fail(`Could not download ${location} (${response.status})`);
  return Buffer.from(await response.arrayBuffer());
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
