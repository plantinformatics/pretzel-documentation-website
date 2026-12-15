'use client';

import { put } from '@vercel/blob/client';
import { Upload as UploadIcon } from 'lucide-react';
import { type ReactNode, useRef, useState } from 'react';
import { extensionOf, type UploadKind, uploadLimits, uploadTypes } from '@/builder/upload';
import type { FileVersion } from '@/media/types';
import { button } from './dialog';

/** A file that's in our store, but may not be in the list yet. */
export type SentFile = { path: string } & FileVersion;

/** Choose a file from this computer, and send it to our store. `message` says what went wrong, or anything else that's happening. */
export function useSendFile(kind: UploadKind) {
  const [file, setFile] = useState<File>();
  const [progress, setProgress] = useState<number>();
  const [message, setMessage] = useState('');

  /** Gives whether the file can be used. */
  function choose(file: File) {
    setFile(undefined);
    const types = uploadTypes[kind];
    const problem = !types.includes(extensionOf(file.name))
      ? `Choose one of these types of file: ${types.join(', ')}.`
      : file.size > uploadLimits[kind] * 1_000_000
        ? `Choose a file smaller than ${uploadLimits[kind]} MB.`
        : '';
    setMessage(problem);
    if (!problem) setFile(file);
    return !problem;
  }

  /** Gives nothing if it didn't work. */
  async function send(path: string): Promise<SentFile | undefined> {
    if (!file) return;
    setMessage('');
    setProgress(0);
    try {
      const size = kind === 'image' ? await measure(file) : {};
      const response = await fetch('/api/builder/upload/', { method: 'POST', body: JSON.stringify({ path }) });
      const { token, error } = await response.json();
      if (!response.ok) return void setMessage(error);

      const { url } = await put(path, file, {
        access: 'public',
        token,
        multipart: file.size > 5_000_000,
        onUploadProgress: ({ percentage }) => setProgress(percentage),
      });
      setFile(undefined);
      return { path, url, ...size };
    } catch (error) {
      setMessage(explain(error));
    } finally {
      setProgress(undefined);
    }
  }

  return { file, choose, send, progress, message, setMessage };
}

interface FileChooserProps {
  kind: UploadKind;
  label: string;
  /** what was chosen */
  file?: File;
  disabled: boolean;
  onChoose: (file: File) => void;
  /** the next steps */
  children: ReactNode;
}

/** A button for choosing a file, in a box it can be dropped on. */
export function FileChooser({ kind, label, file, disabled, onChoose, children }: FileChooserProps) {
  const chooser = useRef<HTMLInputElement>(null);

  return (
    <div
      className="flex flex-col gap-3 rounded-lg border border-dashed p-3"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        if (file && !disabled) onChoose(file);
      }}
    >
      <input
        ref={chooser}
        type="file"
        hidden
        accept={uploadTypes[kind].map((type) => `.${type}`).join(',')}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onChoose(file);
          // so that the same file can be chosen again
          event.target.value = '';
        }}
      />
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <button type="button" className={button} disabled={disabled} onClick={() => chooser.current?.click()}>
          <UploadIcon className="size-4" aria-hidden /> {label}
        </button>
        <span className="min-w-0 break-all text-fd-muted-foreground">{file ? file.name : 'or drop it here'}</span>
      </div>
      {children}
    </div>
  );
}

/** An image's size, so the page can leave room for it. */
async function measure(file: File): Promise<Pick<FileVersion, 'width' | 'height'>> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode().catch(() => {
      throw new UnreadableImage();
    });
    const { naturalWidth: width, naturalHeight: height } = image;
    return width && height ? { width, height } : {};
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
