'use client';

import { type KeyboardEvent, useId, useState } from 'react';
import { extensionOf, suggestUploadName, type UploadKind, uploadPath } from '@/builder/upload';
import { expiryNote } from '@/media/expiry';
import { mediaAddress, pathProblem } from '../../../scripts/lib/media.mjs';
import { button, input, primaryButton } from './dialog';
import { FileChooser, type SentFile, useSendFile } from './send-file';

interface UploadProps {
  kind: UploadKind;
  /** the page it's for, in `content/docs` */
  page: string;
  onUpload: (address: string) => void;
  /** it's now in the list of files */
  onListed: () => void;
}

/** Put a file from this computer on the site. */
export function Upload({ kind, page, onUpload, onListed }: UploadProps) {
  const id = useId();
  const { file, choose, send, progress, message, setMessage } = useSendFile(kind);
  const [name, setName] = useState('');
  /** in the store, but not in the list yet */
  const [unlisted, setUnlisted] = useState<SentFile>();
  const [listing, setListing] = useState(false);
  const uploading = progress !== undefined;

  function start(file: File) {
    if (!choose(file)) return;
    setUnlisted(undefined);
    setName(suggestUploadName(file.name));
  }

  async function upload() {
    if (!file || uploading) return;
    const path = uploadPath(kind, page, name, extensionOf(file.name));
    if (pathProblem(path)) return setMessage('Give it a name that says what it shows, such as “search results”.');

    const sent = await send(path);
    if (sent) await addToList(sent);
  }

  /** Give the file its name. Pages can't use it without one. */
  async function addToList(uploaded: SentFile) {
    const { path, width, height } = uploaded;
    setListing(true);
    setMessage('Uploaded. Adding it to the list…');
    const listed = await fetch('/api/builder/upload/', { method: 'PUT', body: JSON.stringify({ path, width, height }) })
      .then(async (response): Promise<{ name: string; expires?: string } | undefined> => (response.ok ? await response.json() : undefined))
      .catch(() => undefined);
    setListing(false);
    setUnlisted(listed ? undefined : uploaded);
    if (!listed) return setMessage('Uploaded, but it couldn’t be added to the list, so you can’t use it yet.');

    setMessage(listed.expires ? `Uploaded. ${expiryNote(listed.expires)}.` : 'Uploaded.');
    onUpload(mediaAddress(listed.name));
    onListed();
  }

  /** Enter uploads the file, rather than inserting the block. */
  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
    event.preventDefault();
    upload();
  }

  return (
    <FileChooser kind={kind} label={kind === 'image' ? 'Upload an image' : 'Upload a file'} file={file} disabled={uploading || listing} onChoose={start}>
      {file && (
        <>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-name`} className="text-sm font-medium">
              File name
            </label>
            <input
              id={`${id}-name`}
              type="text"
              value={name}
              placeholder="search results"
              aria-describedby={`${id}-hint`}
              className={input}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={onKeyDown}
            />
            <p id={`${id}-hint`} className="text-xs text-fd-muted-foreground">
              Say what it shows. Anyone can open an uploaded file.
            </p>
          </div>
          <button type="button" className={`${primaryButton} self-start`} disabled={uploading || !name.trim()} onClick={upload}>
            {uploading ? `Uploading… ${Math.round(progress)}%` : 'Upload'}
          </button>
        </>
      )}
      <p role="status" className="text-sm empty:hidden">
        {message}
      </p>
      {unlisted && (
        <button type="button" className={`${button} self-start`} disabled={listing} onClick={() => addToList(unlisted)}>
          Try adding it again
        </button>
      )}
    </FileChooser>
  );
}
