'use client';

import { type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, useEffect, useRef, useState } from 'react';

const key = 'page-builder-split';
const [least, middle, most] = [20, 50, 80];
const limit = (percent: number) => Math.min(most, Math.max(least, percent));

/** Two panes with a divider to drag between them. On small screens, one is above the other. */
export function SplitPane({ first, second }: { first: ReactNode; second: ReactNode }) {
  const [percent, setPercent] = useState(read);
  const panes = useRef<HTMLElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(key, String(percent));
    } catch {
      // private windows can refuse to save
    }
  }, [percent]);

  function drag(event: PointerEvent) {
    if (!panes.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const { left, width } = panes.current.getBoundingClientRect();
    setPercent(limit(((event.clientX - left) / width) * 100));
  }

  function press({ key }: KeyboardEvent) {
    const next = { ArrowLeft: percent - 2, ArrowRight: percent + 2, Home: least, End: most }[key];
    return next === undefined ? false : (setPercent(limit(next)), true);
  }

  return (
    <main
      ref={panes}
      style={{ '--split': `${percent}%` } as CSSProperties}
      className="grid flex-1 lg:min-h-0 lg:grid-cols-[var(--split)_auto_minmax(0,1fr)]"
    >
      {first}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize the editor and preview"
        aria-valuenow={Math.round(percent)}
        aria-valuemin={least}
        aria-valuemax={most}
        tabIndex={0}
        title="Drag to resize. Double-click to reset."
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={drag}
        onDoubleClick={() => setPercent(middle)}
        onKeyDown={(event) => press(event) && event.preventDefault()}
        // wider than it looks, so it's easy to grab
        className="relative z-10 w-px cursor-col-resize touch-none bg-fd-border outline-none select-none before:absolute before:inset-y-0 before:-inset-x-1.5 before:transition-colors hover:before:bg-fd-primary/30 focus-visible:before:bg-fd-primary/50 active:before:bg-fd-primary/50 max-lg:hidden"
      />
      {second}
    </main>
  );
}

function read() {
  try {
    return limit(Number(localStorage.getItem(key)) || middle);
  } catch {
    return middle;
  }
}
