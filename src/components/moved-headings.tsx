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

/** Headings that have all moved off this page. */
export function MovedHeadings({ moved }: { moved: Record<string, string> }) {
  useMovedHeadings(moved);
  return Object.keys(moved).map((id) => <span key={id} id={id} />);
}
