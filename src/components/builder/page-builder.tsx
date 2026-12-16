'use client';

import { EditorSelection } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { Bold, Heading2, List, ListOrdered, type LucideIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import type { Block } from '@/builder/blocks';
import { padBlock, toggleLines } from '@/builder/insert';
import { type Draft, draftPath, listFolders } from '@/builder/page-file';
import type { PageInfo, Problem } from '@/builder/types';
import { loadPage, newDraft, useDraft } from './draft';
import { InsertDialog } from './insert-dialog';
import { MediaListProvider, useMediaList } from './media-list';
import { Nav } from './nav/nav';
import { PrototypeSwitcher, useVariant } from './nav/switcher';
import { findLayout, PreviewPane, usePreview } from './preview';
import { PublishDialog } from './publish-dialog';
import { SplitPane } from './split-pane';
import { TextEditor } from './text-editor';

const tools: [name: string, icon: LucideIcon, change: (text: string) => string][] = [
  ['Heading', Heading2, (text) => toggleLines(text || 'Heading', () => '## ', /^#+ /)],
  ['Bold', Bold, (text) => `**${text.trim() || 'bold text'}**${/\s*$/.exec(text)![0]}`],
  ['List', List, (text) => toggleLines(text || 'Item', () => '- ', /^- /)],
  ['Numbered list', ListOrdered, (text) => toggleLines(text || 'Step', (index) => `${index + 1}. `, /^\d+\. /)],
];

/** Write or change a page with a live preview, ready to paste into GitHub. */
export function PageBuilder({ pages, branch, compare }: { pages: PageInfo[]; branch: string; compare: boolean }) {
  const folders = listFolders(pages);
  const { draft, changed, update, open } = useDraft(folders[0]);
  const { preview, content } = usePreview(draft.title, draft.body);
  const [dialog, setDialog] = useState<Block | 'publish'>();
  const [selection, setSelection] = useState('');
  const [failed, setFailed] = useState('');
  const [loading, setLoading] = useState(false);
  // goes up each time a page is opened, to start the editor again
  const [opened, setOpened] = useState(0);
  const editor = useRef<EditorView>(null);
  const variant = useVariant(compare);

  const problems = preview?.problems ?? [];
  const path = draftPath(draft);
  const missing = [
    !draft.title.trim() && 'Add a title.',
    !draft.body.trim() && 'Write something in the page.',
    !draft.path && draft.title.trim() && !/^[\w-]+$/.test(draft.fileName) && 'Use only letters, numbers and hyphens in the file name.',
    !draft.path &&
      pages.some((page) => page.path.toLowerCase() === path.toLowerCase()) &&
      'There’s already a page with that file name in this section.',
  ].filter((message): message is string => !!message);

  async function choosePage(chosen: string) {
    if (loading) return;
    if (changed && !confirm('Start again? You’ll lose the changes you’ve made to this page.')) return;

    const page = pages.find(({ path }) => path === chosen);
    setFailed('');
    if (!page) return start(newDraft(folders[0]));

    setLoading(true);
    try {
      start(await loadPage(page));
    } catch {
      setFailed('That page couldn’t be opened. Check your internet connection and try again.');
    }
    setLoading(false);
  }

  function start(draft: Draft) {
    open(draft);
    setOpened((count) => count + 1);
  }

  /** Replace the selected text, in a way that can be undone. */
  function replaceSelection(change: (selected: string, before: string, after: string) => string, wholeLines = false) {
    const view = editor.current;
    if (!view) return;
    const { state } = view;
    let { from, to } = state.selection.main;
    if (wholeLines) {
      from = state.doc.lineAt(from).from;
      to = state.doc.lineAt(to).to;
    }

    const text = change(state.sliceDoc(from, to), state.sliceDoc(0, from), state.sliceDoc(to));
    view.dispatch({
      changes: { from, to, insert: text },
      selection: { anchor: from + text.length },
      userEvent: 'input',
      scrollIntoView: true,
    });
    view.focus();
  }

  function startInsert(block: Block) {
    const state = editor.current?.state;
    setSelection(state?.sliceDoc(state.selection.main.from, state.selection.main.to) ?? '');
    setDialog(block);
  }

  function insert(block: Block, text: string) {
    setDialog(undefined);
    // after the dialog closes, as nothing else can have the focus until then
    setTimeout(() => {
      const keep = !block.fields.some(({ fromSelection }) => fromSelection);
      replaceSelection((selected, before, after) => {
        const kept = keep ? selected : '';
        if (block.inline) return kept + text;
        return kept + padBlock(before + kept, text, after);
      });
    });
  }

  function goToLine(line: number) {
    const view = editor.current;
    if (!view) return;
    const { doc } = view.state;
    const { from, to } = doc.line(Math.min(line, doc.lines));
    view.dispatch({
      selection: EditorSelection.single(from, to),
      effects: EditorView.scrollIntoView(from, { y: 'center' }),
    });
    view.focus();
  }

  const canPublish = !!preview && changed && problems.length === 0 && missing.length === 0;
  const issues = [...problems, ...(changed ? missing.map((message) => ({ message })) : [])];

  return (
    <MediaListProvider>
      <div className="flex min-h-screen flex-col lg:h-screen">
        <Nav
          {...{ pages, folders, draft, changed, issues, canPublish, choosePage, update, goToLine }}
          publish={() => setDialog('publish')}
          tools={tools.map(([name, icon, change]) => ({ name, icon, run: () => replaceSelection(change, name !== 'Bold') }))}
          insert={startInsert}
          floating={variant === 'floating'}
        />

        <SplitPane
          first={
            <section aria-label="Editor" className="flex min-h-[70vh] min-w-0 flex-col lg:min-h-0">
              <TextEditor
                key={opened}
                ref={editor}
                initial={draft.body}
                pages={pages}
                preview={preview}
                label="Page text"
                hint="Write your page here, using Markdown. Use Insert to add images, cards and more."
                onChange={(body) => update({ body })}
              />

              <div aria-live="polite" className="max-h-48 overflow-y-auto">
                <Problems title="Fix before publishing" problems={problems} onGo={goToLine} className="bg-red-500/10" />
                <Problems title="Files that will be deleted soon" problems={preview?.warnings ?? []} onGo={goToLine} className="bg-yellow-500/10" />
                {failed && <Problems title="Something went wrong" problems={[{ message: failed }]} onGo={goToLine} className="bg-red-500/10" />}
                <MediaListProblem onGo={goToLine} />
              </div>
            </section>
          }
          second={
            <section aria-label="Preview" className="min-w-0 border-t lg:overflow-y-auto lg:border-t-0">
              {problems.length > 0 && (
                <p className="border-b bg-fd-muted px-4 py-2 text-sm">This preview is from before the problem in your page.</p>
              )}
              <PreviewPane
                title={draft.title}
                layout={findLayout(draft)}
                content={content}
              />
            </section>
          }
        />

        {compare && <PrototypeSwitcher current={variant} />}
        {dialog === 'publish' && <PublishDialog draft={draft} branch={branch} onClose={() => setDialog(undefined)} />}
        {dialog && dialog !== 'publish' && (
          <InsertDialog
            block={dialog}
            pages={pages}
            path={path}
            selection={selection}
            onInsert={(text) => insert(dialog, text)}
            onClose={() => setDialog(undefined)}
          />
        )}
      </div>
    </MediaListProvider>
  );
}

/** Explain why images aren't being suggested. */
function MediaListProblem({ onGo }: Pick<ProblemsProps, 'onGo'>) {
  const message = 'The list of images and files couldn’t be loaded, so none are suggested. You can carry on writing.';
  return useMediaList().failed && <Problems title="Something went wrong" problems={[{ message }]} onGo={onGo} className="bg-yellow-500/10" />;
}

interface ProblemsProps {
  title: string;
  problems: Problem[];
  onGo: (line: number) => void;
  className: string;
}

function Problems({ title, problems, onGo, className }: ProblemsProps) {
  if (problems.length === 0) return null;
  return (
    <div className={`border-t px-4 py-3 text-sm ${className}`}>
      <p className="font-semibold">{title}</p>
      <ul>
        {problems.map(({ message, line }, index) => (
          <li key={index} className="mt-1 break-words">
            {line && (
              <button type="button" className="me-1.5 font-medium underline underline-offset-4" onClick={() => onGo(line)}>
                Line {line}
              </button>
            )}
            {message}
          </li>
        ))}
      </ul>
    </div>
  );
}
