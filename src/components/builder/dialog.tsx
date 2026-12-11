'use client';

import { X } from 'lucide-react';
import { type ReactNode, useEffect, useId, useRef } from 'react';

export const primaryButton =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-fd-primary px-4 py-2 text-sm font-medium text-fd-primary-foreground transition hover:opacity-90 disabled:pointer-events-none disabled:opacity-50';
export const button =
  'inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors hover:bg-fd-muted disabled:pointer-events-none disabled:opacity-50';
export const input =
  'w-full rounded-lg border bg-fd-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-fd-ring';

/** A window over the page. It's shown for as long as it's rendered. */
export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        // only when Escape closes this, and not a file or colour picker inside it
        if (event.target !== ref.current) return;
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-xl border bg-fd-popover p-0 text-fd-popover-foreground shadow-xl backdrop:bg-black/50"
    >
      <div className="flex items-center gap-3 border-b px-5 py-4">
        <h2 id={titleId} className="font-semibold">
          {title}
        </h2>
        <button type="button" onClick={onClose} aria-label="Close" className="ms-auto rounded-md p-1 hover:bg-fd-muted">
          <X className="size-5" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}
