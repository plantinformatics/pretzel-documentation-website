import assert from 'node:assert/strict';
import { test } from 'node:test';
import { storeHost } from '../scripts/lib/media.mjs';
import { formatTime, listVersions } from '../src/media/versions';

const version = (file: string) => ({ url: `https://${storeHost}/images/shared/${file}.png`, width: 4, height: 3 });

test('versions are listed by when they were added, and the one in use is marked', async () => {
  const dates: Record<string, string> = {
    'images/shared/a.png': '2026-12-01T00:00:00.000Z',
    'images/shared/a-v2.png': '2026-12-02T00:00:00.000Z',
    'images/shared/a-v3.png': '2026-12-03T00:00:00.000Z',
  };
  // the first has been put back
  const file = { versions: [version('a-v2'), version('a-v3'), version('a')] };
  const listed = await listVersions(file, async (path) => new Date(dates[path]));
  assert.deepEqual(
    listed.map(({ path, added, current }) => [path, added, current]),
    [
      ['images/shared/a-v3.png', '2026-12-03T00:00:00.000Z', false],
      ['images/shared/a-v2.png', '2026-12-02T00:00:00.000Z', false],
      ['images/shared/a.png', '2026-12-01T00:00:00.000Z', true],
    ],
  );
});

test('a version that is no longer in the store is not offered, but a store that does not answer is an error', async () => {
  const file = { versions: [version('a'), version('a-v2')] };
  const listed = await listVersions(file, async (path) => (path === 'images/shared/a.png' ? undefined : new Date(0)));
  assert.deepEqual(listed.map(({ path }) => path), ['images/shared/a-v2.png']);
  await assert.rejects(listVersions(file, () => Promise.reject(new Error('offline'))), /offline/);
});

test('times are in Melbourne, in summer and winter', () => {
  assert.equal(formatTime('2026-12-15T13:05:00.000Z'), '16 December 2026, 12:05 am');
  assert.equal(formatTime('2026-07-01T02:30:00.000Z'), '1 July 2026, 12:30 pm');
});
