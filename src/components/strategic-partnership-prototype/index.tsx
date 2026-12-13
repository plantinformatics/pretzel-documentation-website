/**
 * PROTOTYPE, throwaway. Five layouts for `/strategic-partnership/`, at `?variant=A` to `E`, without the site's header.
 * Only in `next dev` and Vercel previews; see `src/app/strategic-partnership/page.tsx`. Move the chosen one out and delete this folder.
 */
import { Footer } from '@/components/site-header';
import { Switcher } from '@/components/landing-prototype/switcher';
import { VariantA } from './variant-a';
import { VariantB } from './variant-b';
import { VariantC } from './variant-c';
import { VariantD } from './variant-d';
import { VariantE } from './variant-e';

const variants = {
  A: { name: 'Impact report', Page: VariantA },
  B: { name: 'Timeline', Page: VariantB },
  C: { name: 'Dashboard', Page: VariantC },
  D: { name: 'Story', Page: VariantD },
  E: { name: 'Year by year', Page: VariantE },
};

export function StrategicPartnershipPrototype({ variant }: { variant: string }) {
  const current = variant.toUpperCase() as keyof typeof variants;
  const { Page } = variants[current] ?? variants.A;

  return (
    <>
      <Page />
      <Footer />
      <div className="h-20 bg-fd-background" />
      <Switcher
        path="/strategic-partnership/"
        current={current in variants ? current : 'A'}
        names={Object.entries(variants).map(([key, { name }]) => [key, name])}
      />
    </>
  );
}
