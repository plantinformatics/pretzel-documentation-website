'use client';

import { EditorSelection } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import Link from 'fumadocs-core/link';
import { Bold, Heading2, List, ListOrdered, type LucideIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { type Block, blocks } from '@/builder/blocks';
import { padBlock, toggleLines } from '@/builder/insert';
import { type Draft, draftPath, folderName, folderOf, listFolders, suggestFileName } from '@/builder/page-file';
import type { PageInfo, Problem } from '@/builder/types';
import { button, input, primaryButton } from './dialog';
import { loadPage, newDraft, useDraft } from './draft';
import { InsertDialog } from './insert-dialog';
import { MediaListProvider, useMediaList } from './media-list';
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
export function PageBuilder({ pages, branch }: { pages: PageInfo[]; branch: string }) {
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

  return (
    <MediaListProvider>
      <div className="flex min-h-screen flex-col lg:h-screen">
        <header className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b px-4 py-3">
          <Link href="/" className="text-sm text-fd-muted-foreground hover:underline">
            Documentation
          </Link>
          <h1 className="font-semibold">Page builder</h1>
          <label className="flex min-w-0 items-center gap-2 text-sm">
            <span className="shrink-0 text-fd-muted-foreground">Page</span>
            <select aria-label="Page" value={draft.path} disabled={loading} onChange={(event) => choosePage(event.target.value)} className={`${input} max-w-72`}>
              <option value="">New page</option>
              {/* pages outside every folder, such as the home page */}
              {pages
                .filter((page) => !folderOf(page.path))
                .map((page) => (
                  <option key={page.path} value={page.path}>
                    {page.title}
                  </option>
                ))}
              {folders.map((folder) => (
                <optgroup key={folder} label={folderName(folder)}>
                  {pages
                    .filter((page) => folderOf(page.path) === folder)
                    .map((page) => (
                      <option key={page.path} value={page.path}>
                        {page.title}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
          {changed && (
            <button type="button" className={button} onClick={() => choosePage(draft.path)}>
              Discard changes
            </button>
          )}
          <div className="ms-auto flex items-center gap-3">
            <span className="text-xs text-fd-muted-foreground" role="status">
              {changed && 'Draft saved in this browser'}
            </span>
            <button
              type="button"
              className={primaryButton}
              disabled={!preview || !changed || problems.length > 0 || missing.length > 0}
              onClick={() => setDialog('publish')}
            >
              Publish…
            </button>
          </div>
        </header>

        <SplitPane
          first={
            <section aria-label="Editor" className="flex min-h-[70vh] min-w-0 flex-col lg:min-h-0">
              <div className="grid gap-3 border-b p-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
                  Title
                  <input
                    type="text"
                    value={draft.title}
                    placeholder="Marker search"
                    className={`${input} font-normal`}
                    onChange={({ target: { value: title } }) => {
                      // the file name follows the title until someone changes it
                      const follow = !draft.path && draft.fileName === suggestFileName(draft.title);
                      update({ title, ...(follow && { fileName: suggestFileName(title) }) });
                    }}
                  />
                </label>
                {!draft.path && (
                  <>
                    <label className="flex flex-col gap-1 text-sm font-medium">
                      Section
                      <select value={draft.folder} className={`${input} font-normal`} onChange={(event) => update({ folder: event.target.value })}>
                        {folders.map((folder) => (
                          <option key={folder} value={folder}>
                            {folderName(folder)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1 text-sm font-medium">
                      File name
                      <input
                        type="text"
                        value={draft.fileName}
                        placeholder="Marker-search"
                        className={`${input} font-normal`}
                        onChange={(event) => update({ fileName: event.target.value })}
                      />
                    </label>
                  </>
                )}
              </div>

              <div role="group" aria-label="Insert" className="flex flex-wrap gap-1 border-b p-2">
                {tools.map(([name, Icon, change]) => (
                  <button
                    key={name}
                    type="button"
                    title={name}
                    aria-label={name}
                    className="rounded-md p-2 hover:bg-fd-muted"
                    onClick={() => replaceSelection(change, name !== 'Bold')}
                  >
                    <Icon className="size-4" aria-hidden />
                  </button>
                ))}
                <span className="mx-1 border-s" />
                {blocks.map((block) => (
                  <button
                    key={block.name}
                    type="button"
                    title={block.description}
                    className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm hover:bg-fd-muted"
                    onClick={() => startInsert(block)}
                  >
                    <block.icon className="size-4 text-fd-muted-foreground" aria-hidden /> {block.name}
                  </button>
                ))}
              </div>

              <TextEditor
                key={opened}
                ref={editor}
                initial={draft.body}
                pages={pages}
                preview={preview}
                label="Page text"
                hint="Write your page here, using Markdown. Use the buttons above to add images, cards and more."
                onChange={(body) => update({ body })}
              />

              <div aria-live="polite" className="max-h-48 overflow-y-auto">
                <Problems title="Fix before publishing" problems={problems} onGo={goToLine} className="bg-red-500/10" />
                <Problems title="Files that will be deleted soon" problems={preview?.warnings ?? []} onGo={goToLine} className="bg-yellow-500/10" />
                {changed && <Problems title="Before you publish" problems={missing.map((message) => ({ message }))} onGo={goToLine} className="bg-fd-muted" />}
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
