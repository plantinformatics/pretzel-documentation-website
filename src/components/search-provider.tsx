'use client';

import { SearchProvider } from 'fumadocs-ui/contexts/search';
import type { ReactNode } from 'react';
import { DocsSearchDialog } from './search-dialog';

/**
 * Adds search, and its Cmd/Ctrl+K shortcut, to the pages inside it.
 * Pages that stand on their own domain (see `hosts.mjs`) leave it out, as search only finds docs pages.
 */
export function DocsSearch({ children }: { children: ReactNode }) {
  return <SearchProvider SearchDialog={DocsSearchDialog}>{children}</SearchProvider>;
}
