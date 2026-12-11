import { useEffect, useState } from 'react';
import { joinPage, splitPage, type Draft } from '@/builder/page-file';
import type { PageInfo } from '@/builder/types';

const key = 'page-builder-draft';

interface SavedDraft {
  draft: Draft;
  /** the file before any changes */
  original: string;
}

export function newDraft(folder: string): Draft {
  return { path: '', folder, fileName: '', title: '', settings: '', body: '' };
}

/** The page being written, kept in this browser so it isn't lost. */
export function useDraft(firstFolder: string) {
  const [saved, setSaved] = useState(() => read() ?? start(newDraft(firstFolder)));
  const { draft, original } = saved;
  const changed = joinPage(draft) !== original;

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(saved));
    } catch {
      // private windows can refuse to save
    }
  }, [saved]);

  return {
    draft,
    changed,
    update: (change: Partial<Draft>) =>
      setSaved(({ draft, original }) => ({ original, draft: { ...draft, ...change } })),
    open: (draft: Draft) => setSaved(start(draft)),
  };
}

export async function loadPage({ url, path }: PageInfo): Promise<Draft> {
  const response = await fetch(`/api/builder/page${url}`);
  if (!response.ok) throw new Error(`Could not load ${url}`);
  return { ...newDraft(''), path, ...splitPage(await response.text()) };
}

const start = (draft: Draft): SavedDraft => ({ draft, original: joinPage(draft) });

function read(): SavedDraft | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (typeof saved?.draft?.body === 'string' && typeof saved.original === 'string') return saved;
  } catch {
    // start again if it can't be read
  }
}
