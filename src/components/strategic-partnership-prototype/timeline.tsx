'use client';
/** PROTOTYPE, throwaway. B's timeline: every dated milestone in one list, newest first, filtered by kind. */
import { Database, Presentation, Users } from 'lucide-react';
import { useState } from 'react';
import * as c from './content';
import { Doi } from './shared';

type Kind = 'genotypes' | 'community' | 'workshops';

interface Item {
  kind: Kind;
  iso: string;
  date: string;
  crop?: string;
  text: string;
  doi?: string;
  parts?: { text: string; doi: string }[];
}

const kinds: Record<Kind, { label: string; icon: typeof Database; color: string }> = {
  genotypes: { label: c.headings.genotypes, icon: Database, color: 'var(--genolink-color)' },
  community: { label: c.headings.community, icon: Users, color: 'var(--pretzel-color)' },
  workshops: { label: c.headings.workshops, icon: Presentation, color: 'var(--fairybread-color)' },
};

const items: Item[] = [
  ...c.crops.flatMap((crop) => crop.releases.map((release): Item => ({ kind: 'genotypes', crop: crop.name, ...release }))),
  ...c.sessions.map((session): Item => ({ kind: 'community', ...session })),
  ...c.workshops.map((workshop): Item => ({ kind: 'workshops', ...workshop })),
].sort((a, b) => b.iso.localeCompare(a.iso));

export function Timeline() {
  const [shown, setShown] = useState<Set<Kind>>(new Set(['genotypes', 'community', 'workshops']));
  const toggle = (kind: Kind) =>
    setShown((old) => {
      const next = new Set(old);
      if (next.has(kind) && next.size > 1) next.delete(kind);
      else next.add(kind);
      return next;
    });

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-2 flex flex-wrap gap-2 bg-fd-background/90 px-2 py-3 backdrop-blur">
        {(Object.keys(kinds) as Kind[]).map((kind) => {
          const { label, icon: Icon, color } = kinds[kind];
          const on = shown.has(kind);
          return (
            <button
              key={kind}
              aria-pressed={on}
              onClick={() => toggle(kind)}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition ${on ? '' : 'opacity-40'}`}
              style={on ? { borderColor: color, color } : undefined}
            >
              <Icon className="size-4" /> {label}
            </button>
          );
        })}
      </div>

      <ol className="relative mt-4 border-s ps-8">
        {items
          .filter((item) => shown.has(item.kind))
          .map((item, i, list) => {
            const { icon: Icon, color } = kinds[item.kind];
            const itemYear = item.iso.slice(0, 4);
            const newYear = itemYear !== list[i - 1]?.iso.slice(0, 4);
            return (
              <li key={`${item.kind}${item.iso}`} className="relative pb-8">
                {newYear && (
                  <p className="relative -ms-8 mb-6 w-fit -translate-x-1/2 rounded-full bg-fd-foreground px-3 py-0.5 text-lg font-bold text-fd-background tabular-nums">
                    {itemYear}
                  </p>
                )}
                <span
                  className={`absolute -start-8 grid size-7 -translate-x-1/2 place-items-center rounded-full border-2 bg-fd-background ${newYear ? 'top-[3.25rem]' : 'top-0'}`}
                  style={{ borderColor: color, color }}
                >
                  <Icon className="size-3.5" />
                </span>
                <p className="text-sm text-fd-muted-foreground">
                  {item.date}
                  {item.crop && (
                    <span className="ms-2 rounded-full px-2 py-0.5 text-xs font-semibold" style={{ background: `color-mix(in oklab, ${color} 15%, transparent)`, color }}>
                      {item.crop}
                    </span>
                  )}
                </p>
                <p className="mt-1 font-medium">
                  {item.text}
                  {item.doi && ':'}
                </p>
                {item.doi && <Doi href={item.doi} />}
                {item.parts && (
                  <ul className="mt-2 list-disc space-y-1 ps-5 text-sm">
                    {item.parts.map((part) => (
                      <li key={part.doi}>
                        {part.text}: <Doi href={part.doi} />
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
      </ol>
    </div>
  );
}
