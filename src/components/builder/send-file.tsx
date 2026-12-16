'use client';

import { put } from '@vercel/blob/client';
import { Upload as UploadIcon } from 'lucide-react';
import { type ReactNode, useRef, useState } from 'react';
import { extensionOf, type UploadKind, uploadLimits, uploadTypes } from '@/builder/upload';
import type { FileVersion } from '@/media/types';
import { button, hintText } from './dialog';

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
  const [over, setOver] = useState(false);

  return (
    <div
      className={`flex flex-col gap-4 rounded-[14px] border border-dashed p-4 transition-colors ${over && !disabled ? 'border-neutral-950 bg-neutral-100 dark:border-white dark:bg-neutral-800' : 'border-neutral-300 bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-950/40'}`}
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={(event) => !event.currentTarget.contains(event.relatedTarget as Node | null) && setOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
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
      <div className={`flex items-center gap-3 ${file ? '' : 'flex-col py-5 text-center'}`}>
        <button type="button" className={button} disabled={disabled} onClick={() => chooser.current?.click()}>
          <UploadIcon className="size-4" strokeWidth={1.75} aria-hidden /> {file ? 'Choose another' : label}
        </button>
        {file ? (
          <span className="min-w-0 text-sm break-all">{file.name}</span>
        ) : (
          <p className={hintText}>
            Or drop it here. It can be up to {uploadLimits[kind]} MB.
          </p>
        )}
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
