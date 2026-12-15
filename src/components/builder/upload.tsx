'use client';

import { put } from '@vercel/blob/client';
import { Upload as UploadIcon } from 'lucide-react';
import { type KeyboardEvent, useId, useRef, useState } from 'react';
import { extensionOf, suggestUploadName, type UploadKind, uploadLimits, uploadPath, uploadTypes } from '@/builder/upload';
import { pathProblem } from '../../../scripts/lib/media.mjs';
import { button, input, primaryButton } from './dialog';

const passwordKey = 'page-builder-upload-password';

interface UploadProps {
  kind: UploadKind;
  /** the page it's for, in `content/docs` */
  page: string;
  onUpload: (url: string) => void;
}

/** Put a file from this computer on the site. */
export function Upload({ kind, page, onUpload }: UploadProps) {
  const chooser = useRef<HTMLInputElement>(null);
  const id = useId();
  const [file, setFile] = useState<File>();
  const [name, setName] = useState('');
  const [password, setPassword] = useState(readPassword);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [progress, setProgress] = useState<number>();
  const [message, setMessage] = useState('');

  const types = uploadTypes[kind];
  const uploading = progress !== undefined;

  function choose(file?: File) {
    if (!file) return;
    setFile(undefined);
    if (!types.includes(extensionOf(file.name))) return setMessage(`Choose one of these types of file: ${types.join(', ')}.`);
    if (file.size > uploadLimits[kind] * 1_000_000) return setMessage(`Choose a file smaller than ${uploadLimits[kind]} MB.`);
    setMessage('');
    setName(suggestUploadName(file.name));
    setFile(file);
  }

  async function send() {
    if (!file || uploading) return;
    const path = uploadPath(kind, page, name, extensionOf(file.name));
    const problem = pathProblem(path);
    if (problem) return setMessage('Give it a name that says what it shows, such as “search results”.');

    setMessage('');
    setProgress(0);
    try {
      const size = kind === 'image' ? await measure(file) : '';
      const response = await fetch('/api/builder/upload/', { method: 'POST', body: JSON.stringify({ path, password }) });
      const { token, error } = await response.json();
      if (response.status === 401) setNeedsPassword(true);
      if (!response.ok) return setMessage(error);

      const { url } = await put(path, file, {
        access: 'public',
        token,
        multipart: file.size > 5_000_000,
        onUploadProgress: ({ percentage }) => setProgress(percentage),
      });
      savePassword(password);
      setNeedsPassword(false);
      setFile(undefined);
      setMessage('Uploaded.');
      onUpload(url + size);
    } catch (error) {
      setMessage(explain(error));
    } finally {
      setProgress(undefined);
    }
  }

  /** Enter uploads the file, rather than inserting the block. */
  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send();
  }

  return (
    <div
      className="flex flex-col gap-3 rounded-lg border border-dashed p-3"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        if (!uploading) choose(event.dataTransfer.files[0]);
      }}
    >
      <input
        ref={chooser}
        type="file"
        hidden
        accept={types.map((type) => `.${type}`).join(',')}
        onChange={(event) => {
          choose(event.target.files?.[0]);
          // so that the same file can be chosen again
          event.target.value = '';
        }}
      />
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <button type="button" className={button} disabled={uploading} onClick={() => chooser.current?.click()}>
          <UploadIcon className="size-4" aria-hidden /> {kind === 'image' ? 'Upload an image' : 'Upload a file'}
        </button>
        <span className="min-w-0 break-all text-fd-muted-foreground">{file ? file.name : 'or drop it here'}</span>
      </div>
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
              Say what it shows. Anyone can open an uploaded file, and it can’t be replaced later.
            </p>
          </div>
          {needsPassword && (
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Upload password
              <input
                type="password"
                value={password}
                autoComplete="off"
                className={`${input} font-normal`}
                onChange={(event) => setPassword(event.target.value)}
                onKeyDown={onKeyDown}
              />
            </label>
          )}
          <button type="button" className={`${primaryButton} self-start`} disabled={uploading || !name.trim()} onClick={send}>
            {uploading ? `Uploading… ${Math.round(progress)}%` : 'Upload'}
          </button>
        </>
      )}
      <p role="status" className="text-sm empty:hidden">
        {message}
      </p>
    </div>
  );
}

/** An image's size, to go at the end of its address so the page can leave room for it. */
async function measure(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode().catch(() => {
      throw new UnreadableImage();
    });
    const { naturalWidth: width, naturalHeight: height } = image;
    return width && height ? `#${width}x${height}` : '';
  } finally {
    URL.revokeObjectURL(url);
  }
}

class UnreadableImage extends Error {}

function explain(error: unknown) {
  if (error instanceof UnreadableImage) return 'That image can’t be opened. Try saving it again as a PNG.';
  if (error instanceof Error && /already exists/.test(error.message)) return 'There’s already a file with that name. Choose another.';
  return 'The file couldn’t be uploaded. Check your internet connection and try again.';
}

// kept until the tab closes
function readPassword() {
  try {
    return sessionStorage.getItem(passwordKey) ?? '';
  } catch {
    return '';
  }
}

function savePassword(password: string) {
  try {
    sessionStorage.setItem(passwordKey, password);
  } catch {
    // private windows can refuse to save
  }
}
