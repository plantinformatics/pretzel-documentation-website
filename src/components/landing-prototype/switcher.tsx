'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useEffectEvent } from 'react';

export function Switcher({ current, names, path = '/' }: { current: string; names: string[][]; path?: string }) {
  const router = useRouter();
  const index = names.findIndex(([key]) => key === current);

  const go = useEffectEvent((step: number) => move(step));
  function move(step: number) {
    const [key] = names[(index + step + names.length) % names.length];
    router.replace(`${path}?variant=${key}`);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (target.closest('input, textarea, [contenteditable], [role=dialog]')) return;
      if (event.key === 'ArrowLeft') go(-1);
      if (event.key === 'ArrowRight') go(1);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div
      role="group"
      aria-label="Prototype"
      className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center rounded-full bg-black p-1 text-sm whitespace-nowrap text-white shadow-xl ring-2 ring-yellow-300"
    >
      <button aria-label="Previous" onClick={() => move(-1)} className="grid size-10 place-items-center rounded-full hover:bg-white/20">
        <ChevronLeft className="size-5" />
      </button>
      <span className="min-w-56 px-2 text-center">
        <b>{current}</b> {names[index][1]}
      </span>
      <button aria-label="Next" onClick={() => move(1)} className="grid size-10 place-items-center rounded-full hover:bg-white/20">
        <ChevronRight className="size-5" />
      </button>
    </div>
  );
}
