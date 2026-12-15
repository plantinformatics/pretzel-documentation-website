'use client';

import { useId, useState } from 'react';
import media from '../../../media.json';
import { input } from './dialog';
import { Upload } from './upload';

// the part of each address that says what it is, such as images/shared/example.png
const files = Object.keys(media).map((url) => ({ url, name: new URL(url).pathname.slice(1) }));

interface MediaPickerProps {
  kind: 'image' | 'file';
  /** the page it's for, in `content/docs` */
  path: string;
  value: string;
  onChange: (url: string) => void;
}

/** Upload an image or download, or choose one that's already on the site. */
export function MediaPicker({ kind, path, value, onChange }: MediaPickerProps) {
  const [query, setQuery] = useState('');
  const name = useId();

  const folder = kind === 'image' ? 'images/' : 'downloads/';
  const words = query.toLowerCase().split(/[\s-]+/).filter(Boolean);
  const found = files.filter((file) => file.name.startsWith(folder) && words.every((word) => file.name.includes(word)));

  return (
    <div className="flex flex-col gap-2">
      <Upload kind={kind} page={path} onUpload={onChange} />
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={kind === 'image' ? 'Or search the site’s images' : 'Or search the site’s files'}
        aria-label={kind === 'image' ? 'Search the site’s images' : 'Search the site’s files'}
        className={input}
      />
      <div className="h-44 overflow-y-auto rounded-lg border p-1 text-sm">
        {found.map((file) => (
          <label key={file.url} className="flex cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 hover:bg-fd-muted has-checked:bg-fd-primary/10">
            <input type="radio" name={name} checked={value === file.url} onChange={() => onChange(file.url)} className="mt-1" />
            <span className="min-w-0 break-words">
              {file.name.split('/').at(-1)}
              <span className="block text-xs text-fd-muted-foreground">
                {file.name.slice(folder.length).split('/').slice(0, -1).join(' / ').replaceAll('-', ' ')}
              </span>
            </span>
          </label>
        ))}
        {found.length === 0 && <p className="p-2 text-fd-muted-foreground">Nothing found. Try fewer words.</p>}
      </div>
      {kind === 'image' && value && (
        // eslint-disable-next-line @next/next/no-img-element -- only shown while choosing
        <img src={value} alt="The image you chose" className="max-h-48 rounded-lg border object-contain" />
      )}
      <input
        type="url"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={kind === 'image' ? 'Or paste the address of an image in our store' : 'Or paste a web address'}
        aria-label="Web address"
        required
        className={input}
      />
    </div>
  );
}
