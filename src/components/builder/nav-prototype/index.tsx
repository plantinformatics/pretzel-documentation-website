'use client';

/** PROTOTYPE, to throw away. Two layouts of the page builder's top bar: `?variant=bar` and `?variant=floating`. */
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useEffectEvent } from 'react';

const variants: Record<string, string> = { bar: 'Full bar', floating: 'Floating menus' };
const keys = Object.keys(variants);
const enabled = process.env.NODE_ENV !== 'production';

export function useVariant() {
  const key = useSearchParams().get('variant') ?? '';
  return enabled && key in variants ? key : keys[0];
}

export function PrototypeSwitcher({ current }: { current: string }) {
  const router = useRouter();
  const pathname = usePathname();

  function go(by: number) {
    const next = keys[(keys.indexOf(current) + by + keys.length) % keys.length];
    router.replace(`${pathname}?variant=${next}`, { scroll: false });
  }

  const press = useEffectEvent((event: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    const target = event.target as HTMLElement;
    if (!by || event.defaultPrevented || event.metaKey || event.altKey || event.ctrlKey) return;
    // arrows already mean something in these
    if (target.closest('input, textarea, select, dialog, [contenteditable], [role]')) return;
    go(by);
  });

  useEffect(() => {
    const listen = (event: KeyboardEvent) => press(event);
    window.addEventListener('keydown', listen);
    return () => window.removeEventListener('keydown', listen);
  }, []);

  if (!enabled) return null;
  return (
    <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full bg-fuchsia-700 p-1 text-sm text-white shadow-xl">
      <button type="button" aria-label="Previous variant" className="rounded-full p-1.5 hover:bg-white/20" onClick={() => go(-1)}>
        <ChevronLeft className="size-4" aria-hidden />
      </button>
      <span className="min-w-48 text-center font-medium">
        {variants[current]}
      </span>
      <button type="button" aria-label="Next variant" className="rounded-full p-1.5 hover:bg-white/20" onClick={() => go(1)}>
        <ChevronRight className="size-4" aria-hidden />
      </button>
    </div>
  );
}
