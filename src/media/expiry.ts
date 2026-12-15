/** What to tell writers about when files will be deleted. */
import type { Problem } from '../builder/types';
import type { Registry } from './types';

const soon = 2 * 24 * 60 * 60 * 1000;

const format = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', day: 'numeric', month: 'long' });

/** Such as `Deleted on 23 December unless you open a pull request`, for the date in Melbourne. */
export const expiryNote = (expires: string) => `Deleted on ${format.format(new Date(expires))} unless you open a pull request`;

/** The files that a page uses and that will be deleted within 2 days, with the first line that each is on. */
export function findExpiring(page: string, { files }: Registry, now = new Date()): Problem[] {
  const warnings = new Map<string, Problem>();
  // not read as Markdown, so that this works while the page has a mistake in it
  for (const { 1: name, index } of page.matchAll(/media:([\w/-]+)/g)) {
    const expires = Object.hasOwn(files, name) ? files[name].expires : undefined;
    if (!expires || warnings.has(name) || Date.parse(expires) - now.getTime() > soon) continue;
    warnings.set(name, { message: `${expiryNote(expires).replace('Deleted', `“${name}” will be deleted`)}.`, line: page.slice(0, index).split('\n').length });
  }
  return [...warnings.values()];
}
