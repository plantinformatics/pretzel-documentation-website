'use client';

import { autocompletion, type CompletionContext } from '@codemirror/autocomplete';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { indentUnit } from '@codemirror/language';
import { setDiagnostics } from '@codemirror/lint';
import { highlightSelectionMatches, search, searchKeymap } from '@codemirror/search';
import { EditorState } from '@codemirror/state';
import { EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers, placeholder } from '@codemirror/view';
import { type Ref, useEffect, useEffectEvent, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { blocks } from '@/builder/blocks';
import { pageColors, pageLanguage } from '@/builder/language';
import { createSuggestions } from '@/builder/suggest';
import type { PageInfo, Preview } from '@/builder/types';
import { available } from '@/lib/products';
import { pageComponents } from '../mdx';
import { cardIcons } from '../page-card';
import { useMediaList } from './media-list';

const products = available.map(({ name }) => name);

const suggestionsFor = (pages: PageInfo[], images: string[]) =>
  createSuggestions({
    pages,
    images,
    // the others have a Markdown equivalent
    components: Object.keys(pageComponents).filter((name) => /^[A-Z](?!odeBlock|allout)/.test(name)),
    settings: { icon: Object.keys(cardIcons), product: products, name: products },
    callouts: blocks.find(({ name }) => name === 'Callout')?.fields.find(({ choices }) => choices)?.choices ?? {},
  });

const look = EditorView.theme({
  '&': { height: '100%', fontSize: '0.875rem' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.625' },
  '.cm-content': { padding: '1rem 0', caretColor: 'var(--color-fd-foreground)' },
  '.cm-line': { padding: '0 1rem 0 0.5rem' },
  '.cm-placeholder': { color: 'var(--color-fd-muted-foreground)' },
  '.cm-gutters': { backgroundColor: 'transparent', color: 'var(--color-fd-muted-foreground)', border: 'none' },
  '.cm-lineNumbers .cm-gutterElement': { paddingLeft: '0.75rem', opacity: '0.7' },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'transparent' },
  '&.cm-focused .cm-activeLine, &.cm-focused .cm-activeLineGutter': {
    backgroundColor: 'color-mix(in oklab, var(--color-fd-muted) 60%, transparent)',
  },
  '.cm-selectionMatch': { backgroundColor: 'color-mix(in oklab, var(--color-fd-primary) 15%, transparent)' },
  '.cm-panels, .cm-tooltip': {
    backgroundColor: 'var(--color-fd-popover)',
    color: 'var(--color-fd-popover-foreground)',
    borderColor: 'var(--color-fd-border)',
  },
  '.cm-panels-bottom': { borderTop: '1px solid var(--color-fd-border)' },
  '.cm-textfield, .cm-button': {
    background: 'var(--color-fd-background)',
    border: '1px solid var(--color-fd-border)',
    borderRadius: '0.375rem',
    color: 'inherit',
  },
  '.cm-tooltip': { border: '1px solid var(--color-fd-border)', borderRadius: '0.5rem', overflow: 'hidden' },
  '.cm-tooltip.cm-tooltip-autocomplete > ul': { fontFamily: 'inherit', maxHeight: '16rem' },
  '.cm-tooltip.cm-tooltip-autocomplete > ul > li': { padding: '0.25rem 0.75rem' },
  '.cm-tooltip.cm-tooltip-autocomplete > ul > li[aria-selected]': {
    backgroundColor: 'var(--color-fd-primary)',
    color: 'var(--color-fd-primary-foreground)',
  },
  '.cm-completionDetail': { fontStyle: 'normal', opacity: '0.75' },
});

interface TextEditorProps {
  ref: Ref<EditorView | null>;
  /** what's in it to begin with. Use a new `key` to change it. */
  initial: string;
  pages: PageInfo[];
  preview?: Preview;
  label: string;
  hint: string;
  onChange: (text: string) => void;
}

/** A text box that colours in a page, underlines its problems and makes suggestions. */
export function TextEditor({ ref, initial, pages, preview, label, hint, onChange }: TextEditorProps) {
  const parent = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<EditorView | null>(null);
  useImperativeHandle<EditorView | null, EditorView | null>(ref, () => view, [view]);

  const { files = [] } = useMediaList();
  const changed = useEffectEvent(onChange);
  // the list of images can load, or change, after the editor has started
  const suggest = useEffectEvent((context: CompletionContext) => {
    const images = files.filter(({ path }) => path.startsWith('images/')).map(({ address }) => address);
    return suggestionsFor(pages, images)(context);
  });
  const create = useEffectEvent(
    (parent: HTMLElement) =>
      new EditorView({
        parent,
        state: EditorState.create({
          doc: initial,
          extensions: [
            history(),
            lineNumbers(),
            highlightActiveLine(),
            highlightActiveLineGutter(),
            highlightSelectionMatches(),
            search(),
            EditorView.lineWrapping,
            pageLanguage,
            pageColors,
            autocompletion({ override: [(context) => suggest(context)], icons: false }),
            // enough to put a list inside a numbered one
            indentUnit.of('    '),
            // Escape then Tab leaves the text box, for people who use a keyboard to get around
            keymap.of([...searchKeymap, ...historyKeymap, ...defaultKeymap, indentWithTab]),
            placeholder(hint),
            EditorView.contentAttributes.of({ 'aria-label': label, spellcheck: 'true', autocorrect: 'on', autocapitalize: 'sentences' }),
            EditorView.updateListener.of((update) => {
              if (update.docChanged) changed(update.state.doc.toString());
            }),
            look,
          ],
        }),
      }),
  );

  useLayoutEffect(() => {
    if (!parent.current) return;
    const view = create(parent.current);
    setView(view);
    return () => view.destroy();
  }, []);

  useEffect(() => {
    if (!view) return;
    const { doc } = view.state;
    const mark = (severity: 'error' | 'warning', problems: Preview['problems'] = []) =>
      problems.flatMap(({ line, message }) => {
        if (!line || line > doc.lines) return [];
        const { from, to, text } = doc.line(line);
        return [{ from: from + text.search(/\S|$/), to, severity, message }];
      });

    view.dispatch(setDiagnostics(view.state, [...mark('error', preview?.problems), ...mark('warning', preview?.warnings)]));
  }, [view, preview]);

  return (
    // the text scrolls inside this, however long it is
    <div className="relative min-h-72 flex-1">
      <div ref={parent} className="absolute inset-0" />
    </div>
  );
}
