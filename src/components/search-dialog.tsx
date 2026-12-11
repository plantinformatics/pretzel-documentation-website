'use client';

import { useDocsSearch } from 'fumadocs-core/search/client';
import { fetchClient } from 'fumadocs-core/search/client/fetch';
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  type SharedProps,
} from 'fumadocs-ui/components/dialog/search';
import { useEffect, useRef } from 'react';
import { trackEvent } from '@/lib/analytics';

const client = fetchClient({ api: '/api/search/' });

/** Fumadocs' search dialog, which also records searches that find nothing. */
export function DocsSearchDialog(props: SharedProps) {
  const search = useDocsSearch({ client });
  const found = search.data?.query === search.search ? search.data.items.length : undefined;

  useTrackNoResults(found === 0 ? search.search.trim().toLowerCase() : '');

  return (
    <SearchDialog {...search} {...props}>
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList />
      </SearchDialogContent>
    </SearchDialog>
  );
}

function useTrackNoResults(query: string) {
  const tracked = useRef(new Set<string>());

  useEffect(() => {
    // someone may paste an email address, which we shouldn't keep
    if (!query || query.includes('@') || tracked.current.has(query)) return;

    // search runs on every key press, so wait until they stop typing
    const timer = setTimeout(() => {
      tracked.current.add(query);
      trackEvent('Search with no results', { query });
    }, 1500);
    return () => clearTimeout(timer);
  }, [query]);
}
