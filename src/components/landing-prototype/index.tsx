/**
 * PROTOTYPE, throwaway. Three landing pages for the site's `/`, at `/?variant=A`, `B` or `C`.
 * Only in `next dev` and Vercel previews; see `src/app/page.tsx`. Move the chosen one out and delete this folder.
 */
import { VariantA } from './variant-a';
import { VariantB } from './variant-b';
import { VariantC } from './variant-c';
import { Switcher } from './switcher';

const variants = {
  A: { name: 'Choose a tool', Page: VariantA },
  B: { name: 'Choose a task', Page: VariantB },
  C: { name: 'See how they fit together', Page: VariantC },
};

export function LandingPrototype({ variant }: { variant: string }) {
  const current = variant.toUpperCase() as keyof typeof variants;
  const { Page } = variants[current] ?? variants.A;

  return (
    <>
      <Page />
      <div className="h-20 bg-fd-background" />
      <Switcher
        current={current in variants ? current : 'A'}
        names={Object.entries(variants).map(([key, { name }]) => [key, name])}
      />
    </>
  );
}
