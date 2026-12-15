'use client';

import { Fragment, useEffect, useId, useState } from 'react';
import { expiryNote } from '@/media/expiry';
import { mediaAddress } from '../../../scripts/lib/media.mjs';
import { button, input } from './dialog';
import { useMediaList } from './media-list';
import { OtherVersions } from './other-versions';
import { Replace } from './replace';
import { Upload } from './upload';

interface MediaPickerProps {
  kind: 'image' | 'file';
  /** the page it's for, in `content/docs` */
  path: string;
  value: string;
  onChange: (address: string) => void;
}

/** Upload an image or download, or choose one that's already on the site. */
export function MediaPicker({ kind, path, value, onChange }: MediaPickerProps) {
  const [query, setQuery] = useState('');
  const name = useId();
  const { files, failed, refresh } = useMediaList();

  // someone else may have uploaded something since the page builder was opened
  useEffect(() => void refresh(), [refresh]);

  const folder = kind === 'image' ? 'images/' : 'downloads/';
  const words = query.toLowerCase().split(/[\s/-]+/).filter(Boolean);
  const found =
    files?.filter(({ name, path }) => path.startsWith(folder) && words.every((word) => `${mediaAddress(name)} ${path}`.includes(word))) ?? [];
  const chosen = files?.find(({ name }) => value === mediaAddress(name));

  return (
    <div className="flex flex-col gap-2">
      <Upload kind={kind} page={path} onUpload={onChange} onListed={refresh} />
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={kind === 'image' ? 'Or search the site’s images' : 'Or search the site’s files'}
        aria-label={kind === 'image' ? 'Search the site’s images' : 'Search the site’s files'}
        className={input}
      />
      {failed && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg bg-yellow-500/10 p-3 text-sm">
          The list of files couldn’t be loaded, so some may be missing here. You can still upload a file, type a name or go back to writing.
          <button type="button" className={button} onClick={refresh}>
            Try again
          </button>
        </div>
      )}
      <div className="h-44 overflow-y-auto rounded-lg border p-1 text-sm">
        {found.map((file) => (
          <label key={file.name} className="flex cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 hover:bg-fd-muted has-checked:bg-fd-primary/10">
            <input type="radio" name={name} checked={file === chosen} onChange={() => onChange(mediaAddress(file.name))} className="mt-1" />
            <span className="min-w-0 break-words">
              {file.name}
              <span className="block text-xs text-fd-muted-foreground">{file.path.slice(folder.length)}</span>
              {file.expires && <span className="block text-xs">{expiryNote(file.expires)}</span>}
            </span>
          </label>
        ))}
        {found.length === 0 && (files || !failed) && (
          <p className="p-2 text-fd-muted-foreground">{files ? 'Nothing found. Try fewer words.' : 'Loading…'}</p>
        )}
      </div>
      {kind === 'image' && chosen && (
        // eslint-disable-next-line @next/next/no-img-element -- only shown while choosing
        <img src={chosen.url} alt="The image you chose" className="max-h-48 rounded-lg border object-contain" />
      )}
      {chosen && chosen.path.startsWith(folder) && (
        <Fragment key={chosen.name}>
          <Replace kind={kind} current={chosen} onReplaced={refresh} />
          {chosen.hasOthers && <OtherVersions kind={kind} current={chosen} onRestored={refresh} />}
        </Fragment>
      )}
      <input
        type="url"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={kind === 'image' ? 'Or type a name, such as media:search-tab/search-results' : 'Or type a name, or paste a web address'}
        aria-label={kind === 'image' ? 'Name' : 'Name or web address'}
        required
        className={input}
      />
    </div>
  );
}
