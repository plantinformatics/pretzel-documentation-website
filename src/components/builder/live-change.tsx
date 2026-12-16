'use client';

import { type ReactNode, useId, useState } from 'react';
import type { UploadKind } from '@/builder/upload';
import type { ListedFile } from '@/media/list-files';
import type { Uses } from '@/media/uses';
import { button } from './dialog';

interface LiveChangeProps {
  /** what the button says, such as `Replace this image` */
  label: string;
  icon: ReactNode;
  /** the file to change */
  current: ListedFile;
  thing: UploadKind;
  /** what pages will have instead, such as `the new image` */
  instead: string;
  /** the next steps, once we know which pages it changes */
  children: ReactNode;
}

/** Steps for changing a file on every page that has it, starting with which pages those are. */
export function LiveChange({ label, icon, current, thing, instead, children }: LiveChangeProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [uses, setUses] = useState<Uses | 'failed'>();

  async function loadUses() {
    setUses(undefined);
    setUses(await fetchUses(current.name));
  }

  function toggle() {
    if (!open && typeof uses !== 'object') loadUses();
    setOpen(!open);
  }

  return (
    // the buttons sit side by side, with the steps under them
    <div className="contents">
      <button type="button" className={`${button} aria-expanded:bg-neutral-100 dark:aria-expanded:bg-neutral-800`} aria-expanded={open} aria-controls={`${id}-steps`} onClick={toggle}>
        {icon} {label}
      </button>
      <div id={`${id}-steps`} role="group" aria-label={`${label}: ${current.name}`} hidden={!open} className="order-last flex w-full flex-col gap-3 rounded-xl bg-neutral-100 p-4 text-sm dark:bg-neutral-800 [&[hidden]]:hidden">
        <div role="status" className="flex flex-col gap-3">
          {!uses && <p>Finding the pages that use it…</p>}
          {uses === 'failed' && <p>The pages that use it couldn’t be found, so it can’t be changed yet.</p>}
          {typeof uses === 'object' && <UsedOn uses={uses} thing={thing} instead={instead} />}
        </div>
        {uses === 'failed' && (
          <button type="button" className={`${button} self-start`} onClick={loadUses}>
            Try again
          </button>
        )}
        {typeof uses === 'object' && children}
      </div>
    </div>
  );
}

/**
 * Save a change to a file, and try again if the site couldn't be updated.
 *
 * @param done what happened, such as `The image was replaced`
 */
export function useLiveChange(done: string, setMessage: (message: string) => void) {
  const [saving, setSaving] = useState(false);
  /** it was changed, but the site wasn't updated */
  const [outdated, setOutdated] = useState(false);

  /** Gives whether the change was saved. */
  async function change(address: string, body: object) {
    setSaving(true);
    const { rebuilding, error } = await ask(address, 'PUT', body);
    setSaving(false);
    if (error) {
      setMessage(error);
      return false;
    }
    setOutdated(!rebuilding);
    setMessage(
      rebuilding
        ? `${done}. The site takes a few minutes to change.`
        : `${done}, but the site couldn’t be updated. Pages won’t change until the next update.`,
    );
    return true;
  }

  async function update() {
    setSaving(true);
    setMessage('Updating the site…');
    const { error } = await ask('/api/builder/rebuild/', 'POST');
    setSaving(false);
    setOutdated(!!error);
    setMessage(error ? `${error} ${done}, but pages won’t change until the next update.` : 'The site is being updated. This takes a few minutes.');
  }

  return { saving, outdated, change, update };
}

interface ProgressProps {
  message: string;
  outdated: boolean;
  disabled: boolean;
  onUpdate: () => void;
}

/** How a change is going, and a way to update the site if that didn't work. */
export function ChangeProgress({ message, outdated, disabled, onUpdate }: ProgressProps) {
  return (
    <>
      <p role="status" className="empty:sr-only">
        {message}
      </p>
      {outdated && (
        <button type="button" className={`${button} self-start`} disabled={disabled} onClick={onUpdate}>
          Try updating the site again
        </button>
      )}
    </>
  );
}

/** What to check before changing a file. */
function UsedOn({ uses: { pages, note }, thing, instead }: { uses: Uses; thing: string; instead: string }) {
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
            Check {pages.length === 1 ? 'it' : 'them'} first, as the text{thing === 'image' && ' and image description'} may not match {instead}.
            Links open in a new tab.
          </p>
        </>
      ) : (
        <p>No published page uses this {thing} by its name.</p>
      )}
      {note && <p>{note}</p>}
      <p className="font-medium">The change goes live on the whole site in a few minutes, without a review.</p>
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
