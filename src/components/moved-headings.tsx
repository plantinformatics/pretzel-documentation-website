'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useEffectEvent } from 'react';

/** Send old links to a heading on this page to where the heading is now. */
export function useMovedHeadings(moved: Record<string, string>) {
  const router = useRouter();

  const follow = useEffectEvent(() => {
    const id = window.location.hash.slice(1);
    if (Object.hasOwn(moved, id)) router.replace(moved[id]);
  });

  useEffect(() => {
    follow();
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);
}
