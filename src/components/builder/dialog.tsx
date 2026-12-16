'use client';

// The look is adapted from React Bits Pro's app-dialog-3, to match the page builder's top bar.
import { type LucideIcon, X } from 'lucide-react';
import { type ReactNode, useEffect, useId, useRef } from 'react';

const anyButton =
  'inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap transition duration-200 outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 focus-visible:ring-offset-white active:scale-[0.98] motion-reduce:active:scale-100 disabled:pointer-events-none disabled:opacity-40 dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-900';

export const primaryButton = `${anyButton} bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200`;
export const button = `${anyButton} border border-neutral-200 bg-white text-neutral-950 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:hover:border-neutral-600 dark:hover:bg-neutral-800`;
export const iconButton =
  'grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-neutral-500 transition-colors outline-none hover:bg-neutral-100 hover:text-neutral-950 focus-visible:ring-2 focus-visible:ring-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-white';
export const input =
  'w-full min-w-0 rounded-[10px] border border-neutral-200 bg-white px-3 py-2 text-sm/5 text-neutral-950 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-[border-color,box-shadow] duration-150 outline-none placeholder:text-neutral-500 hover:not-focus:border-neutral-300 focus:border-neutral-950 focus:ring-3 focus:ring-neutral-950/8 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:scheme-dark dark:placeholder:text-neutral-400 dark:hover:not-focus:border-neutral-600 dark:focus:border-white dark:focus:ring-white/10';
export const hintText = 'text-[13px]/[18px] text-neutral-500 dark:text-neutral-400';
/** A picture of what something is, in a small box. */
export const iconTile = 'grid size-9 shrink-0 place-items-center rounded-[10px] border border-neutral-200 bg-white dark:border-neutral-700 dark:bg-neutral-900';

interface DialogProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  onClose: () => void;
  children: ReactNode;
  /** buttons that stay in view at the bottom */
  footer?: ReactNode;
}

/** A window over the page. It's shown for as long as it's rendered. */
export function Dialog({ title, description, icon: Icon, onClose, children, footer }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={description && `${id}-description`}
      onCancel={(event) => {
        // only when Escape closes this, and not a file or colour picker inside it
        if (event.target !== ref.current) return;
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[min(90vh,52rem)] w-[calc(100%-2rem)] max-w-xl flex-col overflow-hidden rounded-[20px] border border-neutral-200 bg-white p-0 text-neutral-950 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_24px_64px_-16px_rgba(0,0,0,0.3)] transition duration-200 ease-out backdrop:bg-neutral-950/30 open:flex motion-reduce:transition-none starting:open:translate-y-2 starting:open:opacity-0 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white dark:backdrop:bg-neutral-950/60"
    >
      <header className="flex shrink-0 items-center gap-3 px-5 pt-5 pb-4">
        {Icon && (
          <span className={iconTile}>
            <Icon className="size-4" strokeWidth={1.75} aria-hidden />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-title`} className="text-[15px]/5 font-medium tracking-tight">
            {title}
          </h2>
          {description && (
            <p id={`${id}-description`} className={`mt-0.5 ${hintText}`}>
              {description}
            </p>
          )}
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className={`${iconButton} -me-1 self-start`}>
          <X className="size-4" strokeWidth={1.75} aria-hidden />
        </button>
      </header>
      {/* `relative` keeps visually hidden inputs scrolling with it */}
      <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-1 pb-5">{children}</div>
      {footer && (
        <footer className="flex shrink-0 justify-end gap-2 border-t border-neutral-200 bg-neutral-50 px-5 py-3 dark:border-neutral-800 dark:bg-neutral-950/40">{footer}</footer>
      )}
    </dialog>
  );
}
