'use client';

import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '@ui-sdk/react/command';
import { File, FileArchive, FileSpreadsheet, FileText, type LucideIcon, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { extensionOf } from '@/builder/upload';
import { expiryNote } from '@/media/expiry';
import type { ListedFile } from '@/media/list-files';
import { mediaAddress } from '../../../scripts/lib/media.mjs';
import { Segments } from './controls';
import { button, hintText, iconTile, input } from './dialog';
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

type Way = 'site' | 'upload' | 'address';
/** Images have to be in our store, but a download can be a link to another website. */
const ways: Record<MediaPickerProps['kind'], Partial<Record<Way, string>>> = {
  image: { site: 'On the site', upload: 'Upload' },
  file: { site: 'On the site', upload: 'Upload', address: 'Web address' },
};

const fileIcons: Record<string, LucideIcon> = { pdf: FileText, txt: FileText, xlsx: FileSpreadsheet, csv: FileSpreadsheet, zip: FileArchive };

/** Upload an image or download, or choose one that's already on the site. */
export function MediaPicker({ kind, path, value, onChange }: MediaPickerProps) {
  const [way, setWay] = useState<Way>('site');
  /** it's been chosen or uploaded, so there's no need to show the rest */
  const [done, setDone] = useState(false);
  const [changing, setChanging] = useState(false);
  const { files, failed, refresh } = useMediaList();

  // someone else may have uploaded something since the page builder was opened
  useEffect(() => void refresh(), [refresh]);

  const folder = kind === 'image' ? 'images/' : 'downloads/';
  const choices = files?.filter(({ path }) => path.startsWith(folder));
  const chosen = choices?.find(({ name }) => value === mediaAddress(name));

  function finish(address: string) {
    onChange(address);
    setDone(true);
  }

  return (
    <>
      {done && (
        <div className="flex flex-col gap-3 rounded-[14px] border border-neutral-200 p-3 dark:border-neutral-700">
          {kind === 'image' && chosen && (
            // eslint-disable-next-line @next/next/no-img-element -- only shown while choosing
            <img src={chosen.url} alt="The image you chose" className="max-h-56 w-full rounded-lg bg-neutral-100 object-contain dark:bg-neutral-800" />
          )}
          <div className="flex items-center gap-3">
            {kind === 'file' && <FileTile path={chosen?.path ?? ''} />}
            <div className="min-w-0 flex-1">
              <FileLabel name={chosen?.name ?? value} path={chosen?.path} />
              {chosen?.expires && <p className={hintText}>{expiryNote(chosen.expires)}</p>}
            </div>
            <button
              type="button"
              className={button}
              // after choosing from the list, as what had the focus is gone
              autoFocus={way === 'site'}
              onClick={() => {
                setDone(false);
                setChanging(true);
              }}
            >
              Change
            </button>
          </div>
          {chosen && (
            <div key={chosen.name} className="flex flex-wrap gap-2 border-t border-neutral-200 pt-3 dark:border-neutral-700">
              <Replace kind={kind} current={chosen} onReplaced={refresh} />
              {chosen.hasOthers && <OtherVersions kind={kind} current={chosen} onRestored={refresh} />}
            </div>
          )}
        </div>
      )}

      {/* hidden instead of removed, so an upload can carry on */}
      <div hidden={done} className="flex flex-col gap-2 [&[hidden]]:hidden">
        <Segments
          label={kind === 'image' ? 'Where the image is' : 'Where the file is'}
          choices={ways[kind]}
          value={way}
          onChange={(next) => {
            // an address that's half typed would be out of sight
            if (way === 'address' && !chosen) onChange('');
            setWay(next as Way);
          }}
          problem={value || way === 'address' ? '' : `Choose or upload ${kind === 'image' ? 'an image' : 'a file'} first.`}
        />
        {way === 'site' && !done && (
          <>
            {failed && (
              <div role="alert" className="flex items-center gap-3 rounded-xl bg-amber-500/10 p-3 text-[13px]/[18px]">
                The list of files couldn’t be loaded, so some may be missing here. You can still upload {kind === 'image' ? 'an image' : 'a file'}, or go back to writing.
                <button type="button" className={button} onClick={refresh}>
                  Try again
                </button>
              </div>
            )}
            <Library kind={kind} files={choices} failed={failed} chosen={chosen} focus={changing} onChoose={finish} />
          </>
        )}
        <div hidden={way !== 'upload'}>
          <Upload kind={kind} page={path} onUpload={finish} onListed={refresh} />
        </div>
        {way === 'address' && !done && (
          <>
            <input
              type="url"
              value={value}
              onChange={(event) => onChange(event.target.value)}
              placeholder="https://"
              aria-label="File address"
              required
              className={input}
            />
            <p className={hintText}>
              For a file on another website. You can also type the name of one on this site, such as media:upload-templates/qtl-template.
            </p>
          </>
        )}
      </div>
    </>
  );
}

interface LibraryProps {
  kind: 'image' | 'file';
  /** nothing until the list has loaded */
  files?: ListedFile[];
  failed: boolean;
  chosen?: ListedFile;
  /** go straight to the search box */
  focus: boolean;
  onChoose: (address: string) => void;
}

/** The site's images or downloads, with a search box. */
function Library({ kind, files, failed, chosen, focus, onChoose }: LibraryProps) {
  const [query, setQuery] = useState('');
  const words = query.toLowerCase().split(/[\s/-]+/).filter(Boolean);
  const found = files?.filter(({ name, path }) => words.every((word) => `${mediaAddress(name)} ${path}`.toLowerCase().includes(word))) ?? [];
  const image = kind === 'image';

  return (
    <Command
      query={query}
      onQueryChange={setQuery}
      filter={false}
      onAction={onChoose}
      className="overflow-hidden rounded-[14px] border border-neutral-200 transition-[border-color,box-shadow] focus-within:border-neutral-950 focus-within:ring-3 focus-within:ring-neutral-950/8 dark:border-neutral-700 dark:focus-within:border-white dark:focus-within:ring-white/10"
    >
      <div className="flex items-center gap-2.5 border-b border-neutral-200 px-3.5 dark:border-neutral-700">
        <Search className="size-4 shrink-0 text-neutral-500 dark:text-neutral-400" strokeWidth={1.75} aria-hidden />
        <CommandInput
          autoFocus={focus}
          aria-label={image ? 'Search the site’s images' : 'Search the site’s files'}
          placeholder={image ? 'Search the site’s images' : 'Search the site’s files'}
          className="h-10 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-neutral-500 dark:placeholder:text-neutral-400"
        />
        {files && <span className="shrink-0 text-xs text-neutral-500 tabular-nums dark:text-neutral-400">{found.length}</span>}
      </div>
      <CommandList className={`h-64 scroll-py-1.5 overflow-y-auto overscroll-contain p-1.5 ${image ? 'grid grid-cols-3 content-start gap-1' : ''}`}>
        {found.map((file) => (
          <CommandItem
            key={file.name}
            value={mediaAddress(file.name)}
            label={file.name}
            className={`cursor-pointer rounded-[10px] select-none data-highlighted:bg-neutral-100 dark:data-highlighted:bg-neutral-800 ${image ? 'min-w-0 p-1.5' : 'flex items-center gap-3 p-2'} ${file === chosen ? 'ring-2 ring-neutral-950 ring-inset dark:ring-white' : ''}`}
          >
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element -- only shown while choosing
              <img src={file.url} alt="" loading="lazy" className="mb-1.5 aspect-video w-full rounded-md border border-neutral-200 bg-white object-cover dark:border-neutral-700" />
            ) : (
              <FileTile path={file.path} />
            )}
            <div className="min-w-0 flex-1">
              <FileLabel name={file.name} path={file.path} small={image} />
              {file.expires && <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">{expiryNote(file.expires)}</p>}
            </div>
          </CommandItem>
        ))}
        {!files && !failed && <p className={`col-span-full p-2 ${hintText}`}>Loading…</p>}
      </CommandList>
      <CommandEmpty className={`${hintText} data-empty:px-3.5 data-empty:pb-3`}>{(state) => state.empty && files && 'Nothing found. Try fewer words.'}</CommandEmpty>
    </Command>
  );
}

/** A file's name in plain words, with its folder and type under it. */
function FileLabel({ name, path, small = false }: { name: string; path?: string; small?: boolean }) {
  const parts = name.replace(/^media:/, '').split('/');
  const title = parts.pop()!.replaceAll('-', ' ');
  const type = path && extensionOf(path).toUpperCase();
  return (
    <div title={name}>
      <p className={`truncate font-medium first-letter:uppercase ${small ? 'text-[13px]/[18px]' : 'text-sm/5'}`}>{title}</p>
      <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">{[type, parts.join(' / ')].filter(Boolean).join(' · ')}</p>
    </div>
  );
}

function FileTile({ path }: { path: string }) {
  const Icon = fileIcons[extensionOf(path)] ?? File;
  return (
    <span className={iconTile}>
      <Icon className="size-4" strokeWidth={1.75} aria-hidden />
    </span>
  );
}
