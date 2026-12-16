'use client';

// PROTOTYPE. Pieces that several variants use.
import { Command, CommandEmpty, CommandGroup, CommandGroupLabel, CommandInput, CommandItem, CommandList } from '@ui-sdk/react/command';
import { Check, Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { type Draft, folderName, folderOf, suggestFileName } from '@/builder/page-file';
import type { PageInfo, Problem } from '@/builder/types';
import * as s from './styles';
import type { NavProps } from './types';

const { cx } = s;
const newPage = ':new';

export const pageTitle = (draft: Draft) => draft.title.trim() || 'Untitled page';
export const sectionOf = (draft: Draft) => (draft.path ? folderOf(draft.path) : draft.folder);
export const sectionName = (folder: string) => (folder ? folderName(folder) : 'Top level');

interface PageListProps {
  pages: PageInfo[];
  folders: string[];
  current: string;
  /** show only this section */
  only?: string;
  choose: (path: string) => void;
  className?: string;
}

/** Every page, by section, with a search box. */
export function PageList({ pages, folders, current, only, choose, className }: PageListProps) {
  const [query, setQuery] = useState('');
  const sections = only === undefined ? ['', ...folders] : [only];

  return (
    <Command query={query} onQueryChange={setQuery} filter="contains" onAction={(value) => choose(value === newPage ? '' : value)}>
      <div className="p-1">
        <div className={cx(s.inputBox, s.fieldMd)}>
          <span data-affix className={s.inputAffix}>
            <Search className="size-3.5" aria-hidden />
          </span>
          <CommandInput autoFocus aria-label="Find a page" placeholder="Find a page…" className={s.inputControl} />
        </div>
      </div>
      <CommandList aria-label="Pages" className={cx('max-h-80 overflow-y-auto overscroll-contain', className)}>
        <CommandItem value={newPage} label="New page" className={s.menuItem}>
          <Plus className="size-4" aria-hidden /> New page
        </CommandItem>
        {sections.map((section) => {
          const inSection = pages.filter((page) => folderOf(page.path) === section);
          return (
            inSection.length > 0 && (
              <CommandGroup key={section}>
                <CommandGroupLabel className={s.navGroupLabel}>{sectionName(section)}</CommandGroupLabel>
                {inSection.map((page) => (
                  <CommandItem key={page.path} value={page.path} label={page.title} keywords={[folderName(section)]} className={s.menuItem}>
                    <span className="min-w-0 flex-1 truncate">{page.title}</span>
                    {page.path === current && <Check className="size-4" aria-label="Open now" />}
                  </CommandItem>
                ))}
              </CommandGroup>
            )
          );
        })}
      </CommandList>
      <CommandEmpty className={cx(s.emptyDescription, 'text-center data-empty:p-3')}>{(state) => state.empty && 'No page has that name.'}</CommandEmpty>
    </Command>
  );
}

/** Where a new page goes. A published page stays where it is. */
export function PlaceFields({ draft, folders, update, inline = false }: Pick<NavProps, 'draft' | 'folders' | 'update'> & { inline?: boolean }) {
  if (draft.path) {
    return <p className={cx('text-[13px]/[18px]', s.text3, inline && 'self-center truncate')}>To move this page, ask one of the docs website’s maintainers to move its file, <span className="font-medium break-all">{draft.path}</span>.</p>;
  }
  const label = cx('flex min-w-0 gap-1.5 text-[13px]/[18px] font-medium', inline ? 'items-center' : 'flex-col');
  return (
    <>
      <label className={label}>
        Section
        <span className={cx(s.inputBox, s.fieldMd)}>
          <select value={draft.folder} className={s.inputControl} onChange={(event) => update({ folder: event.target.value })}>
            {folders.map((folder) => (
              <option key={folder} value={folder}>
                {folderName(folder)}
              </option>
            ))}
          </select>
        </span>
      </label>
      <label className={label}>
        <span className="shrink-0">File name</span>
        <span className={cx(s.inputBox, s.fieldMd)}>
          <input
            value={draft.fileName}
            placeholder="Marker-search"
            className={s.inputControl}
            onChange={(event) => update({ fileName: event.target.value })}
          />
        </span>
      </label>
    </>
  );
}

export function TitleField({ draft, update, inline = false }: Pick<NavProps, 'draft' | 'update'> & { inline?: boolean }) {
  return (
    <label className={cx('flex min-w-0 gap-1.5 text-[13px]/[18px] font-medium', inline ? 'items-center' : 'flex-col')}>
      Title
      <span className={cx(s.inputBox, s.fieldMd)}>
        <input value={draft.title} placeholder="Marker search" className={s.inputControl} onChange={(event) => update(retitle(draft, event.target.value))} />
      </span>
    </label>
  );
}

/** The file name follows the title until someone changes it. */
export function retitle(draft: Draft, title: string): Partial<Draft> {
  const follow = !draft.path && draft.fileName === suggestFileName(draft.title);
  return { title, ...(follow && { fileName: suggestFileName(title) }) };
}

export function IssueList({ issues, onGo }: { issues: Problem[]; onGo: (line: number) => void }) {
  if (issues.length === 0) return <p className={cx('text-[13px]/[18px]', s.text2)}>Nothing to fix.</p>;
  return (
    <ul className="flex flex-col gap-2 text-[13px]/[18px]">
      {issues.map(({ message, line }, index) => (
        <li key={index} className="break-words">
          {line && (
            <button type="button" className="me-1.5 font-medium underline underline-offset-4" onClick={() => onGo(line)}>
              Line {line}
            </button>
          )}
          {message}
        </li>
      ))}
    </ul>
  );
}
