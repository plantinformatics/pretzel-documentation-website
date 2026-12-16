import type { PageInfo } from './types';

const repo = 'https://github.com/plantinformatics/pretzel-documentation-website';
const root = 'content/docs';

/** A page being written. */
export interface Draft {
  /** the published page it changes. Empty for a new page. */
  path: string;
  /** where a new page goes */
  folder: string;
  fileName: string;
  title: string;
  /** the settings above the page, which stay as they are apart from the title */
  settings: string;
  body: string;
}

/** Separate a page from the settings at its top. */
export function splitPage(text: string): Pick<Draft, 'title' | 'settings' | 'body'> {
  const [whole, settings] = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text) ?? ['', ''];
  return {
    title: readTitle(settings),
    settings,
    body: text.slice(whole.length).replace(/^\s*\n/, ''),
  };
}

export function joinPage({ title, settings, body }: Pick<Draft, 'title' | 'settings' | 'body'>): string {
  let top = settings;
  if (readTitle(settings) !== title || !settings) {
    const line = `title: ${JSON.stringify(title)}`;
    top = /^title:/m.test(settings) ? settings.replace(/^title:.*$/m, () => line) : [line, settings].filter(Boolean).join('\n');
  }
  return `---\n${top}\n---\n\n${body.trimEnd()}\n`;
}

const readTitle = (settings: string) => readSetting(settings, 'title');

/** The settings a page can have, apart from its title. The site ignores any others. */
export type SettingName = 'description' | 'hideTitle' | 'full';

/** Add, change or remove a setting. Turning one off, or leaving it empty, removes it. */
export function changeSetting(settings: string, name: SettingName, value: string | boolean) {
  const line = value ? `${name}: ${JSON.stringify(value)}` : '';
  // a long value can carry on over more lines, which start with spaces
  const now = new RegExp(`^${name}:.*(\\r?\\n[ \\t]+.*)*(\\r?\\n|$)`, 'm');
  const changed = now.test(settings) ? settings.replace(now, (_, _more, end) => line && line + end) : [settings, line].filter(Boolean).join('\n');
  return changed.replace(/\r?\n$/, '');
}

export function readSetting(settings: string, name: 'title' | SettingName): string {
  const value = new RegExp(`^${name}:[ \\t]*(.*?)[ \\t]*$`, 'm').exec(settings)?.[1] ?? '';
  if (value.startsWith('"')) {
    try {
      return String(JSON.parse(value));
    } catch {
      return value;
    }
  }
  return value.startsWith("'") ? value.slice(1, -1).replaceAll("''", "'") : value;
}

/** A new page's file name, which becomes its address. */
export function suggestFileName(title: string) {
  return title
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-');
}

/** Pages that the site lays out in its own way, so only their title and description matter. */
export const hasOwnLayout = ({ path }: Pick<Draft, 'path'>) => path === 'index.mdx' || path === 'strategic-partnership.mdx';

/** Where a draft will be saved, in `content/docs`. */
export function draftPath({ path, folder, fileName }: Pick<Draft, 'path' | 'folder' | 'fileName'>) {
  return path || `${folder}/${fileName}.mdx`;
}

/** GitHub's page for pasting the draft into. */
export function githubUrl(draft: Pick<Draft, 'path' | 'folder' | 'fileName'>, branch: string) {
  const encode = (path: string) => path.split('/').map(encodeURIComponent).join('/');
  const place = `${encode(branch)}/${root}`;

  return draft.path
    ? `${repo}/edit/${place}/${encode(draft.path)}`
    : `${repo}/new/${place}/${encode(draft.folder)}?filename=${encodeURIComponent(`${draft.fileName}.mdx`)}`;
}

export const folderOf = (path: string) => path.split('/').slice(0, -1).join('/');

/** A folder's name for people, such as "Genolink / user guide". */
export const folderName = (folder: string) => folder.replaceAll('-', ' ').replaceAll('/', ' / ');

/** The folders that have pages in them. */
export function listFolders(pages: PageInfo[]) {
  return [...new Set(pages.map(({ path }) => folderOf(path)))].filter(Boolean).sort();
}
