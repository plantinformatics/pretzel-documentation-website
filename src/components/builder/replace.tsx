'use client';

import { RefreshCw } from 'lucide-react';
import { useId, useState } from 'react';
import { extensionOf, replacementPath, type UploadKind } from '@/builder/upload';
import type { ListedFile } from '@/media/list-files';
import type { Uses } from '@/media/uses';
import { button, primaryButton } from './dialog';
import { FileChooser, type SentFile, useSendFile } from './send-file';

interface ReplaceProps {
  kind: UploadKind;
  /** the file to replace */
  current: ListedFile;
  onReplaced: () => void;
}

/** Use a new file instead of one that's on the site, on every page that has it. */
export function Replace({ kind, current, onReplaced }: ReplaceProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [uses, setUses] = useState<Uses | 'failed'>();
  const { file, choose, send, progress, message, setMessage } = useSendFile(kind);
  /** in the store, but no page uses it yet */
  const [unused, setUnused] = useState<SentFile>();
  const [saving, setSaving] = useState(false);
  /** it was replaced, but the site wasn't updated */
  const [outdated, setOutdated] = useState(false);

  const thing = kind === 'image' ? 'image' : 'file';
  const busy = progress !== undefined || saving;

  async function loadUses() {
    setUses(undefined);
    setUses(await fetchUses(current.name));
  }

  function toggle() {
    if (!open && typeof uses !== 'object') loadUses();
    setOpen(!open);
  }

  function start(file: File) {
    if (choose(file)) setUnused(undefined);
  }

  async function replace() {
    if (busy) return;
    const sent = unused ?? (file && (await send(replacementPath(current.path, extensionOf(file.name)))));
    if (!sent) return;

    setUnused(sent);
    setSaving(true);
    setMessage('Uploaded. Replacing the old one…');
    const { path, width, height } = sent;
    const { rebuilding, error } = await ask('/api/builder/replace/', 'PUT', { name: current.name, path, width, height });
    setSaving(false);
    if (error) return setMessage(error);

    setUnused(undefined);
    setOutdated(!rebuilding);
    setMessage(
      rebuilding
        ? `The ${thing} was replaced. The site takes a few minutes to change.`
        : `The ${thing} was replaced, but the site couldn’t be updated. Pages keep the old one until the next update.`,
    );
    onReplaced();
  }

  async function update() {
    setSaving(true);
    setMessage('Updating the site…');
    const { error } = await ask('/api/builder/rebuild/', 'POST');
    setSaving(false);
    setOutdated(!!error);
    setMessage(error ? `${error} The ${thing} was replaced, but pages keep the old one until the next update.` : 'The site is being updated. This takes a few minutes.');
  }

  return (
    <div className="flex flex-col gap-3">
      <button type="button" className={`${button} self-start`} aria-expanded={open} aria-controls={`${id}-steps`} onClick={toggle}>
        <RefreshCw className="size-4" aria-hidden /> Replace this {thing}
      </button>
      <div id={`${id}-steps`} role="group" aria-label={`Replace ${current.name}`} hidden={!open} className="flex flex-col gap-3 rounded-lg border p-3 text-sm [&[hidden]]:hidden">
        <div role="status" className="flex flex-col gap-3">
          {!uses && <p>Finding the pages that use it…</p>}
          {uses === 'failed' && <p>The pages that use it couldn’t be found, so it can’t be replaced yet.</p>}
          {typeof uses === 'object' && <UsedOn uses={uses} thing={thing} />}
        </div>
        {uses === 'failed' && (
          <button type="button" className={`${button} self-start`} onClick={loadUses}>
            Try again
          </button>
        )}
        {typeof uses === 'object' && (
          <FileChooser kind={kind} label={`Choose a new ${thing}`} file={file} disabled={busy} onChoose={start}>
            {(file || unused) && (
              <button type="button" className={`${primaryButton} self-start`} disabled={busy} onClick={replace}>
                {progress !== undefined ? `Uploading… ${Math.round(progress)}%` : saving ? 'Replacing…' : unused ? 'Try replacing it again' : 'Replace it on the live site'}
              </button>
            )}
            <p role="status" className="empty:sr-only">
              {message}
            </p>
            {outdated && (
              <button type="button" className={`${button} self-start`} disabled={busy} onClick={update}>
                Try updating the site again
              </button>
            )}
          </FileChooser>
        )}
      </div>
    </div>
  );
}

/** What to check before replacing a file. */
function UsedOn({ uses: { pages, note }, thing }: { uses: Uses; thing: string }) {
  return (
    <>
      {pages.length > 0 ? (
        <>
          <p>This will change {pages.length === 1 ? 'the page that uses' : `the ${pages.length} pages that use`} this {thing}:</p>
          <ul className="list-disc ps-5">
            {pages.map(({ title, url }) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noreferrer" className="underline">
                  {title}
                </a>
              </li>
            ))}
          </ul>
          <p>
            Check {pages.length === 1 ? 'it' : 'them'} first, as the text{thing === 'image' && ' and image description'} may not match the new {thing}.
            Links open in a new tab.
          </p>
        </>
      ) : (
        <p>No published page uses this {thing} by its name.</p>
      )}
      {note && <p>{note}</p>}
      <p className="font-medium">The change goes live on the whole site, without a review.</p>
    </>
  );
}

async function fetchUses(name: string): Promise<Uses | 'failed'> {
  try {
    const response = await fetch('/api/builder/uses/');
    if (!response.ok) return 'failed';
    const uses: Record<string, Uses> = await response.json();
    return uses[name] ?? { pages: [] };
  } catch {
    return 'failed';
  }
}

/** The server's answer, or why there isn't one. */
async function ask(address: string, method: string, body?: object): Promise<{ rebuilding?: boolean; error?: string }> {
  try {
    const response = await fetch(address, { method, body: body && JSON.stringify(body) });
    return await response.json();
  } catch {
    return { error: 'There was no answer. Check your internet connection and try again.' };
  }
}
