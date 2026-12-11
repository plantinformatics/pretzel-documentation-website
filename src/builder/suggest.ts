/** Suggestions for the page builder's text box, such as the addresses of pages when adding a link. */
import { type Completion, type CompletionSource, pickedCompletion, snippetCompletion } from '@codemirror/autocomplete';
import { syntaxTree } from '@codemirror/language';
import type { EditorView } from '@codemirror/view';
import type { PageInfo } from './types';

export interface Suggestions {
  pages: Pick<PageInfo, 'title' | 'url'>[];
  /** addresses of the site's images */
  images: string[];
  components: string[];
  /** choices for a tag's settings, such as `icon` */
  settings: Record<string, string[]>;
  callouts: Record<string, string>;
}

interface Choice extends Completion {
  /** what to search in, as well as the label */
  keywords?: string;
}

export function createSuggestions({ pages, images, components, settings, callouts }: Suggestions): CompletionSource {
  const pageChoices = (end: string) =>
    pages.map(({ title, url }): Choice => ({ label: url, detail: title, type: 'page', apply: addUpTo(url, end) }));
  const imageChoices = (end: string) =>
    images.map((url): Choice => {
      const path = new URL(url).pathname.slice(1);
      return { label: path.split('/').at(-1)!, keywords: path, detail: path.split('/').slice(1, -1).join(' / '), type: 'image', apply: addUpTo(url, end) };
    });

  /** What can go at the end of some text, where `typed` is the part to replace. */
  const contexts: [pattern: RegExp, choices: (match: RegExpExecArray) => Choice[]][] = [
    [/!\[[^\]]*\]\((?<typed>[^()\s]*)$/, () => imageChoices(')')],
    [/\[[^\]]*\]\((?<typed>[^()\s]*)$/, () => pageChoices(')')],
    [/<\w[^<>]*\shref="(?<typed>[^"\n]*)$/, () => pageChoices('"')],
    [/<\w[^<>]*\simage="(?<typed>[^"\n]*)$/, () => imageChoices('"')],
    [
      /<\w[^<>]*\s(?<setting>\w+)="(?<typed>[^"\n]*)$/,
      ({ groups }) => (settings[groups!.setting] ?? []).map((name) => ({ label: name, apply: addUpTo(name, '"') })),
    ],
    [/<\/?(?<typed>\w*)$/, () => components.map((name) => ({ label: name, type: 'tag' }))],
    [
      /^[ \t]*:::(?<typed>\w*)$/,
      () => Object.entries(callouts).map(([name, detail]) => snippetCompletion(`${name}\n\${Text}\n:::`, { label: name, detail })),
    ],
  ];

  return ({ state, pos }) => {
    for (let node = syntaxTree(state).resolveInner(pos, -1); node.parent; node = node.parent) {
      if (/Code$/.test(node.name)) return null;
    }

    const line = state.doc.lineAt(pos);
    const before = line.text.slice(0, pos - line.from);
    for (const [pattern, choices] of contexts) {
      const match = pattern.exec(before);
      if (!match) continue;

      const { typed } = match.groups!;
      const options = findChoices(choices(match), typed);
      return options.length > 0 ? { from: pos - typed.length, options, filter: false } : null;
    }
    return null;
  };
}

/** The choices with every word that's typed, with those that start with it first. */
function findChoices(choices: Choice[], typed: string): Choice[] {
  const query = typed.toLowerCase();
  const words = query.split(/[\s/-]+/).filter(Boolean);
  const matches = choices.filter(({ label, detail = '', keywords = '' }) => {
    const text = `${label} ${detail} ${keywords}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
  const starts = ({ label }: Choice) => Number(label.toLowerCase().startsWith(query));
  return matches.sort((a, b) => starts(b) - starts(a)).slice(0, 100);
}

/** Replace the rest of what's there, and close its bracket or quotes. */
function addUpTo(text: string, end: string) {
  return (view: EditorView, choice: Completion, from: number, to: number) => {
    const line = view.state.doc.lineAt(to);
    const rest = /^[^\s()"<>]*/.exec(line.text.slice(to - line.from))![0];
    const closed = line.text[to - line.from + rest.length] === end;

    view.dispatch({
      changes: { from, to: to + rest.length, insert: closed ? text : text + end },
      selection: { anchor: from + text.length + end.length },
      annotations: pickedCompletion.of(choice),
      userEvent: 'input.complete',
      scrollIntoView: true,
    });
  };
}
