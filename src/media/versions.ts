import type { FileVersion, MediaFile } from './types';

export interface ListedVersion extends FileVersion {
  /** where it is in the store, such as `images/shared/example.png` */
  path: string;
  /** when it reached our store, as an ISO date */
  added: string;
  current: boolean;
}

/**
 * The versions of a file that are still in our store, newest first.
 *
 * @param uploadedAt gives when a path was uploaded, or `undefined` if it isn't in the store
 */
export async function listVersions({ versions }: MediaFile, uploadedAt: (path: string) => Promise<Date | undefined>): Promise<ListedVersion[]> {
  const listed = await Promise.all(
    versions.map(async (version) => {
      const path = new URL(version.url).pathname.slice(1);
      const added = (await uploadedAt(path))?.toISOString();
      return added ? [{ ...version, path, added, current: version === versions.at(-1) }] : [];
    }),
  );
  return listed.flat().sort((a, b) => b.added.localeCompare(a.added));
}

const format = new Intl.DateTimeFormat('en-AU', {
  timeZone: 'Australia/Melbourne',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

/** A date and time in Melbourne, such as `15 December 2026, 4:57 pm`. */
export function formatTime(date: string) {
  const parts = Object.fromEntries(format.formatToParts(new Date(date)).map(({ type, value }) => [type, value]));
  // put together here, as browsers differ in how they join a date and time
  return `${parts.day} ${parts.month} ${parts.year}, ${parts.hour}:${parts.minute} ${parts.dayPeriod.toLowerCase()}`;
}
