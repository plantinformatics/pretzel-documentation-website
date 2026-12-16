'use client';

// The ways to choose something in the Insert windows.
import { Autocomplete, AutocompleteContent, AutocompleteInput, AutocompleteItem, AutocompleteList } from '@ui-sdk/react/autocomplete';
import { Ban } from 'lucide-react';
import { type ReactNode, useEffect, useId, useRef } from 'react';
import { folderName, folderOf } from '@/builder/page-file';
import type { PageInfo } from '@/builder/types';
import { cardIcons } from '../page-card';
import { input } from './dialog';

const focusInside = 'has-focus-visible:ring-2 has-focus-visible:ring-neutral-950 dark:has-focus-visible:ring-white';

interface SegmentsProps {
  label: string;
  choices: Record<string, string>;
  value: string;
  onChange: (value: string) => void;
  /** why the form can't be sent yet */
  problem?: string;
}

/** A row of choices where one is always on. */
export function Segments({ label, choices, value, onChange, problem = '' }: SegmentsProps) {
  const name = useId();
  const checked = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const radio = checked.current;
    radio?.setCustomValidity(problem);
    return () => radio?.setCustomValidity('');
  }, [problem, value]);

  return (
    <div role="radiogroup" aria-label={label} className="flex gap-0.5 rounded-xl bg-neutral-100 p-1 dark:bg-neutral-800">
      {Object.entries(choices).map(([choice, text]) => (
        <label
          key={choice}
          className={`relative flex h-8 flex-1 cursor-pointer items-center justify-center rounded-lg px-2 text-sm font-medium whitespace-nowrap text-neutral-600 transition-colors hover:text-neutral-950 has-checked:bg-white has-checked:text-neutral-950 has-checked:shadow-[0_1px_2px_rgba(0,0,0,0.1)] dark:text-neutral-400 dark:hover:text-white dark:has-checked:bg-neutral-950 dark:has-checked:text-white ${focusInside}`}
        >
          <input
            ref={choice === value ? checked : undefined}
            type="radio"
            name={name}
            checked={choice === value}
            onChange={() => onChange(choice)}
            className="absolute inset-0 cursor-pointer appearance-none opacity-0"
          />
          {text}
        </label>
      ))}
    </div>
  );
}

/** Choose a card's icon by how it looks. */
export function IconChooser({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const name = useId();
  const choice = (icon: string, title: string, picture: ReactNode) => (
    <label
      key={icon}
      title={title}
      className={`relative grid size-9 cursor-pointer place-items-center rounded-[10px] border border-neutral-200 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 has-checked:border-neutral-950 has-checked:bg-neutral-950 has-checked:text-white dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white dark:has-checked:border-white dark:has-checked:bg-white dark:has-checked:text-neutral-950 has-focus-visible:ring-offset-2 dark:has-focus-visible:ring-offset-neutral-900 ${focusInside}`}
    >
      <input
        type="radio"
        name={name}
        aria-label={title}
        checked={icon === value}
        onChange={() => onChange(icon)}
        className="absolute inset-0 cursor-pointer appearance-none opacity-0"
      />
      {picture}
    </label>
  );

  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {choice('', 'None', <Ban className="size-4 opacity-60" strokeWidth={1.75} aria-hidden />)}
      {Object.entries(cardIcons).map(([icon, Icon]) =>
        choice(icon, icon[0].toUpperCase() + icon.slice(1), <Icon className="size-4" strokeWidth={1.75} aria-hidden />),
      )}
    </div>
  );
}

interface PageInputProps {
  id: string;
  describedBy?: string;
  pages: PageInfo[];
  value: string;
  required: boolean;
  onChange: (value: string) => void;
}

/** Choose a page by its name, or type any address. */
export function PageInput({ id, describedBy, pages, value, required, onChange }: PageInputProps) {
  return (
    <Autocomplete value={value} onValueChange={onChange} required={required} openOnFocus filter="contains">
      <AutocompleteInput id={id} aria-describedby={describedBy} placeholder="Start typing a page’s name" autoComplete="off" className={input} />
      <AutocompleteContent
        align="start"
        sideOffset={6}
        className="max-h-[min(16rem,var(--available-height))] w-(--anchor-width) overflow-y-auto overscroll-contain rounded-[14px] border border-neutral-200 bg-white p-1 text-neutral-950 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.25)] outline-none data-empty:hidden dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
      >
        <AutocompleteList>
          {pages.map(({ title, url, path }) => (
            <AutocompleteItem
              key={url}
              value={url}
              label={url}
              keywords={[title, folderName(folderOf(path))]}
              className="flex cursor-pointer items-baseline justify-between gap-4 rounded-[10px] px-2.5 py-2 text-sm/5 select-none data-highlighted:bg-neutral-100 dark:data-highlighted:bg-neutral-800"
            >
              <span className="min-w-0 truncate font-medium">{title}</span>
              {folderOf(path) && <span className="max-w-1/2 shrink-0 truncate text-[13px] text-neutral-500 dark:text-neutral-400">{folderName(folderOf(path))}</span>}
            </AutocompleteItem>
          ))}
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  );
}
