import type { LucideIcon } from 'lucide-react';
import type { Block } from '@/builder/blocks';
import type { Draft } from '@/builder/page-file';
import type { PageInfo, Problem } from '@/builder/types';

/** Everything the bar can show or do. The page builder keeps the state, so this only lays it out. */
export interface NavProps {
  pages: PageInfo[];
  folders: string[];
  draft: Draft;
  changed: boolean;
  loading: boolean;
  /** what has to be fixed before publishing. Empty until something has changed. */
  issues: Problem[];
  canPublish: boolean;
  choosePage: (path: string) => void;
  update: (change: Partial<Draft>) => void;
  publish: () => void;
  goToLine: (line: number) => void;
  tools: { name: string; icon: LucideIcon; run: () => void }[];
  insert: (block: Block) => void;
}
