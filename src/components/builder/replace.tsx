'use client';

import { RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { extensionOf, replacementPath, type UploadKind } from '@/builder/upload';
import type { ListedFile } from '@/media/list-files';
import { primaryButton } from './dialog';
import { ChangeProgress, LiveChange, useLiveChange } from './live-change';
import { FileChooser, type SentFile, useSendFile } from './send-file';

interface ReplaceProps {
  kind: UploadKind;
  /** the file to replace */
  current: ListedFile;
  onReplaced: () => void;
}

/** Use a new file instead of one that's on the site, on every page that has it. */
export function Replace({ kind, current, onReplaced }: ReplaceProps) {
  const { file, choose, send, progress, message, setMessage } = useSendFile(kind);
  const { saving, outdated, change, update } = useLiveChange(`The ${kind} was replaced`, setMessage);
  /** in the store, but no page uses it yet */
  const [unused, setUnused] = useState<SentFile>();

  const busy = progress !== undefined || saving;

  function start(file: File) {
    if (choose(file)) setUnused(undefined);
  }

  async function replace() {
    if (busy) return;
    const sent = unused ?? (file && (await send(replacementPath(current.path, extensionOf(file.name)))));
    if (!sent) return;

    setUnused(sent);
    setMessage('Uploaded. Replacing the old one…');
    const { path, width, height } = sent;
    if (!(await change('/api/builder/replace/', { name: current.name, path, width, height }))) return;

    setUnused(undefined);
    onReplaced();
  }

  return (
    <LiveChange label={`Replace this ${kind}`} icon={<RefreshCw className="size-4" aria-hidden />} current={current} thing={kind} instead={`the new ${kind}`}>
      <FileChooser kind={kind} label={`Choose a new ${kind}`} file={file} disabled={busy} onChoose={start}>
        {(file || unused) && (
          <button type="button" className={`${primaryButton} self-start`} disabled={busy} onClick={replace}>
            {progress !== undefined ? `Uploading… ${Math.round(progress)}%` : saving ? 'Replacing…' : unused ? 'Try replacing it again' : 'Replace it on the live site'}
          </button>
        )}
        <ChangeProgress message={message} outdated={outdated} disabled={busy} onUpdate={update} />
      </FileChooser>
    </LiveChange>
  );
}
