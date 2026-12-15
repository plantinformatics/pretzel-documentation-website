'use client';

import { createContext, type ReactNode, use, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type ListedFile, listFiles } from '@/media/list-files';
import { useVisits } from './visits';

interface MediaList {
  /** nothing until the list has loaded */
  files?: ListedFile[];
  /** the last try didn't work */
  failed: boolean;
  refresh: () => Promise<void>;
}

const MediaListContext = createContext<MediaList | undefined>(undefined);

/** Share the list of the site's images and downloads between the parts of the page builder. */
export function MediaListProvider({ children }: { children: ReactNode }) {
  const [files, setFiles] = useState<ListedFile[]>();
  const [failed, setFailed] = useState(false);
  const requests = useRef(0);

  const refresh = useCallback(() => {
    const request = ++requests.current;
    return fetchFiles().then((found) => {
      // a slow answer mustn't replace a newer one
      if (request !== requests.current) return;
      if (found) setFiles(found);
      setFailed(!found);
    });
  }, []);

  const visits = useVisits();
  useEffect(() => void refresh(), [refresh, visits]);

  const list = useMemo(() => ({ files, failed, refresh }), [files, failed, refresh]);
  return <MediaListContext value={list}>{children}</MediaListContext>;
}

/** The site's images and downloads, for choosing from. */
export function useMediaList() {
  const list = use(MediaListContext);
  if (!list) throw new Error('useMediaList needs a MediaListProvider around it');
  return list;
}

/** The list, or nothing if it can't be loaded. */
async function fetchFiles() {
  try {
    const response = await fetch('/api/media/');
    return response.ok ? listFiles(await response.json()) : undefined;
  } catch {
    return undefined;
  }
}
