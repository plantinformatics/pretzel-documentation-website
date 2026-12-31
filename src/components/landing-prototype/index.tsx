/**
 * PROTOTYPE, throwaway. Landing pages at `/?variant=A` to `G`.
 * A to C are for the docs' home page. D to G are for plantinformatics.io: C's product sections under other graphics.
 * Only in `next dev` and Vercel previews; see `src/app/page.tsx`. Move the chosen one out and delete this folder.
 */
import { DocsSearch } from '@/components/search-provider';
import { VariantD, VariantE, VariantF, VariantG } from './home-heroes';
import { VariantA } from './variant-a';
import { VariantB } from './variant-b';
import { VariantC } from './variant-c';
import { Switcher } from './switcher';

const variants = {
  A: { name: 'Choose a tool', Page: VariantA },
  B: { name: 'Choose a task', Page: VariantB },
  C: { name: 'See how they fit together', Page: VariantC },
  D: { name: 'Wheat made of dots', Page: VariantD },
  E: { name: 'Field into genotypes', Page: VariantE },
  F: { name: 'Chromosome ribbons', Page: VariantF },
  G: { name: 'Glowing strands', Page: VariantG },
};

export function LandingPrototype({ variant }: { variant: string }) {
  const current = variant.toUpperCase() as keyof typeof variants;
  const { Page } = variants[current] ?? variants.A;

  return (
    <>
      {current < 'D' ? (
        <DocsSearch>
          <Page />
        </DocsSearch>
      ) : (
        <Page />
      )}
      <div className="h-20 bg-fd-background" />
      <Switcher
        current={current in variants ? current : 'A'}
        names={Object.entries(variants).map(([key, { name }]) => [key, name])}
      />
    </>
  );
}
