'use client';

// PROTOTYPE. The look of React Bits Pro's Navigation blocks. Licensed: don't push to the public repo.
import { Popover, PopoverContent, PopoverTrigger } from '@ui-sdk/react/popover';
import { IssueList } from './parts';
import { cx } from './styles';
import type { NavProps } from './types';

export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-950';
export const primary = cx(
  'inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-neutral-950 px-5 text-sm font-medium text-white transition duration-200 hover:bg-neutral-800 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-30 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200',
  focusRing,
);
export const quiet = cx(
  'inline-flex cursor-pointer items-center gap-1 rounded-full text-sm font-medium text-neutral-600 transition-colors duration-200 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white',
  focusRing,
);
export const panel =
  'z-40 rounded-[20px] border border-neutral-200 bg-white p-2 text-neutral-950 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.18)] outline-none transition duration-200 data-starting-style:-translate-y-1 data-starting-style:opacity-0 data-ending-style:opacity-0 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white dark:shadow-none';
export const row =
  'flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-start transition-colors duration-150 outline-none hover:bg-neutral-100 focus-visible:bg-neutral-100 dark:hover:bg-neutral-800 dark:focus-visible:bg-neutral-800';

/** What's left to do, which opens the list when there is something. */
export function Progress({ changed, issues, goToLine }: Pick<NavProps, 'changed' | 'issues' | 'goToLine'>) {
  if (!changed) return null;
  if (issues.length === 0) return <span className="px-2 text-sm text-neutral-500 dark:text-neutral-400">Draft saved</span>;
  return (
    <Popover>
      <PopoverTrigger className={cx(quiet, 'h-9 gap-2 px-3')}>
        <span aria-hidden className="size-1.5 rounded-full bg-amber-500" /> {issues.length} to fix
      </PopoverTrigger>
      <PopoverContent aria-label="Before you publish" side="bottom" align="end" sideOffset={12} className={cx(panel, 'w-72 p-4')}>
        <IssueList issues={issues} onGo={goToLine} />
      </PopoverContent>
    </Popover>
  );
}
