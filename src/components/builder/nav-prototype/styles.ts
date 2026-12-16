// PROTOTYPE. Adapted from React Bits Pro's navbar blocks, with only what the bar uses.

export const inputBox =
  'relative flex w-full min-w-0 cursor-text items-center rounded-[6px] border border-neutral-900/12 bg-white text-[14px]/[16px] font-[450] text-neutral-900 shadow-[0_1px_2px_-1px_rgb(0_0_0/0.12)] transition-[border-color,box-shadow,background-color] duration-[120ms] ease-[cubic-bezier(0.2,0,0,1)] hover:not-focus-within:border-neutral-900/32 focus-within:border-fd-foreground focus-within:ring-3 focus-within:ring-neutral-900/8 dark:border-neutral-100/14 dark:bg-neutral-900 dark:text-neutral-100 dark:shadow-[0_1px_2px_-1px_rgb(0_0_0/0.36)] dark:hover:not-focus-within:border-neutral-100/32 dark:focus-within:border-fd-foreground dark:focus-within:ring-neutral-100/8';
export const fieldMd = 'h-8';
export const inputControl =
  'h-full w-full min-w-0 flex-1 bg-transparent px-3 outline-none [[data-affix]+&]:ps-2 placeholder:text-neutral-900/66 dark:placeholder:text-neutral-100/66 dark:[color-scheme:dark]';
export const inputAffix = 'flex shrink-0 items-center ps-3 text-neutral-900/66 select-none dark:text-neutral-100/66';
export const menuItem =
  'relative flex min-h-8 w-full cursor-default items-center gap-2 rounded-[6px] px-2 py-1.5 text-start text-[14px]/[16px] font-[450] text-neutral-900 outline-none select-none [&_svg]:shrink-0 [&_svg]:text-neutral-900/80 hover:bg-neutral-900/5 data-[highlighted]:bg-neutral-900/5 aria-selected:bg-neutral-900/9 dark:text-neutral-100 dark:[&_svg]:text-neutral-100/80 dark:hover:bg-neutral-100/5 dark:data-[highlighted]:bg-neutral-100/5 dark:aria-selected:bg-neutral-100/9';
export const navGroupLabel = 'px-2 pt-4 pb-1 text-[12px]/[16px] font-normal text-neutral-900/66 dark:text-neutral-100/66';
export const emptyDescription = 'max-w-[48ch] text-[13px]/[18px] text-neutral-900/80 dark:text-neutral-100/80';
export const text3 = 'text-neutral-900/66 dark:text-neutral-100/66';

export { cn as cx } from '@/lib/utils';
